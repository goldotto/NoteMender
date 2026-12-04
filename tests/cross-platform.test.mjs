import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {generateKeyPairSync} from 'node:crypto';
import {mkdtemp,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {createApp} from '../server.mjs';
import {binForBrowser,platformPaths,pythonExecutables,studioInstance} from '../src/platform-paths.mjs';
import {spawnManaged,terminateProcess} from '../src/process-control.mjs';
import {signedEnvelope,verifyEnvelope} from '../src/update-security.mjs';
import {muPrecisionPlan} from '../public/muscriptor-spec.mjs';

test('POSIX app and user data are independent and keep identity when the app moves',()=>{
  const app=path.resolve('NoteMender.app'),home=path.resolve('账户 Home');
  const dataHome=path.join(home,'data'),cacheHome=path.join(home,'cache');
  const linux=platformPaths(app,{platform:'linux',home,env:{XDG_DATA_HOME:dataHome,XDG_CACHE_HOME:cacheHome}});
  assert.deepEqual(linux,{app,data:path.join(dataHome,'NoteMender'),cache:path.join(cacheHome,'NoteMender')});
  assert.equal(platformPaths(app,{platform:'linux',home,env:{XDG_DATA_HOME:'relative'}}).data,path.join(home,'.local','share','NoteMender'));
  assert.equal(platformPaths(app,{platform:'darwin',home,env:{}}).data,path.join(home,'Library','Application Support','NoteMender'));
  assert.equal(studioInstance(app,linux.data,'linux'),studioInstance(app+'-new',linux.data,'linux'));
  assert.notEqual(studioInstance(app,linux.data,'linux'),studioInstance(app,linux.data.toUpperCase(),'linux'));
  assert.equal(studioInstance(app,app,'win32'),studioInstance(app.toUpperCase(),app,'win32'));
  assert.equal(platformPaths(app,{platform:'win32',home,env:{}}).data,app);
  assert.equal(pythonExecutables(linux.data,'linux')[1],path.join(linux.data,'runtime','python','bin','python3'));
  assert.equal(binForBrowser('darwin'),'/usr/bin/open');
});

test('managed POSIX worker is cancelled as an owned process group',{skip:process.platform==='win32',timeout:10000},async()=>{
  const child=spawnManaged(spawn,process.execPath,['-e','setInterval(()=>{},1000)'],{stdio:'ignore'});
  await once(child,'spawn');
  const closed=once(child,'close');
  await terminateProcess(child);
  assert.deepEqual(await closed,[null,'SIGKILL']);
});

test('new GPU plans retain an explicit CPU choice and do not silently switch engines',()=>{
  for(const device of ['mps','rocm']){
    assert.deepEqual(muPrecisionPlan(device,'auto'),[{device,precision:'fp16'},{device,precision:'fp32'}]);
    assert.deepEqual(muPrecisionPlan(device,'fp32'),[{device,precision:'fp32'}]);
  }
  assert.deepEqual(muPrecisionPlan('cpu','fp16'),[{device:'cpu',precision:'fp32'}]);
});

test('signed manual update is platform-bound and cannot call the Windows updater',async()=>{
  const {privateKey,publicKey}=generateKeyPairSync('ed25519'),trust={publicKey,keyId:'test'};
  const current={version:'2.5.1',build:1,distribution:'portable'};
  const manifest={format:'notemender-installer-v1',platform:'linux-x64',version:'2.5.1',build:2,releasedAt:'2026-12-04T00:00:00Z',channel:'stable',minNode:22,notes:'Linux',package:{url:'https://github.com/goldotto/NoteMender/releases/download/test/NoteMender-linux.tar.gz',size:123,sha256:'0'.repeat(64)}};
  const envelope=signedEnvelope(manifest,privateKey,trust.keyId);
  assert.deepEqual(verifyEnvelope(envelope,trust),manifest);
  assert.throws(()=>verifyEnvelope(signedEnvelope({...manifest,platform:'darwin-arm64'},privateKey,trust.keyId),trust),/文件类型/);
  const root=await mkdtemp(path.join(os.tmpdir(),'notemender-port-'));
  const app=createApp({analysisRoot:root,updatesOptions:{platform:'linux',arch:'x64',trust,current,fetchImpl:async url=>{
    assert.match(url,/index-linux-x64\.json$/);
    return Response.json(envelope);
  }}});
  try{
    app.listen(0,'127.0.0.1');await once(app,'listening');
    const origin='http://127.0.0.1:'+app.address().port;
    const {token,platform}=await (await fetch(origin+'/api/status')).json();
    assert.equal(platform,process.platform);
    assert.equal((await fetch(origin+'/scoredesk/')).status,200);
    const request=action=>fetch(origin+'/api/updates/'+action,{method:'POST',headers:{'X-Studio-Token':token},body:'{}'});
    const checked=await (await request('check')).json();
    assert.equal(checked.latest.manualSources[0].url,manifest.package.url);
    assert.equal((await request('download')).status,400);
  }finally{
    app.closeAllConnections();await new Promise(resolve=>app.close(resolve));
    await app.diagnostics.close();await rm(root,{recursive:true,force:true});
  }
});
