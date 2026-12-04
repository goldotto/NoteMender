import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ensureStudioServer,openStudioPage,stopStudioServer} from './local-server.mjs';
import {access} from 'node:fs/promises';
import {platformPaths} from '../src/platform-paths.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
try{
  if(process.platform!=='win32'&&process.argv.includes('--stop'))await stopStudioServer(root);
  else{
    const port=await ensureStudioServer(root);
    let first=true;try{await access(path.join(platformPaths(root).data,'runtime','first-run.json'));first=false;}catch{}
    const url=`http://127.0.0.1:${port}/${first?'install.html':''}`;
    if(process.argv.includes('--no-browser'))console.log(url);
    else openStudioPage(url);
  }
}catch(error){console.error(error.message);process.exitCode=1;}
