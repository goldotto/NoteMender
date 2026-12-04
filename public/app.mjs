import {installScoreDeskHandoff} from './scoredesk-handoff.mjs';
import {installWorkspacePreview} from './workspace-preview.mjs';
import {tr,getLanguage,installI18n,onLanguageChange} from './i18n.mjs';
import {appText,timbreName} from './app-i18n.mjs';
import {adoptCandidate} from './candidate-adoption.mjs';
import {muscriptorCandidates} from './muscriptor-candidates.mjs';
import {muPitchWindows} from './muscriptor-vocal-pitch.mjs';
import {createMuSourceAnalysis,muMelodySlots,muSourceVariants,muWindowResult,distinctMuCandidates,chooseMuCandidates,isMuCandidate} from './muscriptor-pipeline.mjs';
import {MU_MODEL_IDS,MU_MODELS,MU_MODEL_KEY,defaultMuVariant,muVariantFromModel,normalizeMuPrecision} from './muscriptor-spec.mjs';
import {installMuReview,makeRepairAlternate} from './muscriptor-review-ui.mjs';
import {candidateInput,candidateMenuLabel,visibleCandidates} from './candidate-menu.mjs';
import {installUpdates} from './updates-ui.mjs';
import {installEngraving} from './engraving-ui.mjs';
import {installStaffWorkspace} from './staff-workspace.mjs';
import {captureFragment,fragmentSpan,installFragmentClipboard,pasteFragmentPitches} from './fragment-clipboard.mjs';
import {SYNTH_TIMBRES,SAMPLE_TIMBRES,timbreId} from './timbre-catalog.mjs';
import {prepareTimbre,stopTimbreVoices} from './timbres.mjs';
import {pointerBeat,placeMovedNotes,copyScoreSelection,pasteScoreSelection,moveScoreSelection} from './score-edit.mjs';
import {listBackups,saveBackup,readBackup} from './project-backups.mjs';
import {createComponentManager,applyComponentAvailability} from './components-ui.mjs';
import {installDiagnostics} from './diagnostics-ui.mjs';
import {transcriptionTempo} from './tempo-fallback.mjs';
import {ProjectAudioRestore} from './project-audio.mjs';
import {exportName,importedProjectStem,isExportPath} from './export-name.mjs';
import {splitNotesByLyrics} from './lyric-note-split.mjs';
import {SHORTCUTS,localizedShortcuts,shortcutAction,installShortcutHints,setShortcutCaption,keepNativeClipboard} from './shortcuts.mjs';
import {associatedGroup,retimeAssociated,moveAssociatedLyrics} from './linked-edit.mjs';
import {linkedPreviewSVG} from './linked-preview.mjs';
import {localizedControlHelp} from './help-content.mjs';
import {installHelp} from './help-ui.mjs';
import {readProjectFile,projectText,parseProjectText} from './project-file.mjs';
import {copyLyrics,pasteLyrics,shiftLyrics} from './lyric-clipboard.mjs';
import {lyricSegmentationCandidates,useLyricSinging,linkRawLyrics,lyricsAfterQuantization,lyricPhrase,splitLyricWord,mergeLyricWords} from './lyric-assist.mjs';
import {MU_TRACK_MODEL,isMuTrackCandidate,muTrackWindow,muTrackAnalyses,muRollEditKey,normalizeMuRollEdits,applyMuRollEdits,scoreMuInstrument} from './muscriptor-tracks.mjs';
import {installMuTracks} from './muscriptor-tracks-ui.mjs';
import {renderMuAudition,scheduleMuMidi} from './muscriptor-track-audio.mjs';
import {auditionOutput,createAuditionMatcher} from './preview-loudness.mjs';
import {candidateSchemeHelp} from './scheme-guide.mjs';
import {alignmentLanguage,textLanguage} from './lyric-language.mjs';
import {japaneseLyricLines,japaneseRomanizations} from './lyric-romaji.mjs';
import {timelineLyrics,retimeLyric} from './lyric-score.mjs';
import {lyricRanges} from './lyric-ranges.mjs';
import {scoreCursorPosition} from './score-cursor.mjs';
import {assignNoteLyrics,replaceLyricText,setNoteLyricText,selectedLyricText} from './manual-lyrics.mjs';
import {createPitchPicker} from './pitch-picker.mjs';
import {createSequenceEntry} from './sequence-entry.mjs';
import {compactInspector} from './editor-ui.mjs';
import {chooseNotes,combineSelection,continuousSelection} from './selection.mjs';
import {validSpeed,clockPosition,noteSchedule} from './play-clock.mjs';
import {createAudioPlayback,prepareAudioPlayback} from './slow-playback.mjs';
import {normalizeLyrics,matchLyrics,wordsFromSegments,stableWordsFromSegments,importLyrics,detectLyricsFormat,LyricsImportError,lyricLabels,withOrphanLyrics} from './lyrics.mjs';
import {KEYS,EDIT_STEP,keyAt,clamp,snap,uid,escapeXML,pitchName,numberPitch,validateProject,transpose,shiftAllNotes,estimateKey,quantizeNotes,scoreSVG,freeScoreSVG,midiFile,makeDemo,barLength,meterBarMarkers} from './music.mjs';
import {monoSamples,wavBytes,toDataURL,synthNote as synthVoice,renderWav,stereoWav} from './audio.mjs';
import {parseBar,parseFreeNotes,formatBar,replaceRange,expandToSong} from './note-input.mjs';
import {timeAtBeat,beatAtTime,makeTimeAnchors,quantizeTimed} from './time-map.mjs';
import {automaticSpans} from './segmentation.mjs';
import {analysisWindows,mergeAnalysisUsed,stitchNotes,chooseQuantization,modeName} from './adaptive-strategy.mjs';
import {integratePartialCandidates} from './partial-candidates.mjs';
import {replaceSectionCandidate} from './local-candidates.mjs';
import {projectFromMidiTrack} from './midi-candidate.mjs';
import {sectionSeconds,sectionBeats,validateSectionRange,shiftSelectedNotes,sectionViewport,sectionRegionBounds,sectionTickStep} from './sections.mjs';
import {copyNotes,pasteNotes,splitNoteAt} from './note-clipboard.mjs';
import {durationReviewNotes,mergeSelectedNotes,shortSamePitchRuns,mergeShortSamePitchRuns} from './manual-timing.mjs';
import {followedWaveStart} from './wave-view.mjs';
import {captureMarker,markerLoopRange,markerName,markerPoint,normalizeMarkers} from './project-markers.mjs';
import {installWorkspaceMarkers,markerEntryBeat} from './workspace-markers.mjs';
import {activeFragment,conflictText,selectedIssues,preservePrimary,signalRms,hasTrackContent,restorableAudioProject} from './candidate-tools.mjs';
import {draftScoreWindow,draftNotePosition,candidateNotationKey,draftPage,draftPageAt} from './draft-preview.mjs';
import {stitchEvidence,ownEvents,shiftEvidence,quantizationEvidence,EVIDENCE_VERSION,sourceLabel} from './recognition-evidence.mjs';
import {analysisKeys,baseEvidence,loadAnalysis,saveAnalysis} from './analysis-cache.mjs';
import {normalizeCompute,resolveCompute,computeQuery} from './compute-settings.mjs';
const updateShortcutHints=installShortcutHints(document);
installI18n();
let bass=null,drums=null,instrumental=null,analysisWarnings=[],auditWindows=[],lastAuditId=null,draftIssueLoop=false;
let stemExecution='standard:cpu:0',stemFingerprint='legacy-cpu',stemCompute=null,computeStatus=null;
const pipelineOptions=()=>({pipeline:$('recognitionProfile').value,ablation:$('recognitionAblation').value});
const joinWindowNotes=events=>{
  const decisions=job?.stitchDecisions||[];
  if($('recognitionProfile').value!=='legacy')return stitchEvidence(events,decisions);
  const joined=stitchNotes(events);
  for(const n of events)if(joined.some(q=>q.midi===n.midi&&q.start<n.start-1e-6&&q.end>=n.end-1e-6))decisions.push({kind:'连续同音合并（现版）',second:n.start,end:n.end,midi:n.midi,reason:'同音且间隔约 80 毫秒以内'});
  return joined;
};
const runtimeDiagnostics=installDiagnostics({getContext:()=>({components:componentStatus?.components,backends:computeStatus?{mode:selectedCompute().mode,basic:resolveCompute(selectedCompute(),computeStatus).basicBackend,separation:resolveCompute(selectedCompute(),computeStatus).separationBackend}:{} })});
const $=id=>document.getElementById(id),on=(id,event,fn)=>$(id).addEventListener(event,async e=>{const started=performance.now(),tracked=event==='click';if(tracked)runtimeDiagnostics.record({event:'operation.start',operation:id});try{await fn(e);if(tracked)runtimeDiagnostics.record({event:'operation.complete',operation:id,elapsedMs:performance.now()-started});}catch(err){if(err.name!=='AbortError'){runtimeDiagnostics.error(err,id);toast(err.message,true);}else runtimeDiagnostics.record({event:'operation.cancelled',operation:id});}});

const LINKED_EDIT_KEY='jianpu-linked-editing-v2';
let linkedEditing=false;
try{linkedEditing=localStorage.getItem(LINKED_EDIT_KEY)==='true';}catch{}
const linkedActive=()=>linkedEditing&&lyricsPreview===null&&!scorePending&&!transcribing;
function renderLinkedStatus(){
  for(const id of ['linkedEditing','lyricsLinkedEditing','inlineLinkedEditing'])$(id).checked=linkedEditing;
  const group=associatedGroup(project,{noteIds:[...chosenIds()],lyricIds:lyricSelection?[lyricSelection]:[]});
  const text=lyricsPreview!==null?'歌词预览尚未采用，当前独立编辑。':!linkedEditing?'独立编辑：仅修改拖动的一方。':group.lyricIds.size?`当前对应组：${group.noteIds.size} 音 · ${group.lyricIds.size} 字词，一起移动；调整长短只改一方。`:'联动已开启；关联字词与音符后，一起移动；调整长短只改一方。';
  for(const id of ['linkedGroupInfo','lyricsLinkedGroupInfo','inlineLinkedGroupInfo'])$(id).textContent=appText(text);
}
for(const id of ['linkedEditing','lyricsLinkedEditing','inlineLinkedEditing'])on(id,'change',e=>{linkedEditing=e.target.checked;try{localStorage.setItem(LINKED_EDIT_KEY,String(linkedEditing));}catch{}renderLinkedStatus();});

const COMPUTE_KEY='jianpu-compute-v1';
const MU_PRECISION_KEY='notemender-muscriptor-precision-v1';
let muModelPreference=null;
try{const saved=localStorage.getItem(MU_MODEL_KEY);if(MU_MODEL_IDS.includes(saved))muModelPreference=saved;}catch{}
try{$('muPrecision').value=normalizeMuPrecision(localStorage.getItem(MU_PRECISION_KEY));}catch{}
on('muPrecision','change',()=>{try{localStorage.setItem(MU_PRECISION_KEY,normalizeMuPrecision($('muPrecision').value));}catch{}});
try{const saved=normalizeCompute(JSON.parse(localStorage.getItem(COMPUTE_KEY)||'{}'));$('computeMode').value=saved.mode;$('computeDevice').value=saved.device;$('computeThreads').value=saved.threads;}catch{}
const muBackends={win32:'cuda',darwin:'mps',linux:'rocm'};
const muBackendKey='notemender-mu-backend';
const selectedMuBackend=()=>$('muBackend').value||'auto';
on('muBackend','change',()=>{try{localStorage.setItem(muBackendKey,selectedMuBackend());}catch{}});
function configureMuBackends(platform){
  for(const option of $('muBackend').options)if(!['auto','cpu'].includes(option.value))option.disabled=option.hidden=option.value!==muBackends[platform];
  try{const saved=localStorage.getItem(muBackendKey);if([...$('muBackend').options].some(option=>option.value===saved&&!option.disabled))$('muBackend').value=saved;}catch{}
}
const selectedCompute=()=>normalizeCompute({mode:$('computeMode').value,device:$('computeDevice').value,threads:$('computeThreads').value},computeStatus?.logicalCores||1024);
function renderCompute(){
  $('computeAdvanced').hidden=$('computeMode').value!=='performance';
  if(selectedRecognitionMode()==='muscriptor'){
    $('computeState').textContent=$('computeMode').value==='standard'
      ?tr('MuScriptor 将使用 CPU（FP32）。','MuScriptor will use the CPU (FP32).')
      :tr('MuScriptor 将尝试所选计算设备。','MuScriptor will try the selected compute device.');
    return;
  }
  if($('computeMode').value==='standard'){$('computeState').textContent=appText('当前模式使用现有 CPU 链路。');return;}
  const execution=resolveCompute(selectedCompute(),computeStatus||{}),names={'tfjs-cpu':'当前 CPU 后端','onnx-cpu':'原生 CPU','onnx-cuda':'NVIDIA 显卡'};
  $('computeState').textContent=appText(`Basic Pitch：${names[execution.basicBackend]} · 分轨：${execution.separationBackend==='cuda'?'NVIDIA 显卡':'CPU'} · CREPE：${execution.pitchBackend==='cuda'?'NVIDIA 显卡':'CPU'}${computeStatus?.gpuName?' · '+computeStatus.gpuName:''}。${execution.reasons.join('；')}`);
  if(computeStatus?.logicalCores)$('computeThreads').max=computeStatus.logicalCores;
}
async function refreshCompute(signal,force=false){
  const response=await fetch('/api/compute/status'+(force?'?refresh=1':''),{headers:{'X-Studio-Token':token},signal});
  if(!response.ok)throw Error((await response.json()).error||'加速环境检查失败');
  computeStatus=await response.json();renderCompute();return computeStatus;
}
async function prepareCompute(task){
  const settings=selectedCompute();
  if(settings.mode==='performance')try{await refreshCompute(task.controller.signal);}catch(error){if(task.cancelled)throw error;computeStatus=null;analysisWarnings.push(error.message);}
  task.execution=Object.freeze(resolveCompute(settings,computeStatus||{}));task.computeTimes={separationMs:0,tempoMs:0};
  runtimeDiagnostics.record({event:'recognition.start',backend:task.recognitionMode==='muscriptor'?'muscriptor':task.execution.basicBackend});
  $('computeTiming').textContent=appText('');renderCompute();
}
function showComputeTimes(task){
  const backend=task.recognitionMode==='muscriptor'?'MuScriptor':task.execution?.basicBackend;
  runtimeDiagnostics.record({event:'recognition.complete',elapsedMs:performance.now()-task.started,backend});
  const computations=auditWindows.filter(w=>!w.cacheHit).flatMap(w=>w.compute?.records||[]),inference=computations.reduce((sum,x)=>sum+(x.inferenceMs||0),0),load=computations.reduce((sum,x)=>sum+(x.loadMs||0),0);
  task.computeTimes={...task.computeTimes,inferenceMs:inference,modelLoadMs:load,otherMs:Math.max(0,performance.now()-task.started-(task.computeTimes.separationMs||0)-(task.computeTimes.tempoMs||0)-(task.computeTimes.lyricsMs||0)-(task.computeTimes.singingMs||0)-inference-load),totalMs:performance.now()-task.started};
  const devices=[...new Set(auditWindows.map(w=>w.compute?.backend||w.parameters?.execution?.basicBackend).filter(Boolean))];
  const separationDevice=task.separationCompute?.device;
  if(separationDevice)$('computeState').textContent=appText(`本次识别后端：${devices.join('／')||backend} · 分轨：${separationDevice==='cuda'?'NVIDIA 显卡':'CPU'}${task.separationCompute.spectralDevice==='cpu'&&separationDevice==='cuda'?'（频谱变换使用 CPU）':''}。${task.separationCompute.fallbacks?.join('；')||''}`);
  $('computeTiming').textContent=appText(`本次 ${devices.join('／')||backend||'CPU'} · 总计 ${(task.computeTimes.totalMs/1000).toFixed(1)} 秒 · 分轨 ${(task.computeTimes.separationMs/1000).toFixed(1)} 秒 · 节拍 ${(task.computeTimes.tempoMs/1000).toFixed(1)} 秒${computations.length?` · 模型加载 ${(load/1000).toFixed(1)} 秒 · 推理 ${(inference/1000).toFixed(1)} 秒 · 其他处理 ${(task.computeTimes.otherMs/1000).toFixed(1)} 秒`:''}${task.computeTimes.lyricsMs?' · 歌词 '+(task.computeTimes.lyricsMs/1000).toFixed(1)+' 秒':''}${task.computeTimes.singingMs?' · 人声精细分音 '+(task.computeTimes.singingMs/1000).toFixed(1)+' 秒':''}${task.muRuns?.length?' · MuScriptor '+task.muRuns.map(r=>trackName(r.source)+' '+r.device+'/'+r.precision+(r.cacheHit?'（缓存）':'')).join('、'):''} · ${auditWindows.filter(w=>w.cacheHit).length} 个窗口命中缓存`);
}
for(const id of ['computeMode','computeDevice','computeThreads'])on(id,'change',async()=>{localStorage.setItem(COMPUTE_KEY,JSON.stringify(selectedCompute()));renderCompute();if(!job&&$('computeMode').value==='performance')await refreshCompute();});
on('computeThreads','input',()=>{try{localStorage.setItem(COMPUTE_KEY,JSON.stringify(selectedCompute()));}catch{}});
on('refreshCompute','click',async()=>{if(job){toast('当前任务完成后再刷新环境；设置已保留供下一次任务使用。');return;}await refreshCompute(undefined,true);});
renderCompute();
compactInspector();
let sequenceEntry=null,pitchPickers=[],sequenceNodes=[],sequenceAudioSerial=0,pitchPreviewSerial=0;
const refreshEntryTools=()=>{for(const picker of pitchPickers)picker.refresh();sequenceEntry?.refresh();};
const confirmEntryDiscard=async()=>{
  const saved=project;
  if(!await (sequenceEntry?.confirmDiscard()??true))return false;
  requireUnchangedProject(saved);
  return true;
};
function stopSequenceAudio(){sequenceAudioSerial++;for(const node of sequenceNodes)try{node.stop();}catch{}sequenceNodes=[];}
async function previewPitch(midi){if(midi===null)return;const serial=++pitchPreviewSerial;await ensureContext();await prepareScoreTimbre([midi]);if(serial!==pitchPreviewSerial)return;synthNote(ctx,ctx.destination,midi,ctx.currentTime+.01,.5,Number($('volume').value)*.3);}
const noteMeasureContext=document.createElement('canvas').getContext('2d');noteMeasureContext.font='600 20px Georgia';
let formattedPreview=null,staffWorkspace=null,fragmentClipboard=null,workspaceBarMarkers=[],showWorkspaceBarMarkers=true;
const workspaceBarToolsEnabled=false;
const isBarredWorkspace=()=>workspaceBarToolsEnabled&&project.layout==='barred';
let componentStatus=null,componentManager=null;
let project=makeDemo(),selected=null,undo=[],redo=[],original=null,vocals=null,other=null,token='',worker=null,job=null,dirty=false,toastTimer,importedMidi=null,importedMidiName='',lastRaw=null,lastAudit=null,localDraft=null,localDraftBase=null,localDraftRange=null,localDraftLabel='本机候选',localDraftSections=[],localDraftVariants=[],selectedDraftVariants=new Map(),draftComparisonProject=null,draftNewSong=false,draftShouldPersist=false,pendingDraftSaved=false,pendingDraftMemory=null,pendingDraftMeta=null;
let ctx,playing=false,playStarting=false,mainPlaybackSerial=0,playPosition=0,playStarted=0,playOrigin=0,playEnd=0,playNodes=[],timer=null;
let fragmentPreviewSerial=0,fragmentPreviewTimer,fragmentPreviewNodes=[];
let sourceRevision=0,playingNoteId=null;
let barLoop=null;
let noteLoop=null;
let markerLoop=null,workspaceMarkers=null;
const markerEndpoints={a:'',b:''};
let scorePending=false,transcribing=false,loadedAudioName='',tempoCache=null;
let scoreZoom=8,scorePixelZoom=180,scoreBeatsPerRow=8,selectedGap=null,noteDrag=null,suppressScoreClick=false,lastScoreWidth=0;
let zoomFrame=null;
const zoomSliderBeats=value=>Math.max(1,Math.min(16,snap(16*2**(-4*Number(value)/1000),EDIT_STEP)));
const beatsZoomSlider=beats=>Math.round(Math.log2(16/beats)*250);
let selectedIds=new Set(),marqueeDrag=null,cursorDrag=null,marqueeMode=false,selectedSectionId=null,sectionDrag=null,sectionViewStart=0,sectionViewSeconds=0;
let scoreClipboard=null,lyricClipboard=null,clipboardKind='notes',selectedLyricIds=new Set(),lyricAnchor=null;
let noteClipboard=null,selectionAnchor=null,pendingMerge=null,marqueeFrame=null;
let playbackSpeed=validSpeed(localStorage.getItem('jianpu-playback-speed')||1),mainClock=null,lyricsOpen=false,lyricSelection=null,lyricsPreview=null,lyricsTask=null,lyricDrag=null,lyricPopupOpen=false,lyricLinking=false; 
const chosenIds=()=>new Set(selectedIds.size?selectedIds:selected?[selected]:[]);
const selectionSnapshot=()=>({selected,ids:[...selectedIds],gap:selectedGap,anchor:selectionAnchor});
const historySnapshot=()=>({audio:captureAudioState(),project:structuredClone(project),selection:selectionSnapshot(),lyricSelection,lyricIds:[...selectedLyricIds],lyricsPreview:lyricsPreview===null?null:structuredClone(lyricsPreview)});
let waveZoom=1,waveViewStart=0,audioUnloaded=localStorage.getItem('jianpu-audio-unloaded')==='true';
let draftPreviewRange=null,draftPreviewPage=0,draftRecognitionMode=null,draftCacheProbe=null;
let draftBeatsPerRow=8,draftPlayback=null,draftPlaybackSerial=0,draftFollow=true;
let draftSelectedNoteId=null,draftSeekPosition=null,draftAuditionRange=null;
let audioResources=[],resourceBuffers=new Map(),instrumentContext=null,singingReady=false;
const PENDING_DRAFT_KEY='jianpu-studio-pending-candidate-v1';
let pendingDraftError='',restoringDraft=false;
try{const saved=localStorage.getItem('jianpu-studio-v1');if(saved)project=validateProject(JSON.parse(saved));}catch{}
function toast(message,error=false){message=appText(message);if(error)runtimeDiagnostics.error(message,'notification');$('toast').textContent=appText(message);$('toast').className=error?'error':'';$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,error?8500:4200);}
function persist(){try{localStorage.setItem('jianpu-studio-v1',JSON.stringify(project));$('saveState').textContent=appText('已自动保存到此浏览器');dirty=false;}catch{$('saveState').textContent=appText('自动保存失败，请保存工程');dirty=true;}}
async function backupProject(){
  await saveBackup(localStorage,project,async(snapshot,at)=>{
    const name=exportName('备份-'+at.replace(/[:.]/g,'-')+'-'+snapshot.title,'json');
    const response=await fetch('/api/export-file?name='+encodeURIComponent(name),{method:'POST',headers:{'X-Studio-Token':token,'Content-Type':'application/json'},body:projectText(snapshot)});
    const result=await response.json();if(!response.ok)throw Error(result.error||'本机备份失败；候选仍保留');
    if(!isExportPath(result.url))throw Error('备份地址无效');return result.url;
  });
}
function updatePendingDraftBar(){
  for(const id of ['discardCandidate','discardDialogCandidate'])$(id).disabled=!(localDraft||pendingDraftMeta)||restoringDraft||Boolean(job)||Boolean(lyricsTask);
  $('resumeCandidate').disabled=restoringDraft||Boolean(job)||Boolean(lyricsTask);
  $('resumeCandidate').textContent=appText(restoringDraft?'正在恢复…':pendingDraftError?'重试恢复候选':'继续查看候选');
  $('pendingCandidateBar').hidden=!pendingDraftMeta||$('localDraftDialog').open;
  if(pendingDraftMeta)$('pendingCandidateStatus').textContent=appText(pendingDraftError?`恢复未完成：${pendingDraftError}。原恢复记录已保留，可重试。`:`${pendingDraftMeta.title} · ${pendingDraftMeta.notes} 音 · ${pendingDraftSaved?'已在本机保存，关闭页面后可恢复':'仅当前页面暂存，请勿刷新'}`);
}
let draftMuEdits=new Map();
function capturePendingDraft(){
  return {version:1,createdAt:pendingDraftMeta?.createdAt||Date.now(),draft:{...localDraft,alternates:undefined},base:{...localDraftBase,alternates:undefined},comparison:draftComparisonProject,newSong:draftNewSong,sections:localDraftSections,variants:localDraftVariants,selected:[...selectedDraftVariants],label:localDraftLabel,recognitionMode:draftRecognitionMode,summary:$('localDraftSummary').textContent,sectionSummary:$('localDraftSections').textContent,auditId:lastAuditId,muRollEdits:[...draftMuEdits].map(([key,edits])=>[key,[...edits]])};
}
function savePendingDraft(){
  if(!draftShouldPersist||!localDraft)return;
  const snapshot=capturePendingDraft();pendingDraftMemory=snapshot;pendingDraftError='';
  pendingDraftMeta={createdAt:snapshot.createdAt,title:localDraft.title,notes:localDraft.notes.length};
  try{localStorage.setItem(PENDING_DRAFT_KEY,JSON.stringify(snapshot));pendingDraftSaved=true;}
  catch{pendingDraftSaved=false;savePendingOnDisk(snapshot).catch(error=>{if(pendingDraftMemory===snapshot)toast('候选仅当前页面暂存：'+error.message,true);});}
  updatePendingDraftBar();
}
async function savePendingOnDisk(snapshot){
  const response=await fetch('/api/export-file?name='+encodeURIComponent('候选-'+crypto.randomUUID()+'.json'),{method:'POST',headers:{'X-Studio-Token':token,'Content-Type':'application/json'},body:JSON.stringify(snapshot)});
  const result=await response.json();if(!response.ok)throw Error(result.error||'本机保存失败');
  if(!isExportPath(result.url))throw Error('候选地址无效');
  if(pendingDraftMemory!==snapshot)return;
  localStorage.setItem(PENDING_DRAFT_KEY,JSON.stringify({version:1,url:result.url}));pendingDraftSaved=true;updatePendingDraftBar();
}
async function readPendingSnapshot(value){
  if(!value?.url)return value;
  if(!isExportPath(value.url))throw Error('候选地址无效');
  const response=await fetch(value.url,{signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('本机候选文件暂不可读取');return response.json();
}
function preparePendingDraft(snapshot){
  if(!snapshot||snapshot.version!==1||!Array.isArray(snapshot.sections)||!snapshot.sections.length)throw Error('暂存候选已损坏');
  const draft=validateProject({...snapshot.draft,sections:snapshot.sections,alternates:snapshot.variants??snapshot.draft?.alternates});
  const base=validateProject({...snapshot.base,alternates:snapshot.variants??snapshot.base?.alternates}),comparison=validateProject(snapshot.comparison);
  if(snapshot.selected!==undefined&&(!Array.isArray(snapshot.selected)||snapshot.selected.some(pair=>!Array.isArray(pair)||pair.length!==2||pair.some(x=>typeof x!=='string'))))throw Error('暂存候选选择已损坏');
  const variants=draft.alternates||[],selected=new Map(snapshot.selected||[]);
  for(const [section,id] of selected)if(!draft.sections.some(s=>s.id===section)||(id!=='primary'&&!variants.some(v=>v.id===id&&v.sectionId===section)))throw Error('暂存候选选择已失效');
  return {draft,base,comparison,variants,sections:draft.sections,selected};
}
function loadPendingDraft(snapshot){
  // Validate every part before touching the live candidate or its recovery entry.
  const checked=preparePendingDraft(snapshot);
  draftRecognitionMode=['traditional','muscriptor'].includes(snapshot.recognitionMode)?snapshot.recognitionMode:null;
  localDraft=checked.draft;localDraftBase=checked.base;draftComparisonProject=checked.comparison;
  draftNewSong=Boolean(snapshot.newSong);draftShouldPersist=true;localDraftSections=checked.sections;localDraftVariants=checked.variants;
  draftMuEdits=new Map();
  for(const pair of Array.isArray(snapshot.muRollEdits)?snapshot.muRollEdits:[]){
    if(!Array.isArray(pair)||typeof pair[0]!=='string'||pair[0].length>500)continue;
    const edits=normalizeMuRollEdits(pair[1]);if(edits.size)draftMuEdits.set(pair[0],edits);
  }
  selectedDraftVariants=checked.selected;localDraftLabel=String(snapshot.label||'本机候选');lastAudit=snapshot.audit||null;lastAuditId=snapshot.auditId||null;pendingDraftError='';
  $('localDraftSummary').textContent=appText(String(snapshot.summary||'已恢复候选谱。'));$('localDraftSections').textContent=String(snapshot.sectionSummary||'');
  $('draftSectionSelect').replaceChildren(...localDraftSections.map(s=>new Option(s.name,s.id)));
  pendingDraftMemory=snapshot;pendingDraftMeta={createdAt:snapshot.createdAt||Date.now(),title:localDraft.title,notes:localDraft.notes.length};
  renderDraftSection(localDraftSections[0]);if(token&&!audioUnloaded)restoreResources(restorableAudioProject(project,localDraft));updatePendingDraftBar();
}
async function restorePendingCandidate(){
  if(restoringDraft)throw Error('正在恢复候选，请稍候');
  const memory=pendingDraftMemory;
  let saved;restoringDraft=true;
  try{
    saved=localStorage.getItem(PENDING_DRAFT_KEY);
    if(!memory&&!saved)return false;
    const snapshot=memory||await readPendingSnapshot(JSON.parse(saved));
    // A newer candidate, deletion or analysis must win over this delayed read.
    if(pendingDraftMemory!==memory||localStorage.getItem(PENDING_DRAFT_KEY)!==saved||job||lyricsTask)return false;
    loadPendingDraft(snapshot);pendingDraftSaved=Boolean(saved);return true;
  }catch(error){
    if(pendingDraftMemory===memory&&(!saved||localStorage.getItem(PENDING_DRAFT_KEY)===saved)){
      pendingDraftError=error.name==='TimeoutError'?'读取超时':String(error.message||'读取失败');
      pendingDraftMeta??={title:'待恢复候选',notes:0};
      runtimeDiagnostics.error(error,'candidate.restore');
    }
    return false;
  }finally{restoringDraft=false;updatePendingDraftBar();}
}
function clearPendingDraft(){
  draftMuEdits.clear();
  try{localStorage.removeItem(PENDING_DRAFT_KEY);}catch{}
  pendingDraftMemory=null;pendingDraftMeta=null;pendingDraftSaved=false;pendingDraftError='';updatePendingDraftBar();
}
function discardCurrentCandidate(confirmed=false){
  if(job||lyricsTask)throw Error('请先取消正在运行的分析');
  if(!localDraft&&!pendingDraftMeta)return;
  if(!confirmed)return requestCleanup('删除候选谱','删除浏览器中尚未采用的候选谱？正式谱与原音保留，本机已保存的文件不会删除。',()=>discardCurrentCandidate(true));
  stopDraftPlayback();draftShouldPersist=false;clearPendingDraft();
  localDraft=null;localDraftBase=null;localDraftRange=null;draftPreviewRange=null;draftPreviewPage=0;draftRecognitionMode=null;draftSelectedNoteId=null;draftSeekPosition=null;draftAuditionRange=null;localDraftSections=[];localDraftVariants=[];selectedDraftVariants.clear();draftComparisonProject=null;draftNewSong=false;draftIssueLoop=false;
  $('localDraftScore').replaceChildren();if($('localDraftDialog').open)$('localDraftDialog').close();render();toast('当前候选已删除。');
}
let pendingCleanup=null;
function requestCleanup(title,message,action,label='确认清除'){pendingCleanup=action;$('cleanupConfirm').textContent=appText(label);$('cleanupTitle').textContent=appText(title);$('cleanupMessage').textContent=appText(message);$('cleanupDialog').showModal();}
on('cleanupConfirm','click',()=>{const action=pendingCleanup;pendingCleanup=null;$('cleanupDialog').close();action?.();});
on('cleanupCancel','click',()=>$('cleanupDialog').close());
$('cleanupDialog').addEventListener('close',()=>pendingCleanup=null);
for(const id of ['discardCandidate','discardDialogCandidate'])on(id,'click',()=>discardCurrentCandidate());
function unloadCurrentAudio(confirmed=false){
  if(job||lyricsTask)throw Error('请先取消正在运行的分析');if(!original)return;
  if(!confirmed)return requestCleanup('卸载当前音频','卸载当前原音与分离音轨？音符、歌词及候选谱保留，可重新导入音频；不会删除电脑上的文件。',()=>unloadCurrentAudio(true));
  stopDraftPlayback();stopPlayback();audioRestorer.invalidate();
  original=vocals=other=bass=drums=instrumental=null;loadedAudioName='';resourceBuffers.clear();instrumentContext=null;sourceRevision++;tempoCache=null;waveZoom=1;waveViewStart=0;sectionViewStart=0;scorePending=false;stemCompute=null;
  audioUnloaded=true;localStorage.setItem('jianpu-audio-unloaded','true');commit({...project,audioResources:[]});audioResources=[];$('audioFile').value='';$('playMode').value='synth';syncAudioUI();
  if(localDraftRange)$('playDraftOriginal').disabled=true;for(const id of ['playDraftStem','playDraftDrums'])$(id).disabled=true;
  toast('音频已卸载，谱子和歌词仍可编辑。');
}
on('unloadAudio','click',()=>unloadCurrentAudio());
on('resumeCandidate','click',async()=>{
  if(!localDraft&&!await restorePendingCandidate())return;
  if(lastAuditId)try{const r=await fetch('/api/analysis/audits/'+lastAuditId,{headers:{'X-Studio-Token':token}});if(r.ok)lastAudit=await r.json();}catch{}openDraftDialog();renderDraftIssues(localDraftSections[0]);
});
on('backupsBtn','click',()=>{const items=listBackups(localStorage);if(!items.length)throw Error('还没有可恢复的替换前备份');$('backupSelect').replaceChildren(...items.map((x,i)=>new Option(`${new Date(x.at).toLocaleString()} · ${x.project?.title||x.title} · ${x.project?.notes.length??x.notes} 音`,i)));$('backupSelect').value=String(items.length-1);$('backupDialog').showModal();});
function requireUnchangedProject(before){if(project!==before||job||lyricsTask)throw Error('读取期间工程或任务已改变；本次未覆盖，请重试');}
on('restoreBackup','click',async()=>{
  let before=project;
  const decision=await confirmEntryDiscard();if(!decision)return;
  if(decision.project===project)before=project;requireUnchangedProject(before);
  const items=listBackups(localStorage),item=items[Number($('backupSelect').value)];
  const restored=validateProject(await readBackup(item,async url=>{if(!isExportPath(url))throw Error('备份地址无效');const response=await fetch(url);if(!response.ok)throw Error('本机备份文件缺失，请重新打开已保存的工程');return parseProjectText(await response.text());}));
  requireUnchangedProject(before);
  await backupProject();requireUnchangedProject(before);scorePending=false;lyricsPreview=null;lyricSelection=null;
  $('playMode').value='synth';commit(restored,{resetLyrics:true});$('backupDialog').close();await restoreResources(restored);toast('已恢复工程备份；缺失的原音可重新导入关联。');
});
function commit(next,{keepPlayback=false,resetLyrics=false,markersOnly=false}={}){
  const checked=markersOnly?{...project,markers:normalizeMarkers(next.markers)}:validateProject(resetLyrics?next:withOrphanLyrics(project,next));
  const resume=keepPlayback&&playing;
  if(!markersOnly)stopPlayback(!keepPlayback);
  undo.push(historySnapshot());if(undo.length>80)undo.shift();redo=[];project=checked;
  if(markersOnly){persist();render();return;}
  selectedGap=null;if(!project.notes.some(n=>n.id===selected))selected=null;selectedIds=new Set([...selectedIds].filter(id=>project.notes.some(n=>n.id===id)));if(!project.sections?.some(s=>s.id===selectedSectionId))selectedSectionId=null;persist();render();if(resume)play({continueLoop:true}).catch(err=>toast(err.message,true));}
function updateNote(changes,{linkedMove=changes.start!==undefined&&changes.duration===undefined}={}){
  const n=currentNote();if(!n)return;let next=project;
  if(linkedActive()&&linkedMove){
    const start=changes.start??n.start,duration=changes.duration??n.duration;
    next=retimeAssociated(project,{kind:'note',id:n.id,start,end:start+duration,maxSeconds:original?.duration||3600}).project;
  }
  commit({...next,notes:next.notes.map(x=>x.id===n.id?{...x,...changes,reviewStatus:'reviewed'}:x)},{keepPlayback:true});
}
const currentNote=()=>project.notes.find(n=>n.id===selected);
const scoreSecond=beat=>timeAtBeat(project,beat)-project.offset;
const scoreBeat=seconds=>beatAtTime(project,seconds+project.offset);
const totalSeconds=()=>{
  if($('playMode').value==='original'&&original)return Math.max(1,original.duration-(scorePending?0:project.offset));
  return Math.max(1,scoreSecond((project.notes.at(-1)?.start||0)+(project.notes.at(-1)?.duration||0)));
};
const timeText=t=>`${String(Math.floor(Math.max(0,t)/60)).padStart(2,'0')}:${String(Math.floor(Math.max(0,t)%60)).padStart(2,'0')}`;
const stem=name=>String(name||'').replace(/\.[^.]+$/,'').trim().toLowerCase();
const diagnosticTime=t=>`${timeText(t)}.${String(Math.floor(Math.max(0,t)*100)%100).padStart(2,'0')}`;

function markerBounds(){
  const mode=$('playMode').value,end=totalSeconds();
  if(mode==='synth')return project.notes.some(n=>n.midi!==null)?{start:0,end}:null;
  if(!original)return null;
  return {start:Math.max(0,-project.offset),end:Math.min(end,original.duration-project.offset)};
}
function selectedMarkerRange(){
  return markerLoopRange((project.markers||[]).map(marker=>({id:marker.id,...markerPoint(project,marker)})),markerEndpoints.a,markerEndpoints.b,markerBounds());
}
function canLocateMarker(point){return !scorePending&&!transcribing&&point.second>=-1e-8&&point.second<=totalSeconds()+1e-8;}
function markerEditingBlocked(){return scorePending||transcribing||Boolean(job)||Boolean(lyricsTask);}
function updateMarkerControls(){workspaceMarkers?.render();drawWaveMarkers();}
function deactivateMarkerLoop(){
  if(!markerLoop)return;
  markerLoop=null;
  updateMarkerControls();
}
function checkMarkerLoop(){
  if(!markerLoop)return;
  const next=selectedMarkerRange();
  if(next.error||Math.abs(next.start-markerLoop.start)>1e-8||Math.abs(next.end-markerLoop.end)>1e-8){
    markerLoop=null;
    if(playing||playStarting)stopPlayback(false);
    return true;
  }
  return false;
}
function saveMarkers(markers){
  commit({...project,markers},{markersOnly:true});
}
function captureMarkerPosition(anchor){
  const position=captureMarker(project,anchor,playing?mainPosition():playPosition);
  if(position===null)toast(tr('当前位置超出标记范围。','The current position is outside the marker range.','現在の位置はマーカーの範囲外です。'),true);
  return position;
}
function addWorkspaceMarker(){
  if(markerEditingBlocked())return;
  const anchor=original||project.sourceName||project.audioResources?.some(r=>r.source==='original')?'audio':'score';
  const position=captureMarkerPosition(anchor);
  if(position===null)return;
  saveMarkers([...(project.markers||[]),{id:uid(),name:'',anchor,position}]);
  toast(tr('已加标记','Marker added','マーカーを追加しました'));
}
function editWorkspaceMarker(id,action,value){
  if(markerEditingBlocked())return;
  const markers=project.markers||[],marker=markers.find(item=>item.id===id);
  if(!marker)return;
  if(action==='remove'){saveMarkers(markers.filter(item=>item!==marker));return;}
  const next=action==='rename'?{...marker,name:markerName(value)}:{...marker,position:captureMarkerPosition(marker.anchor)};
  if(next.position===null||next.name===marker.name&&next.position===marker.position){workspaceMarkers.render();return;}
  saveMarkers(markers.map(item=>item===marker?next:item));
}
function locateWorkspaceMarker(id,{write=false}={}){
  const marker=project.markers?.find(item=>item.id===id);
  if(!marker||scorePending||transcribing||write&&markerEditingBlocked())return;
  const point=markerPoint(project,marker),locatable=canLocateMarker(point);
  if(!write&&!locatable){
    toast(tr('这个位置超出当前播放时间轴。','Outside the current playback timeline.','現在の再生タイムラインの範囲外です。'),true);
    return;
  }
  if(locatable){
    seekTo(point.second,!write&&(playing||playStarting));
    if(original&&point.audioSecond>=0&&point.audioSecond<=original.duration&&(point.audioSecond<waveViewStart||point.audioSecond>waveViewStart+waveWindow())){
      const window=waveWindow();
      waveViewStart=clamp(point.audioSecond-window/2,0,original.duration-window);drawWave();
    }
  }
  if(write){
    const beat=markerEntryBeat(point.beat);
    if(beat===null)return;
    if(!locatable)stopPlayback(false);
    lyricLinking=false;clearLyricSelection();
    selectGap(beat);
    toast(tr('已设为写入拍位','Entry beat set','入力位置を設定しました'));
  }
  if(staffWorkspace?.active){staffWorkspace.focusBeat(point.beat);return;}
  $('score').querySelector('[data-workspace-marker="'+id+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function setMarkerEndpoint(key,id){
  if(markerEditingBlocked())return;
  if(markerLoop)stopPlayback(false);
  markerLoop=null;markerEndpoints[key]=id;
  render();
}
async function toggleWorkspaceMarkerLoop(){
  if(markerEditingBlocked())return;
  if(markerLoop){
    stopPlayback(false);deactivateMarkerLoop();return;
  }
  const range=selectedMarkerRange();
  if(range.error)return;
  stopPlayback(false);barLoop=noteLoop=null;$('loop').checked=false;
  markerLoop=range;
  seekTo(range.start,false);
  updateMarkerControls();
  try{await play({continueLoop:true});}catch(error){deactivateMarkerLoop();toast(error.message,true);}
}
function drawWaveMarkers(){
  if(!workspaceMarkers)return;
  const waiting=scorePending||transcribing;
  workspaceMarkers.drawWave(original&&!waiting?workspaceMarkers.points():[],waveViewStart,original?waveWindow():1,waiting||!original?null:markerLoop,project.offset);
}

function render(){
  checkMarkerLoop();
  $('unloadAudio').disabled=!original||Boolean(job)||Boolean(lyricsTask);
  for(const id of ['discardCandidate','discardDialogCandidate'])$(id).disabled=!localDraft||Boolean(job)||Boolean(lyricsTask);
  const waiting=scorePending||transcribing;
  $('score').hidden=waiting;$('scorePlaceholder').hidden=!waiting;
  $('showPreviousScore').hidden=transcribing||!scorePending;
  $('scorePlaceholderTitle').textContent=appText(transcribing?'正在生成新简谱':`已导入 ${loadedAudioName||'新音频'}`);
  $('scorePlaceholderDetail').textContent=appText(transcribing?'正在运行本机声学分析；完成后显示可编辑初稿。':'旧谱已收起。点击“生成简谱”开始识别，或查看上一份谱子。');
  const viewport=$('scoreViewport'),style=getComputedStyle(viewport),available=Math.max(320,viewport.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight));
  scoreBeatsPerRow=scoreZoom;
  scorePixelZoom=(available-84)/scoreBeatsPerRow;lastScoreWidth=viewport.clientWidth;
  const scoreView=lyricViewProject();
  const showNumbered=!waiting&&!staffWorkspace?.active;
  const audioMarkers=workspaceBarMarkers.map(mark=>({...mark,beat:beatAtTime(project,mark.second)}));
  const lastNote=scoreView.notes.at(-1);
  const manualMarkers=workspaceMarkers?.points()||[];
  const barMarkers=workspaceBarToolsEnabled&&showWorkspaceBarMarkers&&!audioMarkers.length&&lastNote?meterBarMarkers(scoreView,lastNote.start+lastNote.duration):audioMarkers;
  $('score').innerHTML=!showNumbered?'':isBarredWorkspace()?scoreSVG(scoreView,{selected,barMarkers:audioMarkers,manualMarkers,flats:$('flats').checked}):freeScoreSVG(scoreView,{compactHeader:true,barMarkers,manualMarkers,selectedLyric:lyricSelection,selected,selectedIds:[...selectedIds],selectedGap,flats:$('flats').checked,zoom:scorePixelZoom,beatsPerRow:scoreBeatsPerRow,measureText:s=>noteMeasureContext.measureText(s).width});
  if(showNumbered){const svg=$('score').querySelector('svg');svg?.insertAdjacentHTML('beforeend','<g id="scorePlaybackCursor" aria-hidden="true" pointer-events="none"><line stroke="#c15139" stroke-width="1.8" vector-effect="non-scaling-stroke"/><path fill="#c15139"/></g>');if(!isBarredWorkspace())$('score').insertAdjacentHTML('beforeend','<div id="marqueeBox" hidden></div>');}
  $('clearSelection').disabled=!selected&&!selectedIds.size&&selectedGap===null;
  $('copyNotes').disabled=waiting||Boolean(job)||(!selected&&!selectedIds.size);$('pasteNotes').disabled=waiting||Boolean(job)||!noteClipboard;
  $('clipboardSummary').textContent=appText(noteClipboard?`已复制 ${noteClipboard.notes.length} 音 · 跨 ${+noteClipboard.span.toFixed(4)} 拍`:'尚未复制音符');
  $('zoomControl').hidden=waiting||isBarredWorkspace();$('scoreZoom').value=String(beatsZoomSlider(scoreZoom));$('scoreBeatsInput').value=String(scoreZoom);
  playingNoteId=null;
  $('title').value=scorePending?(loadedAudioName.replace(/\.[^.]+$/,'')||'新歌曲'):project.title;$('key').value=project.key;$('meter').value=project.meter;$('layoutMode').value=isBarredWorkspace()?'barred':'free';if(isBarredWorkspace())$('barTools').open=true;$('offset').value=scorePending?0:project.offset;
  $('noteCount').textContent=waiting?'—':project.notes.filter(n=>n.midi!==null).length;$('uncertainCount').textContent=waiting?'—':project.notes.filter(n=>n.reviewStatus!=='reviewed').length;$('engineLabel').textContent=waiting?tr('等待新简谱','Waiting for a new score'):project.engine;
  $('undo').disabled=waiting||!undo.length||Boolean(job);$('redo').disabled=waiting||!redo.length||Boolean(job);$('backupsBtn').disabled=Boolean(job);
  $('transcribe').disabled=!original||Boolean(job)||Boolean(missingRecognitionComponent(selectedRecognitionMode()));$('requantize').disabled=!lastRaw||Boolean(job);renderEditor();updateTime();$('lyricAssist').disabled=Boolean(job)||Boolean(lyricsTask);
  $('play').disabled=transcribing;
  $('alignmentStatus').textContent=appText(waiting?'生成后可调整':`${project.timeAnchors?.length||2} 个对齐点；当前播放位置约第 ${Math.max(0,scoreBeat(playPosition)).toFixed(2)} 拍。`);
  for(const id of ['exportBtn','addNote','addRest','insertPitch','insertStart','insertDuration','nextUncertain','title','key','meter','layoutMode','offset','transposeBtn','globalPitchStep','globalPitchDown','globalPitchUp','barNumber','barAtPlayhead','loadBar','loopBar','barInput','freeStart','freeAtPlayhead','freeAtSelection','freeInput','freeApply'])$(id).disabled=waiting;
  renderSections();renderTimingReview();renderSelectionTools();renderLyrics();formattedPreview?.refresh();staffWorkspace?.refresh();
  workspaceMarkers?.render(manualMarkers);drawWaveMarkers();
}
function timingCandidates(){return durationReviewNotes(project,{shortSeconds:Number($('reviewShortSeconds').value),longSeconds:Number($('reviewLongSeconds').value),kind:$('durationReviewKind').value});}
function renderTimingReview(){
  const waiting=scorePending||transcribing||Boolean(job);let matches=[];
  try{matches=timingCandidates();$('durationReviewSummary').textContent=appText(waiting?'显示简谱后可按时长定位':`符合条件 ${matches.length} 音；这是查找条件，不是错误判定。`);}
  catch(error){$('durationReviewSummary').textContent=appText(error.message);}
  for(const id of ['durationPrevious','durationNext'])$(id).disabled=waiting||!matches.length;
  $('loopSelection').disabled=waiting||(!selected&&!selectedIds.size);
  $('cutAtPlayhead').disabled=waiting||!project.notes.length;
  $('batchMerge').disabled=waiting||!continuousSelection(project.notes,chosenIds());
  let groups=[];try{groups=shortSamePitchRuns(project,Number($('reviewShortSeconds').value));}catch{}
  $('durationSelectAll').disabled=waiting||!matches.length;
  $('durationMergeShort').disabled=waiting||!groups.length;
  $('durationMergeSummary').textContent=appText(`可合并 ${groups.length} 组相邻同音短片段。仅合并连续短音，不填空拍；整批可一次撤销。`);
}
function locateDurationNote(direction){
  const matches=timingCandidates();if(!matches.length)return;
  const current=currentNote(),beat=current?.start??scoreBeat(playPosition),index=matches.findIndex(n=>n.id===selected);
  const next=index>=0?matches[(index+direction+matches.length)%matches.length]:direction>0?(matches.find(n=>n.start>=beat)||matches[0]):([...matches].reverse().find(n=>n.start<=beat)||matches.at(-1));
  barLoop=null;selectNote(next.id);seekTo(scoreSecond(next.start),false);
  $('score').querySelector(`[data-note="${next.id}"]`)?.scrollIntoView({block:'nearest'});
  toast(`${next.type==='short'?'短音':'长音'} ${next.seconds.toFixed(3)} 秒；可循环试听后调整。`);
}
async function loopSelection(){
  const notes=project.notes.filter(n=>selectedIds.size?selectedIds.has(n.id):n.id===selected);if(!notes.length)throw Error('请先选择要试听的音符');
  deactivateMarkerLoop();
  barLoop={start:Math.max(0,scoreSecond(notes[0].start)-.35),end:Math.min(totalSeconds(),scoreSecond(notes.at(-1).start+notes.at(-1).duration)+.35)};
  $('loop').checked=false;seekTo(barLoop.start,false);await play({continueLoop:true});
}
function cutAtPlayhead(){
  if(job||scorePending||transcribing)return;
  const seconds=playing?mainPosition():playPosition,beat=snap(scoreBeat(seconds),EDIT_STEP);
  const n=currentNote()||project.notes.find(n=>beat>n.start&&beat<n.start+n.duration);if(!n)throw Error('请将播放位置移到要切开的音符内部');
  const result=splitNoteAt(project,n.id,beat);commit(result.project,{keepPlayback:true});selectNote(result.id);toast('已在播放位置切成两个音符，可撤销。');
}
function renderSections(){
  const waiting=scorePending||transcribing,sections=waiting?[]:project.sections||[];
  $('sectionTrackEmpty').hidden=Boolean(original);
  $('sectionTrack').hidden=!original;$('sectionEditor').hidden=!selectedSectionId||waiting||!original;
  $('sectionList').innerHTML=waiting?tr('<p class="hint">新简谱生成后显示区块。</p>','<p class="hint">Sections appear after the new score is generated.</p>'):sections.map(s=>{const {from,to}=sectionSeconds(project,s),beats=sectionBeats(project,s),count=project.notes.filter(n=>n.start>=beats.start&&n.start<beats.end).length,used=[...new Set((s.analysisUsed||[]).map(x=>modeName[x.mode]||x.mode))].join('／');return `<div class="section-row${s.id===selectedSectionId?' active':''}"><button data-section="${escapeXML(s.id)}"><b>${escapeXML(s.name)}</b><span>${timeText(from)}–${timeText(to)} · ${count} ${tr('音','notes')}${used?' · '+escapeXML(used):''}</span></button><button data-local-regenerate="${escapeXML(s.id)}" ${original&&!job?'':'disabled'}>${tr('重识别','Re-transcribe')}</button>${project.alternates?.some(a=>a.sectionId===s.id)?`<button data-alternate="${escapeXML(s.id)}">${tr('备选','Alternatives')}</button>`:''}</div>`;}).join('')||tr('<p class="hint">在上方波形拖出范围，即可建立区块。</p>','<p class="hint">Drag a range in the waveform above to create a section.</p>');
  $('expandTimeline').disabled=Boolean(job)||waiting||project.offset<=.01;
  $('applyBar').disabled=Boolean(job)||waiting;
  if(selectedSectionId){const s=sections.find(x=>x.id===selectedSectionId);if(s){const {from,to}=sectionSeconds(project,s);$('sectionName').value=s.name;$('sectionKind').value=s.kind;$('sectionSource').value=s.source;$('sectionAnalysis').value=s.analysisMode||'auto';$('sectionAnalysisStatus').textContent=appText(s.analysisUsed?.length?`上次识别：${[...new Set(s.analysisUsed.map(x=>modeName[x.mode]||x.mode))].join('／')}。改变策略后请点“本机重识别”。`:'新建或旧版区块，尚无策略记录。');$('sectionStart').value=from.toFixed(3);$('sectionEnd').value=to.toFixed(3);}}
  drawSectionTrack();
}
function renderEditor(){const n=(scorePending||transcribing)?null:currentNote(),batch=selectedIds.size>0;$('batchEditor').hidden=!batch;$('singleEditor').hidden=batch;$('selectionEmpty').hidden=Boolean(n)||selectedGap===null;$('noteEditor').hidden=!n;if(batch){const notes=project.notes.filter(x=>selectedIds.has(x.id)),from=Math.min(...notes.map(x=>x.start)),to=Math.max(...notes.map(x=>x.start+x.duration));$('batchSummary').textContent=appText(`已选 ${notes.length} 个音符 · 第 ${+(from+1).toFixed(4)}–${+(to+1).toFixed(4)} 拍`);return;}if(!n){if(selectedGap!==null)$('selectionEmpty').innerHTML=tr(`<div>＋</div>第 ${+(selectedGap+1).toFixed(4)} 拍是空白<br><small>已填入上方起始拍；选择音高和时长后点“插入音符”。</small>`,`<div>＋</div>Beat ${+(selectedGap+1).toFixed(4)} is empty<br><small>Start position is filled above. Choose pitch and duration, then Insert note.</small>`,`<div>＋</div>第${+(selectedGap+1).toFixed(4)}拍は空白です<br><small>開始拍は上に入力済みです。ピッチと長さを選び、「音符を挿入」をクリックしてください。</small>`);return;}
  $('sectionKey').value=keyAt(project,n.start);const p=numberPitch(n.midi,keyAt(project,n.start),$('flats').checked);$('notePreview').textContent=p.accidental+p.digit+(p.octave>0?'̇'.repeat(p.octave):p.octave<0?'̣'.repeat(-p.octave):'');
  $('selectedIndex').textContent=`${project.notes.indexOf(n)+1} / ${project.notes.length}`;$('notePitch').value=n.midi===null?'rest':n.midi;$('noteStart').value=n.start+1;$('noteDuration').value=n.duration;$('noteDurationSeconds').value=+(timeAtBeat(project,n.start+n.duration)-timeAtBeat(project,n.start)).toFixed(3);$('noteLyric').value=selectedLyricText(lyricViewProject(),n.id);
  $('confidence').textContent=appText(n.reviewStatus==='reviewed'?'✓ 已人工校对':'● 待校对 · 请对照原音');
  $('splitNote').disabled=Boolean(job)||n.duration<EDIT_STEP*2;$('splitAt').disabled=Boolean(job)||n.duration<EDIT_STEP*2;$('splitAtPlayhead').disabled=$('splitAt').disabled;$('splitAtMiddle').disabled=$('splitAt').disabled;$('mergeNote').disabled=Boolean(job)||project.notes.indexOf(n)===project.notes.length-1;$('durationDown').disabled=Boolean(job)||n.duration<=EDIT_STEP;$('durationUp').disabled=Boolean(job)||n.duration>=128;refreshEntryTools();
}
function clearSelection(){lyricLinking=false;clearLyricSelection();closeLyricPopup();selected=null;selectedGap=null;selectedIds.clear();render();}
function selectNote(id){if(!lyricLinking)clearLyricSelection();closeLyricPopup();selectionAnchor=id;selectedIds.clear();selected=id;selectedGap=null;render();const n=currentNote();if(n){$('freeStart').value=n.start+1;$('pasteStart').value=n.start+n.duration+1;$('splitAt').value=n.start+Math.max(EDIT_STEP,snap(n.duration/2,EDIT_STEP))+1;$('barNumber').value=Math.floor(n.start/barLength(project.meter))+1;if(isBarredWorkspace())loadBarInput();}fragmentClipboard?.refresh();}
function selectGap(beat){if(!lyricLinking)clearLyricSelection();selectedIds.clear();selected=null;
  const target=snap(beat,EDIT_STEP);
  selectedGap=project.notes.some(n=>n.start<=target&&target<n.start+n.duration)?null:target;
  $('insertStart').value=target+1;$('pasteStart').value=target+1;$('freeStart').value=target+1;
  const next=project.notes.find(n=>n.start>target+1e-6),room=(next?.start??target+1)-target;$('insertDuration').value=Math.max(EDIT_STEP,Math.min(1,snap(room,EDIT_STEP)));closeLyricPopup();if(!lyricsOpen)openSingleNoteEntry();render();}
function moveSelection(delta){const i=project.notes.findIndex(n=>n.id===selected),n=project.notes[clamp(i+delta,0,project.notes.length-1)];if(n){selectNote(n.id);$('score').querySelector(`[data-note="${n.id}"]`)?.scrollIntoView({block:'nearest',behavior:'smooth'});}}
async function download(data,name,type){const response=await fetch('/api/export-file?name='+encodeURIComponent(name),{method:'POST',headers:{'Content-Type':'application/octet-stream','X-Studio-Token':token},body:new Blob([data],{type})}),result=await response.json();if(!response.ok)throw Error(result.error||'导出保存失败');const a=document.createElement('a');a.href=result.url;a.download=result.filename;a.textContent='打开刚导出的文件';a.className='text-btn';a.target='_blank';a.rel='noopener';const location=$('exportLocation');if(location){location.replaceChildren(document.createTextNode('已保存到应用 exports 文件夹。 '),a);}const trigger=document.createElement('a');trigger.href=result.url;trigger.download=result.filename;trigger.hidden=true;document.body.appendChild(trigger);trigger.click();trigger.remove();toast('已保存：exports/'+result.filename);}
const filename=ext=>exportName(project.title,ext);
const PROJECT_NAMES_KEY='jianpu-project-save-names-v1';
let projectSaveNames={};
try{const names=JSON.parse(localStorage.getItem(PROJECT_NAMES_KEY)||'{}');if(names&&typeof names==='object'&&!Array.isArray(names))projectSaveNames=names;}catch{}
function rememberProjectName(title,name){
  projectSaveNames={...projectSaveNames,[title]:name};
  projectSaveNames=Object.fromEntries(Object.entries(projectSaveNames).slice(-30));
  try{localStorage.setItem(PROJECT_NAMES_KEY,JSON.stringify(projectSaveNames));}catch{}
}
function previewProjectName(){
  const raw=$('projectSaveName').value;
  $('projectSavePreview').textContent='文件名：'+exportName(raw,'json');
  $('projectSaveConfirm').disabled=!raw.trim();
}
function saveProject(){
  const remembered=Object.hasOwn(projectSaveNames,project.title)?projectSaveNames[project.title]:null;
  $('projectSaveName').value=typeof remembered==='string'?remembered:importedProjectStem(project.title);
  previewProjectName();
  if(!$('projectSaveDialog').open)$('projectSaveDialog').showModal();
  $('projectSaveName').focus();$('projectSaveName').select();
}
async function confirmProjectSave(){
  if(!$('projectSaveName').value.trim())return;
  const name=exportName($('projectSaveName').value,'json'),text=projectText(project),title=project.title;
  $('projectSaveConfirm').disabled=true;
  try{await download(text,name,'application/json');rememberProjectName(title,name.replace(/\.json$/i,''));if(projectText(project)===text)dirty=false;$('projectSaveDialog').close();}
  finally{previewProjectName();}
}
on('projectSaveName','input',previewProjectName);
on('projectSaveForm','submit',async e=>{e.preventDefault();await confirmProjectSave();});
on('projectSaveCancel','click',()=>$('projectSaveDialog').close());

function setBusy(value,label=''){
  $('progressArea').hidden=!value;for(const id of ['alignmentBeat','alignmentSecond','alignAtPlayhead','addAlignment','removeAlignment','sectionKey','setSectionKey','removeSectionKey','autoSeparate','recognitionTraditional','recognitionMu','muModel','muPrecision','recognitionProfile','recognitionAblation','audioFile','engine','rangeStart','rangeEnd','minMidi','instrumentMinMidi','instrumentQuantize','maxMidi','strategy','quantize','key','meter','layoutMode','title','offset','transposeBtn','globalPitchStep','globalPitchDown','globalPitchUp','newBtn','demoBtn','openProject','importMidi','separate','addNote','addRest','insertPitch','insertStart','insertDuration','copyNotes','pasteNotes','pasteStart','pasteMode','pasteAtPlayhead','notePitch','noteStart','noteDuration','noteDurationSeconds','durationDown','durationUp','noteLyric','pitchDown','pitchUp','splitNote','splitAt','splitAtPlayhead','splitAtMiddle','mergeNote','deleteNote','markReviewed','barNumber','barAtPlayhead','loadBar','loopBar','barInput','applyBar','freeStart','freeAtPlayhead','freeAtSelection','freeInput','freeApply','expandTimeline','saveSection','sectionAnalysis','deleteSection','regenerateSection'])$(id).disabled=value;
  if(!value)$('separate').disabled=!original||!window.separationReady;
  $('progressLabel').textContent=appText(label);$('progressBar').style.width='0%';render();
}
function progress(p,label){$('progressBar').style.width=`${clamp(p,0,1)*100}%`;$('progressLabel').textContent=appText(label);}
function cancelJob(){if(!job)return;job.controller?.abort();worker?.terminate();worker=null;job.cancelled=true;if(job.separationId)api('separation/cancel',{id:job.separationId}).catch(()=>{});job.reject?.(new DOMException('已取消','AbortError'));job=null;transcribing=false;setBusy(false);toast(pendingDraftMeta?'已取消；已完成的候选可从顶部恢复。':'已取消；现有乐谱保持不变。');}
async function api(route,body,signal){const request=()=>fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json','X-Studio-Token':token},body:JSON.stringify(body),signal});let response=await request();if(response.status===403){const fresh=await fetch('/api/status',{cache:'no-store'});if(fresh.ok){const status=await fresh.json();token=status.token;response=await request();}}const value=await response.json();if(!response.ok)throw Error(value.error||'服务请求失败');return value;}
let playbackChoiceRevision=0;
async function loadAudio(file){if(lyricsTask)throw Error('请等待歌词分析结束或先取消');if(job)return;if(!file)return;if(!await confirmEntryDiscard())return;const choiceAtLoad=playbackChoiceRevision;audioRestorer.invalidate();if(file.size>120*1024*1024)throw Error('音频不能超过 120 MB，请先剪辑或压缩。');stopPlayback();toast('正在解码音频…');ctx ||= new AudioContext();let buffer;
  try{buffer=await ctx.decodeAudioData(await file.arrayBuffer());}catch{
    toast('浏览器不支持该编码，正在本机转换音频…');
    const status=await(await fetch('/api/status')).json();token=status.token;
    const response=await fetch('/api/decode',{method:'POST',headers:{'X-Studio-Token':token,'Content-Type':'application/octet-stream'},body:file});
    if(!response.ok)throw Error((await response.json()).error||'本地音频转换失败');
    buffer=await ctx.decodeAudioData(await response.arrayBuffer());
  }
  if(buffer.duration>600)throw Error('目前单曲最长 10 分钟，请先剪辑音频。');if(buffer.duration<.1)throw Error('音频太短');
  const stem=name=>String(name||'').replace(/\.[^.]+$/,'').trim().toLocaleLowerCase();
  const newAudio=stem(loadedAudioName||project.sourceName)!==stem(file.name);
  const newSong=Boolean(project.notes.length)&&stem(project.sourceName)!==stem(file.name);
  if(newAudio&&choiceAtLoad===playbackChoiceRevision)$('playMode').value='synth';
  if(newSong){lyricsPreview=null;lyricSelection=null;}audioResources=newSong?[]:(project.audioResources||[]);resourceBuffers.clear();instrumentContext=null;original=buffer;audioUnloaded=false;localStorage.removeItem('jianpu-audio-unloaded');stemExecution='standard:cpu:0';stemFingerprint='legacy-cpu';stemCompute=null;vocals=null;other=null;bass=null;drums=null;instrumental=null;loadedAudioName=file.name;sourceRevision++;waveZoom=1;waveViewStart=0;sectionViewStart=0;tempoCache=null;lastAudit=null;if(newSong)scorePending=newSong;selected=null;
  $('separationState').textContent=appText(window.separationReady?'本地 Demucs 已就绪，新音频尚未分轨。':'分轨未安装。');$('computeTiming').textContent=appText('');renderCompute();
  $('rangeStart').value=0;$('rangeEnd').value=buffer.duration.toFixed(2);$('audioInfo').textContent=`${file.name} · ${timeText(buffer.duration)} · ${buffer.numberOfChannels} 声道`;$('waveLabel').textContent=file.name;$('separate').disabled=!window.separationReady;
  if(!newSong)project.sourceName=file.name;formattedPreview?.audioChanged();persist();render();drawWave();toast(newSong?'新音频已导入，旧谱已收起。点击“生成简谱”。':'音频已导入，可与当前谱面对照。');
}
const waveWindow=()=>original?Math.min(original.duration,Math.max(1,original.duration/waveZoom)):1;
const waveZoomFactor=value=>2**(7*Number(value)/1000);
const waveTime=t=>`${timeText(t)}.${Math.floor((t%1)*10)}`;
function drawWave(){
  const canvas=$('waveform'),w=Math.max(100,canvas.clientWidth||600),h=Math.max(80,canvas.clientHeight||120),dpr=devicePixelRatio||1;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const c=canvas.getContext('2d');c.scale(dpr,dpr);c.clearRect(0,0,w,h);c.fillStyle='#f0f4ed';c.fillRect(0,0,w,h);
  for(const id of ['waveZoom','wavePan','wavePrev','waveAtPlayhead','waveNext'])$(id).disabled=!original;
  if(!original){c.strokeStyle='#cbd7c4';c.setLineDash([2,5]);c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h/2);c.stroke();$('waveZoomLabel').textContent=appText('导入原音后可放大');$('waveRangeLabel').textContent=appText('');drawWaveMarkers();return;}
  const visible=waveWindow(),travel=Math.max(0,original.duration-visible);waveViewStart=clamp(waveViewStart,0,travel);
  $('waveZoom').value=String(Math.round(Math.log2(waveZoom)*1000/7));$('wavePan').value=String(travel?Math.round(waveViewStart/travel*1000):0);$('wavePan').disabled=travel<.001;
  $('waveZoomLabel').textContent=appText(waveZoom<1.01?'整曲':`×${waveZoom.toFixed(1)}`);$('waveRangeLabel').textContent=appText(`${waveTime(waveViewStart)}–${waveTime(waveViewStart+visible)}`);
  const data=original.getChannelData(0),rate=original.sampleRate,center=(h+12)/2;
  c.fillStyle='#83aa84';for(let x=0;x<w;x+=2){const from=Math.floor((waveViewStart+x/w*visible)*rate),to=Math.min(data.length,Math.ceil((waveViewStart+(x+2)/w*visible)*rate)),stride=Math.max(1,Math.floor((to-from)/24));let peak=0;for(let i=from;i<to;i+=stride)peak=Math.max(peak,Math.abs(data[i]||0));const height=Math.max(2,peak*(h-24));c.fillRect(x,center-height/2,2,height);}
  const tick=[.5,1,2,5,10,20,30,60,120].find(value=>visible/value<=9)||120;
  c.font='10px sans-serif';for(let second=Math.ceil(waveViewStart/tick)*tick;second<waveViewStart+visible;second+=tick){const x=(second-waveViewStart)/visible*w;c.strokeStyle='#5d7d6e55';c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();c.fillStyle='#506d58';c.fillText(waveTime(second),x+3,11);}
  c.strokeStyle='#527698';c.fillStyle='#2c5275';c.setLineDash([3,2]);
  let lastLabel=-Infinity;
  for(const {second,number} of workspaceBarMarkers){
    if(second<waveViewStart||second>=waveViewStart+visible)continue;
    const x=(second-waveViewStart)/visible*w;
    c.beginPath();c.moveTo(x,16);c.lineTo(x,h);c.stroke();
    if(x-lastLabel>=32){c.fillText('§'+number,x+2,25);lastLabel=x;}
  }
  c.setLineDash([]);
  drawWaveMarkers();drawWavePointer();
}
function drawWavePointer(){
  if(!original){$('playhead').hidden=true;return;}
  const second=playPosition+(scorePending?0:project.offset),visible=waveWindow();
  if(playing&&waveZoom>1.01&&(second<waveViewStart||second>=waveViewStart+visible)){const next=followedWaveStart(waveViewStart,visible,second,original.duration);if(Math.abs(next-waveViewStart)>.01){waveViewStart=next;drawWave();return;}}
  const position=(second-waveViewStart)/visible;$('playhead').style.left=`${position*100}%`;$('playhead').hidden=position<0||position>1;
}
on('waveZoom','input',e=>{if(!original)return;const oldWindow=waveWindow(),second=playPosition+(scorePending?0:project.offset),anchor=second>=waveViewStart&&second<=waveViewStart+oldWindow?second:waveViewStart+oldWindow/2,relative=(anchor-waveViewStart)/oldWindow;waveZoom=waveZoomFactor(e.target.value);const visible=waveWindow();waveViewStart=clamp(anchor-relative*visible,0,Math.max(0,original.duration-visible));drawWave();});
on('wavePan','input',e=>{if(!original)return;waveViewStart=Math.max(0,original.duration-waveWindow())*Number(e.target.value)/1000;drawWave();});
for(const [id,direction] of [['wavePrev',-1],['waveNext',1]])on(id,'click',()=>{if(!original)return;waveViewStart=clamp(waveViewStart+direction*waveWindow()*.8,0,Math.max(0,original.duration-waveWindow()));drawWave();});
on('waveAtPlayhead','click',()=>{if(!original)return;const visible=waveWindow(),second=playPosition+(scorePending?0:project.offset);waveViewStart=clamp(second-visible/2,0,Math.max(0,original.duration-visible));drawWave();});
on('waveform','click',e=>{if(!original)return;const box=e.target.getBoundingClientRect(),second=waveViewStart+clamp((e.clientX-box.left)/box.width,0,1)*waveWindow();seekTo(second-(scorePending?0:project.offset));});
function selectSection(id,{focus=true}={}){
  selectedSectionId=id;
  const section=project.sections?.find(s=>s.id===id);
  if(focus&&original&&section&&sectionViewSeconds>0){
    const {from,to}=sectionSeconds(project,section);
    if(to-from>sectionViewSeconds)sectionViewSeconds=[20,40,80,160].find(n=>n>=to-from)||0;
    const view=sectionViewport(original.duration,sectionViewSeconds,sectionViewStart);
    if(from<view.start||to>view.end)sectionViewStart=sectionViewport(original.duration,sectionViewSeconds,(from+to-view.seconds)/2).start;
  }
  renderSections();
}
function sectionPointerSecond(e){const box=$('sectionTrack').getBoundingClientRect(),view=sectionViewport(original?.duration,sectionViewSeconds,sectionViewStart);return clamp(view.start+(e.clientX-box.left)/Math.max(1,box.width)*view.seconds,0,original?.duration||0);}
function drawSectionTrack(){
  const wrap=$('sectionTrack'),canvas=$('sectionWave'),view=sectionViewport(original?.duration,sectionViewSeconds,sectionViewStart);
  $('sectionWindow').disabled=!original;$('sectionWindow').value=sectionViewSeconds?String(sectionViewSeconds):'all';
  $('sectionPrev').disabled=!original||view.full||view.start<=0;$('sectionNext').disabled=!original||view.full||view.end>=original.duration;
  $('sectionAtPlayhead').disabled=!original;
  if(!original||wrap.hidden)return;sectionViewStart=view.start;
  const w=Math.max(300,wrap.clientWidth),h=110,dpr=devicePixelRatio||1;canvas.width=Math.round(w*dpr);canvas.height=h*dpr;const c=canvas.getContext('2d');c.scale(dpr,dpr);c.fillStyle='#f4f8f2';c.fillRect(0,0,w,h);
  const data=original.getChannelData(0),rate=original.sampleRate;
  for(let x=0;x<w;x+=2){const from=Math.floor((view.start+x/w*view.seconds)*rate),to=Math.min(data.length,Math.floor((view.start+(x+2)/w*view.seconds)*rate)),stride=Math.max(1,Math.floor((to-from)/18));let peak=0;for(let i=from;i<to;i+=stride)peak=Math.max(peak,Math.abs(data[i]||0));c.fillStyle='#8dae99';c.fillRect(x,56-peak*42,1,Math.max(2,peak*84));}
  const tick=sectionTickStep(view.seconds,w);c.strokeStyle='#d2e0d4';c.fillStyle='#627b69';c.font='11px sans-serif';for(let t=Math.ceil(view.start/tick)*tick;t<view.end;t+=tick){const x=(t-view.start)/view.seconds*w;c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();c.fillText(timeText(t),x+3,13);}
  $('sectionRegions').innerHTML=(scorePending||transcribing?[]:project.sections||[]).map(s=>{const {from,to}=sectionSeconds(project,s),bounds=sectionRegionBounds(from,to,view);if(!bounds)return '';return `<div class="section-region${s.id===selectedSectionId?' active':''}" data-section-block="${escapeXML(s.id)}" style="left:${bounds.left}%;width:${bounds.width}%" title="${escapeXML(s.name)} · ${timeText(from)}–${timeText(to)}">${bounds.startHandle?'<span class="region-handle" data-section-handle="start"></span>':''}<b>${escapeXML(s.name)}</b>${bounds.endHandle?'<span class="region-handle" data-section-handle="end"></span>':''}</div>`;}).join('');
  $('sectionWindowLabel').textContent=appText(`${view.full?'整曲 · ':''}${timeText(view.start)}–${timeText(view.end)}`);drawSectionPointer();
}
function drawSectionPointer(){if(!original)return;const view=sectionViewport(original.duration,sectionViewSeconds,sectionViewStart),second=playPosition+(scorePending?0:project.offset),position=(second-view.start)/Math.max(.001,view.seconds);$('sectionPointer').style.left=`${position*100}%`;$('sectionPointer').hidden=position<0||position>1;}

function saveSectionFromEditor(){const old=project.sections?.find(s=>s.id===selectedSectionId);if(!old)return;const audioStart=Number($('sectionStart').value),audioEnd=Number($('sectionEnd').value);if(audioEnd>original.duration+.001)throw Error('区块结束秒数超出原音');validateSectionRange(project.sections,{audioStart,audioEnd},old.id);commit({...project,sections:project.sections.map(s=>s.id===old.id?{...s,audioStart,audioEnd,name:$('sectionName').value.trim()||'未命名区块',kind:$('sectionKind').value,source:$('sectionSource').value,analysisMode:$('sectionAnalysis').value,analysisUsed:audioStart!==s.audioStart||audioEnd!==s.audioEnd||$('sectionSource').value!==s.source||$('sectionAnalysis').value!==s.analysisMode?[]:s.analysisUsed}:s)});}
on('sectionWindow','change',e=>{sectionViewSeconds=e.target.value==='all'?0:Number(e.target.value);sectionViewStart=sectionViewport(original?.duration,sectionViewSeconds,sectionViewStart).start;drawSectionTrack();});
on('sectionPrev','click',()=>{const view=sectionViewport(original?.duration,sectionViewSeconds,sectionViewStart);sectionViewStart=sectionViewport(original?.duration,sectionViewSeconds,view.start-view.seconds*.8).start;drawSectionTrack();});
on('sectionNext','click',()=>{const view=sectionViewport(original?.duration,sectionViewSeconds,sectionViewStart);sectionViewStart=sectionViewport(original?.duration,sectionViewSeconds,view.start+view.seconds*.8).start;drawSectionTrack();});
on('sectionAtPlayhead','click',()=>{if(!original)return;const view=sectionViewport(original.duration,sectionViewSeconds,sectionViewStart);sectionViewStart=sectionViewport(original.duration,sectionViewSeconds,playPosition+(scorePending?0:project.offset)-view.seconds/2).start;drawSectionTrack();});
on('saveSection','click',saveSectionFromEditor);
on('locateSection','click',()=>{const s=project.sections?.find(x=>x.id===selectedSectionId);if(s)seekTo(sectionSeconds(project,s).from-project.offset,false);});
on('regenerateSection','click',()=>{const s=project.sections?.find(x=>x.id===selectedSectionId);if(s)return regenerateLocalSection(s);});
on('deleteSection','click',()=>{if(!selectedSectionId)return;const id=selectedSectionId;selectedSectionId=null;commit({...project,sections:project.sections.filter(s=>s.id!==id),alternates:(project.alternates||[]).filter(a=>a.sectionId!==id)});toast('区块标记及备选已删除；正式音符与原音保留，可撤销。');});
$('sectionTrack').addEventListener('pointerdown',e=>{if(!original||job||scorePending||e.button!==0)return;const block=e.target.closest('[data-section-block]'),id=block?.dataset.sectionBlock,edge=e.target.closest('[data-section-handle]')?.dataset.sectionHandle,second=sectionPointerSecond(e);if(id){selectSection(id,{focus:false});if(!edge)return;const section=project.sections.find(s=>s.id===id);sectionDrag={mode:edge,id,start:section.audioStart,end:section.audioEnd,current:second};}else{sectionDrag={mode:'create',start:second,current:second};$('sectionSelection').hidden=false;}e.preventDefault();$('sectionTrack').setPointerCapture(e.pointerId);});
$('sectionTrack').addEventListener('pointermove',e=>{if(!sectionDrag)return;sectionDrag.current=sectionPointerSecond(e);const d=sectionDrag,from=d.mode==='end'?d.start:d.mode==='start'?Math.min(d.current,d.end):Math.min(d.start,d.current),to=d.mode==='start'?d.end:d.mode==='end'?Math.max(d.current,d.start):Math.max(d.start,d.current),view=sectionViewport(original.duration,sectionViewSeconds,sectionViewStart),left=(from-view.start)/view.seconds*100,width=(to-from)/view.seconds*100;Object.assign($('sectionSelection').style,{left:left+'%',width:width+'%'});$('sectionSelection').hidden=false;});
$('sectionTrack').addEventListener('pointerup',()=>{const d=sectionDrag;if(!d)return;sectionDrag=null;$('sectionSelection').hidden=true;const audioStart=+(d.mode==='end'?d.start:d.mode==='start'?Math.min(d.current,d.end):Math.min(d.start,d.current)).toFixed(3),audioEnd=+(d.mode==='start'?d.end:d.mode==='end'?Math.max(d.current,d.start):Math.max(d.start,d.current)).toFixed(3);try{validateSectionRange(project.sections,{audioStart,audioEnd},d.id);if(d.mode==='create'){const id=uid();selectedSectionId=id;commit({...project,sections:[...project.sections,{id,name:`自选区块 ${project.sections.length+1}`,kind:'other',source:'original',audioStart,audioEnd,analysisMode:'auto',analysisUsed:[]}]});}else commit({...project,sections:project.sections.map(s=>s.id===d.id?{...s,audioStart,audioEnd,analysisUsed:[]}:s)});}catch(err){renderSections();toast(err.message,true);}});
$('sectionTrack').addEventListener('pointercancel',()=>{sectionDrag=null;$('sectionSelection').hidden=true;});
function closeWorker(){worker?.terminate();worker=null;}
async function runWorker(samples,engine,options,task){return new Promise((resolve,reject)=>{task.reject=reject;worker ||= new Worker('/vendor/worker.js',{type:'module'});worker.onmessage=({data})=>{if(data.type==='progress')progress((task.workerBase||0)+(task.workerScale||1)*data.value,task.workerLabel?`${task.workerLabel} · ${data.stage}`:data.stage);else if(data.type==='error'){closeWorker();reject(Error(data.message));}else{task.reject=null;resolve(data);}};worker.onerror=e=>{closeWorker();reject(Error('转录引擎加载失败：'+e.message));};worker.postMessage({samples,engine,options:{...options,execution:task.execution,token}},[samples.buffer]);});}
async function separateForTask(task){
  const full=true,execution=task.execution||resolveCompute({}),identity=execution.mode+':'+execution.separationBackend+':'+execution.threads;if(vocals&&other&&stemExecution===identity){task.sourceFingerprint=stemFingerprint;task.separationCompute=stemCompute;return;}const separatedAt=performance.now();if(!window.separationReady)throw Error('稳定生成需要先安装本机 Demucs；也可取消分轨后转录独奏或器乐。');
  progress(.01,'本机 Demucs 分离人声');const audio=await stereoWav(original);if(task.cancelled)throw new DOMException('已取消','AbortError');
  const r=await fetch('/api/separation/start?'+computeQuery({...execution,device:execution.separationBackend})+(full?'&full=1':''),{method:'POST',headers:{'Content-Type':'audio/wav','X-Studio-Token':token},body:audio,signal:task.controller.signal}),info=await r.json();if(!r.ok)throw Error(info.error||'无法开始人声分离');task.separationId=info.id;
  while(!task.cancelled){await new Promise(resolve=>setTimeout(resolve,1200));const response=await fetch('/api/separation/job/'+info.id+'?end='+original.duration,{headers:{'X-Studio-Token':token},signal:task.controller.signal}),s=await response.json();progress(s.progress||.1,s.message||'本机正在分离音轨');if(s.state==='failed')throw Error(s.error||'音轨分离失败');if(s.state==='done'){
    task.computeTimes.separationMs+=performance.now()-separatedAt;task.sourceFingerprint=s.compute?.fingerprint||execution.mode+':'+(s.compute?.device||execution.separationBackend);stemExecution=identity;stemFingerprint=task.sourceFingerprint;
    task.separationCompute=s.compute;stemCompute=s.compute;audioResources=mergeResources(audioResources,s.resources||[]);task.audioResources=audioResources;
    if(s.compute?.fallbacks?.length)analysisWarnings.push(...s.compute.fallbacks);
    ctx ||= new AudioContext();const buffers=await Promise.all(['audio','other'].map(async name=>{const r=await fetch('/api/separation/'+name+'/'+info.id,{headers:{'X-Studio-Token':token},signal:task.controller.signal});if(!r.ok)throw Error('读取分离音轨失败：'+name);return ctx.decodeAudioData(await r.arrayBuffer());}));
    [vocals,other]=buffers;$('separationState').textContent=appText(full?'✓ 已保留人声、贝斯、鼓和其他器乐，可比较不同旋律来源。':'✓ 已分离人声与器乐轨。');return;
  }}
  throw new DOMException('已取消','AbortError');
}
async function tempoForTask(task){
  if(tempoCache?.revision===sourceRevision)return tempoCache;
  progress(.03,'本机测量节拍');const samples=await monoSamples(original,0,original.duration);if(task.cancelled)throw new DOMException('已取消','AbortError');
  const response=await fetch('/api/tempo',{method:'POST',headers:{'X-Studio-Token':token,'Content-Type':'audio/wav'},body:wavBytes(samples),signal:task.controller.signal});
  if(!response.ok)throw Error('本机测速度失败。');
  const result=await response.json();if(!Number.isFinite(result.bpm)||result.bpm<30||result.bpm>300)throw Error('本机速度结果无效');tempoCache={revision:sourceRevision,bpm:result.bpm,beats:Array.isArray(result.beats)?result.beats:[]};return tempoCache;
}
function ownedWindow(events,clipStart,from,to,decisions=[]){return ownEvents(events,clipStart,from,to,{legacy:$('recognitionProfile').value==='legacy',windowId:`${from}-${to}`,decisions});}
async function analyseWindow(window,source,options,engine,task,label){
  let contextual=instrumentContext?.source===source?instrumentContext:null;if(!contextual&&source!=='original'&&!({vocals,other,bass,drums,instrumental})[source]){const resource=audioResources.filter(r=>r.source===source&&r.audioStart<=window.from&&r.audioEnd>=window.to).sort((a,b)=>(a.audioEnd-a.audioStart)-(b.audioEnd-b.audioStart))[0];if(resource)contextual={source,buffer:await resourceBuffer(resource,task.controller.signal),audioStart:resource.audioStart,fingerprint:resource.id};}
  const chosen=contextual?.buffer||({vocals,other,bass,drums,instrumental,original})[source],usedSource=chosen?source:'original';
  const audio=chosen||original,origin=contextual?.audioStart||0,clipStart=Math.max(origin,window.from-.4),clipEnd=Math.min(origin+audio.duration,window.to+.4),samples=await monoSamples(audio,clipStart-origin,clipEnd-origin);
  task.workerLabel=label;const workerEngine=engine==='auto'?'adaptive':engine==='basic'&&source==='other'?'instrumental':engine;
  const parameters={...pipelineOptions(),...options,source:usedSource,execution:task.execution,sourceFingerprint:usedSource==='original'?'original':contextual?.fingerprint||task.sourceFingerprint||stemFingerprint},started=performance.now();let keys=await analysisKeys(samples,workerEngine,parameters);let rawEvidence=null,combinedHit=false;
  try{rawEvidence=await loadAnalysis(keys.combined,token,task.controller.signal);combinedHit=Boolean(rawEvidence);if(!rawEvidence&&keys.combined!==keys.base)rawEvidence=await loadAnalysis(keys.base,token,task.controller.signal);}catch(error){if(task.cancelled)throw error;analysisWarnings.push(error.message);}
  let externalEvidence=null;
  if(['pyin','crepe'].includes(parameters.pipeline)&&rawEvidence?.externalEngine!==parameters.pipeline){
    progress(task.workerBase||0,`${label} · ${parameters.pipeline} 实验音高分析`);
    const r=await fetch(`/api/analysis/pitch?engine=${parameters.pipeline}&minMidi=${parameters.minMidi}&maxMidi=${parameters.maxMidi}&${computeQuery({...task.execution,device:task.execution.pitchBackend})}`,{method:'POST',headers:{'X-Studio-Token':token},body:wavBytes(samples),signal:task.controller.signal});
    if(!r.ok)throw Error((await r.json()).error||'实验音高分析失败');externalEvidence=await r.json();
  }
  const result=await runWorker(samples,workerEngine,{...parameters,rawEvidence,externalEvidence},task);
  const actual=result.rawEvidence?.compute,externalActual=(externalEvidence||result.rawEvidence)?.externalCompute;
  const effective={...parameters.execution,...(actual?.backend?{basicBackend:actual.backend,basicFingerprint:actual.fingerprint||parameters.execution.basicFingerprint}:{}),...(parameters.pipeline==='crepe'&&externalActual?.device?{pitchBackend:externalActual.device}:{})};
  if(effective.basicBackend!==parameters.execution.basicBackend||effective.pitchBackend!==parameters.execution.pitchBackend){keys=await analysisKeys(samples,workerEngine,{...parameters,execution:effective});analysisWarnings.push('显卡分析发生回退；缓存按实际使用的后端保存。');}
  for(const entry of actual?.records||[])if(entry.fallbacks?.length)analysisWarnings.push(...entry.fallbacks);
  for(const entry of externalEvidence?.externalCompute?.fallbacks||[])analysisWarnings.push(entry);
  if(actual?.records?.length)$('computeState').textContent=appText(`Basic Pitch：${actual.backend} · 线程 ${actual.records.at(-1).threads}${task.separationCompute?' · 分轨：'+(task.separationCompute.device==='cuda'?'NVIDIA 显卡':'CPU'):''}${externalActual?' · '+parameters.pipeline+'：'+externalActual.device:''}。${actual.records.flatMap(x=>x.fallbacks||[]).join('；')}`);
  if(result.rawEvidence)try{
    if(!rawEvidence)await saveAnalysis(keys.base,baseEvidence(result.rawEvidence),token,task.controller.signal);
    if(keys.combined!==keys.base&&!combinedHit)await saveAnalysis(keys.combined,result.rawEvidence,token,task.controller.signal);
  }catch(error){if(task.cancelled)throw error;analysisWarnings.push(error.message);}
  const evidence=shiftEvidence(result.evidence,clipStart),windowDecisions=[];
  const own=(events,decisions=[])=>ownEvents((events||[]).map(n=>({...n,source:usedSource})),clipStart,window.from,window.to,{legacy:parameters.pipeline==='legacy',windowId:`${window.from}-${window.to}`,decisions}),primary=own(result.notes,windowDecisions);
  auditWindows.push({from:window.from,to:window.to,clipStart,clipEnd,source:usedSource,mode:result.mode,profile:parameters.pipeline,ablation:parameters.ablation,parameters,cacheKey:keys.combined,baseCacheKey:keys.base,candidateRole:options.candidateRole||'primary',engine:workerEngine,cacheHit:Boolean(result.cacheHit),externalCacheHit:combinedHit,elapsedMs:performance.now()-started,compute:actual||null,externalCompute:externalEvidence?.externalCompute||rawEvidence?.externalCompute||null,evidence,windowDecisions,issues:(result.diagnostics?.issues||[]).map(x=>({...x,second:x.second+clipStart,...(Number.isFinite(x.end)?{end:x.end+clipStart}:{})}))});
  return {primary,variants:(result.alternates||[]).map(a=>({id:a.id,label:a.label,source:usedSource,notes:own(a.notes)})),evidence,mode:result.mode||options.analysisMode||'auto',source:usedSource,diagnostics:{...(result.diagnostics||{}),issues:(result.diagnostics?.issues||[]).map(issue=>({...issue,second:issue.second+clipStart,...(Number.isFinite(issue.end)?{end:issue.end+clipStart}:{})})).filter(issue=>issue.second>=window.from&&issue.second<window.to)}};
}
function candidateNotes(raw,base,usualStep,trace=null){const choice=chooseQuantization(raw,base,usualStep),step=raw.some(n=>n.lyricBoundary)?EDIT_STEP:choice.step;return {notes:quantizeNotes(quantizeTimed(raw,base,step),60,0,step,trace),step,lateRatio:choice.lateRatio};}
function lyricCandidate(raw,words,base,step){const trace=[],result=candidateNotes(raw,base,step,trace);return {...result,lyrics:lyricsAfterQuantization(linkRawLyrics(raw,words),trace,result.notes)};}

function mergeResources(existing,added){return [...new Map([...existing,...added].map(r=>[r.id,r])).values()];}
async function ensureOriginalResource(task){
  // Hash/save the current waveform; matching filenames do not establish audio identity.
  const response=await fetch('/api/resources/audio?source=original&start=0&end='+original.duration,{method:'POST',headers:{'X-Studio-Token':token},body:await stereoWav(original),signal:task.controller.signal});
  if(!response.ok)throw Error((await response.json()).error||'原音保存失败');audioResources=mergeResources(audioResources.filter(r=>r.source!=='original'),[await response.json()]);
}
async function resourceBuffer(resource,signal){
  if(resourceBuffers.has(resource.id))return resourceBuffers.get(resource.id);
  const response=await fetch('/api/resources/audio/'+resource.id,{headers:{'X-Studio-Token':token},signal});
  if(!response.ok)throw Error('分轨音频缺失，请重新关联原音或重新识别该段');ctx ||= new AudioContext();
  const buffer=await ctx.decodeAudioData(await response.arrayBuffer());resourceBuffers.clear();resourceBuffers.set(resource.id,buffer);return buffer;
}
function captureAudioState(){return {original,vocals,other,bass,drums,instrumental,loadedAudioName,audioResources:[...audioResources],scorePending,stemExecution,stemFingerprint,stemCompute,playMode:$('playMode').value,waveZoom,waveViewStart};}
function syncAudioUI(){
  formattedPreview?.audioChanged();
  $('audioInfo').textContent=original?loadedAudioName+' · '+timeText(original.duration):'还没有关联原音';
  $('waveLabel').textContent=original?loadedAudioName:appText('导入歌曲后显示原音波形');
  $('rangeStart').value=0;$('rangeEnd').value=original?original.duration.toFixed(2):'';
  $('separate').disabled=!original||!window.separationReady;
  render();drawWave();if($('localDraftDialog').open){muReview.render();muTracks.refresh();}
}
const audioRestorer=new ProjectAudioRestore({
  load:resource=>resourceBuffer(resource),
  reset:p=>{original=vocals=other=bass=drums=instrumental=null;audioResources=p?.audioResources||[];resourceBuffers.clear();loadedAudioName='';instrumentContext=null;sourceRevision++;tempoCache=null;waveZoom=1;waveViewStart=0;syncAudioUI();},
  apply:(buffer,p)=>{original=buffer;loadedAudioName=p.sourceName||'原曲.wav';scorePending=false;syncAudioUI();},
  onError:error=>toast(error.message,true)
});
const restoreResources=p=>audioRestorer.restore(p);
function restoreAudioState(state){
  audioRestorer.invalidate();resourceBuffers.clear();instrumentContext=null;tempoCache=null;sourceRevision++;
  ({original,vocals,other,bass,drums,instrumental,loadedAudioName,audioResources,scorePending,stemExecution,stemFingerprint,stemCompute,waveZoom,waveViewStart}=state);
  audioUnloaded=!original;if(original)localStorage.removeItem('jianpu-audio-unloaded');$('playMode').value=state.playMode;syncAudioUI();
}
async function separatedInstrumentResources(span,task){
  if(!window.separationModels?.includes('htdemucs_6s')){analysisWarnings.push('六轨组件未安装，本段保留现有器乐候选；运行 scripts/安装候选组件.ps1 安装');return [];}
  const from=Math.max(0,span.from-2),to=Math.min(original.duration,span.to+2);
  progress(task.workerBase||0,span.name+' · 分离吉他、钢琴、贝斯及其他器乐');
  const samples=await monoSamples(original,from,to);const response=await fetch('/api/separation/start?model=htdemucs_6s&full=1&start='+from+'&end='+to+'&'+computeQuery({...task.execution,device:task.execution.separationBackend}),{method:'POST',headers:{'X-Studio-Token':token},body:wavBytes(samples),signal:task.controller.signal});
  const info=await response.json();if(!response.ok)throw Error(info.error||'器乐分离失败');task.separationId=info.id;
  for(;;){if(task.cancelled)throw new DOMException('已取消','AbortError');await new Promise(r=>setTimeout(r,800));const response=await fetch('/api/separation/job/'+info.id,{headers:{'X-Studio-Token':token},signal:task.controller.signal}),result=await response.json();if(!response.ok||result.state==='failed')throw Error(result.error||'器乐分离失败');if(result.state==='done'){audioResources=mergeResources(audioResources,result.resources||[]);task.computeTimes.separationMs+=result.compute?.elapsedMs||0;task.instrumentComputes ||= [];task.instrumentComputes.push(result.compute);return result.resources||[];}}
}
$('lyricAssist').checked=localStorage.getItem('jianpu-lyric-assist')==='true';on('lyricAssist','change',e=>localStorage.setItem('jianpu-lyric-assist',String(e.target.checked)));
async function analysisProgress(task,kind,label,action){
  const started=performance.now();
  progress(task.workerBase||0,label);
  const timer=setInterval(async()=>{try{const r=await fetch(`/api/${kind}/status`,{headers:{'X-Studio-Token':token},signal:task.controller.signal}),status=await r.json();if(job===task&&status.job)progress((task.workerBase||0)+(task.workerScale||.02)*status.job.progress,label+' · '+status.job.stage);}catch{}},700);
  try{return await action();}finally{clearInterval(timer);const key=kind==='lyrics'?'lyricsMs':'singingMs';task.computeTimes[key]=(task.computeTimes[key]||0)+performance.now()-started;}
}
function lyricResource(from,to){return audioResources.filter(r=>r.source==='vocals'&&r.audioStart<=from&&r.audioEnd>=to).sort((a,b)=>(a.audioEnd-a.audioStart)-(b.audioEnd-b.audioStart))[0]||audioResources.find(r=>r.source==='original'&&r.audioStart<=from&&r.audioEnd>=to);}
async function stableLyricWords(result,resource,range){return stableWordsFromSegments(result.segments,result.language,resource.id,range);}
async function generationLyrics(span,task){
  if(!task.lyricAssist)return [];
  const capability=await fetch('/api/lyrics/status',{headers:{'X-Studio-Token':token},signal:task.controller.signal}).then(r=>r.json());
  const manual=scorePending?[]:timelineLyrics(project).filter(t=>t.reviewed&&t.start!==null&&t.start>=span.from&&t.end<=span.to);
  if(!capability.ready){analysisWarnings.push('歌词组件未就绪，保留现有分音；已有文字仍可对应');return manual;}
  const phrases=[],used=new Set();for(const word of manual){if(used.has(word.id))continue;const phrase=lyricPhrase(manual,word);phrase.tokens.forEach(t=>used.add(t.id));phrases.push(phrase);}
  const requests=phrases.map(p=>({...p,kind:'align'}));let from=span.from;
  for(const p of phrases.sort((a,b)=>a.from-b.from)){if(p.from-from>=.25)requests.push({from,to:p.from,kind:'transcribe'});from=Math.max(from,p.to);}
  if(span.to-from>=.25)requests.push({from,to:span.to,kind:'transcribe'});
  const words=[],device=task.execution.mode==='performance'&&task.execution.device!=='cpu'&&computeStatus?.torchCUDA?'cuda':'cpu';
  for(const request of requests.sort((a,b)=>a.from-b.from)){
    const resource=lyricResource(request.from,request.to);if(!resource)throw Error('歌词音频资源尚未就绪');
    const result=await analysisProgress(task,'lyrics',span.name+' · '+(request.kind==='align'?'对齐已校正歌词':'Qwen 转写与文字对齐'),()=>api('lyrics/'+request.kind,{resourceId:resource.id,from:request.from,to:request.to,text:request.text,language:request.kind==='align'?alignmentLanguage(task.lyricLanguage,{language:request.language}):task.lyricLanguage,device,threads:task.execution.threads},task.controller.signal));
    if(result.warning)analysisWarnings.push(result.warning);const aligned=await stableLyricWords(result,resource,request);
    // Human text remains authoritative. Re-alignment gives timing evidence, not edits.
    const kept=request.kind==='align'?request.tokens.map(t=>{const matches=aligned.filter(a=>a.text===t.text&&a.start!==null&&a.start>=t.start-.15&&a.end<=t.end+.15);return matches.length===1?{...t,start:matches[0].start,end:matches[0].end}:t;}):aligned;
    words.push(...kept);task.completedLyrics.push(...kept);
  }
  return [...new Map(words.map(w=>[w.id,w])).values()].sort((a,b)=>(a.start??Infinity)-(b.start??Infinity));
}
async function lyricSinging(span,words,task){
  if(!useLyricSinging(task,{ready:singingReady,hasWords:words.some(w=>Number.isFinite(w.start))}))return null;
  const resource=lyricResource(span.from,span.to);if(!resource)return null;
  const windows=analysisWindows([span]).map((w,i)=>{const from=Math.max(resource.audioStart,w.from-.4),to=Math.min(resource.audioEnd,w.to+.4);return {id:'lyric-window-'+i,from,to,words:words.filter(t=>Number.isFinite(t.start)&&t.start<to&&t.end>from).map(t=>({id:t.id,start:Math.max(from,t.start),end:Math.min(to,t.end)}))};});
  const textVersion=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(words.map(t=>[t.id,t.text,t.start,t.end])))))].map(n=>n.toString(16).padStart(2,'0')).join('');
  const result=await analysisProgress(task,'singing',span.name+' · 歌词辅助人声分音',()=>api('singing/align?'+computeQuery(task.execution),{resourceId:resource.id,language:task.lyricLanguage,textVersion,windows},task.controller.signal));
  const events=[],aligned=[],byWindow=analysisWindows([span]);
  for(const [i,w] of windows.entries()){
    const found=result.windows.find(r=>r.id===w.id);if(!found)throw Error('人声分音缺少窗口结果');const owned=byWindow[i];
    events.push(...ownEvents(found.events,w.from,owned.from,owned.to,{windowId:w.id}));aligned.push(...ownEvents(found.alignedEvents||[],w.from,owned.from,owned.to,{windowId:w.id}));
    auditWindows.push({from:owned.from,to:owned.to,source:resource.source,candidateRole:'lyric-singing',engine:'rosvot',compute:result.compute,evidence:{selected:(found.events||[]).map(n=>({...n,start:n.start+w.from,end:n.end+w.from})),alignedEvents:(found.alignedEvents||[]).map(n=>({...n,start:n.start+w.from,end:n.end+w.from})),wordIntervals:found.wordIntervals,note2words:found.note2words,rejectedWordIds:found.rejectedWordIds},issues:[]});
    if(found.warning)analysisWarnings.push(found.warning);
  }
  return {raw:stitchEvidence(events),aligned:stitchEvidence(aligned),source:resource.source};
}
async function vocalCandidate(span,id,primary,words,base,step,task){
  const windows=auditWindows.filter(w=>w.candidateRole==='primary'&&w.from<span.to&&w.to>span.from),onsets=windows.flatMap(w=>w.evidence?.onsets||[]),pitchFrames=windows.flatMap(w=>w.evidence?.pitchFrames||[]),variants=[];
  let singing=null;try{singing=await lyricSinging(span,words,task);}catch(error){if(task.cancelled||error.name==='AbortError')throw error;analysisWarnings.push('歌词辅助 ROSVOT：'+error.message+'；保留声学分音');}
  const baseline=primary.map((n,i)=>({...n,evidenceId:n.evidenceId||`baseline-${id}-${i}`}));
  const policy=lyricSegmentationCandidates(baseline,words,{onsets,pitchFrames},{resplit:task.lyricResplit}),assisted=policy.auxiliary;
  if(task.lyricResplit&&words.length){const old=lyricCandidate(baseline,words,base,step);variants.push({id:uid(),sectionId:id,source:span.source,method:'原分音 · 歌词对应',audioStart:span.from,audioEnd:span.to,notes:old.notes,lyrics:old.lyrics});}
  if(assisted.changed){const aid=lyricCandidate(assisted.events,words,base,step);variants.push({id:uid(),sectionId:id,source:span.source,method:'歌词边界辅助分音（备选）',audioStart:span.from,audioEnd:span.to,notes:aid.notes,lyrics:aid.lyrics,lyricAssist:true});}
  if(singing){for(const [raw,label] of [[singing.raw,'ROSVOT 字词条件分音（辅助）'],[singing.aligned,'ROSVOT 字词对齐修整（辅助）']]){const candidate=lyricCandidate(raw,words,base,step);variants.push({id:uid(),sectionId:id,source:singing.source,model:'rosvot',method:label,audioStart:span.from,audioEnd:span.to,notes:candidate.notes,lyrics:candidate.lyrics,lyricAssist:true,diagnostics:[]});}}
  const candidate=lyricCandidate(policy.primary,words,base,step);
  auditWindows.push({from:span.from,to:span.to,source:span.source,candidateRole:'lyric-assist',engine:'acoustic-boundary',evidence:{selected:assisted.events,words:assisted.lyrics,decisions:assisted.decisions},issues:assisted.lyrics.filter(t=>t.alignmentIssue).map(t=>({second:t.start??span.from,end:t.end??span.to,kind:t.alignmentIssue}))});
  return {...candidate,raw:policy.primary,variants,words:policy.lyrics,changed:policy.changed};
}
async function singingAlternates(span,sectionId,options,base,step,task){
  if(!task.singingFine)return [];if(!singingReady){analysisWarnings.push('演唱精细分音组件未就绪，已保留现有人声候选');return [];}
  const variants=[];
  for(const source of vocals?['vocals','original']:['original']){
    const audio=source==='vocals'?vocals:original,events=[],diagnostics=[],boundaries=[];
    for(const window of analysisWindows([span])){
      const from=Math.max(0,window.from-.4),to=Math.min(original.duration,window.to+.4),samples=await monoSamples(audio,from,to);
      progress(task.workerBase||0,span.name+' · ROSVOT · '+trackName(source));
      const response=await fetch('/api/singing/analyse?'+computeQuery(task.execution),{method:'POST',headers:{'X-Studio-Token':token},body:wavBytes(samples),signal:task.controller.signal});
      const result=await response.json();if(!response.ok){analysisWarnings.push('ROSVOT：'+(result.error||'失败'));break;}
      // Use evidence stitching, including repeated attacks, independent of baseline profile.
      events.push(...ownEvents(result.events,from,window.from,window.to,{windowId:window.from+'-'+window.to}));const wordBoundaries=(result.wordBoundaries||[]).map(t=>t+from).filter(t=>t>=window.from&&t<window.to);boundaries.push(...wordBoundaries);
      auditWindows.push({from:window.from,to:window.to,source,candidateRole:'singing',engine:'rosvot',compute:result.compute,evidence:{selected:result.events.map(n=>({...n,start:n.start+from,end:n.end+from})),wordBoundaries,pitchFrames:(result.pitchFrames||[]).map(f=>({...f,second:f.second+from})).filter(f=>f.second>=window.from&&f.second<window.to)},issues:[]});
    }
    const raw=stitchEvidence(events);for(const n of raw){const reference=auditWindows.filter(w=>w.candidateRole==='primary'&&w.source==='vocals').flatMap(w=>w.evidence?.selected||[]).filter(p=>p.start<n.end&&p.end>n.start).sort((a,b)=>Math.min(n.end,b.end)-Math.max(n.start,b.start)-(Math.min(n.end,a.end)-Math.max(n.start,a.start)))[0];if(reference&&reference.midi!==n.midi)diagnostics.push({second:n.start,end:n.end,kind:'两个候选音高不一致',pitches:[{engine:'ROSVOT',midi:n.midi},{engine:'本段自动首选',midi:reference.midi}]});}
    const notes=candidateNotes(raw.filter(n=>n.midi>=options.minMidi&&n.midi<=options.maxMidi),base,step).notes;
    variants.push({id:uid(),sectionId,source,model:'rosvot',method:'演唱精细分音 · ROSVOT',audioStart:span.from,audioEnd:span.to,diagnostics,notes});
  }
  return variants;
}
async function instrumentAlternates(span,sectionId,options,base,step,task){
  const referenceRms=signalRms(await monoSamples(original,span.from,span.to)),variants=[],separated=await separatedInstrumentResources(span,task),resources=separated.length?separated:audioResources.filter(r=>r.model==='htdemucs'&&r.audioStart<=span.from&&r.audioEnd>=span.to);
  const jobs=[...resources.filter(r=>['guitar','piano','bass','other','instrumental'].includes(r.source)).map(resource=>({source:resource.source,resource})),...['original',...(resources.length?[]:['bass','instrumental'].filter(source=>({bass,instrumental})[source]))].map(source=>({source}))];
  try{for(const {source,resource} of jobs){
    if(task.cancelled)throw new DOMException('已取消','AbortError');
    const buffer=resource?await resourceBuffer(resource,task.controller.signal):({original,bass,instrumental})[source];
    instrumentContext=resource?{source,buffer,audioStart:resource.audioStart,fingerprint:resource.id}:null;
    const from=span.from-(resource?.audioStart||0),to=span.to-(resource?.audioStart||0),samples=await monoSamples(buffer,from,to);
    const events=[],diagnostics=[],methods=new Map();
    if(hasTrackContent(samples,referenceRms))for(const w of analysisWindows([span])){const result=await analyseWindow(w,source,{...options,minMidi:source==='bass'?21:options.minMidi,analysisMode:'auto',candidateRole:'alternate',pipeline:'corrected'},'auto',task,span.name+' · '+trackName(source));events.push(...result.primary);diagnostics.push(...result.diagnostics.issues);for(const v of result.variants){const method=methods.get(v.id)||{label:v.label,events:[]};method.events.push(...v.notes);methods.set(v.id,method);}}
    const notes=candidateNotes(stitchEvidence(events),base,step).notes;
    const metadata={sectionId,source,model:resource?.model||'现有分轨',resourceId:resource?.id||null,audioStart:span.from,audioEnd:span.to};
    variants.push({...metadata,id:uid(),method:'自动旋律'+(source==='bass'?'（请确认是否主旋律）':''),diagnostics,notes});
    for(const method of methods.values())variants.push({...metadata,id:uid(),method:method.label,diagnostics:[],notes:candidateNotes(stitchEvidence(method.events),base,step).notes});
    // Extra instrument/source MuScriptor runs are requested from the candidate UI.
    // Generating every stem here multiplied a whole-song task into 19 model loads.
  }}finally{instrumentContext=null;resourceBuffers.clear();}
  return variants;
}
function buildAudit(raw,notes,base,range,sections,task){
  const quantized=quantizationEvidence(raw,notes,base,timeAtBeat,task.quantizationTrace||null);
  return {version:2,evidenceVersion:EVIDENCE_VERSION,createdAt:new Date().toISOString(),sourceName:loadedAudioName||project.sourceName,
    ...(task.recognitionMode==='muscriptor'?{recognitionMode:task.recognitionMode}:pipelineOptions()),range,events:raw.map(n=>({...n})),quantized,windows:auditWindows,stitchDecisions:task.stitchDecisions||[],sections:sections.map(s=>({name:s.name,audioStart:s.audioStart,audioEnd:s.audioEnd,analysisUsed:s.analysisUsed})),warnings:[...new Set(analysisWarnings)],
    performance:{muscriptorRuns:task.muRuns||[],computeSettings:task.execution,separationCompute:task.separationCompute||null,instrumentComputes:task.instrumentComputes||[],stageTimes:task.computeTimes,elapsedMs:performance.now()-task.started,cacheHits:auditWindows.filter(w=>w.cacheHit).length,windows:auditWindows.length,jsHeapUsedBytes:performance.memory?.usedJSHeapSize??null,decodedAudioBytes:[original,vocals,other,bass,drums,instrumental].filter(Boolean).reduce((sum,b)=>sum+b.length*b.numberOfChannels*4,0)}};
}
async function persistAudit(task){
  lastAuditId=null;if(!lastAudit)return;
  try{const result=await api('analysis/audits',lastAudit,task.controller.signal);lastAuditId=result.id;}
  catch(error){if(task.cancelled)throw error;lastAudit.warnings.push('诊断未保存到本机：'+error.message);toast('候选已生成，但诊断保存失败；请从预览导出诊断。',true);}
}
function renderDraftIssues(section){
  const element=$('draftIssues');if(!section){element.replaceChildren();return;}
  const {from,to}=sectionSeconds(localDraft,section),id=selectedDraftVariants.get(section.id),candidate=localDraftVariants.find(v=>v.id===id);
  const issues=selectedIssues(candidate,lastAudit?.windows||[],from,to,section.source);
  element.innerHTML=issues.length?'<span class="hint">当前候选需核对的位置；点击循环原音：</span>'+issues.slice(0,40).map(x=>`<button class="text-btn" title="${escapeXML(conflictText(x))}" data-review-second="${x.second}" data-review-end="${x.end||x.second+.5}">${diagnosticTime(x.second)} · ${escapeXML(conflictText(x))}</button>`).join(''):'<span class="hint">当前候选暂无已记录的疑点。</span>';
}
function startDraftIssueLoop(from,to,kind){
  if(to<=from)return;
  stopDraftPlayback();draftSelectedNoteId=null;draftSeekPosition=from;localDraftRange={from,to};draftIssueLoop=true;
  $('stopDraftIssueLoop').hidden=false;if(draftFollow&&draftPreviewRange)setDraftPreviewPage(draftPageAt(draftPreviewRange,from));renderDraftScores();startDraftPlayback(kind).catch(error=>toast(error.message,true));
}
$('draftIssues').addEventListener('click',e=>{const button=e.target.closest('[data-review-second]');if(!button||!original)return;const from=Math.max(0,Number(button.dataset.reviewSecond)-.3),to=Math.min(original.duration,Math.max(from+.5,Number(button.dataset.reviewEnd)+.3));startDraftIssueLoop(from,to,'original');});
on('stopDraftIssueLoop','click',()=>{draftIssueLoop=false;$('stopDraftIssueLoop').hidden=true;stopDraftPlayback();renderDraftSection(localDraftSections.find(s=>s.id===$('draftSectionSelect').value),true);});
const displayReviewFlag=text=>String(text).replaceAll('音高冲突','两个候选音高不一致');
function diagnosticFlags(result){return [...new Set((result.diagnostics.issues||[]).map(x=>`${x.second.toFixed(1)}秒${displayReviewFlag(x.kind)}`))];}
// Track labels are display-only; the stored source key never changes with the UI language.
const trackNameJa={original:'オリジナル',vocals:'ボーカル',other:'その他の楽器',bass:'ベース',drums:'ドラム',instrumental:'ドラム以外の楽器',guitar:'ギター',piano:'ピアノ'};
const trackName=source=>getLanguage()==='en'?({original:'Original mix',vocals:'Vocals',other:'Other instruments',bass:'Bass',drums:'Drums',instrumental:'Instruments without drums',guitar:'Guitar',piano:'Piano'}[source]||source):getLanguage()==='ja'?(trackNameJa[source]||source):sourceLabel[source]||'原曲';
function previewFlags(used){const flags=[...new Set(used.flatMap(x=>x.flags||[]).map(displayReviewFlag))];return flags.length?`${flags.slice(0,6).join('、')}${flags.length>6?`，另 ${flags.length-6} 处待查`:''}`:'';}
function checkpointCandidates(base,timed,words,sections,alternates,task,start,partial){
  const trace=[],notes=quantizeNotes(timed,60,0,EDIT_STEP,trace),lyrics=lyricsAfterQuantization(words,trace,notes);if(!notes.length)return;
  const end=sections.at(-1).audioEnd,bounds={start:Math.max(0,snap(beatAtTime(base,start),EDIT_STEP)),end:snap(beatAtTime(base,end),EDIT_STEP)};
  const next=!scorePending?replaceSectionCandidate(project,bounds,{notes,lyrics}):{...base,title:(loadedAudioName||'新曲').replace(/\.[^.]+$/,''),sourceName:loadedAudioName,notes,lyrics};
  const combined=!scorePending?integratePartialCandidates(project,sections,alternates,start,end):{sections,alternates};
  localDraft=validateProject({...next,...combined,audioResources});localDraft.alternates=preservePrimary(localDraft,sections,combined.alternates);localDraftBase=localDraft;localDraftVariants=localDraft.alternates;localDraftSections=[...sections];selectedDraftVariants=new Map(task.selectedMu);localDraftLabel='已完成区段候选';draftRecognitionMode=task.recognitionMode;draftComparisonProject=structuredClone(project);draftNewSong=scorePending;draftShouldPersist=true;
  $('localDraftSummary').textContent=appText(`已完成 ${sections.length} 个区段、${notes.length} 音。后续分析取消时，这些候选仍可恢复。`);$('localDraftSections').textContent=sections.map(s=>s.name).join(' · ');savePendingDraft();task.hasCheckpoint=true;
}
// Share each analysis across all sections using the same input and range.
const muPitchCache=new WeakMap();

async function readMuPitchFrames(buffer,origin,windows,signal,execution=selectedCompute()){
  if(!windows.length)return [];
  const rate=22050,frames=[];
  let cache=muPitchCache.get(buffer);
  if(!cache){cache=new Map();muPitchCache.set(buffer,cache);}
  const query=computeQuery({...execution,device:execution.mode==='performance'?execution.device:'cpu'});
  for(const window of windows){
    signal.throwIfAborted();
    const from=Math.max(origin,window.from),to=Math.min(origin+buffer.duration,window.to);
    if(to-from<.08)continue;
    const startSample=Math.round((from-origin)*rate),endSample=Math.round((to-origin)*rate);
    const start=origin+startSample/rate;
    const key=[startSample,endSample,query].join(':');
    let current=cache.get(key);
    if(!current){
      const samples=await monoSamples(buffer,start-origin,Math.min(buffer.duration,endSample/rate),rate);
      signal.throwIfAborted();
      const response=await fetch('/api/analysis/pitch?engine=dual&minMidi=48&maxMidi=88&'+query,{method:'POST',
        headers:{'X-Studio-Token':token},body:wavBytes(samples,rate),signal});
      const data=await response.json();
      if(!response.ok&&data.error==='不支持的实验音高引擎'){
        throw Error(tr('当前后台版本较旧。请保存工程，重启 NoteMender 后再整理。','The running service is out of date. Save your project and restart NoteMender before reprocessing.'));
      }
      if(!response.ok||data.externalEngine!=='dual'||!Array.isArray(data.externalFrames))throw Error(data.error||'双音高分析不可用');
      current=data.externalFrames.filter(f=>Number.isFinite(f.second)&&Number.isFinite(f.pitch)).sort((a,b)=>a.second-b.second);
      if(cache.size>=32)cache.delete(cache.keys().next().value);
      cache.set(key,current);
    }
    for(const f of current){
      const second=f.second+start;
      if(second>=window.keepFrom&&second<window.keepTo)frames.push({second,pitch:f.pitch});
    }
  }
  return frames;
}

async function prepareMuVocalPitch(notes,buffer,origin,range,{signal,execution,onStart,onFallback}){
  const windows=muPitchWindows(muMelodySlots(notes),range);
  if(!buffer||!windows.length)return [];
  onStart?.();
  try{return await readMuPitchFrames(buffer,origin,windows,signal,execution);}
  catch(error){signal.throwIfAborted();onFallback?.(error);return [];}
}

async function loadMuSource({audio,origin,from,to,source,task,label,recordAudit=true}){
  task.controller.signal.throwIfAborted();
  const samples=await monoSamples(audio,from-origin,to-origin,16000);task.controller.signal.throwIfAborted();
  let poll=null,polling=true;
  const tick=async()=>{try{const response=await fetch('/api/muscriptor/status',{headers:{'X-Studio-Token':token},signal:task.controller.signal});if(response.ok){const state=await response.json();if(state.job)progress(task.workerBase||0,label+' · '+state.job.stage);}}catch{}finally{if(polling&&!task.controller.signal.aborted)poll=setTimeout(tick,900);}};
  progress(task.workerBase||0,label+' · '+MU_MODELS[task.muVariant].name);poll=setTimeout(tick,900);
  let result;const started=performance.now();
  try{const response=await fetch('/api/muscriptor/analyse?'+computeQuery(task.execution)+'&backend='+(task.muBackend||'auto')+'&precision='+task.muPrecision+'&variant='+task.muVariant,{method:'POST',headers:{'X-Studio-Token':token},body:wavBytes(samples,16000),signal:task.controller.signal});result=await response.json();if(!response.ok)throw Error(result.error||'MuScriptor 分析失败');}
  finally{polling=false;clearTimeout(poll);}
  task.controller.signal.throwIfAborted();
  task.muRuns||=[];task.muRuns.push({source,from,to,variant:result.variant,analysisId:result.analysisId,device:result.device,precision:result.precision,cacheHit:Boolean(result.cacheHit),elapsedMs:performance.now()-started});
  if(result.fallbackReason)analysisWarnings.push('MuScriptor：'+result.fallbackReason);
  if(recordAudit)auditWindows.push({from,to,source,candidateRole:'muscriptor',engine:'muscriptor',cacheHit:Boolean(result.cacheHit),analysisId:result.analysisId,elapsedMs:performance.now()-started,compute:{backend:'muscriptor-'+result.device+'-'+result.precision,records:result.cacheHit?[]:[result.timing||{}]},evidence:{selected:result.notes.filter(n=>n.instrument!=='drums').map(n=>({...n,start:n.start+from,end:n.end+from}))},issues:[]});
  const pitchFrames=source==='vocals'?await prepareMuVocalPitch(result.notes,audio,origin-from,{from:0,to:result.duration},{
    signal:task.controller.signal,execution:task.execution,
    onStart:()=>progress(task.workerBase||0,label+' · '+tr('核对重叠音高','Checking overlapping pitches')),
    onFallback:()=>analysisWarnings.push(tr('双音高分析不可用，已沿用普通人声候选。','Dual pitch analysis is unavailable; the regular vocal candidate was kept.'))
  }):[];
  return {result,origin:from,prepared:new Map(),pitchFrames};
}
async function muscriptorAlternates(span,sectionId,options,base,step,task,words=[],context=null,rawById=null){
  const unavailable=task.recognitionMode==='muscriptor'?'':'；原候选保留';
  let source=context?.source||span.source||'original',audio=context?.buffer||({original,vocals,other,bass,drums,instrumental})[source];
  if(!audio){analysisWarnings.push('MuScriptor：'+trackName(source)+'没有可用分轨音频'+unavailable);return [];}
  const origin=context?.audioStart||0,from=Math.max(origin,task.muRange?.from??span.from),to=Math.min(origin+audio.duration,task.muRange?.to??span.to);
  const resource=context?.fingerprint?audioResources.find(r=>r.id===context.fingerprint):audioResources.find(r=>r.source===source&&r.audioStart===origin&&Math.abs(r.audioEnd-origin-audio.duration)<.05&&(source==='original'||r.model==='htdemucs'));
  if(to<=from)throw Error('MuScriptor 音频范围无效');
  task.muAnalysis||=createMuSourceAnalysis(loadMuSource);
  const key=JSON.stringify([source,context?.fingerprint||resource?.id||sourceRevision,origin,from,to]);
  try{
    const loaded=await task.muAnalysis(key,{audio,origin,from,to,source,task,label:trackName(source)}),preparedKey=JSON.stringify([options.minMidi,options.maxMidi,options.strategy]);
    if(!loaded.prepared.has(preparedKey))loaded.prepared.set(preparedKey,muSourceVariants(loaded.result,{...options,pitchFrames:loaded.pitchFrames}));
    const result=muWindowResult(loaded.prepared.get(preparedKey),span,loaded.origin,source);
    const variants=distinctMuCandidates(result.variants.map(v=>{const candidate=lyricCandidate(v.notes,words,base,step);const id=uid();rawById?.set(id,v.notes);return {id,sectionId,source,method:v.label,model:v.model,muVariant:loaded.result.variant??task.muVariant,inputModel:resource?.model||context?.model||(source==='original'?'original':'htdemucs'),analysisId:loaded.result.analysisId,analysisStart:loaded.origin,analysisEnd:to,resourceId:context?.fingerprint||resource?.id||null,audioStart:span.from,audioEnd:span.to,notes:candidate.notes,lyrics:candidate.lyrics};}));
    if(!variants.some(v=>v.notes.length))analysisWarnings.push(span.name+' · '+trackName(source)+'：MuScriptor 未检测到可用旋律'+unavailable);
    return variants;
  }catch(error){if(task.cancelled||task.controller.signal.aborted||error.name==='AbortError')throw error;analysisWarnings.push(span.name+' · '+trackName(source)+' · MuScriptor：'+error.message+unavailable);return [];}
}

function selectedRecognitionMode(){return $('recognitionMu').checked?'muscriptor':'traditional';}
function muModelStates(){return componentStatus?.components?.find(c=>c.id==='muscriptor')?.variants;}
function selectedMuVariant(){return muModelPreference??defaultMuVariant(muModelStates());}
function setMuVariant(variant){
  if(!MU_MODEL_IDS.includes(variant))return;
  muModelPreference=variant;try{localStorage.setItem(MU_MODEL_KEY,variant);}catch{}
}
function missingRecognitionComponent(mode,variant=selectedMuVariant()){
  if(mode==='muscriptor'){const model=muModelStates()?.[variant];return model?.ready===false?model:null;}
  return componentStatus?.components.find(c=>c.id==='basic'&&!c.checking&&c.ready===false);
}
function muSetupMessage(variant){
  return MU_MODELS[variant].name+' · '+tr('请在组件管理配置此型号。','Set up this model in Components.','コンポーネント管理でこのモデルを設定してください。');
}
function requireRecognitionComponent(mode,variant=selectedMuVariant()){
  if(!missingRecognitionComponent(mode,variant))return;
  throw Error(mode==='muscriptor'?muSetupMessage(variant):'请先在组件管理安装或复用“基础扒谱模型”；精简版仍可人工编辑、试听与导出。');
}
function createRecognitionTask(recognitionMode){
  const mu=recognitionMode==='muscriptor';
  return {recognitionMode,cancelled:false,controller:new AbortController(),stitchDecisions:[],
    separate:!mu&&$('autoSeparate').checked,singingFine:!mu&&$('singingFine').checked,
    muVariant:selectedMuVariant(),muBackend:selectedMuBackend(),muPrecision:normalizeMuPrecision($('muPrecision').value),lyricAssist:$('lyricAssist').checked,lyricLanguage:$('lyricsLanguage').value,
    selectedMu:new Map(),started:performance.now()};
}
async function prepareRecognitionSeparation(task){
  if(task.recognitionMode==='muscriptor'){
    if(window.separationReady===undefined)await initialSeparationStatus;
    task.separate=window.separationReady===true;
  }
  task.controller.signal.throwIfAborted();
  if(task.separate)await separateForTask(task);
}
function muNoMelody(){
  const message=tr('MuScriptor 没有生成可用旋律。','MuScriptor did not produce a usable melody.');
  return Error([message,...new Set(analysisWarnings)].slice(0,4).join(' '));
}
async function recognizeMuSpan(span,sectionId,base,task,words){
  const rawById=new Map(),options={};
  const analyse=source=>muscriptorAlternates({...span,source},sectionId,options,base,EDIT_STEP,task,words,null,rawById);
  const variants=await analyse(span.source);
  // Keep the mix available in vocal passages even if the first choice uses an isolated stem.
  if(span.source==='vocals'||(span.source!=='original'&&!variants.some(v=>v.notes.length)))variants.push(...await analyse('original'));
  const primary=variants.find(v=>v.notes.length);
  if(primary)task.selectedMu.set(sectionId,primary.id);
  const raw=rawById.get(primary?.id)||[];
  const analysisUsed=[{from:span.from,to:span.to,mode:'muscriptor',source:primary?.source||span.source,flags:primary?[]:['无候选']}];
  return {variants,primary,raw,analysisUsed};
}

async function transcribe(){
  if(lyricsTask)throw Error('请等待歌词分析完成');if(!original||job)return;const start=Number($('rangeStart').value),end=$('rangeEnd').value?Number($('rangeEnd').value):original.duration;
  if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start||end>original.duration+.02)throw Error('请填写音频时长内的有效起止时间。');
  const recognitionMode=selectedRecognitionMode(),mu=recognitionMode==='muscriptor';
  requireRecognitionComponent(recognitionMode);
  const options={minMidi:Number($('minMidi').value),maxMidi:Number($('maxMidi').value),strategy:$('strategy').value};if(!mu&&(!Number.isFinite(options.minMidi)||!Number.isFinite(options.maxMidi)||options.minMidi<21||options.maxMidi>108||options.minMidi>=options.maxMidi))throw Error('音域范围应为 21–108，最低音须小于最高音。');
  const instrumentOptions={...options,minMidi:Number($('instrumentMinMidi').value)},instrumentStep=Number($('instrumentQuantize').value);
  if(!mu&&(!Number.isFinite(instrumentOptions.minMidi)||instrumentOptions.minMidi<21||instrumentOptions.minMidi>=instrumentOptions.maxMidi||![.25,.5,1].includes(instrumentStep)))throw Error('请检查器乐旋律音域与节奏设置。');
  const engine=$('engine').value;if(!mu&&!['auto','basic'].includes(engine))throw Error('请选择本机扒谱方式');
  stopPlayback();const task=createRecognitionTask(recognitionMode);job=task;transcribing=true;auditWindows=[];analysisWarnings=[];
  setBusy(true,mu?'准备 '+MU_MODELS[task.muVariant].name:'准备本机扒谱');
  try{
    await prepareCompute(task);task.muRange={from:start,to:end};await ensureOriginalResource(task);await prepareRecognitionSeparation(task);
    const tempoAt=performance.now();const measured=await transcriptionTempo({bpm:project.bpm,analyze:()=>tempoForTask(task),signal:task.controller.signal}),tempoHint=measured.bpm,step=mu?EDIT_STEP:Number($('quantize').value);task.tempoWarning=measured.warning||'';if(task.tempoWarning)analysisWarnings.push(task.tempoWarning);
    task.computeTimes.tempoMs=performance.now()-tempoAt;
    const partial=start>.01||end<original.duration-.01;
    const base=partial&&!scorePending?project:{...project,bpm:tempoHint,offset:0,timeAnchors:makeTimeAnchors(original.duration,tempoHint,measured.beats),notes:[],lyrics:scorePending?[]:(project.lyrics||[]).filter(t=>t.reviewed)};
    const useStems=!mu||task.separate;
    const vocalSamples=useStems&&vocals?await monoSamples(vocals,0,original.duration):null,otherSamples=useStems&&other?await monoSamples(other,0,original.duration):null;
    const spans=automaticSpans(vocalSamples,otherSamples,original.duration,start,end);
    if(mu&&(!vocalSamples||!otherSamples)){
      analysisWarnings.unshift(tr('缺少可用的人声或器乐分轨，已将所选原曲范围作为一段。','Vocals or instrumental audio was unavailable. The selected original audio is one section.','ボーカルまたは伴奏トラックが利用できないため、選択範囲を1区間として採譜しました。'));
    }
    const raw=[],timed=[],alternates=[],sections=[],generatedWords=[];task.completedLyrics=[];
    for(let i=0;i<spans.length;i++){
      if(task.cancelled)return;const s=spans[i],id=uid();
      let words=[];if(s.source==='vocals'||!vocalSamples&&s.source==='original'){task.workerBase=i/spans.length;task.workerScale=.2/spans.length;try{words=await generationLyrics(s,task);}catch(error){if(task.cancelled||error.name==='AbortError')throw error;analysisWarnings.push('歌词：'+error.message+'；保留现有分音');}}
      if(mu){
        task.workerBase=i/spans.length;
        const result=await recognizeMuSpan(s,id,base,task,words);
        raw.push(...result.raw);timed.push(...quantizeTimed(result.raw,base,EDIT_STEP));generatedWords.push(...linkRawLyrics(result.raw,words));
        alternates.push(...result.variants);
        sections.push({id,name:s.name,kind:s.kind==='voice'||s.kind==='instrumental'?'other':s.kind,source:result.primary?.source||s.source,audioStart:s.from,audioEnd:s.to,analysisMode:'auto',analysisUsed:result.analysisUsed});
        checkpointCandidates(base,timed,generatedWords,sections,alternates,task,start,partial);
        continue;
      }
      const windows=analysisWindows([s]),results=[];
      for(let w=0;w<windows.length;w++){
        if(task.cancelled)return;task.workerBase=(i+.2+.5*w/windows.length)/spans.length;task.workerScale=.5/(spans.length*windows.length);
        const part=windows[w],partOptions={...(s.source==='other'?instrumentOptions:options),analysisMode:'auto'};
        const result=await analyseWindow(part,s.source,partOptions,engine,task,`${i+1}/${spans.length} · ${s.name} · ${w+1}/${windows.length}`);
        if(s.source==='vocals'&&!result.primary.length){const fallback=await analyseWindow(part,'original',{...options,analysisMode:'dense'},'auto',task,`${s.name} · 原曲补识别`);if(fallback.primary.length){result.variants.push({id:'vocals',label:'人声轨',source:'vocals',notes:result.primary});result.primary=fallback.primary;result.source='original';result.mode='dense';}}
        results.push(result);
      }
      let primary=joinWindowNotes(results.flatMap(r=>r.primary));const usualStep=s.source==='other'?instrumentStep:step;let quantized=candidateNotes(primary,base,usualStep);
      if(words.length){task.workerBase=(i+.75)/spans.length;task.workerScale=.2/spans.length;const aided=await vocalCandidate(s,id,primary,words,base,usualStep,task);primary=aided.raw;quantized=aided;generatedWords.push(...aided.words);alternates.push(...aided.variants);}
      raw.push(...primary);timed.push(...quantizeTimed(primary,base,quantized.step));
      sections.push({id,name:s.name,kind:s.kind==='voice'||s.kind==='instrumental'?'other':s.kind,source:s.source==='vocals'?'vocals':s.source==='other'?'other':'original',audioStart:s.from,audioEnd:s.to,analysisMode:'auto',analysisUsed:mergeAnalysisUsed(windows.map((w,j)=>({from:w.from,to:w.to,mode:results[j].mode,source:results[j].source,flags:[...diagnosticFlags(results[j]),...(!results[j].primary.length?['无候选']:[]),...(quantized.lateRatio>.2?['节奏已细化']:[]),...(words.length?[quantized.changed?'歌词辅助分音':'歌词对应']:[])]})))});
      const variantIds=[...new Set(results.flatMap(r=>r.variants.map(v=>v.id)))];
      for(const variantId of variantIds){const all=joinWindowNotes(results.flatMap(r=>r.variants.find(v=>v.id===variantId)?.notes||r.primary)),sample=results.flatMap(r=>r.variants).find(v=>v.id===variantId),candidate=lyricCandidate(all,words,base,usualStep);if(candidate.notes.length)alternates.push({id:uid(),sectionId:id,source:sample?.source||s.source,method:sample?.label||variantId,notes:candidate.notes,lyrics:candidate.lyrics});}
      if(s.source==='other'&&other)alternates.push(...await instrumentAlternates(s,id,instrumentOptions,base,usualStep,task));
      if(s.source==='vocals'&&!words.length)alternates.push(...await singingAlternates(s,id,options,base,usualStep,task));
      checkpointCandidates(base,timed,generatedWords,sections,alternates,task,start,partial);
    }
    if(task.cancelled)return;
    task.workerLabel='';task.workerBase=0;task.workerScale=1;progress(1,'本机候选已完成，正在生成谱面');
    task.quantizationTrace=[];const notes=quantizeNotes(timed,60,0,EDIT_STEP,task.quantizationTrace);if(!notes.length&&!alternates.some(v=>v.notes.length)){if(mu)throw muNoMelody();throw Error('没有检测到可用旋律。请换用原曲轨、扩大音域或更换扒谱方式。');}
    lastRaw={raw,instrumentalRanges:spans.filter(s=>s.source==='other').map(s=>({from:s.from,to:s.to}))};
    showComputeTimes(task);lastAudit=buildAudit(raw,notes,base,{from:start,to:end},sections,task);await persistAudit(task);
    const generatedLyrics=lyricsAfterQuantization(generatedWords,task.quantizationTrace,notes);
    const title=(loadedAudioName||project.sourceName).replace(/\.[^.]+$/,'')||'我的旋律';
    const profileName=mu?MU_MODELS[task.muVariant].name:$('recognitionProfile').selectedOptions[0].textContent;
    localDraft=partial&&!scorePending?validateProject({...replaceSectionCandidate(project,{start:Math.max(0,snap(beatAtTime(project,start),step)),end:snap(beatAtTime(project,end),step)},{notes,lyrics:generatedLyrics}),engine:`原工程 + 本机选段候选 · ${profileName}`}):validateProject({...base,title,sourceName:loadedAudioName||project.sourceName,key:estimateKey(notes),keyChanges:[],sections,alternates,notes,lyrics:[...(base.lyrics||[]).filter(m=>!generatedLyrics.some(t=>t.id===m.id)),...generatedLyrics.filter(t=>!(base.lyrics||[]).some(m=>m.id!==t.id&&m.reviewed&&m.start!==null&&t.start!==null&&Math.min(m.end,t.end)-Math.max(m.start,t.start)>(t.end-t.start)*.5))],aiLog:scorePending?[]:project.aiLog,engine:mu?profileName:`本机分段 · ${engine==='auto'?'自动策略':'Basic Pitch'} · ${profileName}`});
    const combined=partial&&!scorePending?integratePartialCandidates(project,sections,alternates,start,end):{sections,alternates};localDraft.sections=combined.sections;
    localDraft.audioResources=audioResources;localDraft.alternates=preservePrimary(localDraft,sections,combined.alternates).map(v=>v.primary&&sections.some(s=>s.id===v.sectionId)?{...v,diagnostics:selectedIssues(null,auditWindows,v.audioStart,v.audioEnd,v.source)}:v);
    localDraftLabel=mu?profileName:'本机整曲候选';draftRecognitionMode=task.recognitionMode;
    $('localDraftSummary').textContent=appText(`${sections.length} 个段落，自动初稿 ${notes.length} 音，当前谱 ${scorePending?0:project.notes.length} 音，${alternates.length} 组可切换候选。${partial&&!scorePending?'仅替换所选音频范围，其他手改音符保留。':'整曲候选待确认。'}${mu?' '+profileName+' · '+tr('可逐段打开乐器轨试听和选轨。','Listen to and select instrument tracks for each section.','区間ごとに楽器トラックを試聴して選択できます。'):''}${analysisWarnings.length?' 提示：'+[...new Set(analysisWarnings)].slice(0,6).join('；')+'。':''}${generatedLyrics.length?'歌词 '+generatedLyrics.length+' 字词 · 未对应 '+generatedLyrics.filter(t=>!t.noteIds.length).length+' 项。':''}生成后仍需人工校对。收起此窗口不会丢失候选或覆盖现有乐谱。${task.tempoWarning?' '+task.tempoWarning:''}`);
    $('localDraftSections').textContent=sections.map(s=>{const {start,end}=sectionBeats(base,s),count=notes.filter(n=>n.start>=start&&n.start<end).length,seconds=Math.max(1,s.audioEnd-s.audioStart),modes=[...new Set(s.analysisUsed.map(x=>modeName[x.mode]))].join('／'),tracks=[...new Set(s.analysisUsed.map(x=>trackName(x.source)))].join('／'),flags=previewFlags(s.analysisUsed);return `${s.name}：${count} 音 · ${tracks} · ${modes}${!count?' · 无候选，需人工补写':count/seconds>4?' · 候选偏密，请重点听审':''}`;}).join('　');
    localDraftBase=localDraft;localDraftVariants=localDraft.alternates;selectedDraftVariants=new Map(task.selectedMu);localDraftSections=sections;
    draftComparisonProject=structuredClone(project);draftNewSong=scorePending;draftShouldPersist=true;pendingDraftMeta=null;
    $('draftSectionSelect').replaceChildren(...localDraftSections.map(s=>new Option(s.name,s.id)));
    renderDraftSection(localDraftSections[0]);
    transcribing=false;openDraftDialog();
  }finally{if(task.execution)showComputeTimes(task);closeWorker();transcribing=false;if(job===task){job=null;setBusy(false);}}
}
function renderDraftSection(section,keepSlice=false,keepPage=keepSlice){
  if(!localDraft||!section)return;
  const variants=localDraftVariants.filter(v=>v.sectionId===section.id),active=selectedDraftVariants.get(section.id)||'primary',activeCandidate=variants.find(v=>v.id===active),activeSource=activeCandidate?.source||section.source;
  const fromMuScriptor=draftRecognitionMode==='muscriptor'||(!draftRecognitionMode&&(
    muVariantFromModel(localDraftBase?.engine)||muVariantFromModel(localDraftLabel)||
    (['已完成区段候选','已保存的候选'].includes(localDraftLabel)&&(isMuCandidate(activeCandidate)||isMuTrackCandidate(activeCandidate)))
  ));
  $('draftGenericOptions').hidden=fromMuScriptor;
  $('selectMuAll').hidden=!localDraftSections.some(s=>!isMuCandidate(localDraftVariants.find(v=>v.id===selectedDraftVariants.get(s.id)))&&localDraftVariants.some(v=>v.sectionId===s.id&&isMuCandidate(v)&&v.notes.length));
  const sources=[...new Set([section.source,...variants.map(v=>v.source)])];
  $('draftTrackSelect').replaceChildren(...sources.map(source=>new Option(trackName(source),source)));$('draftTrackSelect').value=activeSource;
  $('draftVariantSelect').replaceChildren(...(activeSource===section.source?[new Option(appText(variants.some(v=>v.primary&&v.method.includes('MuScriptor'))?'首份候选 · 优先人声':section.analysisUsed?.some(w=>w.flags?.some(f=>f.startsWith('歌词')))?'自动首选 · 歌词对应':'自动首选'),'primary')]:[]),...visibleCandidates(variants.filter(v=>v.source===activeSource),{all:$('showAllDraftCandidates').checked,active}).map(v=>new Option(candidateMenuLabel(v,audioResources),v.id)));
  $('draftSchemeHelp').textContent=draftSchemeText(activeCandidate||variants.find(v=>v.primary&&v.method.includes('MuScriptor')));
  $('playDraftDrums').disabled=!audioResources.some(r=>r.source==='drums'&&r.audioStart<=section.audioStart&&r.audioEnd>=section.audioEnd);
  $('playDraftStem').disabled=activeSource==='original'||!audioResources.some(r=>r.source===activeSource&&r.audioStart<=section.audioStart&&r.audioEnd>=section.audioEnd); 
  $('draftVariantSelect').value=active;
  const range=sectionBeats(localDraft,section),count=localDraft.notes.filter(n=>n.start>=range.start&&n.start<range.end).length;
  $('draftVariantStatus').textContent=appText(`本区段候选共 ${count} 音`);
  const {from:sectionFrom,to:sectionEnd}=sectionSeconds(localDraft,section);
  const travel=Math.max(0,sectionEnd-sectionFrom-20),slider=$('draftSlice');
  slider.max=String(Math.ceil(travel));slider.disabled=travel<.5;
  if(!keepSlice)slider.value='0';
  const from=sectionFrom+Math.min(travel,Number(slider.value)),to=Math.min(sectionEnd,from+20);
  $('draftSliceStatus').textContent=`${timeText(from)}–${timeText(to)}`;
  if(!keepPage||!localDraftRange||localDraftRange.from!==from||localDraftRange.to!==to){
    stopDraftPlayback();
    draftSelectedNoteId=null;
    draftSeekPosition=from;
    draftFollow=true;
    $('localDraftScore').scrollTop=0;
  }
  draftAuditionRange={from,to};
  localDraftRange={from,to};
  draftPreviewRange={from:sectionFrom,to:sectionEnd};
  if(!keepPage)draftPreviewPage=draftPageAt(draftPreviewRange,from);
  $('draftSectionSelect').value=section.id;
  refreshDraftMuCacheActions();renderDraftScores();
  $('playDraftOriginal').disabled=!original;
  $('playDraftNotes').disabled=!localDraft.notes.some(n=>n.midi!==null&&timeAtBeat(localDraft,n.start)<sectionEnd&&timeAtBeat(localDraft,n.start+n.duration)>sectionFrom);
  renderDraftIssues(section);muReview.render();muTracks.refresh();updateDraftPlaybackUI();
}
function refreshDraftMuCacheActions(){
  const sectionId=$('draftSectionSelect').value;
  const variants=localDraftVariants.filter(v=>v.sectionId===sectionId&&v.analysisId);
  const candidate=variants.find(v=>v.id===selectedDraftVariants.get(sectionId))||variants[0];
  const next=candidate?.analysisId;
  if(draftCacheProbe&&draftCacheProbe.id===next)return;
  draftCacheProbe?.controller.abort();
  draftCacheProbe=null;
  $('muCacheActions').hidden=$('exportMuMidi').hidden=$('rebuildMuCandidates').hidden=true;
  if(!next||!token||!$('localDraftDialog').open)return;
  const probe={id:next,controller:new AbortController()};
  draftCacheProbe=probe;
  const signal=AbortSignal.any([probe.controller.signal,AbortSignal.timeout(4000)]);
  const available=kind=>fetch('/api/muscriptor/result/'+next+'/'+kind,{
    method:'HEAD',headers:{'X-Studio-Token':token},signal
  }).then(response=>response.ok).catch(()=>false);
  Promise.all([available('json'),available('midi')]).then(([json,midi])=>{
    if(draftCacheProbe!==probe)return;
    $('rebuildMuCandidates').hidden=!json;
    $('exportMuMidi').hidden=!midi;
    $('muCacheActions').hidden=!json&&!midi;
  });
}
function draftSchemeText(candidate){
  return isMuTrackCandidate(candidate)?tr('按所选预测乐器轨整理成单旋律。原始短音、连击和和弦可在卷帘核对。','A single melody drawn from the selected predicted instrument. Check original short notes, repeated attacks and chords in the piano roll.'):appText(candidateSchemeHelp(candidate?.method||'自动首选'));
}
function renderDraftScores(){
  if(!localDraft||!draftPreviewRange)return;
  const section=localDraftSections.find(s=>s.id===$('draftSectionSelect').value),name=section?.name||'所选段落';
  const page=draftPage(draftPreviewRange,draftPreviewPage),{from,to}=page;
  $('draftPreviousPage').disabled=page.index===0;
  $('draftNextPage').disabled=page.index===page.count-1;
  $('draftPageStatus').textContent=String(page.index+1)+' / '+page.count;
  $('draftPageStatus').title=timeText(from)+'–'+timeText(to);
  const audition=draftIssueLoop?localDraftRange:draftAuditionRange||localDraftRange;$('draftSliceStatus').textContent=`${timeText(audition.from)}–${timeText(audition.to)}`;
  for(const [id,p,label] of [['localDraftScore',localDraft,localDraftLabel]]){
    const element=$(id);
    const width=Math.max(260,element.clientWidth||360),zoom=(width-84)/draftBeatsPerRow,top=element.scrollTop;
    const preview=draftScoreWindow(p,from,to,`${name} · ${label}`);element.dataset.previewOrigin=preview.previewOrigin;
    $('draftKey').value=String(p.key);
    element.innerHTML=freeScoreSVG(preview,{idPrefix:id+"-",editable:false,selected:draftSelectedNoteId,compactHeader:true,flats:$('flats').checked,zoom,beatsPerRow:draftBeatsPerRow,measureText:s=>noteMeasureContext.measureText(s).width});
    element.scrollTop=top;
  }
  $('draftZoom').value=String(beatsZoomSlider(draftBeatsPerRow));$('draftBeatsInput').value=String(draftBeatsPerRow);
}
function openDraftDialog(){muReview.render();muTracks.refresh();$('localDraftDialog').returnValue='';if(draftShouldPersist)savePendingDraft();$('exportAudit').hidden=!lastAudit;$('localDraftDialog').showModal();refreshDraftMuCacheActions();updatePendingDraftBar();requestAnimationFrame(renderDraftScores);}
async function generateDraftMuTrack(input){
  const requested=input?.source?input:null;
  if(job||lyricsTask)throw Error('请等待当前分析完成');
  if(!original||!localDraftBase)throw Error('请先加载当前歌曲音频和候选');
  const muVariant=selectedMuVariant();requireRecognitionComponent('muscriptor',muVariant);
  const base=localDraftBase,section=localDraftSections.find(s=>s.id===$('draftSectionSelect').value),source=requested?.source||$('draftTrackSelect').value;
  if(!section)throw Error('请先选择候选段落');
  const selected=localDraftVariants.find(v=>v.sectionId===section.id&&v.id===selectedDraftVariants.get(section.id));
  const resourceId=requested?requested.resourceId:selected?.resourceId;
  const resource=resourceId?audioResources.find(r=>r.id===resourceId):null;
  if(resourceId&&(!resource||resource.source!==source))throw Error('当前候选的实际音频资源已缺失或不匹配，请先恢复工程音频或重新分轨');
  const button=$('generateMuTrack'),task={controller:new AbortController(),cancelled:false,muVariant,muBackend:selectedMuBackend(),muPrecision:normalizeMuPrecision($('muPrecision').value),started:performance.now(),muRange:{from:section.audioStart,to:section.audioEnd}};
  job=task;button.disabled=true;button.textContent='正在生成 MuScriptor…';$('cancelMuTrack').hidden=false;setBusy(true,'生成当前段落与音轨的 MuScriptor 候选');
  try{
    await prepareCompute(task);
    const context=resource?{source,buffer:await resourceBuffer(resource,task.controller.signal),audioStart:resource.audioStart,fingerprint:resource.id,model:resource.model}:null;
    const options={minMidi:Number(source==='bass'?21:source==='vocals'||source==='original'?$('minMidi').value:$('instrumentMinMidi').value),maxMidi:Number($('maxMidi').value),strategy:$('strategy').value};
    const words=(base.lyrics||[]).filter(w=>w.start!==null&&w.start<section.audioEnd&&w.end>section.audioStart),variants=await muscriptorAlternates({from:section.audioStart,to:section.audioEnd,name:section.name,source},section.id,options,base,EDIT_STEP,task,words,context);
    task.controller.signal.throwIfAborted();
    if(localDraftBase!==base||$('draftSectionSelect').value!==section.id||(!requested&&$('draftTrackSelect').value!==source))throw Error('候选或音轨选择已改变，本次结果未写入，请重新选择');
    if(!variants.length)throw Error('此音轨没有生成可用 MuScriptor 结果，原候选保留');
    const nextVariants=[...localDraftVariants.filter(v=>!(isMuCandidate(v)&&v.sectionId===section.id&&v.source===source&&(v.resourceId||null)===(variants[0].resourceId||null)&&v.analysisId===variants[0].analysisId&&v.analysisStart===variants[0].analysisStart&&!v.method.includes('整理前备份'))),...variants];
    const nextBase=validateProject({...base,alternates:nextVariants}),selection=new Map(selectedDraftVariants);let preview=nextBase;const usable=variants.find(v=>v.notes.length);if(usable&&!requested)selection.set(section.id,usable.id);
    else if(selection.has(section.id)&&!nextVariants.some(v=>v.id===selection.get(section.id))){
      if(usable)selection.set(section.id,usable.id);else selection.delete(section.id);
    }
    for(const s of localDraftSections){const v=nextVariants.find(v=>v.sectionId===s.id&&v.id===selection.get(s.id));if(v)preview=replaceSectionCandidate(preview,sectionBeats(preview,s),v);}
    const nextDraft=validateProject({...preview,alternates:nextVariants});localDraftVariants=nextVariants;localDraftBase=nextBase;localDraft=nextDraft;selectedDraftVariants=selection;stopDraftPlayback();renderDraftSection(section,true);if(requested&&!pendingDraftMeta)draftShouldPersist=true;savePendingDraft();
    if(requested)return variants[0];
    $('localDraftSummary').textContent=usable?appText('已生成当前段落、当前实际音轨的 MuScriptor 候选并选中供试听；其他段落、常规首选及正式谱保留。'):tr('已读取原始结果，可在 MuScriptor 乐器轨试听。','The original result is ready to audition in MuScriptor instrument tracks.');
  }finally{if(job===task){job=null;setBusy(false);}button.disabled=false;button.textContent='为本段音轨生成 MuScriptor';$('cancelMuTrack').hidden=true;}
}
on('generateMuTrack','click',()=>generateDraftMuTrack());
on('cancelMuTrack','click',cancelJob);
const currentDraftSection=()=>localDraftSections.find(section=>section.id===$('draftSectionSelect').value);
const currentDraftVariant=section=>section&&localDraftVariants.find(v=>v.sectionId===section.id&&v.id===selectedDraftVariants.get(section.id));
function muReviewContext(patches){
  const section=currentDraftSection(),active=currentDraftVariant(section);
  if(!localDraftBase||!section||!active)return null;
  const patch=patches.find(p=>p.id===active.id&&p.revision===sourceRevision);
  const candidate=patch?localDraftVariants.find(v=>v.id===patch.baseId):active;
  const from=candidate?.analysisStart??candidate?.audioStart,to=candidate?.analysisEnd??candidate?.audioEnd;
  if(!candidate?.analysisId||!Number.isFinite(from)||!Number.isFinite(to)||from<0||to<=from)return null;
  return {candidate,section,sectionRange:sectionSeconds(localDraftBase,section),from,to,revision:sourceRevision,canAudition:Boolean(original)};
}
async function loadMuReviewInput(info,signal){
  const {candidate,from,to}=info,rate=8000;
  const resource=candidate.resourceId?audioResources.find(r=>r.id===candidate.resourceId&&r.source===candidate.source):null;
  if(candidate.resourceId&&!resource)throw Error('找不到该候选实际使用的音频，请恢复音频资源。');
  const response=await fetch('/api/muscriptor/result/'+candidate.analysisId+'/json',{headers:{'X-Studio-Token':token},signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])});
  const result=await response.json();
  if(!response.ok)throw Error(result.error||'找不到 MuScriptor 原始结果，请重新生成该候选。');
  const buffer=resource?await resourceBuffer(resource,signal):({original,vocals,other,bass,drums,instrumental})[candidate.source];
  const origin=resource?.audioStart??0;
  if(!buffer||from<origin-.001||to>origin+buffer.duration+.05)throw Error('候选的分析音频缺失或与记录的时间范围不符。');
  const samples=await monoSamples(buffer,Math.max(0,from-origin),Math.min(buffer.duration,to-origin),rate);
  const stems={};
  if(candidate.source==='original'){
    for(const source of ['vocals','other']){
      const stem=audioResources.find(r=>r.source===source&&r.model==='htdemucs'&&r.audioStart===0&&Math.abs(r.audioEnd-(origin+buffer.duration))<.05);
      if(!stem)continue;
      try{
        const track=await resourceBuffer(stem,signal);
        if(track.duration>=to-.05)stems[source]={rate,samples:await monoSamples(track,from,Math.min(to,track.duration),rate)};
      }catch{signal.throwIfAborted();}
    }
  }
  signal.throwIfAborted();
  return {audio:{samples,rate},result,stems,input:{buffer,origin}};
}
async function retryMuReview(info,point,input,controller){
  if(job||lyricsTask||adoptingDraft)throw Error('请等待当前任务完成');
  const {candidate,section,revision}=info,base=localDraftBase,signal=controller.signal,active=currentDraftVariant(section);
  const stillCurrent=()=>localDraftBase===base&&sourceRevision===revision&&currentDraftSection()?.id===section.id&&currentDraftVariant(section)===active&&localDraftVariants.includes(candidate)&&$('localDraftDialog').open;
  if(!stillCurrent())throw Error('请选择被检查的候选后重试');
  const muVariant=candidate.muVariant??'large';requireRecognitionComponent('muscriptor',muVariant);
  const task={controller,cancelled:false,muVariant,muBackend:selectedMuBackend(),muPrecision:normalizeMuPrecision($('muPrecision').value),started:performance.now()};
  job=task;
  try{
    setBusy(true,'MuScriptor 局部重识别');
    await prepareCompute(task);
    signal.throwIfAborted();
    if(!stillCurrent())throw Error('候选或音频已改变，请重新选择。');
    const from=Math.max(input.origin,point.clipFrom),to=Math.min(input.origin+input.buffer.duration,point.clipTo);
    const {result,origin,pitchFrames=[]}=await loadMuSource({audio:input.buffer,origin:input.origin,from,to,source:candidate.source,task,label:'MuScriptor 局部重识别',recordAudit:false});
    signal.throwIfAborted();
    if(!stillCurrent())throw Error('候选或音频已改变，本次结果未加入备选。');
    const words=(candidate.lyrics?.length?candidate.lyrics:base.lyrics||[]).filter(w=>w.start!==null&&w.start<point.to&&w.end>point.from);
    const selectedTrack=isMuTrackCandidate(candidate);
    let replacement;
    if(selectedTrack){
      const track=muTrackWindow(result,origin,point,result.analysisId);
      const reference=pitchFrames.map(f=>({...f,second:f.second+origin}));
      replacement=scoreMuInstrument(track,candidate.instrument,base,words,reference);
      if(!replacement.notes.length)throw Error(tr('短片段里该乐器轨没有可用音符，原候选已保留。','This clip has no usable notes on the selected instrument track. The original candidate was kept.'));
    }else{
      const minMidi=Number(candidate.source==='bass'?21:['vocals','original'].includes(candidate.source)?$('minMidi').value:$('instrumentMinMidi').value);
      const maxMidi=Number($('maxMidi').value),method=candidate.method;
      const voice=/较高旋律|高声部/.test(method)?'high':/较低旋律|低声部/.test(method)?'low':'continuous';
      const prepared=muSourceVariants(result,{minMidi,maxMidi,pitchFrames});
      const owned=muWindowResult(prepared,point,origin,candidate.source),melody=(voice==='continuous'&&owned.variants[0].id==='vocal-pitch'?owned.variants[0]:owned.variants.find(v=>v.id===voice)).notes;
      replacement=lyricCandidate(melody,words,base,EDIT_STEP);
    }
    if(!replacement.notes.length)throw Error('片段没有生成可用的旋律，原候选保留。');
    const {notes,lyrics}=makeRepairAlternate(base,candidate,point,replacement);
    const id=uid(),variant={id,sectionId:section.id,source:candidate.source,resourceId:candidate.resourceId,inputModel:candidate.inputModel,instrument:candidate.instrument,
      audioStart:section.audioStart,audioEnd:section.audioEnd,model:'muscriptor-review-retry',muVariant,method:'MuScriptor 局部重识别 '+diagnosticTime(point.from)+'–'+diagnosticTime(point.to),notes,lyrics};
    const next=[...localDraftVariants,variant];
    const validatedBase=validateProject({...base,alternates:next}),validatedDraft=validateProject({...localDraft,alternates:next});
    localDraftBase=validatedBase;localDraft=validatedDraft;localDraftVariants=validatedDraft.alternates;
    renderDraftSection(section,true);savePendingDraft();
    return {id,baseId:candidate.id,revision};
  }finally{if(job===task){job=null;setBusy(false);}}
}
function auditionMuReview(info,point,kind,variantId){
  const select=$('draftVariantSelect'),scope=currentDraftSection();
  if(scope?.id!==info.section.id)return;
  if(variantId&&select.value!==variantId){
    const variant=localDraftVariants.find(v=>v.id===variantId&&v.sectionId===scope.id);
    if(!variant)return;
    if(!Array.from(select.options).some(option=>option.value===variantId))select.add(new Option(candidateMenuLabel(variant,audioResources),variantId));
    select.value=variantId;select.dispatchEvent(new Event('change'));
  }
  if(kind==='original'&&!original)return;
  startDraftIssueLoop(point.from,kind==='original'?Math.min(point.to,original.duration):point.to,kind);
}
const muReview=installMuReview($('muReview'),{context:muReviewContext,getInput:loadMuReviewInput,retry:retryMuReview,audition:auditionMuReview,formatTime:diagnosticTime});

let pendingMuPlayback=null;
function draftMuTrackContext(){
  const section=currentDraftSection();
  if(!localDraftBase||!section)return null;
  const range=sectionSeconds(localDraftBase,section),local=localDraftVariants.filter(v=>v.sectionId===section.id);
  // Whole-range results can already contain the current section even when generated for another section.
  const shared=localDraftVariants.filter(v=>v.sectionId!==section.id&&isMuCandidate(v)&&
    v.analysisStart<=range.from+.02&&v.analysisEnd>=range.to-.02);
  const variants=[...local,...shared];
  const resources=audioResources.filter(r=>r.source!=='original'&&r.audioStart<=range.from+.02&&r.audioEnd>=range.to-.02);
  const inputs=[{source:'original',resourceId:null},...resources.map(r=>({source:r.source,resourceId:r.id,inputModel:r.model}))];
  return {section,active:currentDraftVariant(section),range,variants,source:section.source,revision:sourceRevision,
    canPlayOriginal:Boolean(original),inputs:original&&muModelStates()?.[selectedMuVariant()]?.ready===true?inputs:[],busy:Boolean(job||lyricsTask||adoptingDraft)};
}
async function fetchDraftMuResult(id,signal){
  const timeout=AbortSignal.timeout(15000);
  try{
    const response=await fetch('/api/muscriptor/result/'+id+'/json',{headers:{'X-Studio-Token':token},
      signal:signal?AbortSignal.any([signal,timeout]):timeout});
    if(!response.ok)throw Error();
    return await response.json();
  }catch{
    signal?.throwIfAborted();
    throw Error(tr('无法读取 MuScriptor 原始缓存。可重试读取，或为本段重新生成。','Could not read the original MuScriptor cache. Retry loading or regenerate this section.'));
  }
}
function selectDraftVariant(section,id,variants=localDraftVariants){
  const selection=new Map(selectedDraftVariants);
  selection.set(section.id,id);
  const base=variants===localDraftVariants?localDraftBase:validateProject({...localDraftBase,alternates:variants});
  let next=base;
  for(const s of localDraftSections){
    const variant=variants.find(v=>v.id===selection.get(s.id)&&v.sectionId===s.id);
    if(variant)next=replaceSectionCandidate(next,sectionBeats(next,s),variant);
  }
  const preview=validateProject({...next,audioResources,alternates:variants});
  localDraftBase=base;localDraftVariants=preview.alternates;localDraft=preview;selectedDraftVariants=selection;
  draftIssueLoop=false;$('stopDraftIssueLoop').hidden=true;
  stopDraftPlayback();draftSelectedNoteId=null;draftSeekPosition=draftAuditionRange?.from??null;
  renderDraftSection(section,true);savePendingDraft();
}
function createDraftMuTrack(scope,analysis,window,instrument,position,pitchFrames=[]){
  if(!scope||scope.revision!==sourceRevision||currentDraftSection()?.id!==scope.section.id||!localDraftBase||
      !localDraftVariants.some(v=>v.id===analysis.candidate.id))return;
  if(job||lyricsTask||adoptingDraft)throw Error(tr('请等待当前任务完成','Please wait for the current task to finish'));
  const {section}=scope,{candidate,origin,end}=analysis;
  const words=(localDraftBase.lyrics?.length?localDraftBase.lyrics:candidate.lyrics||[])
    .filter(w=>w.start!==null&&w.start<window.to&&w.end>window.from);
  const {notes,lyrics,stats}=scoreMuInstrument(window,instrument,localDraftBase,words,pitchFrames);
  if(!notes.length)throw Error(tr('该轨在本段没有可落入简谱网格的音符。','This track has no notes that fit the score grid in this section.'));
  const prior=localDraftVariants.find(v=>isMuTrackCandidate(v)&&v.sectionId===section.id&&v.analysisId===candidate.analysisId&&
    v.analysisStart===origin&&v.analysisEnd===end&&v.audioStart===section.audioStart&&v.audioEnd===section.audioEnd&&
    v.instrument===instrument&&v.source===candidate.source&&v.resourceId===candidate.resourceId);
  const variant={...candidate,id:prior?.id||uid(),sectionId:section.id,model:MU_TRACK_MODEL,method:'MuScriptor 乐器轨',primary:false,
    analysisStart:origin,analysisEnd:end,audioStart:section.audioStart,audioEnd:section.audioEnd,instrument,notes,lyrics};
  const variants=prior?localDraftVariants.map(v=>v===prior?variant:v):[...localDraftVariants,variant];
  if(Number.isFinite(position))$('draftSlice').value=String(Math.floor(Math.max(0,position-scope.range.from)));
  selectDraftVariant(section,variant.id,variants);
  return {...stats,kept:new Set(notes.map(n=>n.muEvent)).size};
}
async function draftMuVocalInput(candidate,range,signal){
  if(candidate?.source==='vocals'&&candidate.resourceId){
    const resource=audioResources.find(r=>r.id===candidate.resourceId&&r.source==='vocals');
    if(!resource||resource.audioStart>range.from+.001||resource.audioEnd<range.to-.001)return null;
    try{return {buffer:await resourceBuffer(resource,signal),origin:resource.audioStart,resourceId:resource.id};}
    catch{signal.throwIfAborted();return null;}
  }
  return loadMuVocalReference(range,signal);
}

async function readDraftMuPitch(candidate,notes,range,offset,signal,{required=false}={}){
  const reference=await draftMuVocalInput(candidate,{from:range.from+offset,to:range.to+offset},signal);
  if(!reference){
    if(required)throw Error(tr('找不到本段对应的人声分轨，已保留当前候选。','The aligned vocal stem was not found. The current candidate was kept.'));
    return [];
  }
  return prepareMuVocalPitch(notes,reference.buffer,reference.origin-offset,range,{signal,execution:selectedCompute(),
    onFallback:required?error=>{throw error;}:undefined});
}

async function createGuidedDraftMuTrack(scope,analysis,window,instrument,position,signal,requirePitch=false){
  const base=localDraftBase,section=scope.section,originalVariant=currentDraftVariant(section);
  const editKey=muRollEditKey(section,scope.range,analysis),edits=draftMuEdits.get(editKey);
  const raw=window.tracks.get(instrument)||[];
  let frames=[];
  if(instrument==='voice'&&muPitchWindows(muMelodySlots(raw),window).length){
    frames=await readDraftMuPitch(analysis.candidate,raw,window,0,signal,{required:requirePitch});
    if(requirePitch&&!frames.length)throw Error(tr('本段没有足够的共同音高证据，已保留当前候选。','There is not enough agreeing pitch evidence in this section. The current candidate was kept.'));
  }
  signal.throwIfAborted();
  if(base!==localDraftBase||originalVariant!==currentDraftVariant(section)||edits!==draftMuEdits.get(editKey))return;
  return createDraftMuTrack(scope,analysis,window,instrument,position,frames);
}

async function loadMuVocalReference(range,signal){
  const resources=audioResources.filter(r=>r.source==='vocals'&&r.audioStart<=range.from+.001&&r.audioEnd>=range.to-.001);
  resources.sort((a,b)=>(a.audioEnd-a.audioStart)-(b.audioEnd-b.audioStart));
  for(const resource of resources){
    try{
      const buffer=await resourceBuffer(resource,signal),origin=resource.audioStart;
      if(origin+buffer.duration>=range.to-.001)return {buffer,origin,resourceId:resource.id};
    }catch{signal.throwIfAborted();}
  }
  if(vocals&&original&&Math.abs(vocals.duration-original.duration)<.05&&vocals.duration>=range.to-.001)return {buffer:vocals,origin:0};
  return null;
}
async function loadMuCorrectionEvidence(voice,range,signal){
  const {buffer,origin,resourceId}=voice;
  const from=Math.max(range.from,origin),to=Math.min(range.to,origin+buffer.duration);
  const windows=[];
  for(let start=from;start<to;start+=24){
    const end=Math.min(start+24,to);
    windows.push({from:Math.max(origin,start-1.5),to:Math.min(origin+buffer.duration,end+1.5),keepFrom:start,keepTo:end});
  }
  let consensus;
  try{consensus=await readMuPitchFrames(buffer,origin,windows,signal);}
  catch{signal.throwIfAborted();}
  const accompaniment={},first=audioResources.find(r=>r.id===resourceId);
  if(first)for(const source of ['bass','other']){
    const resource=audioResources.find(r=>r.source===source&&r.model===first.model&&
      Math.abs(r.audioStart-first.audioStart)<.001&&Math.abs(r.audioEnd-first.audioEnd)<.05);
    if(!resource)continue;
    try{
      const stem=await resourceBuffer(resource,signal),rate=8000;
      const start=Math.max(from,resource.audioStart),end=Math.min(to,resource.audioStart+stem.duration);
      if(end>start)accompaniment[source]={start,rate,samples:await monoSamples(stem,start-resource.audioStart,end-resource.audioStart,rate)};
    }catch{signal.throwIfAborted();}
  }
  return {consensus,accompaniment};
}
const muTracks=installMuTracks($('muTracks'),{
  context:draftMuTrackContext,fetchResult:fetchDraftMuResult,formatTime:diagnosticTime,loadVocalReference:loadMuVocalReference,loadCorrectionEvidence:loadMuCorrectionEvidence,
  getEdits:key=>draftMuEdits.get(key)||new Map(),
  onEdit(key,edits){
    if(edits.size)draftMuEdits.set(key,edits);else draftMuEdits.delete(key);
    if(!pendingDraftMeta)draftShouldPersist=true;
    savePendingDraft();
  },
  onGenerate:generateDraftMuTrack,onCancel:cancelJob,getSpeed:()=>playbackSpeed,onSpeed:changeSpeed,
  describeInput:c=>[trackName(c.source),c.source==='original'?'':candidateInput(c,audioResources)].filter(Boolean).join(' · '),
  async onPlay(roll,kind){
    const pending={};pendingMuPlayback=pending;
    try{await startDraftPlayback(kind,false,roll);}finally{if(pendingMuPlayback===pending)pendingMuPlayback=null;}
  },
  onStop(discard){if(draftPlayback?.roll||pendingMuPlayback)stopDraftPlayback(!discard);},
  onCreate:createGuidedDraftMuTrack
});

on('showAllDraftCandidates','change',()=>renderDraftSection(localDraftSections.find(s=>s.id===$('draftSectionSelect').value),true));
on('rebuildMuCandidates','click',async()=>{
  const button=$('rebuildMuCandidates');if(button.disabled)return;button.disabled=true;
  const controller=new AbortController(),signal=AbortSignal.any([controller.signal,AbortSignal.timeout(180000)]);
  const dialog=$('localDraftDialog'),originalText=button.textContent,cancel=()=>controller.abort();
  dialog.addEventListener('close',cancel,{once:true});
  try{
  const section=localDraftSections.find(s=>s.id===$('draftSectionSelect').value),old=localDraftVariants.filter(v=>v.sectionId===section?.id),variant=old.find(v=>v.id===selectedDraftVariants.get(section?.id)&&v.analysisId)||old.find(v=>v.analysisId);
  if(!variant)throw Error('没有可重新整理的原始结果');
  const base=localDraftBase,selection=selectedDraftVariants.get(section.id);
  const unchanged=()=>localDraftBase===base&&currentDraftSection()?.id===section.id&&selectedDraftVariants.get(section.id)===selection;
  const response=await fetch('/api/muscriptor/result/'+variant.analysisId+'/json',{headers:{'X-Studio-Token':token},signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])}),result=await response.json();if(!response.ok)throw Error(result.error);
  if(!unchanged())return;
  if(isMuTrackCandidate(variant)){
    const scope=draftMuTrackContext(),[analysis]=muTrackAnalyses([variant],variant.id);
    if(scope?.section.id!==section.id||!analysis)return;
    const edits=draftMuEdits.get(muRollEditKey(section,scope.range,analysis))||new Map();
    const roll=applyMuRollEdits(muTrackWindow(result,analysis.origin,scope.range,variant.analysisId),variant.analysisId,edits);
    button.textContent=tr('正在整理候选…','Reprocessing candidate…');
    await createGuidedDraftMuTrack(scope,analysis,roll,variant.instrument,undefined,signal,true);
    return;
  }
  let variants,warnings=[],checkingPitch=false;
  const options={minMidi:Number(variant.source==='bass'?21:variant.source==='vocals'||variant.source==='original'?$('minMidi').value:$('instrumentMinMidi').value),maxMidi:Number($('maxMidi').value),strategy:$('strategy').value};
  if(isMuCandidate(variant)){
    if(!Number.isFinite(variant.analysisStart))throw Error('候选缺少原始分析起点，请重新生成本段候选；原候选保留');
    const range={from:section.audioStart,to:section.audioEnd};
    let pitchFrames=[];
    if(variant.source==='vocals'){
      const offset=variant.analysisStart;
      const bounds={from:Math.max(0,range.from-offset),to:Math.min(result.duration,range.to-offset)};
      if(muPitchWindows(muMelodySlots(result.notes),bounds).length){
        button.textContent=tr('正在整理候选…','Reprocessing candidate…');
        checkingPitch=true;
        pitchFrames=await readDraftMuPitch(variant,result.notes,bounds,offset,signal,{required:true});
      }
      if(!unchanged())return;
    }
    const prepared=muSourceVariants({...result,analysisId:variant.analysisId},{...options,pitchFrames});
    const owned=muWindowResult(prepared,range,variant.analysisStart,variant.source),words=(localDraftBase.lyrics||[]).filter(t=>t.start!==null&&t.start<range.to&&t.end>range.from);
    variants=distinctMuCandidates(owned.variants.map(v=>{const candidate=lyricCandidate(v.notes,words,localDraftBase,EDIT_STEP);return {...variant,id:uid(),method:v.label,primary:false,notes:candidate.notes,lyrics:candidate.lyrics};}));
  }else ({variants,warnings}=muscriptorCandidates({...result,analysisId:variant.analysisId},localDraftBase,variant.audioStart??section.audioStart,section.id,options));
  if(!variants.length)throw Error('此音域内没有可用候选，原候选保留');
  const corrected=variants[0].method==='MuScriptor · 人声音高校正';
  if(checkingPitch&&!corrected){
    const message=tr('音高核对完成，本段候选没有改变。','Pitch checking finished. This section’s candidate is unchanged.');
    $('localDraftSummary').textContent=message;toast(message);return;
  }
  const integrated=isMuCandidate(variant),affected=old.filter(v=>!isMuTrackCandidate(v)&&(!integrated||
    isMuCandidate(v)&&v.source===variant.source&&v.resourceId===variant.resourceId&&v.analysisId===variant.analysisId&&
    v.analysisStart===variant.analysisStart&&v.analysisEnd===variant.analysisEnd));
  const backups=affected.map(v=>v.method.includes('整理前备份')?v:{...v,primary:false,method:v.method+' · 整理前备份'});if(!integrated)variants[0].primary=true;
  const next=isMuCandidate(variant)?localDraftBase:replaceSectionCandidate(localDraftBase,sectionBeats(localDraftBase,section),variants[0]);
  const nextVariants=[...localDraftVariants.filter(v=>v.sectionId!==section.id),...variants,...old.filter(v=>!affected.includes(v)),...backups],nextBase=validateProject({...next,alternates:nextVariants});
  let preview=isMuCandidate(variant)?replaceSectionCandidate(nextBase,sectionBeats(nextBase,section),variants[0]):nextBase;for(const s of localDraftSections){if(s.id===section.id)continue;const id=selectedDraftVariants.get(s.id),v=nextVariants.find(v=>v.id===id&&v.sectionId===s.id);if(v)preview=replaceSectionCandidate(preview,sectionBeats(preview,s),v);}
  const nextDraft=validateProject({...preview,alternates:nextVariants});localDraftVariants=nextVariants;localDraftBase=nextBase;localDraft=nextDraft;selectedDraftVariants.set(section.id,isMuCandidate(variant)?variants[0].id:'primary');stopDraftPlayback();renderDraftSection(section,true);$('localDraftSections').textContent=warnings.join(' ');const message=corrected
    ?tr('已选中校正后的人声简谱。点击「试听候选谱」听校正结果。','The corrected vocal score is selected. Choose Audition candidate score to hear it.')
    :tr('已从缓存重新整理候选，旧候选保留为备份。','Reprocessed the cached result and kept the previous candidate as a backup.');
  $('localDraftSummary').textContent=message;if(corrected)toast(message);savePendingDraft();
  }catch(error){if(!controller.signal.aborted)throw error;}
  finally{dialog.removeEventListener('close',cancel);button.disabled=false;button.textContent=originalText;}
});
on('selectMuAll','click',()=>{
  if(!localDraftBase)return;
  const chosen=chooseMuCandidates(localDraftBase,localDraftSections,localDraftVariants);
  if(!chosen.selected.size)throw Error('各段没有可用的 MuScriptor 音符，当前候选保留');
  // Retain explicitly selected instrument tracks and sections without a usable alternative.
  for(const section of localDraftSections){const prior=selectedDraftVariants.get(section.id),variant=localDraftVariants.find(v=>v.id===prior&&v.sectionId===section.id);if(variant&&(!chosen.selected.has(section.id)||isMuTrackCandidate(variant))){chosen.project=replaceSectionCandidate(chosen.project,sectionBeats(chosen.project,section),variant);chosen.selected.set(section.id,prior);}}
  localDraft=validateProject(chosen.project);selectedDraftVariants=chosen.selected;stopDraftPlayback();
  renderDraftSection(localDraftSections.find(s=>s.id===$('draftSectionSelect').value)||localDraftSections[0],true);
  $('localDraftSummary').textContent=appText('已切换 '+(localDraftSections.length-chosen.missing.length)+' 个段落到 MuScriptor，可试听整曲拼接后采用；正式谱未改变。'+(chosen.missing.length?'以下段落没有可用 MuScriptor 音符，保留原方案：'+chosen.missing.join('、'):''));savePendingDraft();
});
on('exportMuMidi','click',async()=>{const section=localDraftSections.find(s=>s.id===$('draftSectionSelect').value),selected=selectedDraftVariants.get(section?.id),variant=localDraftVariants.find(v=>v.id===selected&&v.analysisId)||localDraftVariants.find(v=>v.sectionId===section?.id&&v.analysisId);if(!variant?.analysisId)throw Error('当前候选没有原始 MuScriptor 数据');const response=await fetch('/api/muscriptor/result/'+variant.analysisId+'/midi',{headers:{'X-Studio-Token':token}});if(!response.ok)throw Error((await response.json()).error);await download(await response.arrayBuffer(),exportName((localDraft?.title||'旋律')+'-MuScriptor-large-原始多轨','mid'),'audio/midi');});
on('exportAudit','click',()=>{if(!lastAudit)throw Error('当前没有原曲秒数诊断数据');return download(JSON.stringify(lastAudit,null,2),`分析诊断-${Date.now()}.json`,'application/json');});
on('draftSectionSelect','change',e=>{draftIssueLoop=false;$('stopDraftIssueLoop').hidden=true;renderDraftSection(localDraftSections.find(s=>s.id===e.target.value));});
on('draftTrackSelect','change',e=>{const section=currentDraftSection();if(!section||!localDraftBase)return;const variants=localDraftVariants.filter(v=>v.sectionId===section.id&&v.source===e.target.value),variant=visibleCandidates(variants)[0]||variants[0];selectDraftVariant(section,e.target.value===section.source?'primary':variant?.id||'primary');});
on('draftVariantSelect','change',e=>{const section=currentDraftSection();if(section&&localDraftBase)selectDraftVariant(section,e.target.value);});
on('draftSlice','input',()=>{draftIssueLoop=false;$('stopDraftIssueLoop').hidden=true;renderDraftSection(currentDraftSection(),true,false);});
on('draftZoom','input',e=>{draftBeatsPerRow=zoomSliderBeats(e.target.value);renderDraftScores();});
on('draftKey','change',e=>{
  if(!localDraft||!localDraftBase)return;
  if(job||lyricsTask){renderDraftScores();throw Error('请等待当前分析完成');}
  const key=Number(e.target.value),next=candidateNotationKey(localDraft,key),base=candidateNotationKey(localDraftBase,key);
  localDraft=next;localDraftBase=base;renderDraftScores();savePendingDraft();
  toast('候选已统一记为 1='+KEYS[key]+'；实际音高与试听不变，采用后保留此调号。');
});
on('draftBeatsInput','change',e=>{const value=Number(e.target.value);if(!Number.isFinite(value)||value<1||value>16)throw Error('每行拍数须在 1–16 之间');draftBeatsPerRow=snap(value,EDIT_STEP);renderDraftScores();});
let adoptingDraft=false;
on('applyLocalDraft','click',async e=>{
  e.preventDefault();
  const button=$('applyLocalDraft');if(adoptingDraft||!localDraft||button.disabled||job||lyricsTask)return;
  adoptingDraft=true;button.disabled=true;
  try{
    if(!await confirmEntryDiscard())return;
    const draft=localDraft,current=project;
    const marked={...draft,sections:draft.sections.map(s=>{const id=selectedDraftVariants.get(s.id),candidate=localDraftVariants.find(v=>v.id===id&&v.sectionId===s.id);return candidate?{...s,source:candidate.source,candidateId:candidate.id}:s;})};
    const plan=adoptCandidate(current,marked,localDraftSections,{mode:'whole',newSong:draftNewSong});
    await backupProject();
    if(project!==current||localDraft!==draft)throw Error('备份期间工作区或候选已改变，请再点一次采用；尚未修改');
    stopDraftPlayback();scorePending=false;lyricsPreview=null;
    commit(plan.project,{resetLyrics:true});selected=project.notes[0]?.id||null;
    localDraft=null;draftShouldPersist=false;clearPendingDraft();$('localDraftDialog').close('adopted');render();toast('完整候选已覆盖工作区；原谱已备份，可撤销。');
  }finally{adoptingDraft=false;button.disabled=Boolean(job)||Boolean(lyricsTask);}
});
function draftPosition(){const state=draftPlayback;if(!state)return draftSeekPosition??draftAuditionRange?.from??localDraftRange?.from??0;return state.playing?clockPosition({position:state.position,startedAt:state.startedAt,speed:state.speed,end:state.to},ctx.currentTime):state.position;}
function updateDraftHighlight(){
  const second=draftPosition();
  for(const [id,p] of [['localDraftScore',localDraft]]){
    const view=$(id);if(!p)continue;let active=null;
    for(const node of view.querySelectorAll('[data-note]')){
      const start=Number(node.dataset.start),row=Number(node.dataset.row),svg=node.closest('svg'),rowStarts=svg.dataset.rowStarts.split(',').map(Number),note=p.notes.find(n=>n.id===node.dataset.note),origin=Number(view.dataset.previewOrigin||0);
      const end=Math.min(note?note.start+note.duration-origin:start,rowStarts[row+1]);
      const on=Boolean(draftPlayback)&&activeFragment(p,second,{id:node.dataset.note,start,duration:end-start},origin);
      node.classList.toggle('draft-active',on);node.classList.toggle('selected',node.dataset.note===draftSelectedNoteId);node.setAttribute('aria-pressed',String(node.dataset.note===draftSelectedNoteId));if(on)active=node;
    }
    if(draftFollow&&draftPlayback?.playing&&active){const bounds=active.getBoundingClientRect(),viewport=view.getBoundingClientRect();if(bounds.bottom>viewport.bottom-20||bounds.top<viewport.top+8){view.scrollTop+=bounds.top-viewport.top-24;}}
  }
}
function setDraftPreviewPage(index){
  if(!draftPreviewRange)return;
  const next=draftPage(draftPreviewRange,index).index;
  if(next===draftPreviewPage)return;
  draftPreviewPage=next;
  $('localDraftScore').scrollTop=0;
  renderDraftScores();
  updateDraftHighlight();
}
for(const [id,direction] of [['draftPreviousPage',-1],['draftNextPage',1]])on(id,'click',()=>{
  draftFollow=false;
  setDraftPreviewPage(draftPreviewPage+direction);
});
on('resumeDraftFollow','click',()=>{
  if(!draftPreviewRange)return;
  draftFollow=true;
  setDraftPreviewPage(draftPageAt(draftPreviewRange,draftPosition()));
  updateDraftHighlight();
});
function selectDraftNote(id){
  if(!localDraft||!draftPreviewRange)return;const position=draftNotePosition(localDraft,id,draftPage(draftPreviewRange,draftPreviewPage));if(position===null)return;
  if(draftIssueLoop&&(position<localDraftRange.from||position>=localDraftRange.to)){
    draftIssueLoop=false;$('stopDraftIssueLoop').hidden=true;localDraftRange={...draftAuditionRange};
  }
  const wasPlaying=Boolean(draftPlayback?.playing),kind=draftPlayback?.roll?'notes':draftPlayback?.kind||'notes',section=localDraftSections.find(s=>s.id===$('draftSectionSelect').value),to=draftIssueLoop?localDraftRange.to:sectionSeconds(localDraft,section).to;
  stopDraftPlayback();draftSelectedNoteId=id;draftSeekPosition=position;
  draftPlayback={kind,position,from:draftAuditionRange?.from??localDraftRange.from,to,playing:false,nodes:[],timer:null};updateDraftPlaybackUI();
  if(wasPlaying)startDraftPlayback(kind,true).catch(error=>toast(error.message,true));
}
on('localDraftScore','click',e=>{const note=e.target.closest('[data-note]');if(note)selectDraftNote(note.dataset.note);});
on('localDraftScore','keydown',e=>{if(e.key==='Enter'||e.key===' '){const note=e.target.closest('[data-note]');if(note){e.preventDefault();selectDraftNote(note.dataset.note);}}});
on('localDraftScore','dragstart',e=>e.preventDefault());
on('returnDraftStart','click',()=>{
  if(!localDraft||!draftAuditionRange)return;const wasPlaying=Boolean(draftPlayback?.playing),kind=draftPlayback?.roll?'notes':draftPlayback?.kind||'notes';stopDraftPlayback();draftIssueLoop=false;$('stopDraftIssueLoop').hidden=true;
  draftSelectedNoteId=null;draftSeekPosition=draftAuditionRange.from;localDraftRange={...draftAuditionRange};
  if(draftFollow&&draftPreviewRange)setDraftPreviewPage(draftPageAt(draftPreviewRange,draftSeekPosition));
  renderDraftScores();
  const section=localDraftSections.find(s=>s.id===$('draftSectionSelect').value);draftPlayback={kind,position:draftSeekPosition,from:draftSeekPosition,to:sectionSeconds(localDraft,section).to,playing:false,nodes:[],timer:null};updateDraftPlaybackUI();
  if(wasPlaying)startDraftPlayback(kind,true).catch(error=>toast(error.message,true));
});
function updateDraftPlaybackUI(){
  if(draftFollow&&draftPreviewRange&&draftPlayback?.playing)setDraftPreviewPage(draftPageAt(draftPreviewRange,draftPosition()));
  updateDraftHighlight();const state=draftPlayback,range=localDraftRange;
  muTracks.sync(state?.roll?{key:state.roll.key,position:draftPosition(),kind:state.kind,playing:state.playing}:null);
  $('pauseDraft').disabled=!state;$('pauseDraft').textContent=appText(state?.playing?'Ⅱ 暂停':'▶ 继续');
  $('draftPlayPosition').textContent=range?`${timeText(draftPosition())} / ${timeText(state?.to||range.to)}`:'00:00 / 00:00';
  const note=localDraft?.notes.find(n=>n.id===draftSelectedNoteId);$('draftSelectionStatus').textContent=appText(note?`已选音符 · 原音 ${timeText(timeAtBeat(localDraft,note.start))} · 点“继续”或选择试听来源`:'点击候选音符选择试听起点');$('returnDraftStart').disabled=!draftAuditionRange;
  for(const [id,kind] of [['playDraftOriginal','original'],['playDraftStem','stem'],['playDraftDrums','drums'],['playDraftNotes','notes']])$(id).setAttribute('aria-pressed',String(Boolean(state?.playing&&state.kind===kind)));
}
function stopDraftPlayback(keepPosition=false){
  draftPlaybackSerial++;
  if(draftPlayback){const position=draftPosition();clearInterval(draftPlayback.timer);for(const node of draftPlayback.nodes)try{node.stop();}catch{}if(keepPosition&&position<draftPlayback.to-.02)draftPlayback={...draftPlayback,position,playing:false,nodes:[],timer:null};else draftPlayback=null;}
  updateDraftPlaybackUI();
}
const matchMuAudition=createAuditionMatcher(renderMuAudition);
async function startDraftPlayback(kind,resume=false,roll=null){
  if(!localDraftRange||!$('localDraftDialog').open)return;
  const previous=draftPlayback,section=currentDraftSection(),requested=roll;
  if(resume&&!roll)roll=previous?.roll??null;
  if(roll){draftIssueLoop=false;$('stopDraftIssueLoop').hidden=true;}
  const from=roll?.range.from??localDraftRange.from;
  let to=roll?.range.to??(draftIssueLoop?localDraftRange.to:sectionSeconds(localDraft,section).to);
  if(roll&&kind==='original'&&original)to=Math.min(to,original.duration);
  if(kind==='mu-vocals'&&roll?.reference)to=Math.min(to,roll.reference.origin+roll.reference.buffer.duration);
  const position=requested?.position??(previous?draftPosition():draftSeekPosition??draftAuditionRange?.from??from);
  stopDraftPlayback();stopPlayback(false);
  const serial=draftPlaybackSerial;
  await ensureContext();
  if(serial!==draftPlaybackSerial||!$('localDraftDialog').open)return;
  if(kind==='notes')await prepareScoreTimbre(localDraft.notes.map(n=>n.midi));
  if(kind!=='mu-midi')await ensureSlowPlayback();
  if(serial!==draftPlaybackSerial||!$('localDraftDialog').open)return;
  if(position>=to)throw Error(tr('此位置已到试听范围末尾。','This position is at the end of the playback range.'));
  const speed=playbackSpeed,levels=roll&&kind!=='mu-vocals'?await matchMuAudition(original,roll,speed):null;
  if(serial!==draftPlaybackSerial||!$('localDraftDialog').open)return;
  let startedAt=ctx.currentTime+.05+audioLatency;
  const nodes=[],volume=Number($('volume').value),score=localDraft;
  let schedule=null;
  try{
    const output=roll?auditionOutput(ctx,volume*(levels?.[kind==='mu-midi'?'midi':'original']??1)):null;
    const destination=output?.input??ctx.destination;
    if(output)nodes.push(output);
    if(kind==='original'||kind==='stem'||kind==='drums'||kind==='mu-vocals'){
      let buffer=kind==='mu-vocals'?roll.reference.buffer:original,origin=kind==='mu-vocals'?roll.reference.origin:0;if(kind==='stem'||kind==='drums'){const section=localDraftSections.find(s=>s.id===$('draftSectionSelect').value),candidate=localDraftVariants.find(v=>v.id===selectedDraftVariants.get(section.id)),track=kind==='drums'?'drums':candidate?.source||section.source,resource=(kind==='stem'?audioResources.find(r=>r.id===candidate?.resourceId):null)||audioResources.filter(r=>r.source===track&&r.audioStart<=position&&r.audioEnd>=to).sort((a,b)=>(a.audioEnd-a.audioStart)-(b.audioEnd-b.audioStart))[0];if(!resource)throw Error('此候选没有可试听的分离音轨');buffer=await resourceBuffer(resource);origin=resource.audioStart;if(serial!==draftPlaybackSerial)return;}
      if(!buffer||position-origin>=buffer.duration)throw Error('此位置没有可试听的原曲音频');
      startedAt=ctx.currentTime+.05+audioLatency;
      const source=await createAudioPlayback(ctx,buffer,{when:startedAt-audioLatency,offset:position-origin,duration:Math.min(to-position,buffer.duration-(position-origin)),speed,gain:roll?1:volume,destination});nodes.push(source);
      if(serial!==draftPlaybackSerial||!$('localDraftDialog').open){for(const node of nodes)node.stop();return;}


    }else if(kind==='mu-midi'){
      startedAt=ctx.currentTime+.05;
      schedule=scheduleMuMidi(ctx,roll.notes,{startedAt,position,to,speed,volume:1,destination});
      nodes.push(schedule);schedule.tick();
    }else{
      if(!score)throw Error('候选谱不可用');
      for(const note of score.notes){if(note.midi===null)continue;const a=timeAtBeat(score,note.start),b=timeAtBeat(score,note.start+note.duration);if(b<=position||a>=to)continue;const begin=Math.max(a,position),end=Math.min(b,to);nodes.push(synthNote(ctx,ctx.destination,note.midi,startedAt+(begin-position)/speed,Math.max(.001,(end-begin)*.94/speed),volume*.25));}
    }
  }catch(error){for(const node of nodes)try{node.stop();}catch{}throw error;}
  draftPlayback={kind,position,from,to,startedAt,speed,playing:true,nodes,timer:null,roll};
  draftPlayback.timer=setInterval(()=>{if(!draftPlayback?.playing)return;schedule?.tick();updateDraftPlaybackUI();if(draftPosition()>=draftPlayback.to-.02){if(draftIssueLoop){const kind=draftPlayback.kind;stopDraftPlayback();draftSeekPosition=localDraftRange.from;startDraftPlayback(kind).catch(error=>toast(error.message,true));}else stopDraftPlayback();}},45);
  updateDraftPlaybackUI();
}
on('playDraftOriginal','click',()=>startDraftPlayback('original'));
on('playDraftDrums','click',()=>startDraftPlayback('drums'));
on('playDraftStem','click',()=>startDraftPlayback('stem'));
on('playDraftNotes','click',()=>startDraftPlayback('notes'));
on('pauseDraft','click',()=>{if(!draftPlayback)return;if(draftPlayback.playing)stopDraftPlayback(true);else startDraftPlayback(draftPlayback.kind,true).catch(error=>toast(error.message,true));});
$('localDraftDialog').addEventListener('close',()=>{draftCacheProbe?.controller.abort();draftCacheProbe=null;draftIssueLoop=false;stopDraftPlayback();updatePendingDraftBar();if($('localDraftDialog').returnValue!=='adopted'&&!adoptingDraft&&draftShouldPersist&&localDraft)toast('候选已收起，点击页面顶部“继续查看候选”即可恢复。');});
$('localDraftDialog').addEventListener('close',muReview.cancel);
$('localDraftDialog').addEventListener('close',muTracks.close);
on('alignAtPlayhead','click',()=>{$('alignmentBeat').value=Math.max(0,snap(scoreBeat(playPosition)));$('alignmentSecond').value=(playPosition+project.offset).toFixed(2);});
on('addAlignment','click',()=>{
  const beat=Number($('alignmentBeat').value),second=Number($('alignmentSecond').value);
  if(!Number.isFinite(beat)||beat<0||Math.abs(snap(beat)-beat)>.001||!Number.isFinite(second))throw Error('请填写有效的四分之一拍和原曲秒数');
  const endBeat=Math.max(1,(project.notes.at(-1)?.start||0)+(project.notes.at(-1)?.duration||0));
  const existing=project.timeAnchors?.length?project.timeAnchors:[{beat:0,second:project.offset},{beat:endBeat,second:timeAtBeat(project,endBeat)}];
  const points=[...existing.filter(a=>a.beat!==beat),{beat,second}].sort((a,b)=>a.beat-b.beat);
  commit({...project,timeAnchors:points,offset:points[0].second});toast('对齐点已更新，试听和导出将使用新时间映射。');
});
on('removeAlignment','click',()=>{const beat=Number($('alignmentBeat').value),points=project.timeAnchors||[];if(points.length<=2||beat===points[0].beat||beat===points.at(-1).beat)throw Error('只能删除中间对齐点');commit({...project,timeAnchors:points.filter(a=>a.beat!==beat)});toast('已删除中间对齐点。');});
async function ensureContext(){ctx ||= new AudioContext();await ctx.resume();return ctx;}
function mainPosition(){return mainClock?clockPosition(mainClock,ctx.currentTime):playPosition;}
function stopPlayback(reset=true){stopFragmentPreview();pitchPreviewSerial++;sequenceEntry?.stop();stopTimbreVoices();mainPlaybackSerial++;playStarting=false;if(playing)playPosition=mainPosition();playing=false;clearInterval(timer);timer=null;for(const node of playNodes)try{node.stop();}catch{}playNodes=[];if(reset){playPosition=0;deactivateMarkerLoop();}setShortcutCaption($('play'),appText('▶'));updateTime();}
function updateTime(){const duration=totalSeconds();$('playTime').textContent=`${timeText(playPosition)} / ${timeText(duration)}`;$('seek').value=clamp(playPosition/duration*100,0,100);syncScoreAtPlayhead();syncScoreCursor();staffWorkspace?.updatePlayhead(scoreBeat(playPosition),playing);drawWavePointer();drawSectionPointer();syncLyricsAtPlayhead();}
async function play({continueLoop=false}={}){formattedPreview?.stopAudio();if(playing||playStarting){stopPlayback(false);return;}const serial=++mainPlaybackSerial;playStarting=true;try{stopFragmentPreview();stopDraftPlayback();if(transcribing)throw Error('正在生成新谱，请稍候');if((scorePending||!project.notes.some(n=>n.midi!==null))&&$('playMode').value==='synth')throw Error(tr('还没有可播放的谱音，可切换到原始音频。','No score notes to play. You can switch to original audio.','再生できる音符がありません。原曲に切り替えられます。'));await ensureContext();await ensureSlowPlayback();if(serial!==mainPlaybackSerial)return;const mode=$('playMode').value;if(mode==='synth'){await prepareScoreTimbre(project.notes.map(n=>n.midi));if(serial!==mainPlaybackSerial)return;}if(mode!=='synth'&&!original)throw Error('请先导入原始音频。');
  if(checkMarkerLoop())updateMarkerControls();
  if(serial!==mainPlaybackSerial)return;
  if(!continueLoop&&!markerLoop){const note=currentNote();noteLoop=$('loop').checked&&note?{start:Math.max(0,scoreSecond(note.start)-1.5),end:Math.min(totalSeconds(),scoreSecond(note.start+note.duration)+2)}:null;if(!staffWorkspace?.active){selected=null;selectedGap=null;selectedIds.clear();render();}}
  const loop=markerLoop||barLoop||($('loop').checked&&noteLoop);
  if(loop&&(playPosition<loop.start||playPosition>=loop.end))playPosition=loop.start;
  if(!markerLoop&&playPosition>=totalSeconds()-.01)playPosition=0;
  playEnd=loop?Math.min(totalSeconds(),loop.end):totalSeconds();playOrigin=playPosition;playStarted=ctx.currentTime+.045+audioLatency;playing=true;mainClock={position:playOrigin,startedAt:playStarted,speed:playbackSpeed,end:playEnd};
  const volume=Number($('volume').value);
  if(mode==='synth')for(const n of project.notes){if(n.midi===null)continue;const start=scoreSecond(n.start),end=scoreSecond(n.start+n.duration);if(end<=playPosition||start>=playEnd)continue;const when=playStarted+Math.max(0,start-playPosition)/playbackSpeed,dur=(Math.min(end,playEnd)-Math.max(playPosition,start))/playbackSpeed;playNodes.push(synthNote(ctx,ctx.destination,n.midi,when,dur*.95,volume*.22));}
  if(mode!=='synth'){const audioBuffer=original,offset=playPosition+(scorePending?0:project.offset),delay=Math.max(0,-offset),length=Math.min(playEnd-playPosition-delay,audioBuffer.duration-Math.max(0,offset));if(length>0){const source=await createAudioPlayback(ctx,audioBuffer,{when:playStarted-audioLatency+delay/playbackSpeed,offset:Math.max(0,offset),duration:length,speed:playbackSpeed,gain:volume});if(serial!==mainPlaybackSerial){source.stop();return;}playNodes.push(source);}}

  setShortcutCaption($('play'),appText('Ⅱ'));updateTime();timer=setInterval(()=>{if(!playing)return;playPosition=mainPosition();updateTime();
    if(playPosition>=playEnd){if(loop){stopPlayback(false);playPosition=loop.start;play({continueLoop:true}).catch(e=>toast(e.message,true));}else stopPlayback();}
  },35);
  }catch(error){if(serial===mainPlaybackSerial){stopPlayback(false);deactivateMarkerLoop();}throw error;}finally{if(serial===mainPlaybackSerial)playStarting=false;}
}
function noteAtPlayhead(){
  const beat=scoreBeat(playPosition);
  return project.notes.find(n=>beat>=n.start&&beat<n.start+n.duration)||null;
}
function scorePartAtPlayhead(id){
  const parts=[...$('score').querySelectorAll(`[data-note="${id}"]`)],beat=scoreBeat(playPosition);
  return parts.filter(part=>Number(part.dataset.start)<=beat+1e-6).at(-1)||parts[0];
}
function scrollToScoreNote(id,force=false){
  if(!id||!force)return;
  if(staffWorkspace?.active){staffWorkspace.focusNote(id);return;}
  const el=scorePartAtPlayhead(id),viewport=$('scoreViewport');if(!el)return;
  const box=el.getBoundingClientRect(),area=viewport.getBoundingClientRect(),timeline=$('play').closest('.timeline-panel').getBoundingClientRect();
  const visibleTop=timeline.bottom>area.top&&timeline.top<area.bottom?Math.max(area.top,timeline.bottom+8):area.top;
  if(force||box.top<visibleTop+35||box.bottom>area.bottom-35){
    viewport.scrollTop+=box.top-visibleTop-Math.max(20,(area.bottom-visibleTop)*.25);
  }
  if(!isBarredWorkspace()&&(force||box.left<area.left+65||box.right>area.right-65))viewport.scrollLeft+=box.left-area.left-area.width*.32;
}
function syncScoreAtPlayhead(force=false){
  if(scorePending||transcribing)return;
  const active=playing?noteAtPlayhead()?.id:null,part=active?scorePartAtPlayhead(active):null,marker=part?`${active}:${part.dataset.start}`:null;
  if(marker!==playingNoteId||force){
    $('score').querySelectorAll('[data-playing]').forEach(el=>el.removeAttribute('data-playing'));
    if(part)part.dataset.playing='1';
    playingNoteId=marker;

  }
}
const cursorGeometry=new WeakMap();
function syncScoreCursor(){
  const beat=Math.max(0,scoreBeat(playPosition)),display=$('cursorBeatPosition'),value=+(beat+1).toFixed(4);

  if(display){
    const staff=staffWorkspace?.active,barred=staff||isBarredWorkspace(),span=barred?barLength(project.meter):scoreBeatsPerRow;
    const storedPickup=project.engraving?.pickup||0,pickup=staff&&storedPickup<span?storedPickup:0;
    const bar=beat<pickup?0:Math.floor((beat-pickup)/span)+1;
    const inBar=+(1+beat-(bar?pickup+(bar-1)*span:0)).toFixed(4);
    display.textContent=tr(`光标：第 ${value} 拍 · 第 ${bar} ${barred?'小节':'行'} / ${inBar} 拍`,`Cursor: beat ${value} · ${barred?'bar':'row'} ${bar} / beat ${inBar}`,`カーソル：第${value}拍 · 第${bar}${barred?'小節':'行'} / ${inBar}拍`);display.dataset.beat=String(beat);
  }
  const svg=$('score').querySelector('svg'),cursor=$('scorePlaybackCursor');if(!svg||!cursor)return;
  let position=null;
  if(svg.classList.contains('graphical-score')){let geometry=cursorGeometry.get(svg);if(!geometry){geometry={starts:svg.dataset.rowStarts.split(',').map(Number),ys:svg.dataset.rowYs.split(',').map(Number),heights:svg.dataset.rowHeights.split(',').map(Number),left:Number(svg.dataset.left),zoom:Number(svg.dataset.zoom)};cursorGeometry.set(svg,geometry);}position=scoreCursorPosition(beat,geometry);}
  else{const n=noteAtPlayhead(),part=n?scorePartAtPlayhead(n.id):null,box=part?.querySelector('rect')?.getBBox();if(box)position={x:box.x+box.width*clamp((beat-Number(part.dataset.start))/n.duration,0,1),y1:box.y-6,y2:box.y+box.height+6};}
  if(!position&&!svg.classList.contains('graphical-score')){
    const pin=[...svg.querySelectorAll('[data-workspace-marker]')].find(el=>Math.abs(Number(el.dataset.markerBeat)-beat)<1e-7);
    if(pin)position={x:Number(pin.dataset.markerX),y1:Number(pin.dataset.markerTop),y2:Number(pin.dataset.markerBottom)};
  }
  cursor.style.display=position?'':'none';if(!position)return;
  const {x,y1,y2}=position,line=cursor.querySelector('line');for(const [key,value] of Object.entries({x1:x,x2:x,y1,y2}))line.setAttribute(key,value);
  cursor.querySelector('path').setAttribute('d',`M${x-4},${y1-5}h8l-4,5z`);cursor.dataset.beat=beat;cursor.dataset.row=position.row??'';
}
function seekTo(seconds,resume=playing){
  if(markerLoop&&(seconds<markerLoop.start-1e-8||seconds>=markerLoop.end))deactivateMarkerLoop();
  stopPlayback(false);playPosition=clamp(seconds,0,totalSeconds());updateTime();
  if(!scorePending&&!transcribing)$('freeStart').value=Math.max(1,snap(scoreBeat(playPosition),EDIT_STEP)+1);
  if(resume)play({continueLoop:true}).catch(err=>toast(err.message,true));
}
function focusPlayhead(){
  if(scorePending||transcribing){toast('此音频尚无可定位的简谱。');return;}
  stopPlayback(false);$('freeStart').value=Math.max(1,snap(scoreBeat(playPosition),EDIT_STEP)+1);
  const n=noteAtPlayhead();
  if(!n){toast('已定位空白位置；可在工作区直接写入音符。');return;}selectNote(n.id);scrollToScoreNote(n.id,true);
}
async function audition(){const n=currentNote();if(n?.midi===null||!n)return;const serial=++pitchPreviewSerial;await ensureContext();await prepareScoreTimbre([n.midi]);if(serial!==pitchPreviewSerial)return;const seconds=timeAtBeat(project,n.start+n.duration)-timeAtBeat(project,n.start);synthNote(ctx,ctx.destination,n.midi,ctx.currentTime+.01,Math.max(.001,seconds*.95/playbackSpeed),Number($('volume').value)*.3);}
function freeStartBeat(){const start=Number($('freeStart').value)-1;if(!Number.isFinite(start)||start<0||start>14399||Math.abs(snap(start,EDIT_STEP)-start)>.00001)throw Error('起始拍须从 1 开始，以 1/16 拍递增');return start;}
function addNote(rest=false){
  const start=Number($('insertStart').value)-1,duration=Number($('insertDuration').value),midi=rest?null:$('insertPitch').value==='rest'?null:Number($('insertPitch').value);
  if(!Number.isFinite(start)||start<0||start>14399||Math.abs(snap(start,EDIT_STEP)-start)>1e-6)throw Error('起始拍须从 1 开始，以 1/16 拍递增');
  if(!Number.isFinite(duration)||duration<EDIT_STEP||duration>128||Math.abs(snap(duration,EDIT_STEP)-duration)>1e-6)throw Error('时长须为 1/16–128 拍，以 1/16 拍递增');
  if(start+duration>14400)throw Error('音符超出工程时间范围');
  if(midi===null){if(duration>64)throw Error('一次最多留出 64 拍空白');commit(replaceRange(project,start,start+duration,[]),{keepPlayback:true});$('insertStart').value=start+duration+1;toast('已留出空拍，可撤销。');return;}
  if(project.notes.some(n=>n.start<start+duration-1e-6&&n.start+n.duration>start+1e-6))throw Error('这里已有音符；请选空白处插入，或在谱面选中后修改原音符。');
  if(midi!==null&&(!Number.isInteger(midi)||midi<21||midi>108))throw Error('请选择有效音高');
  const added={id:uid(),start,duration,midi,confidence:1,reviewStatus:'reviewed',lyric:''};
  commit({...project,notes:[...project.notes,added].sort((a,b)=>a.start-b.start)},{keepPlayback:true});selectNote(added.id);$('insertStart').value=start+duration+1;
}
function removeNote(){if(selected)commit({...project,notes:project.notes.filter(n=>n.id!==selected)},{keepPlayback:true});}
function undoAction(back=false){if(job)return;const from=back?redo:undo,to=back?undo:redo;if(!from.length)return;const resume=playing;stopPlayback(false);to.push(historySnapshot());closeLyricPopup();const restored=from.pop();project=restored.project||restored;selected=restored.selection?.selected||null;selectedIds=new Set(restored.selection?.ids||[]);selectedGap=restored.selection?.gap??null;selectionAnchor=restored.selection?.anchor||null;selectedSectionId=null;lyricSelection=restored.lyricSelection||null;selectedLyricIds=new Set(restored.lyricIds||[]);lyricsPreview=restored.lyricsPreview??null;if(restored.audio)restoreAudioState(restored.audio);persist();render();if(resume)play({continueLoop:true}).catch(err=>toast(err.message,true));}

for(const id of ['key','targetKey','draftKey'])KEYS.forEach((key,i)=>$(id).add(new Option(key,i)));
$('notePitch').add(new Option('0 · 休止符','rest'));for(let m=21;m<=108;m++)$('notePitch').add(new Option(`${pitchName(m)} · MIDI ${m}`,m));
$('insertPitch').add(new Option('0 · 休止符','rest'));for(let m=21;m<=108;m++)$('insertPitch').add(new Option(`${pitchName(m)} · MIDI ${m}`,m));$('insertPitch').value='60';
function svgPoint(e,svg){const box=svg.getBoundingClientRect(),scale=svg.viewBox.baseVal.width/box.width;return {x:(e.clientX-box.left)*scale,y:(e.clientY-box.top)*scale,scale};}
function rowAtPointer(e,svg){const point=svgPoint(e,svg),ys=svg.dataset.rowYs?.split(',').map(Number);if(!ys)return clamp(Math.floor((point.y-Number(svg.dataset.rowTop)+27)/Number(svg.dataset.rowHeight)),0,svg.dataset.rowStarts.split(',').length-2);return Math.max(0,ys.findLastIndex(y=>point.y>=y-27));}
function beatAtPointer(e,svg,row){const rows=svg.dataset.rowStarts.split(',').map(Number);return snap(rows[row]+(svgPoint(e,svg).x-Number(svg.dataset.left))/Number(svg.dataset.zoom),EDIT_STEP);}
function activateScoreItem(g,e){if(!g)return;const start=Number(g.dataset.start);if(g.dataset.note){const svg=g.closest('.graphical-score'),note=project.notes.find(n=>n.id===g.dataset.note),beat=e?.clientX!==undefined&&svg&&svg.dataset.rowStarts?clamp(beatAtPointer(e,svg,Number(g.dataset.row)),note.start,note.start+note.duration-EDIT_STEP):start;if(e&&(e.ctrlKey||e.metaKey||e.shiftKey)){setNoteSelection(chooseNotes(project.notes,chosenIds(),g.dataset.note,{toggle:e.ctrlKey||e.metaKey,range:e.shiftKey,anchor:selectionAnchor}),{keepLyrics:true});if(!e.shiftKey)selectionAnchor=g.dataset.note;seekTo(scoreSecond(beat));return;}selectNote(g.dataset.note);seekTo(scoreSecond(beat));return;}const svg=g.closest('.graphical-score'),duration=Number(g.dataset.gapDuration),beat=e?.clientX!==undefined&&svg?clamp(beatAtPointer(e,svg,Number(g.dataset.row)),start,start+duration-EDIT_STEP):start;selectGap(beat);seekTo(scoreSecond(beat));}
function clickTimelineGap(e){const svg=e.target.closest('.graphical-score')||score.querySelector('.graphical-score');if(!svg)return;const grid=e.target.closest('[data-timeline-grid]'),rows=svg.dataset.rowStarts.split(',').map(Number),row=grid?Number(grid.dataset.timelineGrid):rowAtPointer(e,svg),beat=clamp(beatAtPointer(e,svg,row),rows[row],rows[row+1]-EDIT_STEP);selectGap(beat);seekTo(scoreSecond(beat));}
on('score','click',e=>{const pin=e.target.closest('[data-workspace-marker]');if(pin){locateWorkspaceMarker(pin.dataset.workspaceMarker);return;}if(suppressScoreClick){suppressScoreClick=false;return;}const word=e.target.closest('.score-lyric-bar');if(word){selectScoreLyric(word.dataset.lyric,word,e);return;}const item=e.target.closest('[data-note],[data-free-start]');if(item)activateScoreItem(item,e);else if(e.target.closest('.graphical-score'))clickTimelineGap(e);else clearSelection();});on('score','keydown',e=>{const pin=e.target.closest('[data-workspace-marker]');if(pin&&['Enter',' '].includes(e.key)){e.preventDefault();locateWorkspaceMarker(pin.dataset.workspaceMarker);return;}if(e.key==='Enter'){e.preventDefault();const word=e.target.closest('.score-lyric-bar');if(word)selectScoreLyric(word.dataset.lyric,word);else activateScoreItem(e.target.closest('[data-note],[data-free-start]')); }});
function setNoteSelection(ids,{keepLyrics=false}={}){if(!lyricLinking&&!keepLyrics)clearLyricSelection();const valid=new Set(project.notes.map(n=>n.id));selectedIds=new Set([...ids].filter(id=>valid.has(id)));selected=selectedIds.size===1?[...selectedIds][0]:null;if(selected)selectedIds.clear();selectedGap=null;updateSelectionStyles();renderEditor();renderTimingReview();renderSelectionTools();renderLyrics();}
function updateSelectionStyles(){const ids=chosenIds(),words=chosenLyricIds();$('score').classList.toggle('multi-selection',ids.size+words.size>1);$('score').querySelectorAll('[data-note]').forEach(g=>g.classList.toggle('selected',ids.has(g.dataset.note)));$('score').querySelectorAll('.score-lyric-bar').forEach(g=>g.classList.toggle('selected',words.has(g.dataset.lyric)));}
function renderSelectionTools(){refreshEntryTools();renderLinkedStatus();$('mixedClipboardOptions').hidden=clipboardKind!=='mixed';const ids=chosenIds(),busy=Boolean(job)||scorePending||transcribing,n=ids.size;for(const id of ['toolbarLyricSplit','noteLyricSplit','batchLyricSplit'])$(id).disabled=busy||Boolean(lyricsTask)||lyricsPreview!==null||!project.notes.some(n=>ids.has(n.id)&&n.midi!==null);document.querySelector('.clipboard-tool').hidden=false;document.querySelector('.inspector').classList.toggle('has-selection',n>0);$('selectionCount').textContent=appText(n?`已选 ${n} 音`:selectedGap!==null?`插入第 ${+(selectedGap+1).toFixed(4)} 拍`:'未选择');$('noteLyricSave').disabled=busy||Boolean(lyricsTask)||n!==1;$('noteLyrics').disabled=busy||Boolean(lyricsTask)||n!==1;$('toolbarCopy').disabled=busy||!n;$('toolbarPaste').disabled=busy||!noteClipboard;$('toolbarSplit').disabled=busy||n!==1||currentNote()?.duration<EDIT_STEP*2;$('toolbarMerge').disabled=busy||!(continuousSelection(project.notes,ids)||n===1&&project.notes.indexOf(currentNote())<project.notes.length-1);$('toolbarDelete').disabled=busy||!n;$('clearSelection').disabled=!n&&selectedGap===null&&!lyricSelection;$('copyNotes').disabled=busy||!n;$('loopSelection').disabled=busy||!n;$('batchReplace').disabled=busy||n<2;$('contextEditor').hidden=lyricsOpen;$('lyricsPanel').hidden=!lyricsOpen;if(lyricsOpen&&lyricPopupOpen)closeLyricPopup();$('lyricsToggle').ariaPressed=String(lyricsOpen);$('editorToolsTab').ariaPressed=String(!lyricsOpen);renderLyricTools();formattedPreview?.refresh();}
function marqueeRect(){const d=marqueeDrag,box=$('score').getBoundingClientRect(),x2=d.currentX-box.left,y2=d.currentY-box.top;return {left:Math.min(d.contentX,x2),top:Math.min(d.contentY,y2),width:Math.abs(x2-d.contentX),height:Math.abs(y2-d.contentY)};}
function setScoreSelection(notes,words){
  selectedIds=new Set(notes);selected=selectedIds.size===1?[...selectedIds][0]:null;if(selected)selectedIds.clear();selectedGap=null;
  selectedLyricIds=new Set(words);lyricSelection=[...selectedLyricIds].at(-1)||null;closeLyricPopup();
  updateSelectionStyles();renderEditor();renderTimingReview();renderSelectionTools();renderLyrics();
}
function updateMarquee(){
  if(!marqueeDrag?.moved)return;const r=marqueeRect(),el=$('marqueeBox');el.hidden=false;Object.assign(el.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  const box=$('score').getBoundingClientRect(),hit=g=>{const b=g.getBoundingClientRect();return b.right>=box.left+r.left&&b.left<=box.left+r.left+r.width&&b.bottom>=box.top+r.top&&b.top<=box.top+r.top+r.height;};
  const notes=[...$('score').querySelectorAll('.timeline-note[data-note]')].filter(g=>hit(g.querySelector('.timeline-ribbon'))).map(g=>g.dataset.note);
  const words=[...$('score').querySelectorAll('.score-lyric-bar')].filter(g=>hit(g.querySelector('.lyric-ribbon'))).map(g=>g.dataset.lyric);
  setScoreSelection(combineSelection(marqueeDrag.base,notes,marqueeDrag.mode),combineSelection(marqueeDrag.words,words,marqueeDrag.mode));
}
function autoScrollMarquee(){if(!marqueeDrag)return;const v=$('scoreViewport'),b=v.getBoundingClientRect(),d=marqueeDrag;if(d.moved){const delta=d.currentY<b.top+32?-10:d.currentY>b.bottom-32?10:0;if(delta){v.scrollTop+=delta;updateMarquee();}}marqueeFrame=requestAnimationFrame(autoScrollMarquee);}
function positionPreviewLabel(group){const ribbon=group.querySelector('.timeline-ribbon'),x=Number(ribbon.getAttribute('x')),y=Number(ribbon.getAttribute('y')),width=Number(ribbon.getAttribute('width')),label=group.querySelector('.timeline-label');let mark=group.querySelector('.timeline-tiny');if(label){const fits=width>=Math.max(18,noteMeasureContext.measureText(label.textContent).width+9);label.style.display=fits?'':'none';label.setAttribute('x',String(x+width/2));if(!fits&&!mark){mark=document.createElementNS('http://www.w3.org/2000/svg','path');mark.classList.add('timeline-tiny');mark.setAttribute('stroke','#324b3b');mark.setAttribute('stroke-width','1.4');mark.setAttribute('pointer-events','none');group.append(mark);}if(mark)mark.style.display=fits?'none':'';}if(mark)mark.setAttribute('d',`M${x+width/2} ${y+12}v13`);}
const scoreRoot=$('score');
function renderMarqueeMode(){const button=$('marqueeMode');setShortcutCaption(button,tr(marqueeMode?'框选：开':'框选：关',marqueeMode?'Box select: on':'Box select: off',marqueeMode?'範囲選択：オン':'範囲選択：オフ'));button.setAttribute('aria-pressed',String(marqueeMode));scoreRoot.classList.toggle('marquee-mode',marqueeMode);}
on('marqueeMode','click',()=>{cancelScoreGesture();marqueeMode=!marqueeMode;renderMarqueeMode();});
renderMarqueeMode();
function moveScoreCursor(e){const svg=scoreRoot.querySelector('.graphical-score');if(!svg?.dataset.rowStarts)return;const rows=svg.dataset.rowStarts.split(',').map(Number),row=rowAtPointer(e,svg),beat=clamp(beatAtPointer(e,svg,row),rows[row],rows[row+1]-EDIT_STEP);seekTo(scoreSecond(beat),false);}
let scoreDragFrame=0;
function dragGeometry(svg){return {starts:svg.dataset.rowStarts.split(',').map(Number),ys:svg.dataset.rowYs.split(',').map(Number),left:Number(svg.dataset.left),zoom:Number(svg.dataset.zoom)};}
function extendDragRows(d){
  const g=dragGeometry(d.svg),point=svgPoint({clientX:d.currentX,clientY:d.currentY},d.svg),step=Number(d.svg.dataset.beatsPerRow);
  if(point.y<g.ys.at(-1)-12||g.starts.at(-1)+step>14400)return;
  const heights=d.svg.dataset.rowHeights.split(',').map(Number),y=g.ys.at(-1)+heights.at(-1),height=Number(d.svg.dataset.rowHeight);
  g.starts.push(g.starts.at(-1)+step);g.ys.push(y);heights.push(height);
  d.svg.dataset.rowStarts=g.starts;d.svg.dataset.rowYs=g.ys;d.svg.dataset.rowHeights=heights;
  const h=y+height+28;d.svg.setAttribute('height',h);d.svg.viewBox.baseVal.height=h;
  d.svg.insertAdjacentHTML('beforeend',`<rect data-drag-row="1" x="${g.left-8}" y="${y-27}" width="${step*g.zoom+16}" height="55" fill="#f6f8f2" rx="8" pointer-events="none"/>`);
}
function beginFloatingDrag(d,e,caption){
  const ribbon=d.element.querySelector('.timeline-ribbon,.lyric-ribbon').getBoundingClientRect();
  d.currentX=e.clientX;d.currentY=e.clientY;d.grabX=e.clientX-ribbon.left;d.grabY=e.clientY-ribbon.top;
  const geom=dragGeometry(d.svg),point=svgPoint(e,d.svg);d.grabBeat=geom.starts[d.row]+(point.x-geom.left)/geom.zoom-d.start;
  d.ghost=document.createElement('div');d.ghost.className='score-drag-ghost';d.ghost.setAttribute('aria-hidden','true');d.ghost.textContent=caption;
  d.ghost.style.width=Math.max(24,Math.min(ribbon.width,600))+'px';d.ghost.style.height=ribbon.height+'px';d.ghost.hidden=true;document.body.append(d.ghost);
  d.target=scoreRoot;scoreRoot.setPointerCapture(e.pointerId);scoreDragFrame=requestAnimationFrame(autoScrollScoreDrag);
}
function selectedDragGroup(kind,id){
  const notes=chosenIds(),words=chosenLyricIds();if(!(kind==='note'?notes:words).has(id)||notes.size+words.size<2)return null;
  const group={noteIds:new Set(notes),lyricIds:new Set(words)};
  if(linkedActive()){const linked=associatedGroup(selectionProject(),{noteIds:[...notes],lyricIds:[...words]});for(const id of linked.noteIds)group.noteIds.add(id);for(const id of linked.lyricIds)group.lyricIds.add(id);}
  return group;
}
function dragMoveProject(d,kind){
  if(d.moveGroup)return moveScoreSelection(selectionProject(),d.moveGroup,{from:d.start,to:d.previewStart,maxSeconds:original?.duration||3600});
  if(d.linkedGroup?.noteIds.size)return retimeAssociated(selectionProject(),{kind,id:kind==='note'?d.id:d.token.id,start:d.previewStart,end:kind==='note'?d.previewStart+d.duration:d.previewEnd,group:d.linkedGroup,maxSeconds:original?.duration||3600,validate:false}).project;
  if(kind==='note')return {...selectionProject(),notes:project.notes.map(n=>n.id===d.id?{...n,start:d.previewStart,reviewStatus:'reviewed'}:n)};
  const delta=timeAtBeat(project,d.previewStart)-(d.token.start??timeAtBeat(project,d.start));
  const ids=d.wordIds||new Set([d.token.id]);
  const lyrics=scoreLyricTokens().map(t=>{if(!ids.has(t.id))return t;const start=(t.start??timeAtBeat(project,t.beatStart))+delta,end=(t.end??timeAtBeat(project,t.beatEnd))+delta;if(start<0||end>(original?.duration||3600)+1e-6)throw Error('歌词移动超出原音范围');return {...t,start,end,reviewed:true};});
  return {...lyricViewProject(),notes:project.notes,lyrics};
}
function drawFreeDrag(d,kind){
  d.ghost.hidden=false;Object.assign(d.ghost.style,{left:(d.currentX-d.grabX)+'px',top:(d.currentY-d.grabY)+'px'});
  const group=d.moveGroup||d.linkedGroup,ids=group?.noteIds||new Set(kind==='note'?[d.id]:[]),words=group?.lyricIds||(kind==='lyric'?d.wordIds||new Set([d.token.id]):new Set());
  for(const el of d.svg.querySelectorAll('[data-note],.score-lyric-bar'))if(ids.has(el.dataset.note)||words.has(el.dataset.lyric))el.style.opacity='.25';
  let preview=d.svg.querySelector('[data-drop-preview]');if(!preview){preview=document.createElementNS('http://www.w3.org/2000/svg','g');preview.dataset.dropPreview='1';preview.setAttribute('pointer-events','none');d.svg.append(preview);}
  try{
    const candidate=dragMoveProject(d,kind),moving=candidate.notes.filter(n=>ids.has(n.id));
    d.invalid=false;d.candidate=candidate;d.collisions=project.notes.filter(n=>!ids.has(n.id)&&moving.some(m=>n.start<m.start+m.duration-1e-6&&n.start+n.duration>m.start+1e-6));
    preview.innerHTML=linkedPreviewSVG(candidate,{noteIds:ids,lyricIds:words},{...dragGeometry(d.svg),flats:$('flats').checked});
    d.ghost.classList.toggle('overlapping',Boolean(d.collisions.length));d.ghost.classList.remove('invalid');
  }catch(error){d.invalid=true;d.error=error.message;preview.replaceChildren();d.ghost.classList.add('invalid');}
}
function cleanScoreDrag(){
  cancelAnimationFrame(scoreDragFrame);document.body.classList.remove('score-dragging');
  for(const d of [noteDrag,lyricDrag])d?.ghost?.remove();
  $('score').querySelectorAll('[data-drop-preview]').forEach(el=>el.remove());$('score').querySelectorAll('[data-note],.score-lyric-bar').forEach(el=>el.style.opacity='');
}
function advanceNoteDrag(e){
  const d=noteDrag;if(!d)return;d.currentX=e.clientX;d.currentY=e.clientY;
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>4)d.moved=true;if(!d.moved)return;
  const n=project.notes.find(x=>x.id===d.id),i=project.notes.indexOf(n),prev=project.notes[i-1],next=project.notes[i+1];if(!n)return;
  if(d.mode==='move'){
    extendDragRows(d);const point=svgPoint(e,d.svg);d.previewStart=pointerBeat(point.x,point.y,dragGeometry(d.svg),d.grabBeat);d.previewDuration=d.duration;drawFreeDrag(d,'note');return;
  }
  const delta=snap((e.clientX-d.x)/d.zoom,EDIT_STEP);
  if(d.mode==='resize-start'){d.previewStart=snap(clamp(d.start+delta,prev?prev.start+prev.duration:0,d.end-EDIT_STEP),EDIT_STEP);d.previewDuration=d.end-d.previewStart;const shift=(d.previewStart-d.start)*Number(d.svg.dataset.zoom),ribbon=d.element.querySelector('.timeline-ribbon'),handle=d.element.querySelector('[data-resize="start"]'),baseX=Number(d.element.dataset.baseX||ribbon.getAttribute('x')),baseWidth=Number(d.element.dataset.baseWidth||ribbon.getAttribute('width'));d.element.dataset.baseX=baseX;d.element.dataset.baseWidth=baseWidth;ribbon.setAttribute('x',String(baseX+shift));ribbon.setAttribute('width',String(Math.max(2,baseWidth-shift)));positionPreviewLabel(d.element);handle?.setAttribute('x',String(baseX+shift-6));}
  else{const maxEnd=Math.min(14400,d.start+128,next?.start??14400);d.previewDuration=snap(clamp(d.duration+delta,EDIT_STEP,maxEnd-d.start),EDIT_STEP);const ribbon=d.element.querySelector('.timeline-ribbon'),handle=d.element.querySelector('[data-resize="end"]'),baseX=Number(d.element.dataset.baseX||ribbon.getAttribute('x')),width=Math.max(2,(d.start+d.previewDuration-d.fragmentStart)*Number(d.svg.dataset.zoom));d.element.dataset.baseX=baseX;ribbon.setAttribute('width',String(Math.max(2,width-2)));positionPreviewLabel(d.element);handle?.setAttribute('x',String(baseX+width-9));}

}
function autoScrollScoreDrag(){
  const d=noteDrag||lyricDrag;if(!d)return;
  if(d.moved&&d.mode==='move'){const view=$('scoreViewport'),box=view.getBoundingClientRect(),delta=d.currentY<box.top+32?-12:d.currentY>box.bottom-32?12:0;if(delta){view.scrollTop+=delta;const e={clientX:d.currentX,clientY:d.currentY};if(noteDrag)advanceNoteDrag(e);else moveLyricDrag(e);}}
  scoreDragFrame=requestAnimationFrame(autoScrollScoreDrag);
}
function commitScoreEdit(next){
  if(lyricsPreview===null)commit(next,{keepPlayback:true,resetLyrics:true});
  else{const preview=normalizeLyrics(next.lyrics||[],next.notes),legacy=new Map(project.notes.map(n=>[n.id,n.lyric]));commit({...next,lyrics:project.lyrics,notes:next.notes.map(n=>({...n,lyric:legacy.has(n.id)?legacy.get(n.id):n.lyric}))},{keepPlayback:true});lyricsPreview=preview;render();}
}
function finishFreeMove(d,kind){
  if(d.invalid){render();toast(d.error,true);return;}
  const candidate=dragMoveProject(d,kind),ids=(d.moveGroup||d.linkedGroup)?.noteIds||new Set(kind==='note'?[d.id]:[]),moving=candidate.notes.filter(n=>ids.has(n.id));
  const pending=placeMovedNotes({...candidate,notes:project.notes},moving),apply=()=>{
    const result=placeMovedNotes({...candidate,notes:project.notes},moving,{overwrite:true});commitScoreEdit(result.project);
    if(d.moveGroup)setScoreSelection(d.moveGroup.noteIds,d.moveGroup.lyricIds);else if(kind==='note'){selectNote(d.id);}else{selectedLyricIds=new Set(d.wordIds||[d.token.id]);lyricSelection=d.token.id;render();}toast(d.moveGroup?'所选音符与歌词已整组移动，可一次撤销。':'位置已修改，可一次撤销。');
  };
  render();if(pending.collisions.length)requestCleanup('覆盖落点音符？',`落点与 ${pending.collisions.length} 个音符重叠。确认只替换重叠部分，保留其他片段；受影响歌词文字保留，失效对应转为未对应。取消恢复原位。`,apply,'确认覆盖');else apply();
}
scoreRoot.addEventListener('pointerdown',e=>{
  if(isBarredWorkspace()||job||lyricsTask||e.button!==0||e.target.closest('[data-workspace-marker]'))return;
  e.preventDefault();document.getSelection()?.removeAllRanges();
  const word=e.target.closest('.score-lyric-bar'),onNote=e.target.closest('.timeline-note[data-note]');
  const moveGroup=word?selectedDragGroup('lyric',word.dataset.lyric):onNote?selectedDragGroup('note',onNote.dataset.note):null;
  if(!marqueeMode&&(word||onNote)&&(e.ctrlKey||e.metaKey||e.shiftKey))return;
  document.body.classList.add('score-dragging');
  if(marqueeMode&&(!moveGroup||e.ctrlKey||e.metaKey||e.shiftKey)){const box=$('score').getBoundingClientRect();marqueeDrag={x:e.clientX,y:e.clientY,contentX:e.clientX-box.left,contentY:e.clientY-box.top,currentX:e.clientX,currentY:e.clientY,base:chosenIds(),words:chosenLyricIds(),mode:e.ctrlKey||e.metaKey?'add':e.shiftKey?'subtract':'replace',downTarget:e.target,moved:false};scoreRoot.setPointerCapture(e.pointerId);autoScrollMarquee();return;}
  if(word){beginLyricDrag(e,word);return;}
  if(!onNote){if(!e.target.closest('.graphical-score')){document.body.classList.remove('score-dragging');return;}cursorDrag={x:e.clientX,y:e.clientY,downTarget:e.target,moved:false};scoreRoot.setPointerCapture(e.pointerId);moveScoreCursor(e);return;}
  const n=project.notes.find(x=>x.id===onNote.dataset.note),svg=onNote.closest('.graphical-score');if(!n||!svg)return;
  const edge=moveGroup?null:e.target.closest('[data-resize]')?.dataset.resize;
  noteDrag={id:n.id,mode:edge==='start'?'resize-start':edge==='end'?'resize-end':'move',x:e.clientX,y:e.clientY,start:n.start,end:n.start+n.duration,fragmentStart:Number(onNote.dataset.start),duration:n.duration,element:onNote,row:Number(onNote.dataset.row),zoom:Number(svg.dataset.zoom)/svgPoint(e,svg).scale,svg,moved:false,previewStart:n.start,previewDuration:n.duration,linkedGroup:linkedActive()&&!edge?associatedGroup(project,{noteIds:[n.id]}):null};
  noteDrag.moveGroup=moveGroup;
  const p=numberPitch(n.midi,keyAt(project,n.start),$('flats').checked);beginFloatingDrag(noteDrag,e,p.accidental+p.digit+(p.octave>0?'̇'.repeat(p.octave):'̣'.repeat(-p.octave)));
});
scoreRoot.addEventListener('pointermove',e=>{
  if(cursorDrag){if(Math.hypot(e.clientX-cursorDrag.x,e.clientY-cursorDrag.y)>4)cursorDrag.moved=true;moveScoreCursor(e);return;}
  if(lyricDrag){moveLyricDrag(e);return;}
  if(marqueeDrag){marqueeDrag.currentX=e.clientX;marqueeDrag.currentY=e.clientY;if(Math.hypot(e.clientX-marqueeDrag.x,e.clientY-marqueeDrag.y)>4)marqueeDrag.moved=true;updateMarquee();return;}
  advanceNoteDrag(e);
});
scoreRoot.addEventListener('pointerup',e=>{
  if(cursorDrag){const d=cursorDrag;cursorDrag=null;document.body.classList.remove('score-dragging');suppressScoreClick=true;setTimeout(()=>suppressScoreClick=false,0);moveScoreCursor(e);if(!d.moved)clickTimelineGap({clientX:e.clientX,clientY:e.clientY,target:d.downTarget});return;}
  const view=$('scoreViewport').getBoundingClientRect();if((noteDrag?.moved||lyricDrag?.moved)&&(e.clientX<view.left||e.clientX>view.right||e.clientY<view.top||e.clientY>view.bottom)){suppressScoreClick=true;setTimeout(()=>suppressScoreClick=false,0);cancelScoreGesture();return;}
  cleanScoreDrag();if(lyricDrag){endLyricDrag(e);return;}
  if(marqueeDrag){const moved=marqueeDrag.moved,downTarget=marqueeDrag.downTarget;marqueeDrag=null;cancelAnimationFrame(marqueeFrame);$('marqueeBox').hidden=true;suppressScoreClick=true;setTimeout(()=>suppressScoreClick=false,0);
    if(moved){renderSelectionTools();return;}const item=downTarget.closest('[data-note],[data-free-start]'),word=downTarget.closest('.score-lyric-bar'),pointer={clientX:e.clientX,clientY:e.clientY,target:downTarget,ctrlKey:e.ctrlKey,metaKey:e.metaKey,shiftKey:e.shiftKey};if(word)selectScoreLyric(word.dataset.lyric,word,pointer);else if(item)activateScoreItem(item,pointer);else if(downTarget.closest('.graphical-score'))clickTimelineGap(pointer);else clearSelection();return;
  }
  const d=noteDrag;noteDrag=null;if(!d)return;if(!d.moved){suppressScoreClick=true;setTimeout(()=>suppressScoreClick=false,0);activateScoreItem(d.element,e);return;}
  suppressScoreClick=true;setTimeout(()=>suppressScoreClick=false,0);
  try{if(d.mode==='move')finishFreeMove(d,'note');else{selected=d.id;selectedIds.clear();const change=d.mode==='resize-start'?{start:d.previewStart,duration:d.previewDuration}:{duration:d.previewDuration};updateNote({...change,confidence:1},{linkedMove:false});}}catch(err){render();toast(err.message,true);}
});
function cancelScoreGesture(){document.body.classList.remove('score-dragging');if(!noteDrag&&!lyricDrag&&!marqueeDrag&&!cursorDrag)return;cleanScoreDrag();noteDrag=lyricDrag=marqueeDrag=cursorDrag=null;cancelAnimationFrame(marqueeFrame);render();}
scoreRoot.addEventListener('pointercancel',cancelScoreGesture);scoreRoot.addEventListener('lostpointercapture',()=>{if(noteDrag||lyricDrag||marqueeDrag||cursorDrag)cancelScoreGesture();});
scoreRoot.addEventListener('dragstart',e=>e.preventDefault());window.addEventListener('pointerup',()=>document.body.classList.remove('score-dragging'));window.addEventListener('blur',cancelScoreGesture);
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&(noteDrag||lyricDrag||marqueeDrag||cursorDrag)){e.preventDefault();cancelScoreGesture();}});

on('clearSelection','click',clearSelection);
function copySelection(){clipboardKind='notes';if(scorePending||transcribing)throw Error('请先生成或显示简谱');const ids=selectedIds.size?selectedIds:[selected],chosen=new Set(ids);noteClipboard=copyNotes(project,chosen);const notes=project.notes.filter(note=>chosen.has(note.id));$('pasteStart').value=+(Math.max(...notes.map(note=>note.start+note.duration))+1).toFixed(4);render();toast(`已复制 ${noteClipboard.notes.length} 个音符。`);}
function pasteSelection(clipboard=noteClipboard){
  if(scorePending||transcribing)throw Error('请先生成或显示简谱');
  const start=selectedGap??(Number($('pasteStart').value)-1),{project:next,ids}=pasteNotes(project,clipboard,start,{overwrite:$('pasteMode').value==='overwrite'});
  commit(next,{keepPlayback:true});
  if(ids.length===1)selectNote(ids[0]);else{selected=null;selectedIds=new Set(ids);render();}
  $('pasteStart').value=+(start+clipboard.span+1).toFixed(4);
  fragmentClipboard?.refresh();
  toast(`已粘贴 ${ids.length} 个音符，可一次撤销。`);
}
on('copyNotes','click',()=>copyScore());on('pasteNotes','click',pasteScore);
for(const id of ['reviewShortSeconds','reviewLongSeconds','durationReviewKind'])on(id,'change',renderTimingReview);
on('durationPrevious','click',()=>locateDurationNote(-1));on('durationNext','click',()=>locateDurationNote(1));
on('durationSelectAll','click',()=>{const matches=timingCandidates();setNoteSelection(new Set(matches.map(n=>n.id)));renderTimingReview();renderLyrics();});
on('durationMergeShort','click',()=>{const result=mergeShortSamePitchRuns(project,Number($('reviewShortSeconds').value));if(!result.groups)throw Error('没有可合并的相邻同音短片段');commit(result.project,{keepPlayback:true});toast(`已合并${result.groups}组，减少${result.removed}个碎片；可一次撤销。`);});
on('loopSelection','click',loopSelection);on('cutAtPlayhead','click',cutAtPlayhead);
on('batchMerge','click',()=>requestMerge(chosenIds()));
on('pasteAtPlayhead','click',()=>selectGap(Math.max(0,snap(scoreBeat(playPosition),EDIT_STEP))));on('pasteStart','input',()=>{selectedGap=null;updateSelectionStyles();renderSelectionTools();});
on('batchDelete','click',()=>{if(!selectedIds.size)return;commit({...project,notes:project.notes.filter(n=>!selectedIds.has(n.id))});selectedIds.clear();render();});
for(const [id,shift] of [['batchDownOne',-1],['batchUpOne',1],['batchDownOctave',-12],['batchUpOctave',12]])on(id,'click',()=>{if(selectedIds.size)commit(shiftSelectedNotes(project,selectedIds,shift),{keepPlayback:true});});
on('batchReviewed','click',()=>{if(selectedIds.size)commit({...project,notes:project.notes.map(n=>selectedIds.has(n.id)?{...n,reviewStatus:'reviewed'}:n)},{keepPlayback:true});});
on('showPreviousScore','click',()=>{scorePending=false;render();toast('已显示上一份谱子；请确认它与当前原音属于同一首歌。');});
on('audioFile','change',e=>{const file=e.target.files[0];e.target.value='';return loadAudio(file);});on('dropzone','keydown',e=>{if(e.key==='Enter')$('audioFile').click();});
on('dropzone','dragover',e=>{e.preventDefault();$('dropzone').classList.add('drag');});on('dropzone','dragleave',()=>$('dropzone').classList.remove('drag'));on('dropzone','drop',e=>{e.preventDefault();$('dropzone').classList.remove('drag');return loadAudio(e.dataTransfer.files[0]);});
on('transcribe','click',transcribe);on('cancelJob','click',cancelJob);
on('requantize','click',async()=>{if(!lastRaw||job)return;const step=Number($('quantize').value),instrumentStep=Number($('instrumentQuantize').value),timed=lastRaw.raw.flatMap(n=>{const mid=(n.start+n.end)/2,instrumental=lastRaw.instrumentalRanges?.some(s=>mid>=s.from&&mid<s.to);return quantizeTimed([n],project,instrumental?instrumentStep:step);}),notes=quantizeNotes(timed,60,0,step);await backupProject();commit({...project,notes,key:estimateKey(notes)});toast('已按当前时间对齐点重建节奏；原谱已备份。');});
for(let k=0;k<12;k++)$('sectionKey').add(new Option(KEYS[k],k));
on('setSectionKey','click',()=>{const n=currentNote();if(!n||job)return;commit({...project,keyChanges:[...(project.keyChanges||[]).filter(c=>c.beat!==n.start),{beat:n.start,key:Number($('sectionKey').value)}]});});
on('removeSectionKey','click',()=>{const n=currentNote();if(!n||job)return;commit({...project,keyChanges:(project.keyChanges||[]).filter(c=>c.beat!==n.start)});});
on('title','change',e=>commit({...project,title:e.target.value}));on('key','change',e=>{commit({...project,key:Number(e.target.value)});toast('记谱基准已更改，实际音高不变。移动音高请使用“转调音高”。');});
$('layoutMode').closest('label').hidden=!workspaceBarToolsEnabled;
$('scoreBarMarkers').hidden=!workspaceBarToolsEnabled;
on('layoutMode','change',e=>{if(!workspaceBarToolsEnabled)return;selectedIds.clear();commit({...project,layout:e.target.value});});
function applyScoreZoom(beats){
  const next=Math.max(1,Math.min(16,snap(beats,EDIT_STEP)));if(!Number.isFinite(next)||next===scoreZoom)return;
  const view=$('scoreViewport'),top=view.scrollTop,beat=top<89?0:Math.max(0,(top-89)/68*scoreBeatsPerRow);
  scoreZoom=next;render();view.scrollTop=beat===0?0:89+beat/scoreBeatsPerRow*68;
}
on('scoreZoom','input',e=>{const beats=zoomSliderBeats(e.target.value);$('scoreBeatsInput').value=String(beats);if(zoomFrame)cancelAnimationFrame(zoomFrame);zoomFrame=requestAnimationFrame(()=>{zoomFrame=null;applyScoreZoom(beats);});});
on('scoreBeatsInput','change',e=>{const beats=Number(e.target.value);if(!Number.isFinite(beats)||beats<1||beats>16){e.target.value=String(scoreZoom);throw Error('每行拍数须在 1–16 之间');}applyScoreZoom(beats);});
window.addEventListener('resize',()=>{if(Math.abs($('scoreViewport').clientWidth-lastScoreWidth)>8)render();});
on('meter','change',e=>commit({...project,meter:e.target.value}));on('offset','change',e=>{try{const offset=Number(e.target.value),shift=offset-project.offset;commit({...project,offset,timeAnchors:(project.timeAnchors||[]).map(a=>({...a,second:a.second+shift}))});}finally{render();}});on('flats','change',render);
on('transposeBtn','click',()=>{$('targetKey').value=project.key;$('transposeDialog').showModal();});on('applyTranspose','click',()=>{commit(transpose(project,Number($('targetKey').value),$('direction').value));$('transposeDialog').close();toast('已转调，试听与 MIDI 将使用新音高。');});
async function shiftScore(direction){const step=Number($('globalPitchStep').value),next=shiftAllNotes(project,direction*step);await backupProject();commit(next,{keepPlayback:true});toast(`已整体${direction>0?'升':'降'}${step===12?'一个八度':'一个半音'}，可撤销。`);}
on('globalPitchDown','click',()=>shiftScore(-1));on('globalPitchUp','click',()=>shiftScore(1));
on('notePitch','change',e=>updateNote({midi:e.target.value==='rest'?null:Number(e.target.value),confidence:1}));on('noteStart','change',e=>{try{updateNote({start:Number(e.target.value)-1,confidence:1});}finally{renderEditor();}});on('noteDuration','change',e=>{try{updateNote({duration:Number(e.target.value),confidence:1});}finally{renderEditor();}});on('noteDurationSeconds','change',e=>{try{const n=currentNote(),seconds=Number(e.target.value);if(!n||!Number.isFinite(seconds)||seconds<=0)throw Error('请输入大于 0 的音符秒数');const beats=beatAtTime(project,timeAtBeat(project,n.start)+seconds)-n.start,duration=Math.max(EDIT_STEP,snap(beats,EDIT_STEP));updateNote({duration,confidence:1});}finally{renderEditor();}});function saveNoteLyric(){const n=currentNote();if(!n)return;const view=lyricViewProject(),text=$('noteLyric').value.trim();if(text===selectedLyricText(view,n.id))return;applyManualLyricProject(setNoteLyricText(view,n.id,text,{language:textLanguage(text,$('lyricsLanguage').value,view.lyrics||[])}));}on('noteLyric','change',saveNoteLyric);on('noteLyricSave','click',saveNoteLyric);on('noteLyric','keydown',e=>{if(e.key==='Enter'){e.preventDefault();saveNoteLyric();}});
on('durationDown','click',()=>{const n=currentNote();if(n&&n.duration>EDIT_STEP)updateNote({duration:n.duration-EDIT_STEP,confidence:1});});on('durationUp','click',()=>{const n=currentNote();if(n&&n.duration<128)updateNote({duration:n.duration+EDIT_STEP,confidence:1});});
on('pitchUp','click',()=>{const n=currentNote();if(n&&n.midi!==null)updateNote({midi:Math.min(108,n.midi+1),confidence:1});});on('pitchDown','click',()=>{const n=currentNote();if(n&&n.midi!==null)updateNote({midi:Math.max(21,n.midi-1),confidence:1});});on('audition','click',audition);
on('prevNote','click',()=>moveSelection(-1));on('nextNote','click',()=>moveSelection(1));on('markReviewed','click',()=>updateNote({reviewStatus:'reviewed'}));on('nextUncertain','click',()=>{const i=project.notes.findIndex(n=>n.id===selected);const n=[...project.notes.slice(i+1),...project.notes.slice(0,i+1)].filter(n=>n.reviewStatus!=='reviewed').sort((a,b)=>a.confidence-b.confidence)[0];if(n){selectNote(n.id);$('score').querySelector(`[data-note="${n.id}"]`)?.scrollIntoView({block:'nearest'});}else toast('没有待校对的音符。');});
on('splitAtMiddle','click',()=>{const n=currentNote();if(n)$('splitAt').value=n.start+Math.max(EDIT_STEP,snap(n.duration/2,EDIT_STEP))+1;});
on('splitAtPlayhead','click',()=>{const n=currentNote();if(!n)return;const beat=snap(scoreBeat(playPosition),EDIT_STEP);if(beat<n.start+EDIT_STEP-1e-6||beat>n.start+n.duration-EDIT_STEP+1e-6)throw Error('播放位置不在选中音符内部');$('splitAt').value=beat+1;});
let lyricNoteSplitPreview=null;
function previewLyricNoteSplit(){
  if(job||lyricsTask||scorePending||transcribing)throw Error('请等待当前分析结束。');
  if(lyricsPreview!==null)throw Error('请先在歌词对照中采用对应，再按歌词切分音符。');
  const result=splitNotesByLyrics(project,chosenIds());
  lyricNoteSplitPreview={before:project,result};
  $('lyricNoteSplitSummary').textContent=appText(`将 ${result.splitCount} 个长音切成 ${result.segments.length} 个音符，新增 ${result.addedCount} 音。音高、整段起止和歌词原音时间保持不变。`);
  $('lyricNoteSplitWarnings').textContent=appText(result.warnings.join(' '));
  $('lyricNoteSplitRows').innerHTML=result.segments.map(n=>`<tr><td>${escapeXML(n.text)}</td><td>${pitchName(n.midi)}</td><td>${n.from.toFixed(3)}</td><td>${(n.to-n.from).toFixed(3)}</td></tr>`).join('');
  $('lyricNoteSplitDialog').showModal();
}
for(const id of ['toolbarLyricSplit','noteLyricSplit','batchLyricSplit'])on(id,'click',previewLyricNoteSplit);
on('lyricNoteSplitConfirm','click',()=>{
  const plan=lyricNoteSplitPreview;if(!plan)return;
  if(project!==plan.before||job||lyricsTask||lyricsPreview!==null)throw Error('工程已变化，请关闭预览后重新选择切分。');
  commit(plan.result.project,{keepPlayback:true});
  clearLyricSelection();selected=plan.result.ids[0];selectedIds=new Set(plan.result.ids);selectionAnchor=selected;
  $('lyricNoteSplitDialog').close();render();toast(`已按歌词切分，新增 ${plan.result.addedCount} 音；切出的音高沿用原音，请逐字试听调整。可一次撤销。`);
});
$('lyricNoteSplitDialog').addEventListener('close',()=>{lyricNoteSplitPreview=null;});
on('splitNote','click',()=>{const n=currentNote();if(!n)return;const result=splitNoteAt(project,n.id,Number($('splitAt').value)-1);commit(result.project,{keepPlayback:true});selectNote(result.id);toast('已在指定拍位切成两个音符，可撤销。');});
on('mergeNote','click',()=>{const n=currentNote(),next=project.notes[project.notes.indexOf(n)+1];if(n&&next)requestMerge(new Set([n.id,next.id]));});
function showNoteEntryMode(single){
  if(single&&!$('sequenceEntry').hidden){sequenceEntry?.stop();sequenceEntry?.refresh();}
  $('singleNoteEntry').hidden=!single;
  $('sequenceEntry').hidden=single;
  $('noteEntrySingle').ariaPressed=String(single);
  $('noteEntrySequence').ariaPressed=String(!single);
}
function openSingleNoteEntry(){$('noteEntryTools').open=true;showNoteEntryMode(true);}
on('noteEntrySingle','click',()=>showNoteEntryMode(true));
on('noteEntrySequence','click',()=>showNoteEntryMode(false));
on('addNote','click',()=>addNote());on('addRest','click',()=>{$('insertPitch').value='rest';addNote(true);});on('insertAtPlayhead','click',()=>{$('insertStart').value=Math.max(1,snap(scoreBeat(playPosition),EDIT_STEP)+1);});on('insertAtSelection','click',()=>{$('insertStart').value=(currentNote()?.start??freeStartBeat())+1;});on('deleteNote','click',removeNote);on('undo','click',()=>undoAction());on('redo','click',()=>undoAction(true));
on('freeAtPlayhead','click',()=>{$('freeStart').value=Math.max(1,snap(scoreBeat(playPosition),EDIT_STEP)+1);$('freeInput').focus();});
on('freeAtSelection','click',()=>{const n=currentNote();if(!n)throw Error('先在谱面选择一个音符');$('freeStart').value=n.start+1;$('freeInput').focus();});
function writeEntryPlan(plan,done=()=>{}){
  const base=project;
  const apply=()=>{if(project!==base)throw Error('工程已变化，请重新预览写入');commit(replaceRange(project,plan.start,plan.end,plan.notes),{keepPlayback:true});done();const first=project.notes.find(n=>n.start>=plan.start&&n.start<plan.end);if(first)selectNote(first.id);$('freeStart').value=plan.end+1;toast(`已写入 ${plan.beats} 拍，可一次撤销；后续正式音符不移动。`);};
  if(project.notes.some(n=>n.start<plan.end&&n.start+n.duration>plan.start))requestCleanup('确认覆盖音符',`第 ${+(plan.start+1).toFixed(4)}–${+(plan.end+1).toFixed(4)} 拍已有音符。覆盖保留范围外片段与歌词文字，休止项在范围内留空。`,apply,'覆盖并写入');else apply();
}
on('freeApply','click',()=>{
  const start=freeStartBeat(),{notes,beats}=parseFreeNotes($('freeInput').value,{key:keyAt(project,start)});
  if(start+beats>14400)throw Error('写入范围超出工程长度');
  writeEntryPlan({start,end:start+beats,notes,beats});
});
function loadBarInput(){const number=Number($('barNumber').value),len=barLength(project.meter);if(!Number.isInteger(number)||number<1||number>3600)throw Error('请输入有效小节号');$('barInput').value=formatBar(project,(number-1)*len,number*len);}
on('loadBar','click',loadBarInput);
on('barAtPlayhead','click',()=>{$('barNumber').value=Math.floor(scoreBeat(playPosition)/barLength(project.meter))+1;loadBarInput();});
on('loopBar','click',()=>{const number=Number($('barNumber').value),len=barLength(project.meter);if(!Number.isInteger(number)||number<1)throw Error('请选择小节');deactivateMarkerLoop();barLoop={start:scoreSecond((number-1)*len),end:scoreSecond(number*len)};seekTo(barLoop.start,false);$('loop').checked=false;play().catch(e=>toast(e.message,true));});
on('applyBar','click',()=>{const number=Number($('barNumber').value),len=barLength(project.meter);if(!Number.isInteger(number)||number<1||number>3600)throw Error('请输入有效小节号');const start=(number-1)*len,notes=parseBar($('barInput').value,{key:keyAt(project,start),beats:len});commit(replaceRange(project,start,start+len,notes),{keepPlayback:true});toast(`第 ${number} 小节已替换，可撤销恢复。`);});
on('expandTimeline','click',()=>{if(!original)throw Error('请先导入整首歌曲');const previous=project.offset;commit(expandToSong(project),{keepPlayback:true});toast(`已把原音 ${previous.toFixed(2)} 秒之前的空白纳入谱面，现在可以添加前奏。`);});
function showSectionDraft(section,candidate,label,{analysisUsed=section.analysisUsed||[],variants=[],lyrics,phrase=false,selectedVariant}={}){
  const bounds=sectionBeats(project,section),next=replaceSectionCandidate(project,bounds,lyrics?{notes:candidate,lyrics}:candidate);
  if(phrase){const combined=integratePartialCandidates(next,[section],variants,section.audioStart,section.audioEnd);next.sections=combined.sections;next.alternates=combined.alternates;}
  localDraft=validateProject({...next,sections:(next.sections||[]).map(s=>s.id===section.id?{...s,analysisUsed}:s),alternates:[...(next.alternates||[]).filter(a=>a.sectionId!==section.id),...variants],engine:'原工程 + 本机段落候选'});
  localDraft.audioResources=audioResources;localDraft.alternates=[...(phrase?next.alternates||[]:(project.alternates||[]).map(v=>v.id===`primary-${section.id}`?{...v,id:uid()}:v)).filter(v=>!variants.some(m=>m.id===v.id)),...preservePrimary(localDraft,[section],variants).map(v=>v.primary?{...v,diagnostics:selectedIssues(null,auditWindows,section.audioStart,section.audioEnd,section.source)}:v)];localDraftBase=localDraft;localDraftVariants=localDraft.alternates;selectedDraftVariants=new Map(selectedVariant?[[section.id,selectedVariant]]:[]);localDraftLabel=label;draftRecognitionMode=muVariantFromModel(label)?'muscriptor':'traditional';localDraftSections=[section];draftComparisonProject=structuredClone(project);draftNewSong=false;draftShouldPersist=true;pendingDraftMeta=null;$('draftSectionSelect').replaceChildren(new Option(section.name,section.id));
  const before=project.notes.filter(n=>n.start>=bounds.start&&n.start<bounds.end),after=localDraft.notes.filter(n=>n.start>=bounds.start&&n.start<bounds.end);
  renderDraftSection(section);
  $('localDraftSummary').textContent=appText(`${section.name}：当前 ${before.length} 音 → ${after.length} 音。`);
  $('localDraftSections').textContent=`${label}。${previewFlags(analysisUsed)} 请对照原曲试听；新音符仍标为待校对。`;
  openDraftDialog();
}
function showSavedAlternates(section){
  const variants=project.alternates||[];if(!variants.some(a=>a.sectionId===section.id))return;
  lastAudit=null;lastAuditId=null;draftComparisonProject=structuredClone(project);draftNewSong=false;draftShouldPersist=false;
  localDraftBase=project;localDraftVariants=variants;selectedDraftVariants=new Map(section.candidateId?[[section.id,section.candidateId]]:[]);
  localDraft=project;
  localDraftLabel='已保存的候选';draftRecognitionMode=null;localDraftSections=[section];$('draftSectionSelect').replaceChildren(new Option(section.name,section.id));
  $('localDraftSummary').textContent=appText(`${section.name}：选择候选并与原曲对照。采用前保留工程备份。`);
  $('localDraftSections').textContent=`可切换 ${variants.length} 份候选；所有替换音符均待人工校对。`;
  renderDraftSection(section);openDraftDialog();
}
async function regenerateLocalSection(section){
  if(!original||job)return;const {from,to}=sectionSeconds(project,section);
  if(from<0||to>original.duration+.02||to-from>.1*3600)throw Error('段落范围超出原曲');
  const recognitionMode=selectedRecognitionMode(),mu=recognitionMode==='muscriptor';
  requireRecognitionComponent(recognitionMode);
  const task=createRecognitionTask(recognitionMode);job=task;auditWindows=[];analysisWarnings=[];
  setBusy(true,mu?MU_MODELS[task.muVariant].name+' · '+section.name:'本机重识别 '+section.name);
  try{
    await prepareCompute(task);task.muRange={from,to};await ensureOriginalResource(task);await prepareRecognitionSeparation(task);task.completedLyrics=[];
    const instrumental=section.source==='other'||['intro','interlude','outro'].includes(section.kind),source=mu?(task.separate?(instrumental?'other':'vocals'):'original'):(section.source||'original');
    const options={minMidi:Number(instrumental?$('instrumentMinMidi').value:$('minMidi').value),maxMidi:Number($('maxMidi').value),strategy:$('strategy').value,analysisMode:section.analysisMode||'auto'};
    if(!mu&&(options.minMidi<21||options.maxMidi>108||options.minMidi>=options.maxMidi))throw Error('请检查选段识别音域');
    let words=[];if(!instrumental){try{words=await generationLyrics({from,to,name:section.name,source},task);}catch(error){if(task.cancelled||error.name==='AbortError')throw error;analysisWarnings.push('歌词：'+error.message);}}
    if(mu){
      const span={from,to,name:section.name,source},result=await recognizeMuSpan(span,section.id,project,task,words);
      task.controller.signal.throwIfAborted();
      if(!result.primary)throw muNoMelody();
      const {primary,variants,raw,analysisUsed}=result;
      lastAudit=buildAudit(raw,primary.notes,project,{from,to},[{...section,analysisUsed}],task);await persistAudit(task);
      showSectionDraft(section,primary.notes,MU_MODELS[task.muVariant].name,{analysisUsed,variants,lyrics:primary.lyrics,selectedVariant:primary.id});
      return;
    }
    const windows=analysisWindows([{from,to}]),results=[];
    for(let i=0;i<windows.length;i++){if(task.cancelled)return;task.workerBase=i/windows.length;task.workerScale=1/windows.length;results.push(await analyseWindow(windows[i],source,options,'auto',task,`${section.name} · ${i+1}/${windows.length}`));}
    if(task.cancelled)return;
    task.quantizationTrace=[];const usualStep=Number(instrumental?$('instrumentQuantize').value:$('quantize').value);let raw=joinWindowNotes(results.flatMap(r=>r.primary)),candidate=candidateNotes(raw,project,usualStep,task.quantizationTrace).notes,lyrics=[],aided=null;
    if(words.length){aided=await vocalCandidate({from,to,name:section.name,source},section.id,raw,words,project,usualStep,task);raw=aided.raw;candidate=aided.notes;lyrics=aided.lyrics;}
    lastAudit=null;
    const variants=[...(aided?.variants||[])];for(const id of [...new Set(results.flatMap(r=>r.variants.map(v=>v.id)))]){const sample=results.flatMap(r=>r.variants).find(v=>v.id===id),events=joinWindowNotes(results.flatMap(r=>r.variants.find(v=>v.id===id)?.notes||r.primary)),notes=candidateNotes(events,project,usualStep).notes;if(notes.length)variants.push({id:uid(),sectionId:section.id,source:sample.source,method:sample.label,notes});}
    if(instrumental&&other)variants.push(...await instrumentAlternates({from,to,name:section.name},section.id,options,project,usualStep,task));
    if(source==='vocals'&&!words.length)variants.push(...await singingAlternates({from,to,name:section.name},section.id,options,project,usualStep,task));
    const analysisUsed=mergeAnalysisUsed(windows.map((w,i)=>({from:w.from,to:w.to,mode:results[i].mode,source:results[i].source,flags:[...diagnosticFlags(results[i]),...(!results[i].primary.length?['无候选']:[])]})));
    lastAudit=buildAudit(raw,candidate,project,{from,to},[section],task);await persistAudit(task);
    showSectionDraft(section,candidate,`${source==='other'?'器乐轨':source==='vocals'?'人声轨':'原曲'} · ${[...new Set(results.map(r=>modeName[r.mode]))].join('／')}`,{analysisUsed,variants,lyrics});
  }finally{if(task.execution)showComputeTimes(task);closeWorker();if(job===task){job=null;setBusy(false);}}
}
on('sectionList','click',async e=>{
  const regenId=e.target.closest('[data-local-regenerate]')?.dataset.localRegenerate;
  if(regenId){const section=project.sections?.find(x=>x.id===regenId);if(section)await regenerateLocalSection(section);return;}
  const altId=e.target.closest('[data-alternate]')?.dataset.alternate;
  if(altId){const section=project.sections?.find(x=>x.id===altId);if(section)showSavedAlternates(section);return;}
  const id=e.target.closest('[data-section]')?.dataset.section,section=project.sections?.find(x=>x.id===id);if(!section)return;selectSection(id);
  const {from}=sectionSeconds(project,section),{start}=sectionBeats(project,section);seekTo(from-project.offset,false);$('freeStart').value=start+1;const len=barLength(project.meter),first=Math.floor(start/len)+1;$('barNumber').value=first;if(isBarredWorkspace())loadBarInput();toast(`已定位 ${section.name}；可直接写入音符或重识别本段。`);
});
on('play','click',play);on('stop','click',()=>{barLoop=null;stopPlayback();});on('backThree','click',()=>seekTo(playPosition-3));on('forwardThree','click',()=>seekTo(playPosition+3));on('focusPlayhead','click',focusPlayhead);on('seek','input',e=>{barLoop=null;seekTo(Number(e.target.value)/100*totalSeconds(),false);});on('playMode','change',()=>{playbackChoiceRevision++;const resume=playing||playStarting;stopPlayback(false);checkMarkerLoop();updateMarkerControls();if(resume)play({continueLoop:true}).catch(e=>toast(e.message,true));});on('volume','change',()=>{const resume=playing||playStarting;stopPlayback(false);if(resume)play({continueLoop:true}).catch(e=>toast(e.message,true));});
const topMenus=[...document.querySelectorAll('.top-navigation .top-menu')];
for(const menu of topMenus){
  menu.addEventListener('toggle',()=>{if(menu.open)for(const other of topMenus)if(other!==menu)other.open=false;});
  menu.addEventListener('click',event=>{
    const item=event.target.closest('.top-menu-items button,.top-menu-items a');
    if(!item)return;
    menu.open=false;
    if(document.activeElement===item)menu.querySelector('summary').focus();
  });
}
document.addEventListener('pointerdown',event=>{
  for(const menu of topMenus)if(menu.open&&!menu.contains(event.target))menu.open=false;
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  const menu=topMenus.find(item=>item.open);
  if(!menu)return;
  event.preventDefault();
  event.stopPropagation();
  menu.open=false;
  menu.querySelector('summary').focus();
},{capture:true});
on('saveProject','click',saveProject);on('openProject','click',()=>$('projectFile').click());on('projectFile','change',async e=>{if(job||lyricsTask)throw Error('请先取消分析，再更换工程');const file=e.target.files[0];e.target.value='';if(!file)return;let before=project;const decision=await confirmEntryDiscard();if(!decision)return;if(decision.project===project)before=project;requireUnchangedProject(before);const next=await readProjectFile(file);requireUnchangedProject(before);scorePending=false;lyricsPreview=null;lyricSelection=null;$('playMode').value='synth';commit(next,{resetLyrics:true});lastRaw=null;await restoreResources(next);rememberProjectName(next.title,importedProjectStem(file.name));toast('工程已载入；缺失的原音可重新导入关联。');});
on('demoBtn','click',async()=>{if(!await confirmEntryDiscard())return;scorePending=false;lyricsPreview=null;lyricSelection=null;$('playMode').value='synth';commit(makeDemo(),{resetLyrics:true});lastRaw=null;toast('示例已载入，可撤销恢复上一份乐谱。');});on('newBtn','click',async()=>{if(!await confirmEntryDiscard())return;scorePending=false;lyricsPreview=null;lyricSelection=null;$('playMode').value='synth';commit({...makeDemo(),title:'未命名乐谱',notes:[],engine:'手工编写'},{resetLyrics:true});lastRaw=null;});
let previewBase=null,previewLyrics=null,previewView=null;
const previewProject=()=>{if(lyricsPreview===null)return project;if(previewBase!==project||previewLyrics!==lyricsPreview){previewBase=project;previewLyrics=lyricsPreview;previewView=lyricViewProject();}return previewView;};
async function detectPreviewBars(buffer,signal){
  if(buffer.duration>1200)throw Error('audio-too-long');
  const samples=await monoSamples(buffer);
  signal.throwIfAborted();
  const bytes=wavBytes(samples);
  const request=()=>fetch('/api/score/downbeats',{method:'POST',headers:{'X-Studio-Token':token,'Content-Type':'audio/wav'},body:bytes,signal});
  let response=await request();
  if(response.status===403){
    const status=await fetch('/api/status',{cache:'no-store',signal});
    if(status.ok){token=(await status.json()).token;response=await request();}
  }
  if([404,405,415].includes(response.status))throw Error('old-server');
  const data=await response.json();
  if(!response.ok)throw Error(data.error);
  return data;
}
async function auditionPreviewBars(buffer,from,marks,signal){
  stopPlayback(false);stopDraftPlayback();
  const context=await ensureContext();
  signal.throwIfAborted();
  const duration=Math.min(12,buffer.duration-from);
  if(duration<=0)return;
  const when=context.currentTime+.04,source=context.createBufferSource(),gain=context.createGain();
  source.buffer=buffer;gain.gain.value=.65;source.connect(gain).connect(context.destination);
  const clicks=[];
  for(const mark of marks){
    if(mark<from||mark>=from+duration)continue;
    const at=when+mark-from,click=context.createOscillator(),level=context.createGain();
    click.frequency.value=1040;level.gain.setValueAtTime(.17,at);level.gain.exponentialRampToValueAtTime(.001,at+.07);
    click.connect(level).connect(context.destination);click.start(at);click.stop(at+.07);
    click.onended=()=>{click.disconnect();level.disconnect();};
    clicks.push(click);
  }
  const stop=()=>{source.stop();for(const click of clicks)click.stop();};
  await new Promise(resolve=>{
    signal.addEventListener('abort',stop,{once:true});
    source.onended=()=>{signal.removeEventListener('abort',stop);source.disconnect();gain.disconnect();resolve();};
    source.start(when,from,duration);
  });
}
formattedPreview=installWorkspacePreview({getProject:previewProject,
  getAudio:()=>original,
  detectBars:detectPreviewBars,auditionBars:auditionPreviewBars,
  onBarMarkers:(marks,visible)=>{
    workspaceBarMarkers=marks;showWorkspaceBarMarkers=visible;
    queueMicrotask(()=>{render();drawWave();});
  },
  isBusy:()=>Boolean(job)||Boolean(lyricsTask)||scorePending||transcribing,
  download,onError:error=>toast(error.message,true)});
on('addWorkspaceMarker','click',addWorkspaceMarker);
on('loop','change',()=>{
  if(!$('loop').checked||!markerLoop)return;
  const resume=playing||playStarting;
  stopPlayback(false);deactivateMarkerLoop();
  if(resume)play().catch(error=>toast(error.message,true));
});
workspaceMarkers=installWorkspaceMarkers({
  getState:()=>({project,waiting:scorePending||transcribing,busy:markerEditingBlocked(),endpoints:markerEndpoints,
    range:selectedMarkerRange(),looping:Boolean(markerLoop),canLocate:canLocateMarker}),
  locate:locateWorkspaceMarker,write:id=>locateWorkspaceMarker(id,{write:true}),
  rename:(id,name)=>editWorkspaceMarker(id,'rename',name),move:id=>editWorkspaceMarker(id,'move'),remove:id=>editWorkspaceMarker(id,'remove'),
  changeEndpoints:setMarkerEndpoint,toggleLoop:toggleWorkspaceMarkerLoop,
});
staffWorkspace=installStaffWorkspace({
  getMarkers:()=>workspaceMarkers.points(),locateMarker:locateWorkspaceMarker,
  getState:()=>({project,displayProject:previewProject(),selected:chosenIds().size===1?currentNote():null,selectedIds:chosenIds(),flats:$('flats').checked,waiting:scorePending||transcribing,busy:Boolean(job)||Boolean(lyricsTask)}),
  select:(id,beat,event)=>{
    const note=project.notes.find(n=>n.id===id);
    if(!note)return;
    const resume=playing||playStarting,seconds=scoreSecond(beat);
    if(barLoop&&(seconds<barLoop.start||seconds>=barLoop.end))barLoop=null;
    if(noteLoop&&(seconds<noteLoop.start||seconds>=noteLoop.end))noteLoop=null;
    if(event.ctrlKey||event.metaKey||event.shiftKey){
      setNoteSelection(chooseNotes(project.notes,chosenIds(),id,{toggle:event.ctrlKey||event.metaKey,range:event.shiftKey,anchor:selectionAnchor}));
      if(!event.shiftKey)selectionAnchor=id;
      $('pasteStart').value=+(note.start+note.duration+1).toFixed(4);
      fragmentClipboard?.refresh();
      staffWorkspace.refresh();
    }else selectNote(id);
    seekTo(seconds,resume);
    if(!resume)previewPitch(note.midi).catch(error=>toast(error.message,true));
  },
  edit:(next,midi)=>{const auditionPitch=midi!==undefined&&!playing&&!playStarting;commit(next,{keepPlayback:true,resetLyrics:true});if(auditionPitch)previewPitch(midi).catch(error=>toast(error.message,true));},
  download,refresh:render,onError:error=>toast(error.message,true)
});
installEngraving({getProject:()=>project,canOpen:()=>{if(scorePending||transcribing){toast('请先生成并采用候选谱。',true);return false;}if(!project.notes.length){toast('工作区还没有音符。',true);return false;}return true;},saveSettings:settings=>commit({...project,engraving:settings},{keepPlayback:true}),download,onError:error=>toast(error.message,true)});
installScoreDeskHandoff({
  getSnapshot:({displayed=false}={})=>!scorePending&&!transcribing&&project.notes.some(n=>n.midi!==null)
    ?{project:structuredClone(displayed?previewProject():project),audio:original,flats:$('flats').checked}:null,
  onStatus:message=>toast(message),
  onError:message=>toast(message,true),
});
installHelp();on('exportBtn','click',()=>$('exportDialog').showModal());
for(const id of ['recognitionTraditional','recognitionMu'])on(id,'change',()=>{renderRecognitionMode();renderCompute();render();enforceComponentState();});
on('engine','change',()=>{render();enforceComponentState();$('engineHelp').textContent=appText($('engine').value==='auto'?'自动按音频段选择识别策略；不需要判断曲风。':'Basic Pitch 在本机生成歌曲主旋律初稿。');});
on('exportSVG','click',()=>download(scoreSVG(project,{flats:$('flats').checked}),filename('svg'),'image/svg+xml'));on('exportMidi','click',()=>download(midiFile(project),filename('mid'),'audio/midi'));on('exportJSON','click',saveProject);on('exportWav','click',async()=>{toast('正在合成 WAV…');const snapshot=structuredClone(project);await ensureContext();const timbre=await prepareScoreTimbre(snapshot.notes.map(n=>n.midi));await download(await renderWav(snapshot,{timbre}),exportName(snapshot.title,'wav'),'audio/wav');});
on('exportPDF','click',()=>{
  const win=window.open('','_blank');if(!win)throw Error('请允许弹出打印窗口后重试。');const svg=scoreSVG(project,{flats:$('flats').checked}),height=Number(svg.match(/height="(\d+)"/)[1]),pageHeight=882;let pages='';
  for(let y=0;y<height;y+=pageHeight){const h=Math.min(pageHeight,height-y);const crop=svg.replace(/viewBox="[^"]+"/,`viewBox="0 ${y} 1000 ${h}"`).replace(/height="\d+"/,`height="${h}"`);pages+=`<section>${y?`<h3>${escapeXML(project.title)} · 1=${KEYS[project.key]}</h3>`:''}${crop}</section>`;}
  win.document.write(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${escapeXML(project.title)}</title><style>body{margin:0;font-family:sans-serif}svg{width:100%;height:auto}section{break-after:page}section:last-child{break-after:auto}h3{font-size:14px;color:#56634e}@page{size:A4;margin:12mm}</style></head><body>${pages}</body></html>`);win.document.close();setTimeout(()=>{win.focus();win.print();},300);
});
on('importMidi','click',()=>$('midiFile').click());on('midiFile','change',async e=>{if(lyricsTask)throw Error('请先取消歌词分析，再更换工程');const file=e.target.files[0];e.target.value='';if(!file)return;if(file.size>5*1024*1024)throw Error('MIDI 文件过大');const {Midi}=await import('/vendor/midi.js');importedMidi=new Midi(await file.arrayBuffer());importedMidiName=file.name.replace(/\.[^.]+$/,'');$('midiTrack').innerHTML='';importedMidi.tracks.forEach((t,i)=>{if(t.notes.length&&!t.instrument.percussion)$('midiTrack').add(new Option(`${i+1}. ${t.name||t.instrument.name} · ${t.notes.length} 音`,i));});if(!$('midiTrack').options.length)throw Error('没有可用的旋律轨');$('midiDialog').showModal();});
on('applyMidi','click',()=>{
  const trackIndex=Number($('midiTrack').value),track=importedMidi.tracks[trackIndex];
  lastAudit=null;localDraft=projectFromMidiTrack(importedMidi,trackIndex,{title:loadedAudioName?loadedAudioName.replace(/\.[^.]+$/,''):importedMidiName,sourceName:loadedAudioName||project.sourceName,strategy:$('strategy').value});
  localDraftBase=localDraft;localDraftVariants=[];selectedDraftVariants=new Map();draftComparisonProject=structuredClone(project);draftNewSong=scorePending;draftShouldPersist=true;pendingDraftMeta=null;
  localDraftLabel='MIDI 轨道候选';draftRecognitionMode='traditional';localDraftSections=[{id:'midi-track',name:track.name||track.instrument.name||'整曲 MIDI 轨道',start:0,end:localDraft.timeAnchors.at(-1).beat}];
  $('draftSectionSelect').replaceChildren(new Option(localDraftSections[0].name,localDraftSections[0].id));
  $('localDraftSummary').textContent=appText(`所选轨道 ${track.notes.length} 个原始音符 → ${localDraft.notes.length} 个单声部候选；${localDraft.timeAnchors.length} 个时间对齐点。先听 MIDI 与原曲是否对齐，再决定是否采用。`);
  $('localDraftSections').textContent='复杂和弦会压成一条旋律；外部 MIDI 的音准仍需人工校对。确认前不会覆盖当前工程。';
  $('midiDialog').close();renderDraftSection(localDraftSections[0]);openDraftDialog();
});
const SHORTCUT_KEY='jianpu-shortcuts-enabled-v1';
let shortcutsEnabled=true;
try{shortcutsEnabled=localStorage.getItem(SHORTCUT_KEY)!=='false';}catch{}
function renderShortcutSettings(){
  $('shortcutsEnabled').checked=shortcutsEnabled;
  setShortcutCaption($('shortcutsBtn'),tr('快捷键：'+(shortcutsEnabled?'开':'关'),'Shortcuts: '+(shortcutsEnabled?'on':'off'),'ショートカット：'+(shortcutsEnabled?'オン':'オフ')));
  updateShortcutHints(shortcutsEnabled);
  $('shortcutsBtn').setAttribute('aria-label',tr('快捷键设置，当前'+(shortcutsEnabled?'开启':'关闭'),'Shortcut settings: '+(shortcutsEnabled?'enabled':'disabled'),'ショートカット設定：現在'+(shortcutsEnabled?'有効':'無効')));
}
function setShortcutsEnabled(enabled){shortcutsEnabled=enabled;try{localStorage.setItem(SHORTCUT_KEY,String(enabled));}catch{}renderShortcutSettings();}
$('shortcutRows').innerHTML=localizedShortcuts().map(([group,keys,action])=>`<tr><td>${escapeXML(group)}</td><td><kbd>${escapeXML(keys)}</kbd></td><td>${escapeXML(action)}</td></tr>`).join('');
renderShortcutSettings();
on('shortcutsBtn','click',()=>$('shortcutsDialog').showModal());
on('shortcutsEnabled','change',e=>setShortcutsEnabled(e.target.checked));
const clipboardArea='.score-panel,#contextEditor,#lyricsPanel,#scoreLyricEditor';
let clipboardEditing=false;
for(const type of ['pointerdown','focusin'])document.addEventListener(type,event=>{
  clipboardEditing=Boolean(event.target.closest?.(clipboardArea));
},true);
function shortcutClick(id){const button=$(id);if(!button||button.disabled)return false;button.click();return true;}
document.addEventListener('keydown',e=>{
  if(['Control','Meta','Shift'].includes(e.key)&&lyricPopupOpen){closeLyricPopup();return;}
  const action=shortcutAction(e,{enabled:shortcutsEnabled,editing:Boolean((e.target.closest?.('input,select,textarea')||e.target.isContentEditable)),dialog:Boolean(document.querySelector('dialog[open]')),busy:Boolean(job)||Boolean(lyricsTask)||scorePending||transcribing});
  if(!action)return;
  if(action==='toggle'){e.preventDefault();setShortcutsEnabled(!shortcutsEnabled);toast('快捷键已'+(shortcutsEnabled?'开启':'关闭'));return;}
  const words=chosenLyricIds().size,notes=chosenIds().size;
  const clipboardButton={copy:'toolbarCopy',cut:'toolbarCut',paste:'toolbarPaste'}[action];
  const selection=window.getSelection();
  if(clipboardButton&&keepNativeClipboard(action,{
    textSelected:Boolean(selection&&!selection.isCollapsed),
    scoreContext:clipboardEditing||Boolean(e.target.closest?.(clipboardArea)),
    scoreSelected:Boolean(notes||words),canDispatch:!$(clipboardButton).disabled
  }))return;
  if(words&&!notes&&['previous','next','up','down','upOctave','downOctave','shorter','longer','review','lyricSplit','splitPlayhead','splitMiddle','loop'].includes(action))return;
  e.preventDefault();
  try{
    const buttons={marker:'addWorkspaceMarker',marquee:'marqueeMode',copy:'toolbarCopy',cut:'toolbarCut',paste:'toolbarPaste',delete:'toolbarDelete',merge:'toolbarMerge',lyricSplit:'toolbarLyricSplit',loop:'loopSelection',backThree:'backThree',forwardThree:'forwardThree',shorter:'durationDown',longer:'durationUp'};
    if(buttons[action]){if(['shorter','longer'].includes(action)&&chosenIds().size!==1)return;shortcutClick(buttons[action]);return;}
    if(['up','down','upOctave','downOctave'].includes(action)){
      const ids=chosenIds();if(!ids.size)return;const delta={up:1,down:-1,upOctave:12,downOctave:-12}[action];commit(shiftSelectedNotes(project,ids,delta),{keepPlayback:true});return;
    }
    switch(action){
      case 'selectAll':
        closeLyricPopup();if(words){selectedLyricIds=new Set(scoreLyricTokens().map(t=>t.id));lyricSelection=[...selectedLyricIds][0]||null;}
        else{clearLyricSelection();selectedIds=new Set(project.notes.map(n=>n.id));selected=project.notes[0]?.id||null;selectionAnchor=selected;selectedGap=null;}render();break;
      case 'undo':undoAction();break;case 'redo':undoAction(true);break;case 'save':saveProject();break;
      case 'play':play().catch(error=>toast(error.message,true));break;
      case 'clear':closeLyricPopup();clearSelection();break;
      case 'previous':moveSelection(-1);break;case 'next':moveSelection(1);break;
      case 'splitPlayhead':cutAtPlayhead();break;
      case 'splitMiddle':if(chosenIds().size===1&&shortcutClick('splitAtMiddle'))shortcutClick('splitNote');break;
      case 'review':if(chosenIds().size)shortcutClick(chosenIds().size>1?'batchReviewed':'markReviewed');break;
      case 'slower':changeSpeed(+clamp(playbackSpeed-.05,.1,2).toFixed(2));break;
      case 'faster':changeSpeed(+clamp(playbackSpeed+.05,.1,2).toFixed(2));break;
      case 'insert':openSingleNoteEntry();if(selectedGap===null){if(currentNote())$('insertStart').value=currentNote().start+1;else shortcutClick('insertAtPlayhead');}$('insertPitch').closest('.intuitive-pitch').querySelector('.pitch-digits button:not(:disabled)')?.focus();break;
      case 'help':$('shortcutsDialog').showModal();break;
    }
  }catch(error){toast(error.message,true);}
});

window.addEventListener('beforeunload',e=>{if(job||dirty||sequenceEntry?.hasPending()||(draftShouldPersist&&localDraft&&!pendingDraftSaved)){e.preventDefault();e.returnValue='';}});window.addEventListener('resize',()=>{drawWave();drawSectionTrack();if($('localDraftDialog').open)renderDraftScores();});
function setDrawer(open){$('audioDrawer').hidden=!open;$('drawerBackdrop').hidden=!open;$('audioDrawerToggle').ariaExpanded=String(open);}
on('audioDrawerToggle','click',()=>setDrawer($('audioDrawer').hidden));on('audioDrawerClose','click',()=>setDrawer(false));on('drawerBackdrop','click',()=>setDrawer(false));
new ResizeObserver(()=>drawSectionTrack()).observe($('sectionTrack'));
$('sectionsPanel').addEventListener('toggle',event=>{if(event.currentTarget.open)drawSectionTrack();});
on('sectionsToggle','click',()=>{
  const panel=$('sectionsPanel'),heading=panel.querySelector('summary');
  panel.open=true;
  heading.focus({preventScroll:true});
  heading.scrollIntoView({block:'start'});
});
function selectionProject(){return {...lyricViewProject(),lyrics:scoreLyricTokens()};}
function deleteScoreSelection(){const notes=chosenIds(),words=chosenLyricIds(),next={...selectionProject(),notes:project.notes.filter(n=>!notes.has(n.id)).map(n=>({...n,lyric:''})),lyrics:scoreLyricTokens().filter(t=>!words.has(t.id))};commitScoreEdit(next);clearSelection();}
function copyScore(cut=false){
 if(chosenIds().size&&chosenLyricIds().size){scoreClipboard=copyScoreSelection(selectionProject(),chosenIds(),chosenLyricIds());clipboardKind='mixed';const view=selectionProject(),end=Math.max(...view.notes.filter(n=>chosenIds().has(n.id)).map(n=>n.start+n.duration),...view.lyrics.filter(t=>chosenLyricIds().has(t.id)).map(t=>beatAtTime(project,t.end)));$('pasteStart').value=snap(end,EDIT_STEP)+1;if(cut)deleteScoreSelection();else renderSelectionTools();toast(`已${cut?'剪切':'复制'} ${scoreClipboard.notes.length} 音与 ${scoreClipboard.lyrics.length} 条歌词，点空白位置即可一起粘贴。`);return;}
 if(chosenLyricIds().size)copySelectedLyrics(cut);else{copySelection();if(cut)deleteScoreSelection();}
}
function pasteScore(){
 if(clipboardKind==='mixed')pasteMixedClipboard(scoreClipboard);
 else if(clipboardKind==='lyrics')pasteSelectedLyrics();
 else pasteSelection();
}
function pasteMixedClipboard(clipboard){
 const start=selectedGap??(Number($('pasteStart').value)-1),result=pasteScoreSelection(selectionProject(),clipboard,start,{overwriteNotes:$('mixedOverwrite').checked||$('pasteMode').value==='overwrite',overwriteLyrics:$('mixedOverwrite').checked||$('lyricPasteOverwrite').checked,maxSeconds:original?.duration||3600});
 commitScoreEdit(result.project);setScoreSelection(result.noteIds,result.lyricIds);
 if(clipboard.lyricBeats)$('pasteStart').value=1+Math.ceil((start+fragmentSpan(clipboard))/EDIT_STEP)*EDIT_STEP;
 fragmentClipboard?.refresh();
 toast('音符与歌词已一起粘贴，可一次撤销。');
}
on('toolbarCopy','click',()=>copyScore());on('toolbarCut','click',()=>copyScore(true));on('toolbarPaste','click',pasteScore);

function stopFragmentPreview(){
  fragmentPreviewSerial++;
  clearTimeout(fragmentPreviewTimer);
  for(const node of fragmentPreviewNodes)node.stop();
  fragmentPreviewNodes=[];
  fragmentClipboard?.previewEnded();
}
async function previewFragment({data,bpm,span},started){
  stopDraftPlayback();
  stopPlayback(false);
  const serial=fragmentPreviewSerial;
  started();
  try{
    const notes=data.notes.filter(note=>note.midi!==null);
    const context=await ensureContext();
    if(serial!==fragmentPreviewSerial)return;
    const timbre=await prepareScoreTimbre(notes.map(note=>note.midi));
    if(serial!==fragmentPreviewSerial)return;
    const start=context.currentTime+.025,secondsPerBeat=60/bpm,volume=Number($('volume').value)*.22;
    for(const note of notes){
      fragmentPreviewNodes.push(synthVoice(context,context.destination,note.midi,start+note.start*secondsPerBeat,note.duration*secondsPerBeat*.95,volume,timbre));
    }
    fragmentPreviewTimer=setTimeout(stopFragmentPreview,Math.ceil((.05+span*secondsPerBeat)*1000));
  }catch(error){
    if(serial!==fragmentPreviewSerial)return;
    stopFragmentPreview();
    if(error.name!=='AbortError')throw error;
  }
}
const fragmentBusy=()=>Boolean(job)||Boolean(lyricsTask)||scorePending||transcribing;
fragmentClipboard=installFragmentClipboard({
  getState:isMixed=>{
    const ids=chosenIds(),mixed=isMixed&&$('mixedOverwrite').checked;
    return {busy:fragmentBusy(),count:ids.size,pitchedCount:ids.size?project.notes.filter(note=>note.midi!==null&&ids.has(note.id)).length:0,
      pasteBeat:selectedGap===null?$('pasteStart').value:selectedGap+1,overwriteNotes:mixed||$('pasteMode').value==='overwrite',overwriteLyrics:mixed||$('lyricPasteOverwrite').checked};
  },
  capture:()=>{
    const ids=chosenIds(),words=chosenLyricIds();
    const source=words.size?selectionProject():project;
    const keys=source.notes.filter(note=>ids.has(note.id)).map(note=>keyAt(source,note.start));
    return {data:captureFragment(source,ids,words),bpm:project.bpm,notation:{keys,flats:$('flats').checked}};
  },
  load:data=>{
    clipboardKind=data.kind==='mixed'?'mixed':'notes';
    if(clipboardKind==='mixed')scoreClipboard=data;
    else noteClipboard=data;
    renderSelectionTools();
  },
  paste:data=>{if(data.kind==='mixed')pasteMixedClipboard(data);else pasteSelection(data);},
  pastePitches:data=>{
    const next=pasteFragmentPitches(project,chosenIds(),data);
    if(next===project){toast(tr('所选音高已经一致。','The selected pitches already match.','選択した音高はすでに一致しています。'));return;}
    commit(next,{keepPlayback:true,resetLyrics:true});
    toast(tr('已粘贴音高，可一次撤销。','Pitches pasted. Undo restores them in one step.','音高を貼り付けました。1 回で元に戻せます。'));
  },
  preview:previewFragment,stopPreview:stopFragmentPreview,
  setBeat:value=>{$('pasteStart').value=value;selectedGap=null;updateSelectionStyles();renderSelectionTools();},
  usePlayhead:()=>selectGap(Math.max(0,snap(scoreBeat(playPosition),EDIT_STEP))),
  setOverwriteNotes:(value,isMixed)=>{
    if(isMixed&&$('mixedOverwrite').checked){$('mixedOverwrite').checked=false;$('lyricPasteOverwrite').checked=true;}
    $('pasteMode').value=value?'overwrite':'empty';
  },
  setOverwriteLyrics:value=>{
    if($('mixedOverwrite').checked){$('mixedOverwrite').checked=false;$('pasteMode').value='overwrite';}
    $('lyricPasteOverwrite').checked=value;
  },
  onError:error=>toast(error.message,true)
});
for(const id of ['pasteMode','mixedOverwrite','lyricPasteOverwrite'])on(id,'change',()=>fragmentClipboard.refresh());
on('toolbarSplit','click',()=>chosenLyricIds().size?$('lyricSplitWord').click():cutAtPlayhead());
on('toolbarMerge','click',()=>{if(chosenLyricIds().size){$('lyricMergeWord').click();return;}if(chosenIds().size>1)requestMerge(chosenIds());else $('mergeNote').click();});
on('toolbarDelete','click',deleteScoreSelection);on('mixedCopy','click',()=>copyScore());on('mixedDelete','click',deleteScoreSelection);on('mixedLyrics','click',()=>{lyricsOpen=true;$('lyricsToggle').ariaPressed='true';renderSelectionTools();renderLyrics();});
for(const id of ['batchPitch','mergePitch']){const menu=$(id);menu.add(new Option('0 · 休止符','rest'));for(let m=21;m<=108;m++)menu.add(new Option(`${pitchName(m)} · MIDI ${m}`,m));menu.value='60';}
on('batchReplace','click',()=>{const ids=chosenIds(),midi=$('batchPitch').value==='rest'?null:Number($('batchPitch').value);if(ids.size<2)return;commit({...project,notes:project.notes.map(n=>ids.has(n.id)?{...n,midi,confidence:1,reviewStatus:'reviewed',reviewFlags:[]}:n)},{keepPlayback:true});toast('已替换所选音高，可一次撤销。');});
function requestMerge(ids){
  if(!continuousSelection(project.notes,ids))throw Error('合并需要连续选择；分散选择可删除、复制或替换音高');
  const notes=project.notes.filter(n=>ids.has(n.id)),same=notes.every(n=>n.midi===notes[0].midi),gaps=notes.slice(1).some((n,i)=>n.start>notes[i].start+notes[i].duration+1e-6);
  if(same&&(!gaps||$('batchFillGaps').checked)){applyMerge(ids,{fillGaps:$('batchFillGaps').checked});return;}
  pendingMerge={ids:new Set(ids),project};$('mergeMidiInput').value='';$('mergePitch').value=notes[0].midi===null?'rest':String(notes[0].midi);$('mergeFillGaps').checked=$('batchFillGaps').checked;$('mergeFillGaps').disabled=!gaps;
  $('mergeSummary').textContent=appText(`合并 ${notes.length} 音；原音高：${[...new Set(notes.map(n=>pitchName(n.midi)))].join('、')}。${gaps?'中间含空拍，需要明确勾选填入。':''}`);refreshEntryTools();$('mergeDialog').showModal();
}
function applyMerge(ids,options){const result=mergeSelectedNotes(project,ids,options);commit(result.project,{keepPlayback:true});selectNote(result.id);toast(`已将 ${result.count} 音合为一音，可一次撤销。`);}
on('mergeConfirm','click',()=>{if(!pendingMerge||pendingMerge.project!==project)throw Error('工程已变化，请重新选择');const typed=$('mergeMidiInput').value,midi=typed!==''?Number(typed):$('mergePitch').value==='rest'?null:Number($('mergePitch').value);applyMerge(pendingMerge.ids,{midi,fillGaps:$('mergeFillGaps').checked});$('mergeDialog').close();});$('mergeDialog').addEventListener('close',()=>pendingMerge=null);
let audioLatency=0;
function syncSpeedControls(){for(const prefix of ['main','draft']){$(prefix+'Speed').value=String(playbackSpeed);$(prefix+'SpeedValue').value=String(playbackSpeed);}muTracks.setSpeed(playbackSpeed);}
async function ensureSlowPlayback(){if(playbackSpeed===1){audioLatency=0;return;}try{const m=await prepareAudioPlayback(ctx);audioLatency=await m.playbackLatency(ctx,playbackSpeed);}catch(error){playbackSpeed=1;audioLatency=0;localStorage.setItem('jianpu-playback-speed','1');syncSpeedControls();toast('保音高慢放不可用，已恢复 1 倍：'+error.message,true);}}
function changeSpeed(value){const speed=validSpeed(value);if(speed===playbackSpeed){syncSpeedControls();return;}const mainWas=playing||playStarting,draftWas=draftPlayback?.playing,kind=draftPlayback?.kind;stopPlayback(false);if(draftWas)stopDraftPlayback(true);playbackSpeed=speed;localStorage.setItem('jianpu-playback-speed',String(speed));syncSpeedControls();if(mainWas)play({continueLoop:true}).catch(error=>toast(error.message,true));else if(draftWas)startDraftPlayback(kind,true).catch(error=>toast(error.message,true));}
for(const prefix of ['main','draft']){on(prefix+'Speed','input',e=>changeSpeed(e.target.value));on(prefix+'SpeedValue','input',e=>{const value=Number(e.target.value);if(e.target.value!==''&&Number.isFinite(value)&&value>=.1&&value<=2)changeSpeed(value);});on(prefix+'SpeedValue','change',e=>changeSpeed(e.target.value));on(prefix+'SpeedReset','click',()=>changeSpeed(1));}syncSpeedControls();
function showEditorTools(){lyricLinking=false;lyricsOpen=false;renderSelectionTools();}
on('lyricsToggle','click',()=>{if(lyricsOpen)return;lyricsOpen=true;if(!audioResources.some(r=>r.source==='vocals'))$('lyricsSource').value='original';renderSelectionTools();renderLyrics();if(!lyricsTask)checkLyricsStatus();});
on('editorToolsTab','click',showEditorTools);
const EMPTY_LYRICS=[];
const visibleLyrics=()=>lyricsPreview??project.lyrics??EMPTY_LYRICS;
function lyricViewProject(){return lyricsPreview===null?project:{...project,notes:project.notes.map(n=>({...n,lyric:""})),lyrics:normalizeLyrics(lyricsPreview,project.notes)};}
let lyricTimelineCache=null;const scoreLyricTokens=()=>{const tokens=visibleLyrics();if(lyricTimelineCache?.project===project&&lyricTimelineCache?.tokens===tokens)return lyricTimelineCache.result;const result=timelineLyrics(lyricViewProject());lyricTimelineCache={project,tokens,result};return result;};
const chosenLyricIds=()=>new Set(selectedLyricIds.size?selectedLyricIds:lyricSelection?[lyricSelection]:[]);
function clearLyricSelection(){lyricSelection=null;selectedLyricIds.clear();lyricAnchor=null;}
function selectedLyricToken(){return scoreLyricTokens().find(t=>t.id===lyricSelection);}
function renderLyricTools(){
  const list=scoreLyricTokens(),valid=new Set(list.map(t=>t.id));selectedLyricIds=new Set([...selectedLyricIds].filter(id=>valid.has(id)));if(lyricSelection&&!valid.has(lyricSelection))lyricSelection=null;
  const n=chosenLyricIds().size,busy=Boolean(job)||Boolean(lyricsTask)||scorePending||transcribing;
  const mixed=Boolean(n&&chosenIds().size);$('mixedSelectionTools').hidden=!mixed;$('mixedSelectionSummary').textContent=appText(`${chosenIds().size} 音 · ${n} 条歌词。拖动已选任一块可整组移动；复制、剪切、粘贴和删除同时处理两者；升降音只改音符。`);for(const id of ['mixedCopy','mixedDelete','mixedLyrics'])$(id).disabled=busy||!mixed;
  $('lyricClipboardSummary').textContent=appText(lyricClipboard?`已复制 ${lyricClipboard.tokens.length} 条歌词 · ${lyricClipboard.span.toFixed(2)} 秒`:'可在谱面或字词列表 Ctrl 多选；Shift 选择连续歌词');
  for(const id of ['lyricCopy','lyricCut','lyricDelete','lyricShiftApply'])$(id).disabled=busy||!n;
  $('lyricPaste').disabled=busy||!lyricClipboard;
  $('toolbarCut').disabled=busy||(!n&&!chosenIds().size);
  $('toolbarSplit').classList.toggle('shortcut-inapplicable',Boolean(n));
  if(shortcutsEnabled&&!n)$('toolbarSplit').setAttribute('aria-keyshortcuts','S');
  else $('toolbarSplit').removeAttribute('aria-keyshortcuts');
  if(n){$('selectionCount').textContent=appText(chosenIds().size?`已选 ${chosenIds().size} 音、${n} 条歌词`:`已选 ${n} 条歌词`);$('toolbarCopy').disabled=busy;$('toolbarDelete').disabled=busy;$('toolbarSplit').disabled=busy||chosenIds().size>0||n!==1||selectedLyricToken()?.start===null;$('toolbarMerge').disabled=busy||chosenIds().size>0||n!==1;}
  $('toolbarPaste').disabled=busy||(clipboardKind==='mixed'?!scoreClipboard:clipboardKind==='lyrics'?!lyricClipboard:!noteClipboard);$('pasteNotes').disabled=$('toolbarPaste').disabled;$('copyNotes').disabled=busy||!n&&!chosenIds().size;
  fragmentClipboard?.refresh();
  $('clipboardSummary').textContent=appText(clipboardKind==='mixed'&&scoreClipboard?`已复制 ${scoreClipboard.notes.length} 音与 ${scoreClipboard.lyrics.length} 条歌词`:clipboardKind==='lyrics'&&lyricClipboard?`已复制 ${lyricClipboard.tokens.length} 条歌词`:noteClipboard?`已复制 ${noteClipboard.notes.length} 音 · 跨 ${+noteClipboard.span.toFixed(4)} 拍`:'尚未复制内容');
  for(const id of ['toolbarCopy','toolbarCut','toolbarDelete','toolbarSplit','toolbarMerge','toolbarPaste']){$(id).title=localizedControlHelp(id);$(id).dataset.uiHelp=localizedControlHelp(id);}
}
function copySelectedLyrics(cut=false){if(job||lyricsTask)throw Error('请等待分析结束');lyricClipboard=copyLyrics(scoreLyricTokens(),chosenLyricIds());clipboardKind='lyrics';const end=Math.max(...scoreLyricTokens().filter(t=>chosenLyricIds().has(t.id)).map(t=>t.end));$('lyricPasteSecond').value=+end.toFixed(3);if(cut)deleteSelectedLyric();renderLyricTools();toast(`已${cut?'剪切':'复制'} ${lyricClipboard.tokens.length} 条歌词；点谱面空白后粘贴。`);}
function pasteSelectedLyrics(){if(job||lyricsTask)throw Error('请等待分析结束');const start=selectedGap!==null?timeAtBeat(project,selectedGap):Number($('lyricPasteSecond').value),result=pasteLyrics(project,scoreLyricTokens(),lyricClipboard,start,{overwrite:$('lyricPasteOverwrite').checked,maxSeconds:original?.duration||3600});writeLyrics(result.tokens);selectedLyricIds=new Set(result.ids);lyricSelection=result.ids[0];selectedGap=null;$('lyricPasteSecond').value=+(start+lyricClipboard.span).toFixed(3);render();toast('歌词已粘贴，时间间隔保持不变；可一次撤销。');}
on('lyricCopy','click',()=>copySelectedLyrics());on('lyricCut','click',()=>copySelectedLyrics(true));on('lyricPaste','click',pasteSelectedLyrics);
on('lyricPasteAtPlayhead','click',()=>{clearLyricSelection();selectedGap=null;$('lyricPasteSecond').value=+(playPosition+project.offset).toFixed(3);render();});on('lyricPasteSecond','input',()=>{selectedGap=null;renderSelectionTools();});
function applyLyricShift(seconds,ids=chosenLyricIds()){
  if(linkedActive())commit(moveAssociatedLyrics(project,ids,seconds,{maxSeconds:original?.duration||3600}).project,{keepPlayback:true});
  else writeLyrics(shiftLyrics(project,scoreLyricTokens(),ids,seconds,{maxSeconds:original?.duration||3600}));
}
on('lyricShiftApply','click',()=>{if(job||lyricsTask)throw Error('请等待分析结束');applyLyricShift(Number($('lyricShiftSeconds').value));toast(linkedActive()?'所选歌词及对应组已一起移动，可一次撤销。':'所选歌词已独立移动，可一次撤销。');});
function currentLyricRanges(){return lyricRanges(project,original?.duration,{mode:$('lyricsScope').value,manual:$('lyricsManualRange').checked,from:$('lyricsFrom').value,to:$('lyricsTo').value});}
let romajiLines=[],romajiRequest=null,romajiDisplay=null;
const sameLyricLines=(a,b)=>a.length===b.length&&a.every((line,index)=>line===b[index]);
function renderLyricRomaji(){
  const panel=$('lyricRomaji'),output=$('lyricRomajiText');
  panel.hidden=!romajiLines.length;
  if(!panel.open||panel.hidden)return;
  if(romajiDisplay?.error){
    output.textContent=tr('罗马音词典读取失败。收起后可重新打开再试。','Could not read the romaji dictionary. Close and reopen to retry.','ローマ字辞書を読み込めませんでした。閉じて開き直してください。');
  }else if(romajiDisplay){
    output.replaceChildren(...romajiLines.map((line,index)=>{
      const row=document.createElement('p'),original=document.createElement('span'),reading=document.createElement('span');
      original.textContent=line;original.lang='ja';
      reading.textContent=romajiDisplay.readings[index];reading.lang='ja-Latn';
      row.append(original,reading);
      return row;
    }));
  }else if(!romajiRequest){
    const lines=romajiLines;
    output.textContent=tr('正在转换日语读音…','Converting Japanese readings…','日本語の読みをローマ字に変換しています…');
    const request=japaneseRomanizations(lines);
    romajiRequest=request;
    request.then(readings=>({readings}),()=>({error:true})).then(result=>{
      if(romajiRequest!==request)return;
      romajiRequest=null;romajiDisplay=result;
      renderLyricRomaji();
    });
  }
}
function syncLyricRomaji(tokens){
  const lines=japaneseLyricLines(tokens);
  if(sameLyricLines(lines,romajiLines))return;
  romajiLines=lines;romajiDisplay=null;romajiRequest=null;
  $('lyricRomajiText').replaceChildren();
  if(!lines.length)$('lyricRomaji').open=false;
  renderLyricRomaji();
}
on('lyricRomaji','toggle',()=>{
  if(!$('lyricRomaji').open&&romajiDisplay?.error)romajiDisplay=null;
  renderLyricRomaji();
});
for(const [source,target] of [['lyricsLanguage','recognitionLyricsLanguage'],['recognitionLyricsLanguage','lyricsLanguage']]){
  on(source,'change',e=>{$(target).value=e.target.value;});
}
function lyricListSecond(token){return token.start??(token.beatStart!==null?timeAtBeat(project,token.beatStart):null);}
function renderLyrics(){refreshEntryTools();renderLinkedStatus();
  if(!$('lyricsList'))return;const list=scoreLyricTokens();syncLyricRomaji(list);$('lyricsPreviewBar').hidden=lyricsPreview===null;
  const lyricsList=$('lyricsList'),rows=list.map(token=>({token,second:lyricListSecond(token)})).sort((a,b)=>(a.second??Infinity)-(b.second??Infinity));
  const signature=JSON.stringify([getLanguage(),...rows.map(({token,second})=>[token.id,token.text,Boolean(token.noteIds.length),second])]);
  if(lyricsList.dataset.signature!==signature){
    lyricsList.dataset.signature=signature;
    const untimed=tr('未定位','Untimed');
    lyricsList.innerHTML=rows.map(({token,second})=>{
      const stamp=second===null?untimed:timeText(second)+'.'+String(Math.floor(Math.max(0,second)*100)%100).padStart(2,'0');
      return `<button type="button" data-lyric="${escapeXML(token.id)}" class="${token.noteIds.length?'':'unlinked'}"><span class="lyric-row-time">${stamp}</span><span class="lyric-row-text">${escapeXML(token.text)}</span></button>`;
    }).join('')||'<p class="hint">'+tr('暂无歌词','No lyrics yet')+'</p>';
  }
  const ids=chosenLyricIds();
  document.querySelectorAll('#lyricsList [data-lyric],#score .score-lyric-bar').forEach(el=>{
    const active=ids.has(el.dataset.lyric);el.classList.toggle('active',active);
    if(el.parentElement===lyricsList)el.setAttribute('aria-pressed',String(active));
  });
  const token=list.find(t=>t.id===lyricSelection);$('lyricEditor').hidden=!token||ids.size>1;
  if(token&&document.activeElement?.id!=='lyricText'){$('lyricText').value=token.text;$('lyricStart').value=token.start??'';$('lyricEnd').value=token.end??'';}
  const scope=$('lyricsScope'),scopeSignature=JSON.stringify((project.sections||[]).map(s=>[s.id,s.name]));if(scope.dataset.signature!==scopeSignature){const value=scope.value;scope.dataset.signature=scopeSignature;scope.replaceChildren(new Option('自动 · 全部人声区段','auto'),new Option('整曲','whole'),...(project.sections||[]).map(s=>new Option(s.name,s.id)));scope.value=[...scope.options].some(o=>o.value===value)?value:'auto';}
  try{const ranges=currentLyricRanges();$('lyricsRangeSummary').textContent=ranges.map(r=>`${r.name} ${timeText(r.from)}–${timeText(r.to)}`).join('；');}catch(error){$('lyricsRangeSummary').textContent=original?error.message:'导入原音后自动选择人声区段，无需填写时间。';}
  for(const id of ['lyricsTranscribe','lyricsAlign','lyricsImport','lyricsRematch','lyricsNew','lyricsApply','lyricsOpenFile','lyricsDiscard','lyricsSource','lyricsLanguage','recognitionLyricsLanguage','lyricsFrom','lyricsTo','lyricsScope','lyricsManualRange','lyricSave','lyricLink','lyricUnlink','lyricPrev','lyricNext','inlineLyricSave','inlineLyricDelete','inlineLyricLink','inlineLyricUnlink','inlineLyricPrev','inlineLyricNext','lyricsChooseNotes','inlineLyricChoose','lyricBatchAssign','lyricBatchReplace','lyricBatchText','lyricBatchMode','lyricReplaceScope','lyricBatchFind','lyricBatchReplacement'])$(id).disabled=Boolean(job)||Boolean(lyricsTask);
  for(const id of ['openProject','newBtn','demoBtn','importMidi','restoreBackup','applyLocalDraft','audioFile'])$(id).disabled=Boolean(job)||Boolean(lyricsTask);
  for(const id of ['lyricRemapPhrase','inlineLyricRemap','lyricResplitPhrase','inlineLyricResplit','lyricSplitWord','lyricMergeWord'])$(id).disabled=Boolean(job)||Boolean(lyricsTask)||!token||token.start===null;
  const selectedNotes=project.notes.filter(n=>chosenIds().has(n.id)&&n.midi!==null),busy=Boolean(job)||Boolean(lyricsTask);$('lyricSelectionStatus').textContent=appText(token?`为“${token.text}”选择对应音符 · 已选${selectedNotes.length}音${lyricLinking?' · 点击谱面或Ctrl多选，然后点关联':''}`:`已选${selectedNotes.length}音 · 先点字词，或展开手工输入`);for(const id of ['lyricLink','inlineLyricLink'])$(id).disabled=busy||!token||!selectedNotes.length;for(const id of ['lyricsChooseNotes','inlineLyricChoose'])$(id).disabled=busy||!token;$('lyricBatchAssign').disabled=busy||!selectedNotes.length;$('lyricBatchCount').textContent=appText(`已选${selectedNotes.length}个有音高的音符，按谱面起点排序；休止符不填歌词。`);if(!token)closeLyricPopup();$('clearSelection').disabled=!chosenIds().size&&selectedGap===null&&!lyricSelection;renderLyricTools();updateSelectionStyles();syncLyricsAtPlayhead();
}
function syncLyricsAtPlayhead(){const second=playPosition+project.offset,tokens=scoreLyricTokens(),active=playing?tokens.filter(t=>{const a=t.start??(t.beatStart!==null?timeAtBeat(project,t.beatStart):null),b=t.end??(t.beatEnd!==null?timeAtBeat(project,t.beatEnd):null);return a!==null&&second>=a&&second<b;}).map(t=>t.id):[],currentRow=rowForBeat(scoreBeat(playPosition));document.querySelectorAll('#lyricsList [data-lyric],#score .score-lyric-bar').forEach(el=>{const current=active.includes(el.dataset.lyric),fragment=el.classList.contains('score-lyric-bar')?scoreBeat(playPosition)>=Number(el.dataset.start)&&Number(el.dataset.row)===currentRow:true;el.toggleAttribute('data-playing-lyric',current&&fragment);});}
function rowForBeat(beat){const rows=$('score').querySelector('.graphical-score')?.dataset.rowStarts.split(',').map(Number)||[];return rows.findIndex((r,i)=>i<rows.length-1&&beat>=r-1e-6&&beat<rows[i+1]-1e-6);}
function writeLyrics(tokens){if(lyricsPreview!==null){undo.push(historySnapshot());redo=[];lyricsPreview=normalizeLyrics(tokens,project.notes);render();}else commit({...project,notes:project.notes.map(n=>({...n,lyric:''})),lyrics:tokens},{keepPlayback:true});}
function editLyric(change,{linkedMove}={}){const t=selectedLyricToken();if(!t)throw Error('先选中字词');
  const hasTime=Number.isFinite(change.start)&&Number.isFinite(change.end),changedTime=hasTime&&(Math.abs(change.start-(t.start??timeAtBeat(project,t.beatStart)))>1e-6||Math.abs(change.end-(t.end??timeAtBeat(project,t.beatEnd)))>1e-6);
  if(linkedActive()&&t.noteIds.length&&changedTime&&(linkedMove??(Math.abs((change.end-change.start)-((t.end??timeAtBeat(project,t.beatEnd))-(t.start??timeAtBeat(project,t.beatStart))))<.001))){
    const result=retimeAssociated(project,{kind:'lyric',id:t.id,start:beatAtTime(project,change.start),end:beatAtTime(project,change.end),maxSeconds:original?.duration||3600});
    commit({...result.project,lyrics:result.project.lyrics.map(x=>x.id===t.id?{...x,text:change.text??t.text}:x)},{keepPlayback:true});return;
  }
const tokens=scoreLyricTokens().map(x=>x.id===t.id?{...x,...change,source:x.legacyNoteId?'manual':x.source,reviewed:true}:x);if(lyricsPreview!==null)writeLyrics(tokens);else commit({...project,notes:project.notes.map(n=>({...n,lyric:""})),lyrics:tokens},{keepPlayback:true});}
function closeLyricPopup(){lyricPopupOpen=false;$('scoreLyricEditor').hidden=true;}
function selectScoreLyric(id,element,event){const list=[...scoreLyricTokens()].sort((a,b)=>(lyricListSecond(a)??Infinity)-(lyricListSecond(b)??Infinity));selectedLyricIds=chooseNotes(list,chosenLyricIds(),id,{toggle:Boolean(event?.ctrlKey||event?.metaKey),range:Boolean(event?.shiftKey),anchor:lyricAnchor});if(!event?.shiftKey)lyricAnchor=id;lyricSelection=selectedLyricIds.has(id)?id:[...selectedLyricIds].at(-1)||null;if(!lyricLinking&&!event?.ctrlKey&&!event?.metaKey&&!event?.shiftKey){selected=null;selectedIds.clear();selectedGap=null;updateSelectionStyles();}const t=selectedLyricToken();renderSelectionTools();renderLyrics();if(lyricsOpen||!t||selectedLyricIds.size>1||chosenIds().size){if(selectedLyricIds.size>1){lyricsOpen=true;$('lyricsToggle').ariaPressed='true';renderSelectionTools();}closeLyricPopup();return;}lyricPopupOpen=true;const popup=$('scoreLyricEditor');popup.hidden=false;$('inlineLyricText').value=t.text;const fallback=currentNote()?.start??selectedGap??scoreBeat(playPosition),start=t.start??timeAtBeat(project,t.beatStart??fallback),end=t.end??timeAtBeat(project,t.beatEnd??(fallback+1));$('inlineLyricStart').value=+start.toFixed(3);$('inlineLyricDuration').value=+(end-start).toFixed(3);const g=element||$('score').querySelector(`[data-lyric="${id}"]`),rect=g?.getBoundingClientRect();const width=popup.offsetWidth,height=popup.offsetHeight,left=rect&&rect.right+width+16<window.innerWidth?rect.right+8:rect&&rect.left>width+16?rect.left-width-8:window.innerWidth-width-16;popup.style.left=Math.max(8,Math.min(window.innerWidth-width-8,left))+'px';popup.style.top=Math.max(68,Math.min(window.innerHeight-height-8,(rect?.top??300)-36))+'px';const sidebar=document.querySelector('.inspector').getBoundingClientRect();if(sidebar.width>=width+16){popup.style.left=Math.min(window.innerWidth-width-8,sidebar.left+8)+'px';popup.style.top=Math.max(68,Math.min(window.innerHeight-height-8,sidebar.top+44))+'px';}}
function updateInlineLyric(){const t=selectedLyricToken();if(!t)return;const start=Number($('inlineLyricStart').value),end=start+Number($('inlineLyricDuration').value),changed=Math.abs(start-(t.start??timeAtBeat(project,t.beatStart)))<.001&&Math.abs(end-(t.end??timeAtBeat(project,t.beatEnd)))<.001?t:retimeLyric(project,t,start,end,{maxSeconds:original?.duration||3600});editLyric({...changed,text:$('inlineLyricText').value});const g=$('score').querySelector(`[data-lyric="${lyricSelection}"]`);selectScoreLyric(lyricSelection,g);}
function deleteSelectedLyric(){const ids=chosenLyricIds();if(!ids.size)return;const tokens=scoreLyricTokens().filter(t=>!ids.has(t.id));if(lyricsPreview!==null)writeLyrics(tokens);else commit({...project,notes:project.notes.map(n=>({...n,lyric:""})),lyrics:tokens},{keepPlayback:true});clearLyricSelection();closeLyricPopup();renderSelectionTools();renderLyrics();}
function loopSelectedLyric(){const t=selectedLyricToken();if(!t||!original)throw Error('需要原音和字词的起止时间');const a=t.start??timeAtBeat(project,t.beatStart),b=t.end??timeAtBeat(project,t.beatEnd);if(!Number.isFinite(a)||!Number.isFinite(b))throw Error('先给歌词定位');deactivateMarkerLoop();$('playMode').value='original';barLoop={start:Math.max(0,a-project.offset-.25),end:Math.min(totalSeconds(),b-project.offset+.25)};seekTo(barLoop.start,false);return play({continueLoop:true});}
function previewLinkedDrag(d,kind,id,start,end){
  if(d.mode!=='move'||!d.linkedGroup?.lyricIds.size)return;
  const signature=start+':'+end;if(d.linkedSignature===signature)return;d.linkedSignature=signature;
  try{
    const next=retimeAssociated(project,{kind,id,start,end,group:d.linkedGroup,maxSeconds:original?.duration||3600}).project;
    const svg=d.svg;
    d.linkedElements ||= [...svg.querySelectorAll('[data-note],.score-lyric-bar')].filter(el=>d.linkedGroup.noteIds.has(el.dataset.note)||d.linkedGroup.lyricIds.has(el.dataset.lyric));
    for(const el of d.linkedElements)el.style.opacity='.2';
    let ghost=svg.querySelector('[data-linked-preview]');if(!ghost){ghost=document.createElementNS('http://www.w3.org/2000/svg','g');ghost.dataset.linkedPreview='1';ghost.setAttribute('aria-hidden','true');ghost.setAttribute('pointer-events','none');svg.append(ghost);}
    ghost.innerHTML=linkedPreviewSVG(next,d.linkedGroup,{starts:svg.dataset.rowStarts.split(',').map(Number),ys:svg.dataset.rowYs.split(',').map(Number),left:Number(svg.dataset.left),zoom:Number(svg.dataset.zoom),flats:$('flats').checked});
  }catch{d.svg.querySelector('[data-linked-preview]')?.remove();for(const el of d.linkedElements||[])el.style.opacity='';}
}
function beginLyricDrag(e,g){if(job||lyricsTask)return;const t=scoreLyricTokens().find(t=>t.id===g.dataset.lyric);if(!t||t.beatStart===null)return;closeLyricPopup();const svg=g.closest('.graphical-score');lyricDrag={token:t,element:g,svg,mode:e.target.closest('[data-lyric-resize]')?.dataset.lyricResize||'move',x:e.clientX,y:e.clientY,row:Number(g.dataset.row),zoom:Number(svg.dataset.zoom)/svgPoint(e,svg).scale,start:t.beatStart,end:t.beatEnd,previewStart:t.beatStart,previewEnd:t.beatEnd,moved:false,wordIds:chosenLyricIds().has(t.id)?chosenLyricIds():new Set([t.id]),linkedGroup:null};if(linkedActive()&&!e.target.closest('[data-lyric-resize]'))lyricDrag.linkedGroup=associatedGroup(project,{lyricIds:[...lyricDrag.wordIds]});lyricDrag.moveGroup=selectedDragGroup('lyric',t.id);if(lyricDrag.moveGroup)lyricDrag.mode='move';beginFloatingDrag(lyricDrag,e,t.text);}
function moveLyricDrag(e){
 const d=lyricDrag;if(!d)return;d.currentX=e.clientX;d.currentY=e.clientY;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>4)d.moved=true;if(!d.moved)return;
 if(d.mode==='move'){extendDragRows(d);const point=svgPoint(e,d.svg);d.previewStart=pointerBeat(point.x,point.y,dragGeometry(d.svg),d.grabBeat);d.previewEnd=d.previewStart+d.end-d.start;drawFreeDrag(d,'lyric');return;}
 const delta=snap((e.clientX-d.x)/d.zoom,EDIT_STEP),maxBeat=beatAtTime(project,original?.duration||3600),minimum=Math.max(.0001,beatAtTime(project,timeAtBeat(project,d.start)+.02)-d.start);
 if(d.mode==='start'){d.previewStart=clamp(d.start+delta,0,d.end-minimum);d.previewEnd=d.end;}else{d.previewStart=d.start;d.previewEnd=clamp(d.end+delta,d.start+minimum,maxBeat);}
 const ribbon=d.element.querySelector('.lyric-ribbon'),width=d.svg.dataset.zoom*(d.previewEnd-d.previewStart),baseX=Number(d.element.dataset.baseX||ribbon.getAttribute('x'));d.element.dataset.baseX=baseX;const x=baseX+(d.previewStart-d.start)*Number(d.svg.dataset.zoom);ribbon.setAttribute('x',x);ribbon.setAttribute('width',Math.max(3,width-2));d.element.querySelector('.score-lyric').setAttribute('x',x+width/2);const clip=d.element.querySelector('clipPath rect');clip.setAttribute('x',x+3);clip.setAttribute('width',Math.max(0,width-6));d.element.querySelector('[data-lyric-resize="start"]').setAttribute('x',x);d.element.querySelector('[data-lyric-resize="end"]').setAttribute('x',x+Math.max(0,width-10));
}
function endLyricDrag(){const d=lyricDrag;lyricDrag=null;if(!d)return;suppressScoreClick=true;setTimeout(()=>suppressScoreClick=false,0);
 if(!d.moved){selectScoreLyric(d.token.id,d.element);return;}
 try{if(d.mode==='move')finishFreeMove(d,'lyric');else{lyricSelection=d.token.id;selectedLyricIds=new Set([d.token.id]);const changed=retimeLyric(project,d.token,timeAtBeat(project,d.previewStart),timeAtBeat(project,d.previewEnd),{maxSeconds:original?.duration||3600});editLyric(changed,{linkedMove:false});}}catch(error){render();toast(error.message,true);}
}
$('lyricsList').addEventListener('click',e=>{const el=e.target.closest('[data-lyric]');if(!el)return;const id=el.dataset.lyric,t=scoreLyricTokens().find(t=>t.id===id);const second=lyricListSecond(t);if(second!==null)seekTo(Math.max(0,second-project.offset),false);const g=$('score').querySelector(`[data-lyric="${id}"]`);if(g)g.scrollIntoView({block:'nearest'});selectScoreLyric(id,g,e);});
for(const [a,b] of [['inlineLyricLink','lyricLink'],['inlineLyricUnlink','lyricUnlink'],['inlineLyricPrev','lyricPrev'],['inlineLyricNext','lyricNext']])on(a,'click',()=>{$(b).click();selectScoreLyric(lyricSelection);});on('inlineLyricClose','click',closeLyricPopup);on('inlineLyricSave','click',updateInlineLyric);on('inlineLyricDelete','click',deleteSelectedLyric);on('inlineLyricLoop','click',loopSelectedLyric);on('inlineLyricText','keydown',e=>{if(e.key==='Enter'){e.preventDefault();updateInlineLyric();}});
function beginLyricNoteSelection(){if(!selectedLyricToken())throw Error('先点击要对应的字词');lyricsOpen=true;lyricLinking=true;$('lyricAssociationTools').open=true;closeLyricPopup();$('lyricsToggle').ariaPressed='true';renderSelectionTools();renderLyrics();}
on('lyricsChooseNotes','click',beginLyricNoteSelection);on('inlineLyricChoose','click',beginLyricNoteSelection);
on('batchLyrics','click',()=>{lyricsOpen=true;$('lyricsToggle').ariaPressed='true';$('lyricManualTools').open=true;renderSelectionTools();renderLyrics();});
on('noteLyrics','click',()=>{lyricsOpen=true;$('lyricsToggle').ariaPressed='true';const t=scoreLyricTokens().find(t=>t.noteIds.includes(selected));if(t)lyricSelection=t.id;renderSelectionTools();renderLyrics();if(!t)$('lyricsNew').click();});
function applyManualLyricProject(next){if(lyricsPreview!==null)writeLyrics(next.lyrics);else commit(next,{keepPlayback:true});}
on('lyricBatchAssign','click',()=>{applyManualLyricProject(assignNoteLyrics(lyricViewProject(),chosenIds(),$('lyricBatchText').value,{mode:$('lyricBatchMode').value,language:textLanguage($('lyricBatchText').value,$('lyricsLanguage').value,scoreLyricTokens())}));toast('歌词已填入所选音符，可一次撤销。');});
on('lyricBatchReplace','click',()=>{const result=replaceLyricText(lyricViewProject(),$('lyricBatchFind').value,$('lyricBatchReplacement').value,{ids:$('lyricReplaceScope').value==='all'?null:chosenIds()});applyManualLyricProject(result.project);toast(`已修改${result.count}条文字，可一次撤销。`);});
on('lyricsNew','click',()=>{const id=uid(),note=currentNote(),a=note?.start??selectedGap??scoreBeat(playPosition),b=note?note.start+note.duration:a+1,max=original?.duration||3600,start=Math.min(max-.02,Math.max(0,timeAtBeat(project,a))),end=Math.max(start+.02,Math.min(max,timeAtBeat(project,b)));lyricSelection=id;const tokens=[...scoreLyricTokens(),{id,text:'字',start,end,noteIds:note?[note.id]:[],source:'manual',language:textLanguage('',$('lyricsLanguage').value,scoreLyricTokens()),reviewed:true}];if(lyricsPreview!==null)writeLyrics(tokens);else commit({...project,notes:project.notes.map(n=>({...n,lyric:""})),lyrics:tokens},{keepPlayback:true});selectScoreLyric(id);$('lyricText').focus();$('lyricText').select();});
on('lyricText','keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('lyricSave').click();}});
on('lyricSave','click',()=>{const start=$('lyricStart').value===''?null:Number($('lyricStart').value),end=$('lyricEnd').value===''?null:Number($('lyricEnd').value);editLyric({text:$('lyricText').value,start,end});});
on('lyricLink','click',()=>{const notes=project.notes.filter(n=>chosenIds().has(n.id)&&n.midi!==null);if(!notes.length)throw Error('先点击谱面音符；Ctrl点击可多选');const change={noteIds:notes.map(n=>n.id)};if($('lyricLinkFollowTime').checked){const a=timeAtBeat(project,notes[0].start),b=timeAtBeat(project,notes.at(-1).start+notes.at(-1).duration);change.start=a>=0&&b>a?a:null;change.end=change.start===null?null:b;}editLyric(change);lyricLinking=false;renderLyrics();toast(`已关联${notes.length}音，可一次撤销。`);});on('lyricUnlink','click',()=>editLyric({noteIds:[]}));
for(const [id,delta] of [['lyricPrev',-1],['lyricNext',1]])on(id,'click',()=>{const t=selectedLyricToken(),notes=project.notes.filter(n=>n.midi!==null);if(!t?.noteIds.length)throw Error('先关联一个音符');const indices=t.noteIds.map(id=>notes.findIndex(n=>n.id===id));if(indices.some(i=>i+delta<0||i+delta>=notes.length))throw Error('对应已到谱面边界');editLyric({noteIds:indices.map(i=>notes[i+delta].id)});});
on('lyricDelete','click',deleteSelectedLyric);on('lyricLoop','click',loopSelectedLyric);
for(const id of ['lyricsScope','lyricsManualRange','lyricsFrom','lyricsTo'])on(id,'change',renderLyrics);

let lyricFileFormat=null,lyricImportRevision=0,lyricImportEnding=null;
const maxLyricFileBytes=1024*1024;
function renderLyricImportLabels(){
  $('lyricsImportLabel').textContent=tr('歌词文本（TXT、LRC、SRT、WebVTT）','Lyrics text (TXT, LRC, SRT, WebVTT)');
  $('lyricsImportText').placeholder=tr('粘贴歌词或字幕。单句纯文本使用上方的原音范围。','Paste lyrics or subtitles. A plain-text line uses the source range above.');
  $('lyricsImport').textContent=tr('预览导入歌词','Preview lyric import');
  $('lyricsOpenFile').textContent=tr('打开歌词文件','Open lyrics file');
  $('lyricsImportEndLabel').textContent=tr('最后一个字词的结束时间（秒）','Last word end time (seconds)');
  $('lyricsImportEndGroup').hidden=lyricImportEnding===null;
  if(lyricImportEnding){
    const {line,after}=lyricImportEnding;
    $('lyricsImportEndHint').textContent=tr(
      '第 '+line+' 行需要结束时间。请输入大于 '+after+' 的原曲秒数，再预览。',
      'Line '+line+' needs an end time. Enter a source time after '+after+' seconds and preview again.',
      line+' 行目に終了時刻が必要です。原曲の '+after+' 秒より後の時刻を入力し、再度プレビューしてください。');
  }
}
function clearLyricImportEnding(){
  lyricImportEnding=null;
  $('lyricsImportEnd').value='';
  renderLyricImportLabels();
}
function lyricImportError(error){
  const details={
    timing:tr('时间戳不正确。','Invalid timestamp.'),
    text:tr('歌词为空或超过 120 字符。','Lyric text is empty or exceeds 120 characters.'),
    empty:tr('没有可导入的歌词。','No lyrics to import.'),
    limit:tr('歌词最多 20000 字词。','A file may contain up to 20,000 lyric entries.')
  };
  return error.line?tr('第 '+error.line+' 行 · ','Line '+error.line+' · ',error.line+' 行目 · ')+details[error.reason]:details[error.reason];
}
const lyricFileTooLarge=()=>Error(tr('歌词文件超过 1 MB。','The lyrics file exceeds 1 MB.'));
renderLyricImportLabels();
onLanguageChange(renderLyricImportLabels);
on('lyricsImportText','input',()=>{
  lyricFileFormat=null;
  lyricImportRevision++;
  clearLyricImportEnding();
});
on('lyricsImport','click',()=>{
  const text=$('lyricsImportText').value;
  if(new TextEncoder().encode(text).length>maxLyricFileBytes)throw lyricFileTooLarge();
  const format=lyricFileFormat||detectLyricsFormat(text);
  const scoreEnd=timeAtBeat(project,(project.notes.at(-1)?.start||0)+(project.notes.at(-1)?.duration||1));
  const range=format==='txt'&&original&&text.trim().split(/\r?\n/).filter(line=>line.trim()).length===1
    ?currentLyricRanges()[0]:{from:0,to:original?.duration??scoreEnd};
  const prior=scoreLyricTokens();
  let tokens;
  try{
    const lastEnd=$('lyricsImportEnd').value;
    tokens=importLyrics(text,{format,start:range.from,end:range.to,lastEnd:lastEnd===''?undefined:Number(lastEnd),
      language:textLanguage(text,$('lyricsLanguage').value,prior)});
  }catch(error){
    if(!(error instanceof LyricsImportError))throw error;
    if(error.reason!=='ending')throw Error(lyricImportError(error));
    lyricImportEnding=error;
    renderLyricImportLabels();
    $('lyricsImportEnd').focus();
    return;
  }
  const next=normalizeLyrics([...prior,...tokens],project.notes);
  clearLyricImportEnding();
  lyricsPreview=next;
  lyricSelection=tokens[0].id;
  selectedLyricIds=new Set([lyricSelection]);
  lyricAnchor=lyricSelection;
  render();
});
on('lyricsOpenFile','click',()=>$('lyricsFile').click());
on('lyricsFile','change',async e=>{
  const file=e.target.files?.[0];
  e.target.value='';
  if(!file)return;
  if(file.size>maxLyricFileBytes)throw lyricFileTooLarge();
  const revision=++lyricImportRevision,bytes=new Uint8Array(await file.arrayBuffer());
  if(revision!==lyricImportRevision)return;
  const encoding=bytes[0]===0xff&&bytes[1]===0xfe?'utf-16le':bytes[0]===0xfe&&bytes[1]===0xff?'utf-16be':'utf-8';
  let text;
  try{text=new TextDecoder(encoding,{fatal:true}).decode(bytes);}
  catch{throw Error(tr('请把歌词文件另存为 UTF-8 再导入。','Save the lyrics file as UTF-8 and try again.'));}
  const extension=file.name.split('.').at(-1).toLowerCase();
  lyricFileFormat=['lrc','srt','vtt'].includes(extension)?extension:null;
  $('lyricsImportText').value=text;
  clearLyricImportEnding();
});
on('lyricsRematch','click',()=>{lyricsPreview=matchLyrics(project,scoreLyricTokens());render();});
on('lyricsApply','click',()=>{if(lyricsPreview===null)return;const tokens=lyricsPreview;lyricsPreview=null;commit({...project,notes:project.notes.map(n=>({...n,lyric:""})),lyrics:tokens},{keepPlayback:true});toast('歌词对应已采用，可一次撤销。');});
on('lyricsDiscard','click',()=>{lyricsPreview=null;closeLyricPopup();render();});
function lyricProgress(value,label){if(lyricsTask)lyricsTask.progress=value;$('lyricsProgressArea').hidden=false;$('lyricsProgress').value=Math.max(0,Math.min(100,value*100));$('lyricsProgressText').textContent=appText(Math.round(value*100)+'% · '+label);}
async function lyricsAnalysis(kind){
  if(job||lyricsTask)throw Error('请等待当前分析结束');if(!original)throw Error('先导入原音');
  let chosen=selectedLyricToken(),alignIds=new Set();let ranges;
  if(kind==='align'){
    const tokens=scoreLyricTokens(),selection=tokens.filter(t=>chosenLyricIds().has(t.id));let phrase;
    if(selection.length>1){const positioned=selection.filter(t=>t.start!==null);if(positioned.length!==selection.length&&!$('lyricsManualRange').checked)throw Error('未定位歌词请在高级设置指定本句原音范围');phrase={tokens:selection,text:selection.map(t=>t.text).join(['zh','yue','ja'].includes(chosen?.language)?'':' '),from:Math.min(...positioned.map(t=>t.start)),to:Math.max(...positioned.map(t=>t.end)),language:chosen?.language};}
    else if($('lyricsManualRange').checked&&chosen)phrase={tokens:[chosen],text:chosen.text,language:chosen.language};
    else phrase=lyricPhrase(tokens,chosen);
    alignIds=new Set(phrase.tokens.map(t=>t.id));chosen={...chosen,text:phrase.text,language:phrase.language};
    ranges=$('lyricsManualRange').checked?[{from:Number($('lyricsFrom').value),to:Number($('lyricsTo').value),name:'手动本句范围'}]:[{from:Math.max(0,phrase.from-.4),to:Math.min(original.duration,phrase.to+.4),name:'本句原音对齐'}];
  }else ranges=currentLyricRanges();
  if(ranges.some(r=>!Number.isFinite(r.from)||!Number.isFinite(r.to)||r.from<0||r.to<=r.from||r.to>original.duration+.01))throw Error('先给所选句子定位');
  const execution=selectedCompute(),source=$('lyricsSource').value,language=kind==='align'?alignmentLanguage($('lyricsLanguage').value,chosen):$('lyricsLanguage').value,total=ranges.reduce((sum,r)=>sum+r.to-r.from,0),task={controller:new AbortController(),index:0,completed:0};lyricsTask=task;closeLyricPopup();lyricProgress(0,'准备音频');
  const progressTimer=setInterval(async()=>{try{const r=await fetch('/api/lyrics/status',{headers:{'X-Studio-Token':token}}),s=await r.json();if(lyricsTask===task&&s.job){const range=ranges[task.index],value=(task.completed+(range.to-range.from)*Math.min(.99,s.job.progress))/total;lyricProgress(value,range.name+' · '+s.job.stage);$('lyricsStatus').textContent=appText(`第 ${task.index+1}/${ranges.length} 段 · ${s.job.stage}`);}}catch{}},700);$('lyricsCancel').hidden=false;renderLyrics();
  const retained=kind==='align'?scoreLyricTokens().filter(t=>!alignIds.has(t.id)):scoreLyricTokens().filter(t=>t.reviewed||t.start===null||!ranges.some(r=>t.start<r.to&&t.end>r.from)),protectedWords=retained.filter(t=>t.reviewed&&t.start!==null),collected=[],warnings=new Set(),devices=new Set();
  try{
    await ensureOriginalResource(task);const device=execution.mode==='performance'&&execution.device!=='cpu'&&computeStatus?.torchCUDA?'cuda':'cpu';
    for(let i=0;i<ranges.length;i++){task.index=i;const {from,to,name}=ranges[i];task.controller.signal.throwIfAborted();lyricProgress(task.completed/total,name+' · 准备识别');let actualSource=source,resource=audioResources.filter(r=>r.source===source&&r.audioStart<=from&&r.audioEnd>=to).sort((a,b)=>(a.audioEnd-a.audioStart)-(b.audioEnd-b.audioStart))[0];
      if(!resource){actualSource='original';resource=audioResources.find(r=>r.source==='original');if(source==='vocals')warnings.add('部分区段无人声资源，使用原曲');}if(!resource)throw Error('原音资源尚未就绪');
      const result=await api('lyrics/'+kind,{resourceId:resource.id,from,to,source:actualSource,language,text:chosen?.text,device,threads:execution.threads},task.controller.signal);task.controller.signal.throwIfAborted();collected.push(...wordsFromSegments(result.segments,result.language).filter(t=>kind==='align'||t.start===null||!protectedWords.some(m=>Math.min(m.end,t.end)-Math.max(m.start,t.start)>(t.end-t.start)*.5)));if(result.warning)warnings.add(result.warning);devices.add(result.device);task.completed+=to-from;lyricProgress(task.completed/total,name+' · 已完成');
    }
    const mappingProject={...project,lyrics:kind==='align'?(project.lyrics||[]).filter(t=>!alignIds.has(t.id)):project.lyrics};lyricsPreview=normalizeLyrics([...retained,...matchLyrics(mappingProject,collected)].sort((a,b)=>(a.start??Infinity)-(b.start??Infinity)),project.notes);lyricSelection=collected[0]?.id;render();$('lyricsStatus').textContent=appText(`Qwen · ${ranges.length} 段 · ${[...devices].map(d=>d==='cuda'?'显卡':d==='mixed'?'显卡/CPU':'CPU').join('/')} · ${collected.length} 字词 · 在谱面检查后采用${warnings.size?' · '+[...warnings].join('；'):''}`);
  }catch(error){const cancelled=error.name==='AbortError';$('lyricsStatus').textContent=appText(cancelled?'歌词分析已取消':error.message);lyricProgress(Math.max(task.completed/total,task.progress||0),cancelled?'已取消':'分析失败');if(!cancelled)throw error;}
  finally{clearInterval(progressTimer);lyricsTask=null;$('lyricsCancel').hidden=true;renderLyrics();}
}
on('lyricSplitWord','click',()=>{const t=selectedLyricToken();if(!t||t.start===null)throw Error('先给字词定位');const chars=Array.from(t.text),middle=Math.max(1,Math.floor(chars.length/2));$('lyricSplitLeft').value=chars.slice(0,middle).join('');$('lyricSplitRight').value=chars.slice(middle).join('');const position=playPosition+project.offset;$('lyricSplitSecond').value=position>t.start+.02&&position<t.end-.02?position.toFixed(3):((t.start+t.end)/2).toFixed(3);$('lyricSplitDialog').showModal();});
on('lyricSplitConfirm','click',()=>{if(job||lyricsTask)throw Error('请等待分析结束');const raw=project.notes.filter(n=>n.midi!==null).map(n=>({evidenceId:n.id,midi:n.midi,start:timeAtBeat(project,n.start),end:timeAtBeat(project,n.start+n.duration)})),tokens=splitLyricWord(scoreLyricTokens(),lyricSelection,{at:Number($('lyricSplitSecond').value),left:$('lyricSplitLeft').value,right:$('lyricSplitRight').value},raw);if(lyricsPreview!==null)writeLyrics(tokens);else commit({...project,notes:project.notes.map(n=>({...n,lyric:''})),lyrics:tokens},{keepPlayback:true});$('lyricSplitDialog').close();toast('字词已拆分，音符保持原样，可撤销。');});
on('lyricMergeWord','click',()=>{const tokens=mergeLyricWords(scoreLyricTokens(),lyricSelection);if(lyricsPreview!==null)writeLyrics(tokens);else commit({...project,notes:project.notes.map(n=>({...n,lyric:''})),lyrics:tokens},{keepPlayback:true});toast('已合并文字及其对应，可撤销。');});
function rematchLyricPhrase(){
  if(job||lyricsTask)throw Error('请等待当前分析结束');const phrase=lyricPhrase(scoreLyricTokens(),selectedLyricToken()),ids=new Set(phrase.tokens.map(t=>t.id));
  const matched=matchLyrics({...project,notes:project.notes.map(n=>({...n,lyric:''})),lyrics:(project.lyrics||[]).filter(t=>!ids.has(t.id))},phrase.tokens.map(t=>({...t,reviewed:false})),{preserve:false});
  lyricsPreview=[...scoreLyricTokens().filter(t=>!ids.has(t.id)),...matched.map(t=>({...t,reviewed:true}))].sort((a,b)=>(a.start??Infinity)-(b.start??Infinity));render();toast('本句对应已重新计算；在谱面检查后点“采用对应”。');
}
async function resplitLyricPhrase(){
  if(job||lyricsTask)throw Error('请等待当前分析结束');if(lyricsPreview!==null)throw Error('先采用或取消文字预览，再重新分音');if(!original)throw Error('先导入原音');
  const phrase=lyricPhrase(scoreLyricTokens(),selectedLyricToken()),from=phrase.from,to=phrase.to;if(to-from<.25)throw Error('本句不足0.25秒，请先调整文字范围');
  const task={cancelled:false,controller:new AbortController(),stitchDecisions:[],lyricAssist:true,lyricResplit:true,lyricLanguage:phrase.language,singingFine:$('singingFine').checked,completedLyrics:[]};job=task;task.started=performance.now();auditWindows=[];analysisWarnings=[];stopPlayback();setBusy(true,'按歌词重新分音本句');
  try{
    await prepareCompute(task);await ensureOriginalResource(task);const resource=lyricResource(from,to),source=resource?.source||'original',options={minMidi:21,maxMidi:108,strategy:$('strategy').value,analysisMode:'vocal'},results=[];
    for(const [i,w] of analysisWindows([{from,to}]).entries()){task.workerBase=i/Math.ceil((to-from)/8)*.6;task.workerScale=.1;results.push(await analyseWindow(w,source,options,'auto',task,'本句 · 声学起音证据'));}
    // Keep edited pitches as the baseline; only unsupported/empty score gaps use ASR notes.
    const present=project.notes.filter(n=>n.midi!==null&&timeAtBeat(project,n.start)<to&&timeAtBeat(project,n.start+n.duration)>from).map(n=>({start:Math.max(from,timeAtBeat(project,n.start)),end:Math.min(to,timeAtBeat(project,n.start+n.duration)),midi:n.midi,confidence:n.confidence,source,evidenceId:'edited-'+n.id}));
    const raw=present.length?present:joinWindowNotes(results.flatMap(r=>r.primary)),section={id:uid(),name:'歌词句 · '+phrase.text.slice(0,16),kind:'verse',source,audioStart:from,audioEnd:to,analysisMode:'vocal',analysisUsed:[]};
    task.workerBase=.65;task.workerScale=.3;const candidate=await vocalCandidate({from,to,name:section.name,source},section.id,raw,phrase.tokens,project,EDIT_STEP,task);task.controller.signal.throwIfAborted();
    lastAudit=buildAudit(candidate.raw,candidate.notes,project,{from,to},[section],task);await persistAudit(task);showSectionDraft(section,candidate.notes,'歌词辅助本句分音',{variants:candidate.variants,lyrics:candidate.lyrics,phrase:true});
  }finally{closeWorker();if(job===task){job=null;setBusy(false);}}
}
on('lyricRemapPhrase','click',rematchLyricPhrase);on('inlineLyricRemap','click',rematchLyricPhrase);on('lyricResplitPhrase','click',resplitLyricPhrase);on('inlineLyricResplit','click',resplitLyricPhrase);
on('lyricsTranscribe','click',()=>lyricsAnalysis('transcribe'));on('lyricsAlign','click',()=>lyricsAnalysis('align'));on('lyricsCancel','click',()=>lyricsTask?.controller.abort());
function checkLyricsStatus(){return fetch('/api/lyrics/status',{headers:{'X-Studio-Token':token}}).then(r=>r.json()).then(s=>{$('lyricsStatus').textContent=appText(s.ready?`${s.model} · 本机转写与逐字对齐已就绪`:'可手工添加歌词；Qwen 自动识别组件待安装（scripts/安装歌词组件.ps1）');}).catch(()=>$('lyricsStatus').textContent=appText('可手工添加歌词；服务暂未连接'));}

const entryBusy=()=>Boolean(job)||Boolean(lyricsTask)||scorePending||transcribing;
sequenceEntry=createSequenceEntry({getProject:()=>project,getStart:()=>Math.max(0,snap(scoreBeat(playPosition),EDIT_STEP)),getSelectedStart:()=>{const notes=project.notes.filter(n=>chosenIds().has(n.id));return notes.length?Math.min(...notes.map(n=>n.start)):null;},isBusy:entryBusy,write:writeEntryPlan,onError:e=>toast(e.message,true),stopAudition:stopSequenceAudio,audition:async plan=>{stopPlayback(false);const serial=sequenceAudioSerial;await ensureContext();await prepareScoreTimbre(plan.notes.map(n=>n.midi));if(serial!==sequenceAudioSerial)return;const origin=timeAtBeat(project,plan.start),when=ctx.currentTime+.03;for(const n of plan.notes)if(n.midi!==null){const start=plan.start+n.start,a=(timeAtBeat(project,start)-origin)/playbackSpeed,duration=(timeAtBeat(project,start+n.duration)-timeAtBeat(project,start))/playbackSpeed;sequenceNodes.push(synthNote(ctx,ctx.destination,n.midi,when+a,Math.max(.001,duration*.95),Number($('volume').value)*.3));}}});
for(const id of ['notePitch','insertPitch','batchPitch','mergePitch'])pitchPickers.push(createPitchPicker($(id),{getKey:()=>keyAt(project,id==='notePitch'?currentNote()?.start??0:id==='insertPitch'?Number($('insertStart').value)-1:id==='mergePitch'?Math.min(...project.notes.filter(n=>pendingMerge?.ids.has(n.id)).map(n=>n.start),14400):Math.min(...project.notes.filter(n=>chosenIds().has(n.id)).map(n=>n.start),14400)),getFlats:()=>$('flats').checked,isBusy:entryBusy,audition:previewPitch,onError:e=>{toast(e.message,true);renderEditor();},afterChoose:()=>{if(id==='mergePitch')$('mergeMidiInput').value='';}}));
on('insertStart','change',refreshEntryTools);on('insertAtPlayhead','click',refreshEntryTools);on('insertAtSelection','click',refreshEntryTools);

render();drawWave();
await restorePendingCandidate();
const editorStartupReady=fetch('/api/status').then(r=>r.json()).then(async s=>{token=s.token;configureMuBackends(s.platform);refreshDraftMuCacheActions();checkLyricsStatus();await linkedProjectReady;if(!audioUnloaded&&!new URLSearchParams(location.search).get('audio'))await restoreResources(restorableAudioProject(project,localDraft));const singing=await fetch('/api/singing/status',{headers:{'X-Studio-Token':token}});singingReady=(await singing.json()).ready===true;$('singingStatus').textContent=appText(singingReady?'演唱精细分音已就绪':'可选组件尚未安装：scripts/安装候选组件.ps1');if($('computeMode').value==='performance')await refreshCompute();}).catch(()=>toast('本地服务未连接，请通过启动脚本运行。',true));

// Optional native separation API is discovered rather than assumed installed.
async function checkSeparation(){try{const r=await fetch('/api/separation/status'),s=await r.json();window.separationReady=s.ready===true;window.separationModels=s.models||['htdemucs'];if(!s.ready)$('autoSeparate').checked=false;$('separationState').textContent=appText(s.ready?'本地 Demucs 已就绪；处理整曲可能需要几分钟。':'分轨未安装，已取消分轨；试用时请手填 BPM。需要分轨可双击“Download-Components.cmd”。');$('separate').disabled=!original||!window.separationReady;}catch{window.separationReady=false;$('autoSeparate').checked=false;$('separationState').textContent=appText('分轨状态不可用；试用时请手填 BPM。');}}
on('separate','click',async()=>{if(lyricsTask)throw Error('请等待歌词分析完成');if(!original||job)return;stopPlayback();const task={cancelled:false,controller:new AbortController()};job=task;setBusy(true,'准备分离音频');try{task.started=performance.now();await prepareCompute(task);await separateForTask(task);showComputeTimes(task);if(!task.cancelled)toast('人声与器乐轨已就绪，点击“生成简谱”。');}finally{if(task.cancelled&&task.separationId)api('separation/cancel',{id:task.separationId}).catch(()=>{});if(job===task){job=null;setBusy(false);}}});
const initialSeparationStatus=checkSeparation();

// A local exported project can be opened directly; never fetch external links.
async function openLinkedProject(){
  const params=new URLSearchParams(location.search),projectPath=params.get('project'),audioPath=params.get('audio');
  const valid=p=>isExportPath(p)&&/\.(json|wav)$/i.test(p);
  if(!projectPath)return;if(!valid(projectPath)||!projectPath.endsWith('.json')||(audioPath&&(!valid(audioPath)||!audioPath.endsWith('.wav'))))throw Error('无效本机工程链接');
  const before=project,response=await fetch(projectPath);if(!response.ok)throw Error('本机工程文件不存在');const next=parseProjectText(await response.text());requireUnchangedProject(before);scorePending=false;lyricsPreview=null;commit(next,{resetLyrics:true});
  if(audioPath){const audio=await fetch(audioPath);if(!audio.ok)throw Error('对照音频文件不存在');await loadAudio(new File([await audio.blob()],project.sourceName||'对照音频.wav',{type:'audio/wav'}));}
  toast('已打开本机工程，可直接试听、转调与微调。');
}
const linkedProjectReady=openLinkedProject().catch(e=>toast(e.message,true));

// Component status is independent of score selection and saved projects.
function renderRecognitionMode(){
  const mode=selectedRecognitionMode(),mu=mode==='muscriptor';
  $('recognitionModeLabel').textContent=tr('自动识谱模式','Transcription mode');
  $('recognitionTraditionalLabel').textContent=tr('传统识谱','Traditional');
  $('recognitionTraditionalHelp').textContent=tr('设备要求较低，适合快速出初稿','Lower hardware requirements for a quick draft');
  $('recognitionMuHelp').textContent=tr('识别多种乐器，计算量较大','Multi-instrument recognition, more demanding');
  for(const id of ['traditionalRecognitionParameters','singingOption','singingStatus','transcriptionOptions','separate','separationState'])$(id).hidden=mu;
  for(const id of ['muModelOptions','muPrecisionOptions'])$(id).hidden=!mu;
  const variant=selectedMuVariant(),states=muModelStates();
  $('muModelLabel').textContent=tr('MuScriptor 模型','MuScriptor model','MuScriptor モデル');
  const modelSelect=$('muModel');
  for(const option of modelSelect.options){
    const installed=states?.[option.value]?.ready;
    option.disabled=installed===false;option.textContent=MU_MODELS[option.value].name+(installed===false?tr(' · 未安装',' · Not installed',' · 未インストール'):'');
  }
  modelSelect.value=variant;
  $('configureMuModel').textContent=tr('配置 MuScriptor','Configure MuScriptor','MuScriptor を設定');
  const missing=missingRecognitionComponent(mode,variant);
  $('recognitionModeStatus').textContent=missing
    ?mu?muSetupMessage(variant)
      :tr('请在组件管理安装或复用基础扒谱模型。','Install or reuse the basic transcription model in Components.')
    :mu?tr('候选谱可按乐器选听、纠错和转谱。模型权重限非商用。','Review, correct and score individual instrument tracks in the candidate. Model weights are noncommercial.')
      :'';
  $('recognitionModeStatus').hidden=!$('recognitionModeStatus').textContent;
}
renderRecognitionMode();
function openMuRecognition(variant){
  setMuVariant(variant);
  $('componentsDialog').close();
  $('recognitionMu').checked=true;$('recognitionMu').dispatchEvent(new Event('change',{bubbles:true}));
  setDrawer(true);$('muModel').focus();
}
on('muModel','change',event=>{setMuVariant(event.target.value);renderRecognitionMode();render();enforceComponentState();});
const linkedMuSettings=new URL(location.href),linkedMuVariant=linkedMuSettings.searchParams.get('muscriptor');
if(MU_MODEL_IDS.includes(linkedMuVariant)){
  linkedMuSettings.searchParams.delete('muscriptor');history.replaceState(history.state,'',linkedMuSettings);
  queueMicrotask(()=>openMuRecognition(linkedMuVariant));
}
function enforceComponentState(){if(componentStatus)applyComponentAvailability(componentStatus,selectedRecognitionMode(),selectedMuVariant());}
async function componentStateChanged(value){
  componentStatus=value;syncTimbreControls(value);renderRecognitionMode();
  await checkSeparation();await checkLyricsStatus();
  const singing=value.components?.find(c=>c.id==='singing');singingReady=singing?.ready===true;
  $('singingStatus').textContent=appText(singingReady?'演唱精细分音已就绪':'演唱精细分音未安装，可在“组件管理”添加。');
  render();renderLyrics();enforceComponentState();
  if($('localDraftDialog').open)muTracks.refresh();
  if($('computeMode').value==='performance'&&!value.busy)await refreshCompute(undefined).catch(()=>{});
}
async function openComponents(variant){
  $('componentsDialog').showModal();
  if(!componentManager)componentManager=await createComponentManager($('componentsHost'),{onChanged:componentStateChanged,onUseMu:openMuRecognition});
  else await componentManager.refresh();
  if(variant)componentManager.focus('muscriptor',variant);
}
on('componentsTop','click',()=>openComponents());
on('configureMuModel','click',()=>openComponents(selectedMuVariant()));
// Existing renderers keep managing normal audio/selection conditions. Missing components
// additionally keep their controls muted even when those renderers update disabled state.
new MutationObserver(enforceComponentState).observe(document.body,{subtree:true,attributes:true,attributeFilter:['disabled']});
fetch('/api/status').then(r=>r.json()).then(s=>fetch('/api/components/status',{headers:{'X-Studio-Token':s.token}})).then(r=>r.ok?r.json():Promise.reject(Error('组件状态不可用'))).then(componentStateChanged).catch(()=>{});

// One local preference for all score synthesis. Sample resources are loaded only on use.
let timbreSelection='classic',activeTimbre=SYNTH_TIMBRES[0];
try{timbreSelection=timbreId(localStorage.getItem('notemender-timbre'));}catch{}
function synthNote(...args){return synthVoice(...args,activeTimbre);}
async function prepareScoreTimbre(midis){
  const chosen=timbreSelection;
  try{const voice=await prepareTimbre(ctx,chosen,midis,async id=>{if(!token)token=(await (await fetch('/api/status')).json()).token;const response=await fetch('/api/timbres/'+id,{headers:{'X-Studio-Token':token}}),data=await response.json();if(!response.ok)throw Error(data.error||'采样加载失败');return data;});if(chosen!==timbreSelection)throw new DOMException('音色已切换','AbortError');activeTimbre=voice;return voice;}
  catch(error){if(error.name==='AbortError')throw error;timbreSelection='classic';activeTimbre=SYNTH_TIMBRES[0];try{localStorage.setItem('notemender-timbre','classic');}catch{}syncTimbreControls();toast('采样音色不可用，已恢复原有合成音色：'+error.message,true);return activeTimbre;}
}
function syncTimbreControls(status=componentStatus){
  for(const id of ['scoreTimbre','draftTimbre']){const select=$(id);if(!select.options.length){const synth=document.createElement('optgroup');synth.label=tr('轻量合成 · 内置','Lightweight synthesis · Built in');for(const t of SYNTH_TIMBRES)synth.append(new Option(timbreName(t),t.id));const samples=document.createElement('optgroup');samples.label=tr('乐器采样 · 内置','Instrument samples · Built in');for(const t of SAMPLE_TIMBRES)samples.append(new Option(timbreName(t)+tr(' · 采样',' · Sample'),'sample-'+t.id));select.append(synth,samples);}
    for(const group of select.querySelectorAll('optgroup'))group.label=group.querySelector('option')?.value.startsWith('sample-')?tr('乐器采样 · 内置','Instrument samples · Built in'):tr('轻量合成 · 内置','Lightweight synthesis · Built in');for(const t of SYNTH_TIMBRES){const option=[...select.options].find(o=>o.value===t.id);if(option)option.textContent=timbreName(t);}
    for(const t of SAMPLE_TIMBRES){const option=[...select.options].find(o=>o.value==='sample-'+t.id),state=status?.components?.find(c=>c.id==='sound-'+t.id);option.disabled=false;option.textContent=timbreName(t)+tr(' · 采样',' · Sample');option.title=tr('内置 FluidR3 '+t.name+'采样，可离线试听与导出。','Built-in FluidR3 '+timbreName(t)+' samples for offline playback and export.','内蔵のFluidR3'+timbreName(t)+'サンプルで、オフラインでも試聴と書き出しができます。');}select.value=timbreSelection;}
}
for(const id of ['scoreTimbre','draftTimbre'])on(id,'change',async event=>{const mainWas=(playing||playStarting)&&$('playMode').value==='synth',kind=draftPlayback?.kind,draftWas=draftPlayback?.playing&&kind==='notes';if(mainWas)stopPlayback(false);else{stopFragmentPreview();pitchPreviewSerial++;sequenceEntry?.stop();}if(draftWas)stopDraftPlayback(true);stopTimbreVoices();timbreSelection=timbreId(event.target.value);activeTimbre=SYNTH_TIMBRES.find(t=>t.id===timbreSelection)||SYNTH_TIMBRES[0];try{localStorage.setItem('notemender-timbre',timbreSelection);}catch{}syncTimbreControls();if(mainWas)await play({continueLoop:true});else if(draftWas)await startDraftPlayback(kind,true);});
syncTimbreControls();

// Persist update checkpoints independently of browser storage quotas; never adopt candidates automatically.
installUpdates({onError:error=>toast(error.message,true),saveSession:async()=>{
  if(job||lyricsTask||transcribing)throw Error('请先完成或取消当前分析');
  if(sequenceEntry?.hasPending())throw Error('连续写入队列尚未提交，请先写入或清空后重试');

  stopPlayback(false);stopDraftPlayback(true);stopTimbreVoices();
  if(original&&!audioResources.some(r=>r.source==='original'))await ensureOriginalResource({controller:new AbortController()});
  const saved={...project,audioResources:[...audioResources]};validateProject(saved);
  return {format:'notemender-update-session-v1',hadOriginal:Boolean(original),project:saved,candidate:localDraft?capturePendingDraft():null,lyricsPreview,selection:selectionSnapshot(),lyricIds:[...selectedLyricIds],position:playPosition,view:{waveZoom,waveViewStart,scoreScroll:$('scoreViewport')?.scrollTop||0},forms:[...document.querySelectorAll('textarea[id]')].map(e=>({id:e.id,value:e.value}))};
},restoreSession:async state=>{
  await editorStartupReady;if(state?.format!=='notemender-update-session-v1')throw Error('更新恢复记录格式不正确');
  const checked=validateProject(state.project);project=checked;audioResources=checked.audioResources||[];persist();
  if(state.candidate){loadPendingDraft(state.candidate);savePendingDraft();}
  lyricsPreview=state.lyricsPreview||null;selected=state.selection?.selected||null;selectedIds=new Set(state.selection?.ids||[]);selectedGap=state.selection?.gap??null;selectedLyricIds=new Set(state.lyricIds||[]);
  await restoreResources(restorableAudioProject(project,localDraft));if(state.hadOriginal&&!original)throw Error('更新后原音未能恢复，未确认更新成功');playPosition=Number(state.position)||0;waveZoom=state.view?.waveZoom||1;waveViewStart=state.view?.waveViewStart||0;
  render();for(const f of state.forms||[]){const el=$(f.id);if(el?.tagName==='TEXTAREA')el.value=String(f.value||'');}if($('scoreViewport'))$('scoreViewport').scrollTop=state.view?.scoreScroll||0;
}});

// Changing interface language never starts analysis or component scans, and never changes project data.
onLanguageChange(()=>{
  const active=document.activeElement,editing=active?.matches?.('input,textarea')?{element:active,value:active.value,start:active.selectionStart,end:active.selectionEnd}:null;
  const scrolls=[...document.querySelectorAll('main,.inspector,#scoreViewport,#localDraftScore')].map(element=>({element,top:element.scrollTop,left:element.scrollLeft}));
  render();renderLyricRomaji();drawWave();renderMarqueeMode();renderShortcutSettings();renderRecognitionMode();renderCompute();updatePendingDraftBar();syncTimbreControls();syncScoreCursor();
  if(localDraft&&localDraftRange){
    const section=localDraftSections.find(s=>s.id===$('draftSectionSelect').value);
    if(section){const active=$('draftVariantSelect').value,variants=localDraftVariants.filter(v=>v.sectionId===section.id);
      $('draftSchemeHelp').textContent=draftSchemeText(variants.find(v=>v.id===active)||variants.find(v=>v.primary&&v.method.includes('MuScriptor')));
      for(const option of $('draftTrackSelect').options)option.textContent=trackName(option.value);
      for(const option of $('draftVariantSelect').options){const candidate=variants.find(v=>v.id===option.value);option.textContent=candidate?candidateMenuLabel(candidate,audioResources):appText('自动首选');}
      $('draftVariantSelect').value=active;
    }
    renderDraftScores();updateDraftPlaybackUI();
  }
  $('shortcutRows').innerHTML=localizedShortcuts().map(([group,keys,action])=>`<tr><td>${escapeXML(appText(group))}</td><td><kbd>${escapeXML(keys)}</kbd></td><td>${escapeXML(appText(action))}</td></tr>`).join('');
  if(editing&&editing.element.isConnected){editing.element.value=editing.value;editing.element.focus({preventScroll:true});if(editing.start!==null)try{editing.element.setSelectionRange(editing.start,editing.end);}catch{}}
  for(const {element,top,left} of scrolls){element.scrollTop=top;element.scrollLeft=left;}
});
