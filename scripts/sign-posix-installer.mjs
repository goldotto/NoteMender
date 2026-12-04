import {readFile,stat,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {signedEnvelope,verifyEnvelope} from '../src/update-security.mjs';
import {sha256File} from './install-runtime.mjs';

const [artifact,configFile,keyFile,output]=process.argv.slice(2);
if(!artifact||!configFile||!keyFile||!output)throw Error('用法：node scripts/sign-posix-installer.mjs <安装包> <清单配置.json> <本地私钥.pem> <输出清单.json>');
const config=JSON.parse(await readFile(configFile,'utf8'));
const trust=JSON.parse(await readFile(new URL('../public/update-trust.json',import.meta.url),'utf8'));
const {platform,version,build,releasedAt,notes,url,mirrors}=config;
const extension=platform==='darwin-arm64'?'.dmg':'.tar.gz';
const expected='NoteMender-'+version+'-build-'+build+'-'+platform+extension;
if(path.basename(artifact)!==expected||[url,...(mirrors||[]).map(source=>source.url)].some(link=>decodeURIComponent(new URL(link).pathname.split('/').at(-1))!==expected))throw Error('安装包文件名须匹配签发的构建和平台');
const info=await stat(artifact);
if(!info.isFile())throw Error('安装包不存在');
const manifest={format:'notemender-installer-v1',platform,version,build,releasedAt,notes,minNode:22,channel:version.includes('-')?'preview':'stable',package:{url,mirrors,size:info.size,sha256:await sha256File(artifact)}};
const envelope=signedEnvelope(manifest,await readFile(keyFile,'utf8'),trust.keyId);
verifyEnvelope(envelope,trust);
await writeFile(output,JSON.stringify(envelope,null,2)+'\n',{flag:'wx'});
