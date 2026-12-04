import {BUILD} from './src/build-info.mjs';
import {createUpdates} from './src/updates-service.mjs';
import {EXPORT_EXTENSIONS,exportName,isExportFilename,collisionName} from './public/export-name.mjs';
import {PROJECT_FILE_LIMIT} from './public/project-file.mjs';
import {lyricsService} from './src/lyrics-service.mjs';
import http from 'node:http';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {readFile,realpath,stat,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes} from 'node:crypto';
import {platformPaths,studioInstance} from './src/platform-paths.mjs';
import {openStudioPage} from './scripts/local-server.mjs';
import {listPlugins,invokePlugin} from './src/plugin-host.mjs';
import {separationService} from './src/separation.mjs';
import {decodeLocal} from './src/decode.mjs';
import {analysisService} from './src/analysis-service.mjs';
import {audioResourceService} from './src/audio-resources.mjs';
import {muscriptorService} from './src/muscriptor-service.mjs';
import {singingService} from './src/singing-service.mjs';
import {computeService} from './src/compute-service.mjs';
import {componentsService} from './src/components-service.mjs';
import {browserModelDirectory} from './src/browser-model.mjs';
import {soundfontService} from './src/soundfonts.mjs';
import {createDiagnostics,diagnosticsService,diagnosticRoute} from './src/diagnostics.mjs';
import {acquireServerLease} from './src/server-lease.mjs';
import {aiHandler as scoreDeskAI} from './src/scoredesk-ai.mjs';

import {createDownbeatService} from './src/downbeat-service.mjs';

const ROOT=path.dirname(fileURLToPath(import.meta.url));
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.txt':'text/plain; charset=utf-8','.bin':'application/octet-stream','.wasm':'application/wasm','.wav':'audio/wav','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf'};
export function createApp({fetchImpl=fetch,pluginDirectory=path.join(ROOT,'plugins'),analysisRoot=ROOT,exportDirectory=path.join(analysisRoot,'exports'),instance=studioInstance(ROOT,analysisRoot),updatesOptions={},onLocalStop}={}) {
  const logger=createDiagnostics(analysisRoot),diagnostics=diagnosticsService(logger),soundfonts=soundfontService(analysisRoot);
  let decoding=false,components,updates,muscriptor;const beatBusy=()=>downbeats.busy();const muBusy=()=>Boolean(muscriptor?.busy());const updating=()=>updates?.busy();const token=randomBytes(24).toString('hex'),compute=computeService(analysisRoot,{canStart:()=>!beatBusy()&&!updating()&&!muBusy()&&!components?.busy()&&!separation.busy()&&!singing.busy()&&!lyrics.busy()&&!analysis.busy()}),separation=separationService(analysisRoot,{beforeStart:async()=>{if(beatBusy()||updating()||muBusy()||components?.busy()||compute.busy()||compute.runner.pending||singing.busy()||lyrics.busy()||analysis.busy())throw Error('请等待当前片段分析或组件任务完成');await compute.close();}}),analysis=analysisService(analysisRoot,{nativeRunner:compute.runner,canStart:()=>!beatBusy()&&!updating()&&!muBusy()&&!components?.busy()&&!compute.busy()&&!separation.busy()&&!singing.busy()&&!lyrics.busy()}),resources=audioResourceService(analysisRoot),singing=singingService(analysisRoot,{beforeStart:async()=>{if(beatBusy()||updating()||muBusy()||components?.busy()||compute.busy()||compute.runner.pending||separation.busy()||lyrics.busy()||analysis.busy())throw Error('已有分析或组件任务运行中');await compute.close();}});
  const lyrics=lyricsService(analysisRoot,{canStart:()=>!beatBusy()&&!updating()&&!muBusy()&&!components?.busy()&&!compute.busy()&&!compute.runner.pending&&!separation.busy()&&!singing.busy()&&!analysis.busy(),beforeStart:()=>compute.close()});
  components=componentsService(analysisRoot,{record:logger.record,canStart:()=>!beatBusy()&&!updating()&&!muBusy()&&!decoding&&!compute.busy()&&!compute.runner.pending&&!separation.busy()&&!singing.busy()&&!lyrics.busy()&&!analysis.busy(),beforeStart:async()=>{compute.invalidate();await compute.close();}});
  muscriptor=muscriptorService(analysisRoot,{beforeStart:async()=>{if(beatBusy()||updating()||decoding||components.busy()||compute.busy()||compute.runner.pending||separation.busy()||singing.busy()||lyrics.busy()||analysis.busy())throw Error('请等待当前分析或组件任务完成');await compute.close();}});
  const stopForUpdate=()=>{app.stopAnalysis();app.closeAllConnections();app.close(async()=>{await logger.close();process.exit(0);});};stopForUpdate.port=()=>app.address().port;
  updates=createUpdates(analysisRoot,{...updatesOptions,record:logger.record,canStart:()=>!beatBusy()&&!muBusy()&&!decoding&&!components.busy()&&!compute.busy()&&!compute.runner.pending&&!separation.busy()&&!singing.busy()&&!lyrics.busy()&&!analysis.busy(),onApply:stopForUpdate});
  const downbeats=createDownbeatService(analysisRoot,{canStart:()=>!updating()&&!muBusy()&&!decoding&&!components.busy()&&!compute.busy()&&!compute.runner.pending&&!separation.busy()&&!singing.busy()&&!lyrics.busy()&&!analysis.busy()});
  const app=http.createServer(async(req,res)=>{
    const started=Date.now(),route=diagnosticRoute(req.url),diagnosticRequest=route.startsWith('/api/diagnostics/'),updateRequest=route.startsWith('/api/updates/'),heartbeatRequest=route==='/api/updates/client';let failure;
    res.once('finish',()=>{if(!diagnosticRequest&&route.startsWith('/api/')&&(res.statusCode>=400||req.method==='POST'&&!heartbeatRequest))logger.record({event:'request.complete',level:res.statusCode>=400?'error':'info',method:req.method,status:res.statusCode,elapsedMs:Date.now()-started,message:route+(failure?' · '+failure:'')});});
    res.once('close',()=>{if(!res.writableEnded&&!diagnosticRequest&&route.startsWith('/api/'))logger.record({event:'request.interrupted',level:'warn',method:req.method,elapsedMs:Date.now()-started,message:route});});
    const send=(status,body,type='application/json; charset=utf-8')=>{if(status>=400&&body?.error)failure=body.error;const job=body?.job||body;if(!diagnosticRequest&&!updateRequest&&job?.state==='failed')logger.record({event:'task.failed',level:'error',message:route+' · '+(job.error||'任务失败')});res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});if(body instanceof Readable)return pipeline(body,res).catch(()=>{});res.end(typeof body==='string'||Buffer.isBuffer(body)?body:JSON.stringify(body));};
    try {
      const host=req.headers.host||'';
      if(!/^127\.0\.0\.1:\d+$/.test(host)&&!/^localhost:\d+$/.test(host))return send(403,{error:'仅允许本机访问'});
      const url=new URL(req.url,`http://${host}`),origin=req.headers.origin;
      if(origin&&origin!==`http://${host}`)return send(403,{error:'不允许跨站请求'});
      if(onLocalStop&&url.pathname==='/api/local/stop'&&req.method==='POST'){
        if(req.headers['x-studio-token']!==token)return send(403,{error:'会话已过期，请刷新'});
        if(beatBusy()||updating()||muBusy()||decoding||components.busy()||compute.busy()||compute.runner.pending||separation.busy()||singing.busy()||lyrics.busy()||analysis.busy())return send(409,{error:'请等待当前任务完成后再退出'});
        res.once('finish',onLocalStop);
        return send(200,{ok:true});
      }
      const deskAI=/^\/scoredesk\/api\/ai\/(key-status|remember-key|forget-key|test|propose)$/.exec(url.pathname);
      if(deskAI){
        const handle=scoreDeskAI({origin:url.origin,dataDir:path.join(analysisRoot,'runtime','scoredesk','ai'),fetchImpl});
        return handle(req,res,deskAI[1]);
      }
      if(await updates(req,res,url,send,token))return;
      if(await diagnostics(req,res,url,send,token))return;
      if(await soundfonts(req,res,url,send,token))return;
      if(await components(req,res,url,send,token))return;
      if(await lyrics(req,res,url,send,token))return;
      if(await resources(req,res,url,send,token))return;
      if(await muscriptor(req,res,url,send,token))return;
      if(await singing(req,res,url,send,token))return;
      if(await separation(req,res,url,send,token))return;
      if(await compute(req,res,url,send,token))return;
      if(await analysis(req,res,url,send,token))return;
      if(url.pathname==='/api/score/downbeats')return downbeats.handle(req,res,send,token);
      if(['/api/decode','/api/tempo'].includes(url.pathname)&&req.method==='POST'){
        if(req.headers['x-studio-token']!==token)return send(403,{error:'会话已过期，请刷新'});
        if(beatBusy()||updating()||muBusy()||decoding||components.busy())return send(429,{error:'正在解码或处理组件，请稍候'});
        decoding=true;const controller=new AbortController();const onClose=()=>{if(!res.writableEnded)controller.abort();};res.on('close',onClose);
        try{const mode=url.pathname==='/api/tempo'?'tempo':'decode';return send(200,await decodeLocal(analysisRoot,req,controller.signal,mode),mode==='tempo'?'application/json; charset=utf-8':'audio/wav');}
        catch(e){if(!res.destroyed)return send(e.code==='AUDIO_TOO_LARGE'?413:400,{error:e.message});}finally{decoding=false;res.off('close',onClose);}
      }
      if(url.pathname==='/api/status'&&req.method==='GET')return send(200,{token,...BUILD,instance,platform:process.platform,arch:process.arch,capabilities:{muVocalPitch:true}});
      if(url.pathname==='/api/plugins'&&req.method==='GET')return send(200,{plugins:await listPlugins(pluginDirectory)});
      if(url.pathname==='/api/export-file'&&req.method==='POST'){
        if(req.headers['x-studio-token']!==token)return send(403,{error:'会话已过期，请刷新'});
        const originalName=url.searchParams.get('name')||'export.json',extension=path.extname(originalName).toLowerCase();
        if(!EXPORT_EXTENSIONS.includes(extension.slice(1)))return send(400,{error:'不支持的导出格式'});
        let size=0,chunks=[];const limit=extension==='.wav'?64*1024*1024:extension==='.json'?PROJECT_FILE_LIMIT:8*1024*1024;
        for await(const chunk of req){size+=chunk.length;if(size>limit)return send(413,{error:extension==='.json'?'工程不能超过 32 MB；导入与保存使用同一上限。':'导出文件过大，请缩短乐谱'});chunks.push(chunk);}
        if(!size)return send(400,{error:'导出内容为空'});
        const baseName=exportName(originalName,extension.slice(1)),data=Buffer.concat(chunks);
        await mkdir(exportDirectory,{recursive:true});
        let name;
        // Exclusive creation also protects simultaneous saves from overwriting a version.
        for(let index=1;index<=9999;index++){
          const candidate=collisionName(baseName,index);
          try{await writeFile(path.join(exportDirectory,candidate),data,{flag:'wx'});name=candidate;break;}
          catch(error){if(error.code!=='EEXIST')throw error;}
        }
        if(!name)return send(409,{error:'同名版本过多，请换一个保存名称'});
        return send(200,{url:'/exports/'+encodeURIComponent(name),filename:name});
      }
      if(url.pathname.startsWith('/exports/')&&req.method==='GET'){
        const name=decodeURIComponent(url.pathname.slice('/exports/'.length));
        if(!isExportFilename(name))return send(404,{error:'导出文件不存在'});
        const data=await readFile(path.join(exportDirectory,name));res.setHeader('Content-Disposition',"attachment; filename*=UTF-8''"+encodeURIComponent(name));return send(200,data,'application/octet-stream');
      }
      if(url.pathname.startsWith('/api/')) {
        if(req.method!=='POST')return send(405,{error:'方法不支持'});
        if(req.headers['x-studio-token']!==token)return send(403,{error:'会话已过期，请刷新页面'});
        if(!req.headers['content-type']?.startsWith('application/json'))return send(415,{error:'需要 JSON 请求'});
        let size=0,chunks=[];for await(const c of req){size+=c.length;if(size>6*1024*1024)return send(413,{error:'片段过大，请缩短到 30 秒以内'});chunks.push(c);}
        let body;try{body=JSON.parse(Buffer.concat(chunks).toString());}catch{return send(400,{error:'无效 JSON'});}
        const pluginMatch=/^\/api\/plugins\/([a-z][a-z0-9-]{0,47})\/invoke$/.exec(url.pathname);
        if(pluginMatch){
          const controller=new AbortController(),onClose=()=>{if(!res.writableEnded)controller.abort();};res.on('close',onClose);
          try{return send(200,await invokePlugin(pluginDirectory,pluginMatch[1],body,{fetchImpl,signal:controller.signal}));}
          catch(e){return send(e.code==='ENOENT'?404:502,{error:e.code==='ENOENT'?'插件未安装':e.message});}
          finally{res.off('close',onClose);}
        }
        return send(404,{error:'接口不存在'});
      }
      if(req.method!=='GET'&&req.method!=='HEAD')return send(405,{error:'方法不支持'});
      if(/^\/models\/basic-pitch\/(model\.json|group1-shard1of1\.bin)$/.test(url.pathname)){
        const filename=path.join(await browserModelDirectory(analysisRoot),path.basename(url.pathname));
        const content=await readFile(filename);return send(200,req.method==='HEAD'?'':content,MIME[path.extname(filename)]||'application/octet-stream');
      }
      if(url.pathname==='/scoredesk'){
        res.writeHead(308,{Location:'/scoredesk/'+url.search,'Cache-Control':'no-store'});
        return res.end();
      }
      const pathname=decodeURIComponent(url.pathname),base=path.join(ROOT,'public');
      const entry=pathname==='/'?'/index.html':pathname==='/scoredesk/'?'/scoredesk/index.html':pathname;
      const filename=path.resolve(base,'.'+entry);
      if(!filename.startsWith(base+path.sep))return send(403,{error:'路径不允许'});
      if(!(await stat(filename)).isFile())return send(404,{error:'文件不存在'});
      const content=await readFile(filename);send(200,req.method==='HEAD'?'':content,MIME[path.extname(filename)]||'application/octet-stream');
    }catch(e){if(!diagnosticRequest)logger.record({event:'request.exception',level:'error',message:e.message,stack:e.stack});if(!res.headersSent)send(e.code==='ENOENT'?404:400,{error:e.code==='ENOENT'?'文件不存在':'请求无法处理'});else res.end();}
  });
  app.diagnostics=logger;app.stopAnalysis=()=>{downbeats.close();updates.close();muscriptor.close();components.close();compute.close();separation.close();singing.close();lyrics.close();};app.once('close',()=>{app.stopAnalysis();logger.record({event:'service.stop'});});return app;
}
if(process.argv[1]&&await realpath(process.argv[1]).catch(()=>null)===fileURLToPath(import.meta.url)){
  const paths=platformPaths(ROOT),port=Number(process.env.PORT||4317);
  if(!Number.isInteger(port)||port<1||port>65535)throw Error('本机端口必须在 1–65535 之间');
  await mkdir(paths.data,{recursive:true,mode:0o700});
  if(process.platform!=='win32')await mkdir(paths.cache,{recursive:true,mode:0o700});
  const release=await acquireServerLease(paths.data,port);
  const shutdown=()=>{app.stopAnalysis();app.closeAllConnections();app.close(async()=>{await app.diagnostics.close();release();process.exit(0);});};
  const app=createApp({analysisRoot:paths.data,onLocalStop:process.platform==='win32'?undefined:shutdown});
  const openBrowser=()=>{if(process.argv.includes('--open'))try{openStudioPage(`http://127.0.0.1:${port}/`);}catch(error){console.error(error.message);}};
  process.on('uncaughtExceptionMonitor',error=>{app.diagnostics.record({event:'process.exception',level:'error',message:error.message,stack:error.stack});});
  process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);process.once('exit',()=>app.stopAnalysis());
  app.listen(port,'127.0.0.1',()=>{console.log(`听谱 NoteMender → http://127.0.0.1:${port}\n关闭此窗口可停止服务。`);openBrowser();});
  app.on('error',e=>{console.error(e.code==='EADDRINUSE'?`端口 ${port} 已占用。请关闭占用程序后再启动 NoteMender。`:e.message);process.exitCode=1;});
}

