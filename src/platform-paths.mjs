import {createHash} from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const sourceRoot=fileURLToPath(new URL('..',import.meta.url));
const absolute=(value,fallback)=>value&&path.isAbsolute(value)?path.resolve(value):fallback;

export function platformPaths(app,{platform=process.platform,home=os.homedir(),env=process.env}={}){
  app=path.resolve(app);
  if(platform==='win32')return {app,data:app,cache:path.join(app,'runtime','downloads')};
  const mac=platform==='darwin';
  const dataBase=mac?path.join(home,'Library','Application Support'):absolute(env.XDG_DATA_HOME,path.join(home,'.local','share'));
  const cacheBase=mac?path.join(home,'Library','Caches'):absolute(env.XDG_CACHE_HOME,path.join(home,'.cache'));
  return {app,data:absolute(env.NOTEMENDER_DATA_ROOT,path.join(dataBase,'NoteMender')),cache:absolute(env.NOTEMENDER_CACHE_ROOT,path.join(cacheBase,'NoteMender'))};
}

export function sourcePath(root,...parts){
  const {data}=platformPaths(sourceRoot);
  return path.join(path.resolve(root)===data?sourceRoot:root,...parts);
}

export function studioInstance(app,data=platformPaths(app).data,platform=process.platform){
  const identity=platform==='win32'?path.resolve(app).toLowerCase():path.resolve(data);
  return createHash('sha256').update(identity).digest('hex').slice(0,16);
}

export function pythonExecutables(root,platform=process.platform){
  const win=platform==='win32';
  return [path.join(root,'.venv',win?'Scripts':'bin',win?'python.exe':'python'),path.join(root,'runtime','python',...(win?['python.exe']:['bin','python3']))];
}

export function binForBrowser(platform=process.platform){
  return platform==='win32'?'powershell.exe':platform==='darwin'?'/usr/bin/open':'xdg-open';
}
