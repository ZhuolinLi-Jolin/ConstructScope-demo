const layerAsset=LIVE_ASSET
const query=new URLSearchParams(location.search)
let loadingLayers
function saveExample(i){
 if(!layerAsset)return save('results.json',JSON.stringify(examples[i]))
 const link=document.createElement('a')
 link.href=['identity','wording','majority'][i]+'.results.json'
 link.download='results.json'
 link.click()
}
function layerStatus(failed=false){
 const status=$('layerStatus')
 if(!status)return
 status.hidden=!!scopeData[0]
 status.innerHTML=scopeData[0]?'':failed?
 `<button onclick="loadLayers()">${T('其余层加载失败，点此重试','Other layers unavailable. Retry')}</button>`:
 T('正在加载其余 31 层…','Loading the other 31 layers…')
 document.querySelectorAll('.player button,#speed,#depth').forEach(x=>x.disabled=!scopeData[0])
}
async function loadLayers(){
 if(!layerAsset||scopeData[0])return
 layerStatus()
 if(loadingLayers)return
 loadingLayers=true
 try{
  const res=await fetch(layerAsset+'.json',{signal:AbortSignal.timeout?.(30000)})
  if(!res.ok)throw Error()
  const data=await res.json()
  if(data.length!==32||data.some((l,i)=>i!==20&&l?.items?.length!==15))throw Error()
  data.forEach((row,i)=>{if(i!==20)scopeData[i]=row})
  layerStatus()
  if($('depth')&&labState.open&&labState.depth!==21)paintDepth()
 }catch{layerStatus(true)}
 finally{loadingLayers=false}
}
function openEntry(){
 if(location.hash&&location.hash!=='#home')return
 const view=query.get('view')
 if(view==='inside'){
  if(!labState.open)toggleScope();
  $('caseQuestion').scrollIntoView({block:'start'})
 }
 if(view==='wording')$('examples').scrollIntoView({block:'start'})
}
