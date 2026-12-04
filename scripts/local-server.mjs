import {spawn,spawnSync} from 'node:child_process';
import path from 'node:path';
import {binForBrowser,platformPaths,studioInstance} from '../src/platform-paths.mjs';
import {mkdir,open,readFile} from 'node:fs/promises';

import {BUILD} from '../src/build-info.mjs';
const VERSION=BUILD.version;
async function probe(port){
  try{const response=await fetch(`http://127.0.0.1:${port}/api/status`,{signal:AbortSignal.timeout(1000)});let version=null,instance=null,build=null;try{if(response.ok)({version,instance,build}=await response.json());}catch{}return {running:true,version,instance,build};}
  catch{return {running:false,version:null,instance:null};}
}
export async function ensureStudioServer(root){
  const {data,cache}=platformPaths(root),instance=studioInstance(root,data);
  const posix=process.platform!=='win32';
  const first=Number.parseInt(instance.slice(0,8),16)%18000;
  let leased;
  try{leased=JSON.parse(await readFile(path.join(data,'runtime','updates','service.json'),'utf8')).port;}catch{}
  const ports=Array.from({length:posix?1:16},(_,i)=>41000+(first+i)%18000);
  const runningPorts=Number.isInteger(leased)&&leased>0&&leased<=65535?[...new Set([leased,...ports])]:ports;
  for(const port of runningPorts){const found=await probe(port);if(found.version===VERSION&&found.build===BUILD.build&&found.instance===instance)return port;if(found.instance===instance)throw Error('此目录仍有另一构建运行，请关闭旧服务后重新启动。');}
  let port=null;for(const candidate of ports)if(!(await probe(candidate)).running){port=candidate;break;}
  if(port===null)throw Error('本机听谱端口均被占用，请先关闭一个旧版听谱服务。');
  if(posix)await mkdir(cache,{recursive:true,mode:0o700});
  const log=posix?await open(path.join(cache,'startup.log'),'w',0o600):null;
  let failure;
  try{
    const child=spawn(process.execPath,[path.join(root,'server.mjs')],{cwd:root,env:{...process.env,PORT:String(port)},detached:true,windowsHide:true,stdio:log?['ignore',log.fd,log.fd]:'ignore'});
    child.once('error',error=>failure=error);child.unref();
  }finally{await log?.close();}
  for(let i=0;i<40;i++){if(failure)throw failure;const found=await probe(port);if(found.version===VERSION&&found.build===BUILD.build&&found.instance===instance)return port;await new Promise(resolve=>setTimeout(resolve,250));}
  throw Error('新版听谱服务未能启动。请检查本机运行环境。');
}
export async function stopStudioServer(root){
  const {data}=platformPaths(root);
  let lease;
  try{lease=JSON.parse(await readFile(path.join(data,'runtime','updates','service.json'),'utf8'));}
  catch(error){if(error.code==='ENOENT')return;throw error;}
  const {port}=lease;
  if(!Number.isInteger(port)||port<1||port>65535)throw Error('本机服务端口无效');
  const url=`http://127.0.0.1:${port}`;
  const response=await fetch(url+'/api/status',{signal:AbortSignal.timeout(2000)});
  const {instance,token}=await response.json();
  if(!response.ok||instance!==studioInstance(root,data)||!token)throw Error('无法确认本机服务的身份');
  const stopped=await fetch(url+'/api/local/stop',{method:'POST',headers:{'X-Studio-Token':token},signal:AbortSignal.timeout(5000)});
  const result=await stopped.json();
  if(!stopped.ok||!result.ok)throw Error(result.error||'未能关闭本机服务');
}
export function openStudioPage(url){
  if(!/^http:\/\/127\.0\.0\.1:\d+\//.test(url))throw Error('只允许打开本机听谱页面');
  const quoted=url.replace(/'/g,"''");
  const command=binForBrowser();
  const args=process.platform==='win32'?['-NoProfile','-NonInteractive','-Command',`$ErrorActionPreference='Stop'; Start-Process -FilePath '${quoted}'`]:[url];
  const result=spawnSync(command,args,{windowsHide:true,encoding:'utf8',timeout:15000,stdio:'ignore'});
  if(result.error||result.status!==0)throw Error(`浏览器未能自动打开。请将这个地址复制到浏览器：\n${url}\n请检查默认浏览器设置或访问权限。`);
}

