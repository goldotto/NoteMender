#!/bin/sh
set -eu
if [ "$(uname -s)" != Linux ] || [ "$(uname -m)" != x86_64 ]; then
    printf '%s\n' 'This installer requires Linux x86-64.' >&2
    exit 1
fi
case "${XDG_DATA_HOME:-}" in
    /*) base=$XDG_DATA_HOME ;;
    *) base=$HOME/.local/share ;;
esac
source=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd -P)
installed=$base/NoteMender/programs
mkdir -p -- "$installed" "$base/applications"
stage=$(mktemp -d "$installed/build-XXXXXXXX")
install_complete=no
trap 'if [ "$install_complete" != yes ]; then rm -rf -- "$stage"; fi' EXIT
trap 'exit 1' HUP INT TERM
"$source/node/bin/node" --input-type=module - "$source" "$stage" "$base" <<'JS'
import {cp,readFile,rename,unlink,symlink,writeFile} from 'node:fs/promises';
import path from 'node:path';
const [source,stage,base]=process.argv.slice(2),programs=path.dirname(stage);
const data=process.env.NOTEMENDER_DATA_ROOT||path.join(base,'NoteMender');
try{
  const {pid}=JSON.parse(await readFile(path.join(data,'runtime','updates','service.json'),'utf8'));
  if(!Number.isInteger(pid)||pid<=0)throw Error('Invalid NoteMender service record.');
  try{process.kill(pid,0);throw Error('Close the running NoteMender service before replacing it.');}
  catch(error){if(error.code!=='ESRCH')throw error;}
}catch(error){if(error.code!=='ENOENT')throw error;}
for(const entry of ['node','program','NoteMender'])
  await cp(path.join(source,entry),path.join(stage,entry),{recursive:true,verbatimSymlinks:true});
const active=path.join(programs,'current'),link=path.join(programs,'.next-'+process.pid);
const desktop=path.join(base,'applications','io.github.goldotto.NoteMender.desktop'),temp=desktop+'.'+process.pid;
const command=path.join(active,'NoteMender');
if(/[\r\n]/.test(command))throw Error('The installation path contains a newline.');
const quoted=command.replaceAll('%','%%').replace(/["`$\\]/g,'\\$&').replaceAll('\\','\\\\');
try{
  await symlink(path.basename(stage),link);
  await writeFile(temp,`[Desktop Entry]\nType=Application\nName=NoteMender\nExec="${quoted}"\nIcon=audio-x-generic\nTerminal=false\nCategories=AudioVideo;Audio;\n`,{flag:'wx'});
  await rename(temp,desktop);
  await rename(link,active);
}finally{await Promise.all([temp,link].map(file=>unlink(file).catch(()=>{})));}
JS
install_complete=yes
printf 'NoteMender: %s\n' "$installed/current/NoteMender"
