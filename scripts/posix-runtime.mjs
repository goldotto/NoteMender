import {lstat,mkdir,mkdtemp,rename,rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {platformPaths} from '../src/platform-paths.mjs';
import {componentLocation,inspectComponent,modelSpecs} from '../src/component-discovery.mjs';
import {ensurePinnedFile,modelReuseCandidates} from './download-model.mjs';
import {runProcess} from './install-runtime.mjs';

const app=fileURLToPath(new URL('..',import.meta.url));
const {data,cache}=platformPaths(app);
const release='20261201';
const platforms={
  'darwin-arm64':['aarch64-apple-darwin','653584400c79b3c1049634c07c37cf84c4068667aa9557f3e9cf3c045cd19bce'],
  'linux-x64':['x86_64-unknown-linux-gnu','5d3be3d499b5b68b95f06e310a1d79fddaad5012b0b657f292e649bda355b749'],
};
const target=platforms[process.platform+'-'+process.arch];
const requests=new Set(['python','audio-env','audio','six']);
const id=process.argv[2];
if(!target||!requests.has(id))throw Error('当前系统／架构或组件不支持此安装方式');
const env={...process.env,PYTHONPATH:'',PYTHONNOUSERSITE:'1',PYTHONUTF8:'1',PYTHONDONTWRITEBYTECODE:'1',PIP_CACHE_DIR:path.join(cache,'pip'),TMPDIR:path.join(cache,'temp')};
const progress=(stage,value)=>console.log(JSON.stringify({stage,progress:value}));
await Promise.all([data,cache,env.TMPDIR].map(dir=>mkdir(dir,{recursive:true,mode:0o700})));

async function run(command,args,extraEnv={}){
  const result=await runProcess(command,args,{cwd:data,env:{...env,...extraEnv}});
  if(result.code!==0)throw Error(path.basename(command)+' 运行失败，请参照组件任务记录');
}

async function stageInstall(destination,install){
  try{await lstat(destination);throw Error('安装位置已有未通过检查的环境，请将该目录改名备份后重试：'+destination);}
  catch(error){if(error.code!=='ENOENT')throw error;}
  await mkdir(path.dirname(destination),{recursive:true,mode:0o700});
  const stage=await mkdtemp(destination+'-stage-');
  try{await install(stage);await rename(stage,destination);}
  finally{await rm(stage,{recursive:true,force:true});}
}

async function installPython(){
  const owned=path.join(data,'runtime','python'),python=path.join(owned,'bin','python3');
  if((await inspectComponent(data,'python',{python})).ready)return python;
  const [arch,sha256]=target,name='cpython-3.11.18+'+release+'-'+arch+'-install_only.tar.gz';
  const url='https://github.com/astral-sh/python-build-standalone/releases/download/'+release+'/'+encodeURIComponent(name);
  const tarball=path.join(cache,name);
  progress('下载并校验本机 Python 3.11',.08);
  await ensurePinnedFile({target:tarball,spec:{sha256},urls:[url],env,cwd:data});
  await stageInstall(owned,async stage=>{
    // The archive is verified against the fixed upstream digest before tar runs.
    await run('tar',['-xzf',tarball,'--strip-components=1','-C',stage]);
    const interpreter=path.join(stage,'bin','python3');
    const checked=await inspectComponent(data,'python',{python:interpreter});
    if(!checked.ready)throw Error(checked.reason);
  });
  return python;
}

async function installAudio(){
  const destination=path.join(data,'.venv'),python=path.join(destination,'bin','python');
  const where=await componentLocation(data,'audio-env');
  if((await inspectComponent(data,'audio-env',where)).ready)return;
  const base=await installPython(),linux=process.platform==='linux';
  await stageInstall(destination,async stage=>{
    await run(base,['-m','venv',stage]);
    const interpreter=path.join(stage,'bin','python');
    const pip=['-m','pip','--disable-pip-version-check','--no-input','install'];
    const suffix=linux?'+cpu':'';
    progress('安装本机 PyTorch CPU 音频环境',.24);
    await run(interpreter,[...pip,'--index-url',linux?'https://download.pytorch.org/whl/cpu':'https://pypi.org/simple','torch==2.5.1'+suffix,'torchaudio==2.5.1'+suffix]);
    await run(interpreter,[...pip,'--index-url','https://pypi.org/simple','torch==2.5.1'+suffix,'torchaudio==2.5.1'+suffix,'numpy==1.26.4','av==16.1.0','librosa==0.11.0','soundfile==0.13.1','demucs==4.0.1']);
    const probe=await inspectComponent(data,'audio-env',{python:interpreter});
    if(!probe.ready)throw Error(probe.reason);
  });
  const checked=await inspectComponent(data,'audio-env',{python});
  if(!checked.ready)throw Error(checked.reason);
}

if(id==='python')await installPython();
else{
  await installAudio();
  if(id==='audio'||id==='six'){
    const spec=(await modelSpecs(data))[id],relative=path.join('hub','checkpoints',spec.file),modelHome=path.join(data,'runtime','models');
    const official='https://dl.fbaipublicfiles.com/demucs/hybrid_transformer/'+spec.file;
    const mirror='https://hf-mirror.com/lainlives/audio-separator-models/resolve/main/'+spec.file;
    const urls=env.NOTEMENDER_DOWNLOAD_REGION==='global'?[official]:[mirror,official];
    progress('校验 Demucs 分轨权重',.77);
    await ensurePinnedFile({target:path.join(modelHome,relative),spec,candidates:await modelReuseCandidates(data,relative),urls,env,cwd:data});
    const {python}=await componentLocation(data,'audio-env');
    await run(python,[path.join(app,'scripts','separate.py'),'--prepare'],{TORCH_HOME:modelHome,NOTEMENDER_DATA_ROOT:data,JIANPU_SEPARATION_MODEL:id==='six'?'htdemucs_6s':'htdemucs'});
  }
}
progress('组件检查完成',1);
