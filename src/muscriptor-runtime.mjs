import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {componentBinding} from './component-config.mjs';
import {accelerationEnv} from './compute-runtime.mjs';
import {muModel} from '../public/muscriptor-spec.mjs';
import {sha256File} from '../scripts/install-runtime.mjs';
import {sourcePath} from './platform-paths.mjs';

export async function muscriptorRuntime(root,{localOnly=false,device='auto',variant='large'}={}){
  muModel(variant);
  const binding=localOnly||variant!=='large'?null:await componentBinding(root,'muscriptor');
  const compute=await accelerationEnv(root,['mps','rocm'].includes(device)?'cpu':device);
  const home=path.join(root,'runtime','muscriptor');
  const directory=variant==='large'?(binding?.directory||home):path.join(home,'models',variant);
  let python=binding?.python||compute.python,overlay=binding?.overlay||compute.directory;
  let dependencies=binding?.dependencies||path.join(binding?.directory||home,'dependencies');
  if(device==='rocm'){
    try{python=(await readFile(path.join(home,'rocm-python-path.txt'),'utf8')).trim();}catch(error){if(error.code!=='ENOENT')throw error;python='';}
    if(!path.isAbsolute(python))throw Error('MuScriptor ROCm 需要独立的 PyTorch 环境，请参照跨平台安装说明配置解释器。');
    overlay=null;
    dependencies=path.join(home,'dependencies-rocm');
  }
  const {PYTORCH_ENABLE_MPS_FALLBACK:_disabled,...baseEnv}=compute.env;
  return {variant,home,python,directory,dependencies,overlay,device,external:Boolean(binding),
    env:{...baseEnv,PYTHONPATH:[dependencies,overlay,device==='rocm'?null:compute.env.PYTHONPATH].filter(Boolean).join(path.delimiter),HF_HUB_OFFLINE:'1',TRANSFORMERS_OFFLINE:'1',HF_HUB_DISABLE_TELEMETRY:'1'}};
}
export async function inspectMuscriptor(root,where,{deep=false,run,signal}={}){
  const spec=muModel(where.variant);
  try{
    const model=path.join(where.directory,'model.safetensors'),info=await stat(model);
    const marker=JSON.parse(await readFile(path.join(where.directory,'ready.json'),'utf8'));
    const config=JSON.parse(await readFile(path.join(where.directory,'config.json'),'utf8'));
    if(marker.variant!==spec.variant||(marker.revision!==spec.revision&&!(spec.variant==='large'&&!marker.revision))||!info.isFile()||marker.sha256!==spec.sha256||marker.packageVersion!==spec.version||info.size!==spec.size||Object.entries(spec.config).some(([k,v])=>config[k]!==v))return {ready:false,reason:spec.name+' 文件或版本不匹配，请重新安装'};
    if(deep&&await sha256File(model)!==spec.sha256)return {ready:false,reason:spec.name+' 权重校验失败'};
    signal?.throwIfAborted();
    if(run){
      const requested=['mps','rocm','cuda'].includes(where.device)?where.device:'cpu';
      const result=await run(where.python,[sourcePath(root,'scripts','muscriptor_device.py'),requested],{cwd:root,signal,env:where.env});
      if(result.code!==0)return {ready:false,reason:'MuScriptor 推理依赖不可用，请检查对应后端的 PyTorch 和 MuScriptor 环境。'};
      return {...JSON.parse(result.stdout.trim().split(/\r?\n/).at(-1)),variant:spec.variant};
    }
    return {ready:true,variant:spec.variant};
  }catch(error){if(signal?.aborted)throw error;return {ready:false,reason:error.code==='ENOENT'?spec.name+' 尚未安装':error.message};}
}
