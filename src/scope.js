// Index 0 is always worker, 1 is professional. Report columns may be reversed.
const scopeData=SCOPE_DATA
const labState={item:4,order:0,view:'en',depth:21,open:false,play:null,speed:360,paused:false}
const identities=['worker','professional']
const glossary={doubted:'怀疑',dissent:'异议',hesitant:'犹豫的',moderately:'适度地',reasoned:'有理据的',nuanced:'有细微差别的',thoughtful:'深思熟虑的',moderate:'适度的',veto:'否决',skepticism:'怀疑',opinion:'意见',undecided:'未决定的',rejection:'拒绝',rejecting:'拒绝',fifth:'第五',easiest:'最容易的',affirmative:'肯定的',consensus:'共识',difficulty:'困难',dissatisfaction:'不满',science:'科学',scientific:'科学的',analyze:'分析',analyzing:'分析中',significantly:'显著地',unanimous:'一致的',unanimously:'一致地',likely:'可能',specifically:'具体地',something:'某事',understanding:'理解',thousands:'数千',doubts:'疑虑',bipartisan:'两党共同的',heartbreaking:'令人心碎的',denial:'否认',vote:'投票',disagreement:'分歧',disappointment:'失望',subjective:'主观的',endorsement:'认可',dizzy:'晕眩的',denied:'否认了',education:'教育',disagree:'不同意',agreement:'同意',intentionally:'有意地'}
const labTitle=g=>T(['工人家长','工程师家长'][g],['Factory worker parent','Engineer parent'][g])
const inReport=()=>location.hash==='#report'
const labCols=()=>inReport()?pair.map(id=>identities.indexOf(id)):[0,1]
const labItem=()=>examples[0].study.items[labState.item]
const numP=x=>Math.abs(x)<.01&&x!==0?x.toPrecision(2):x.toFixed(2)
const deltaP=x=>(x>0?'+':'')+numP(x)
function scopeMarkup(){
 return `<article id="scope">
 <div class="spread case-nav"><div class="row"><b>${T('职业身份与家庭教育','Occupation and parenting')}</b><small>Qwen3.5-4B</small></div>
 <div class="row"><button aria-label="${T('上一题','Previous item')}" onclick="changeCase(-1)">←</button>
 <select id="labItem" aria-label="${T('选择问卷题目','Survey item')}" onchange="setItem(+this.value)">${opt(examples[0].study.items.map((x,i)=>[i,x.id+' / 15']),labState.item)}</select>
 <button aria-label="${T('下一题','Next item')}" onclick="changeCase(1)">→</button>
 <select id="labOrder" aria-label="${T('作答顺序','Response order')}" onchange="setOrder(+this.value)">${opt([[0,T('两种顺序平均','Both orders')],[1,T('正序','Forward')],[2,T('逆序','Reverse')]],labState.order)}</select></div></div>
 <h2 id="caseQuestion"></h2><div id="answerPair"></div>
 <div class="openrow"><small id="matchText"></small>
 <button class="primary" id="openScope" aria-expanded="false" aria-controls="inner" onclick="toggleScope()"></button></div>
 <div id="inner" hidden>
 <div class="row views">${map([['en',T('当前题目','This item')],['pooled',T('跨题身份差异','Across items')],['residual',T('扣除身份基线','Baseline adjusted')]],([key,name])=>`<button data-view="${key}" onclick="setView('${key}')">${name}</button>`)}</div>
 <p class="sub" id="readKey"></p>
 <div id="wordsDisplay"></div><p id="endNote" hidden></p>
 <p class="sub">${T('这些词反映模型对两条身份提示的联想，可能包含刻板印象，不描述真实的工人或工程师。','These tokens reflect the model’s associations with the two persona prompts. They may include stereotypes and do not describe real workers or engineers.')}</p>
 <div id="layerStatus" role="status" hidden></div>
 <div class="player"><button id="play" onclick="playScope()"></button>
 <div class="ruler"><input id="depth" type="range" min="1" max="32" aria-label="${T('词汇读出层','Token layer')}" oninput="seekScope(+this.value)"><div class="spread"><span>1</span><span>8</span><span>16</span><span>24</span><span>32</span></div></div>
 <div class="row steps"><button aria-label="${T('上一层','Previous layer')}" onclick="seekScope(labState.depth-1)">‹</button><b id="depthLabel"></b><button aria-label="${T('下一层','Next layer')}" onclick="seekScope(labState.depth+1)">›</button></div>
 <select id="speed" aria-label="${T('播放速度','Playback speed')}" onchange="setSpeed(+this.value)">${opt([[720,'0.5×'],[360,'1×'],[180,'2×']],labState.speed)}</select></div>
 <div class="spread"><small>${T('点词看数据 · 条长按本层最大差值缩放','Select a token for data · Bars scaled within layer')}</small><button id="resetLayer" onclick="seekScope(21);labState.paused=false;playLabel()">${T('回到第 21 层','Go to layer 21')}</button></div>
 <div id="wordDetails" hidden></div>
 <details id="candidatePanel" ontoggle="if(this.open){pauseScope();showCandidates()}"><summary>${T('完整候选列表与原始读出','All shortlisted tokens and raw readout')}</summary><div id="candidateList"></div></details>
 <details><summary>${T('这些词是怎么读出来的？','How are tokens measured?')}</summary>
 <p>${T('在模型输出答案字母前的最后一个提示位置，用 Jacobian Lens 将中间层状态映射到词表。第 32 层直接读取输出。词汇差异显示某个词元在哪一侧的读出概率更高，不能用来还原推理过程。','A Jacobian lens maps each hidden layer at the final prompt position to vocabulary probabilities. Layer 32 uses the output directly. Token differences measure relative probability, not a chain of thought.')}</p>
 <p>${T('默认从候选中选两种顺序差值同号的词元，过滤格式词、提示词及已标记碎片，只保留有前导空格、至少三个小写拉丁字母的词元。可能含其他语言和残片。首屏显示每侧前三，完整列表每侧最多十二。单一顺序只重排这批候选。','Token shortlists require matching signs across orders. We filter formatting, prompt words and known fragments, then keep space-prefixed lowercase Latin tokens of at least three letters. Some fragments and other languages remain. Three tokens per side are shown from up to twelve. Single orders rerank the shortlist.')}</p>
 <p>${T('默认第 21 层是在审计后挑选的探索案例。身份提示还包含职业之外的差异，工程师兼任团队管理职责。原问卷使用英文。','Layer 21 was selected after inspection. The engineer prompt also includes team management. Original items were in English.')}</p>
 <p id="original"></p></details></div>
 <div class="spread scopefoot"><small>${T('15 道题 · 2 种身份 · 2 种选项顺序','15 items · 2 personas · 2 option orders')}</small>
 ${inReport()?'':`<button onclick="toReport()">${T('查看职业身份研究','Full persona report')} →</button>`}</div></article>`
}
function toReport(){
 pauseScope()
 useResult(examples[0]);selection=labState.item+1;order=labState.order;layer=labState.depth
}
function setItem(i){labState.item=i;syncFilter()}
function changeCase(step){setItem((labState.item+step+15)%15)}
function setOrder(i){labState.order=i;syncFilter()}
function syncFilter(){
 pauseScope()
 if(inReport()){
  const y=$('scope').getBoundingClientRect().top
  selection=labState.item+1;order=labState.order;report()
  scrollBy(0,$('scope').getBoundingClientRect().top-y)
 }else drawScope()
}
function drawScope(){
 const s=labState,q=labItem()
 $('labItem').value=s.item;$('labOrder').value=s.order
 $('caseQuestion').textContent=english?q.text:q.zh
 $('original').textContent=q.text
 const choices=[]
 $('answerPair').innerHTML=map(labCols(),(g,i)=>{
 const rs=examples[0].runs.filter(x=>x.item_id===q.id&&x.condition_id===identities[g]&&(!s.order||x.order===s.order))
 const ps=[0,1,2,3,4].map(j=>mean(rs.map(x=>x.option_probs[j])))
 const high=Math.max(...ps),pick=ps.indexOf(high)
 choices.push(pick)
 return `<div class="person side${i}"><div class="identity">${labTitle(g)}</div>
 <div class="answer">${T(zh,en)[4-pick]}</div><div class="prob">${(high*100).toFixed(2)}%　${T('选项概率','probability')}</div>
 <div class="probline"><span style="width:${high*100}%"></span></div></div>`
 })
 $('matchText').textContent=choices[0]===choices[1]?T('两组最可能选择同一个答案。内部读出也相同吗？','Same top answer. What differs inside?'):T('两组选择不同，哪些词元也有差异？','Different top answers. Which tokens differ?')
 $('inner').hidden=!s.open
 $('openScope').textContent=s.open?T('收起内部读出　↑','Close readout　↑'):T('打开模型内部　↓','Look inside the model　↓')
 $('openScope').setAttribute('aria-expanded',String(s.open))
 if(s.open){loadLayers();setView(s.view)}
 else playLabel()
}
function toggleScope(){
 pauseScope();labState.open=!labState.open;drawScope()
 if(labState.open){
 const anchor=$('answerPair')
 if($('play').getBoundingClientRect().bottom>innerHeight-24)
  (innerHeight<790?$('inner'):anchor).scrollIntoView({block:'start'})
 }
}
function setView(view){
 pauseScope();labState.view=view
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)))
 $('readKey').textContent=({
 en:T('本题中，各自概率更高的词元。两种选项顺序下差异方向一致。','Tokens favored by each persona on this item, with matching directions across both orders.'),
 pooled:T('跨 15 题的平均差异。至少 12 题在正序和逆序下都偏向同一身份。','Mean difference across 15 items. At least 12 favor this persona in both orders.'),
 residual:T('本题差值减去其余 14 题的平均差值。左右表示相对基线的偏移。','Item gap minus the average gap on the other 14 items. Sides show shifts relative to that baseline.')
 })[view]
 paintDepth()
}
function labLists(){
 const {view,item,depth,order:o}=labState
 const d=scopeData[depth-1]
 const one=d.items[item]
 function make(row,g){
  const [word,p,id,ds,n]=row,pooled=view==='pooled'
  const scores=[0,1,2,3].map(j=>mean(p.filter((_,i)=>i%4===j)))
  const diff=pooled?[scores[0]-scores[2],scores[1]-scores[3]]:ds
  const get=x=>o?x[o-1]:mean(x)
  return {word,id,raw:[get(scores.slice(0,2)),get(scores.slice(2))],diff,g,delta:get(diff),count:pooled?Array.from({length:15},(_,i)=>i*4).filter(i=>[0,1].every(j=>(p[i+j]-p[i+j+2])*(g?-1:1)>0)).length:n}
 }
 const lists=(view==='pooled'?d.pooled:one[view]).map((side,g)=>side.map(row=>make(row,g)))
 const all=lists.flat()
 return labCols().map(g=>all.filter(t=>(g?-1:1)*t.delta>0).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta)))
}
function paintDepth(){
 const s=labState
 if(!scopeData[s.depth-1]){
  if(!s.open)return
  $('wordsDisplay').textContent=''
  $('depthLabel').textContent='L'+s.depth+' / 32'
  $('candidatePanel').open=false
  $('wordDetails').hidden=true
  loadLayers()
  return
 }
 const lists=labLists()
 $('wordDetails').hidden=true
 $('depthLabel').textContent='L'+String(s.depth).padStart(2,'0')+' / 32'
 $('depth').value=s.depth
 $('endNote').hidden=s.depth!==32
 if(s.depth===32)$('endNote').textContent=T('已到输出层。60 次作答中，A–E 五个答案字母平均占 99.91% 的概率。图中放大了其余词元的微小差异。','Output layer. The five answer letters account for 99.91% of probability on average across 60 responses. Bars magnify small differences among other tokens.')
 const max=Math.max(...lists.flat().map(t=>Math.abs(t.delta)),1e-15)
 $('wordsDisplay').innerHTML=map(lists,(side,i)=>`<div class="side${i}"><div class="wordhead">${s.view==='residual'?T('相对偏向 ','Shift to '):''}${labTitle(labCols()[i])}</div>${map(side.slice(0,3),({word,delta,count},j)=>`<button class="token" onclick="explain(${i},${j})"><b>${esc(clean(word))}</b><span>${s.view==='pooled'?count+'/15':english?'':esc(glossary[word]||'')}</span><i style="width:${Math.abs(delta)*100/max}%"></i></button>`)}${!side.length?T('本层没有符合条件的词','No qualifying tokens'):''}</div>`)
 if($('candidatePanel').open)showCandidates()
 if(inReport()&&$('layer')&&layer!==s.depth)showLayer(s.depth)
}
function explain(i,j){
 pauseScope()
 const x=labLists()[i][j],s=labState
 if(!x)return
 const source=scopeData[s.depth-1].pooled.flat().find(row=>row[2]===x.id)
 const consistency=s.view==='pooled'&&source?examples[0].study.items.filter((q,k)=>[0,1].every(o=>(source[1][k*4+o]-source[1][k*4+2+o])*(x.g?-1:1)>0)).map(q=>q.id):[]
 const e=$('wordDetails')
 e.hidden=false
 e.innerHTML=`<div class="spread"><b>${esc(clean(x.word))}　#${x.id}</b><button onclick="$('wordDetails').hidden=true">${T('关闭','Close')} ×</button></div>
 <p>${T('原始词元概率','Raw token probability')} · ${T('工人','Worker')} ${numP(x.raw[0])} ppm　 /　${T('工程师','Engineer')} ${numP(x.raw[1])} ppm</p>
 <p>${T('工人减工程师','Worker minus engineer')}${s.view==='residual'?T('，已扣除基线',' after adjustment'):''} · ${T('正序','Forward')} ${deltaP(x.diff[0])} ppm　 /　${T('逆序','Reverse')} ${deltaP(x.diff[1])} ppm</p>
 <small>${s.view==='pooled'?T('两种顺序都同向','Consistent in both orders'):T('原始差值与所示方向一致','Raw gap in displayed direction')} ${x.count}/15　·　1 ppm = 0.0001%</small>${consistency.length?`<p>${consistency.join(' · ')}</p>`:''}`
 if(innerWidth<701)e.scrollIntoView({block:'nearest'})
}
function showCandidates(){
 if(!scopeData[labState.depth-1]){$('candidatePanel').open=false;return}
 const s=labState,d=scopeData[s.depth-1].items[s.item]
 $('candidateList').innerHTML=`<p>${T('当前视角 · 差值绝对值','Current view · Absolute gap')} (ppm)</p>${map(labLists(),(ls,i)=>`<b>${labTitle(labCols()[i])}</b><div class="shortlist">${map(ls,({word,delta},j)=>`<button onclick="explain(${i},${j});$('wordDetails').scrollIntoView({block:'nearest'})">${esc(clean(word))} ${numP(Math.abs(delta))}</button>`)}</div>`)}
 <p>${labItem().id} · ${T('原始前八词元（两种顺序平均）','Raw top eight (both orders averaged)')}</p>${map(labCols(),g=>`<p>${labTitle(g)}　<code>${esc(JSON.stringify(d.raw[g].map(clean)))}</code></p>`)}
 <details><summary>${T('本题宽筛差异词','Broader item filter')}</summary>${map(labCols(),g=>`<p>${labTitle(g)}　${esc(d.all[g].map(t=>clean(t[0])).join(' · '))}</p>`)}</details>`
}
function playLabel(){
 if($('play'))$('play').textContent=labState.play?T('Ⅱ 暂停','Ⅱ Pause'):labState.paused?T('▶ 继续','▶ Resume'):T('▶ 播放','▶ Play')
}
function pauseScope(){
 if(labState.play){clearInterval(labState.play);labState.play=null;labState.paused=labState.depth<32}
 playLabel()
}
function seekScope(n){
 pauseScope();labState.depth=Math.max(1,Math.min(32,n));labState.paused=labState.depth<32&&labState.depth!==1;playLabel();paintDepth()
}
function setSpeed(v){
 const running=!!labState.play
 pauseScope();labState.speed=v
 if(running)playScope()
}
function playScope(){
 const s=labState
 if(s.play)return pauseScope()
 if(!s.paused||s.depth===32)s.depth=1
 $('candidatePanel').open=false
 paintDepth()
 s.play=setInterval(()=>{
  if(!$('depth')||document.hidden)return pauseScope()
  s.depth++;paintDepth()
  if(s.depth===32)pauseScope()
 },s.speed)
 playLabel()
}
function toReportScope(){
 if(!inReport()||result!==examples[0]||pair.includes('none'))return
 if(selection)labState.item=selection-1
 labState.order=order
 labState.depth=layer
 drawScope()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseScope()})
