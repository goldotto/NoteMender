import {chmod,copyFile,lstat,mkdir,mkdtemp,readFile,rm,symlink,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ensurePinnedFile} from './download-model.mjs';
import {runProcess,sha256File} from './install-runtime.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
const [target,destination,downloadCache]=process.argv.slice(2);
const targets={
  'darwin-arm64':'0da7ff74ef8611328c8212f17943368713a2ad953fb7d89a8c8a0eae87c23207',
  'linux-x64':'c7a10d6816da8eaaa7534dd73c71c6e2b2c391dbbf845e364902d156615dd1b8',
};
if(process.platform==='win32'||!Object.hasOwn(targets,target)||!destination||!downloadCache)throw Error('用法（macOS 或 Linux）：node scripts/package-posix.mjs <darwin-arm64|linux-x64> <新输出目录> <下载缓存>');
const mac=target==='darwin-arm64',nativeMac=process.platform==='darwin'&&process.arch==='arm64';
const out=path.resolve(destination),cache=path.resolve(downloadCache);
const relative=path.relative(root,out);
if(!relative||relative!=='..'&&!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative))throw Error('打包输出必须在源码目录之外');
const build=JSON.parse(await readFile(path.join(root,'public','build-info.json'),'utf8'));
const runtimeVersion='22.22.3',nodeArchive='node-v'+runtimeVersion+'-'+target+'.tar.gz';
const url='https://nodejs.org/dist/v'+runtimeVersion+'/'+nodeArchive;
const archive=await ensurePinnedFile({target:path.join(cache,nodeArchive),spec:{sha256:targets[target]},urls:[url],cwd:root});
await mkdir(out);
const stage=await mkdtemp(path.join(out,'.stage-'));
const release='NoteMender-'+build.version+'-build-'+build.build+'-'+target;
const packageRoot=path.join(stage,mac?'NoteMender.app':'NoteMender');
const resources=mac?path.join(packageRoot,'Contents','Resources'):packageRoot;
const program=path.join(resources,'program'),node=path.join(resources,'node');
async function run(command,args){if((await runProcess(command,args,{cwd:stage})).code!==0)throw Error(command+' 执行失败');}
async function launcher(source,dest){await copyFile(path.join(root,'scripts',source),dest);await chmod(dest,0o755);}
async function checksum(file){await writeFile(file+'.sha256',await sha256File(file)+'  '+path.basename(file)+'\n',{flag:'wx'});}
try{
  await mkdir(node,{recursive:true});
  const nodePrefix='node-v'+runtimeVersion+'-'+target;
  await run('tar',['-xzf',archive,'--strip-components=1','-C',node,...['bin/node','LICENSE','README.md'].map(file=>nodePrefix+'/'+file)]);
  await run(process.execPath,[path.join(root,'scripts','package-public.mjs'),program]);
  await writeFile(path.join(program,'public','build-info.json'),JSON.stringify({...build,distribution:'portable'},null,2)+'\n');
  const stat=await lstat(path.join(program,'public','vendor','worker.js'));
  if(!stat.isFile())throw Error('请先完成前端构建');
  if(mac){
    const contents=path.join(packageRoot,'Contents'),macos=path.join(contents,'MacOS');
    await mkdir(macos);
    await launcher('launch-mac.sh',path.join(macos,'NoteMender'));
    await writeFile(path.join(contents,'Info.plist'),`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "https://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>NoteMender</string>
<key>CFBundleIdentifier</key><string>io.github.goldotto.NoteMender</string>
<key>CFBundleName</key><string>NoteMender</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>${build.version.split('-')[0]}</string>
<key>CFBundleVersion</key><string>${build.build}</string>
<key>LSMinimumSystemVersion</key><string>15.0</string>
<key>LSUIElement</key><true/>
</dict></plist>
`);
    if(nativeMac){
      const identity=process.env.NOTEMENDER_MAC_SIGN_IDENTITY,profile=process.env.NOTEMENDER_MAC_NOTARY_PROFILE;
      if(Boolean(identity)!==Boolean(profile))throw Error('公开 Mac 包须同时配置签名身份和公证凭据');
      if(identity){
        const entitlements=path.join(root,'scripts','node-mac-entitlements.plist');
        await run('codesign',['--force','--options','runtime','--timestamp','--entitlements',entitlements,'--sign',identity,path.join(node,'bin','node')]);
        await run('codesign',['--force','--options','runtime','--timestamp','--sign',identity,packageRoot]);
        await run('codesign',['--verify','--deep','--strict',packageRoot]);
      }
      await symlink('/Applications',path.join(stage,'Applications'));
      const dmg=path.join(out,release+(identity?'':'-internal')+'.dmg');
      await run('hdiutil',['create','-volname','NoteMender','-srcfolder',stage,'-format','UDZO',dmg]);
      if(identity){
        await run('codesign',['--timestamp','--sign',identity,dmg]);
        await run('xcrun',['notarytool','submit',dmg,'--keychain-profile',profile,'--wait']);
        await run('xcrun',['stapler','staple',dmg]);
        await run('spctl',['--assess','--type','open','--context','context:primary-signature',dmg]);
      }
      await checksum(dmg);
    }else{
      const file=path.join(out,release+'-internal.app.tar.gz');
      await run('tar',['-czf',file,'-C',stage,'NoteMender.app']);
      await checksum(file);
    }
  }else{
    await launcher('launch-linux.sh',path.join(packageRoot,'NoteMender'));
    await launcher('install-linux.sh',path.join(packageRoot,'install.sh'));
    const file=path.join(out,release+'.tar.gz');
    await run('tar',['-czf',file,'-C',stage,'NoteMender']);
    await checksum(file);
  }
}finally{await rm(stage,{recursive:true,force:true});}
