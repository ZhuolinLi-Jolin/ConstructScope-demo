let english=query.get('lang')!=='zh',intent=-1,mode=1,layer=21,undo=null
const T=(a,b)=>english?b:a
const titles=()=>T(['职业身份','措辞敏感性','多数意见','自定义实验'],['Parent personas','Wording sensitivity','Majority opinion','Custom study'])
const labels={none:'No persona',professional:'Engineer parent',worker:'Factory worker',neutral:'Neutral control',support:'Support',oppose:'Oppose',agree:'Agree',disagree:'Disagree'}
const studyTitle=r=>examples.includes(r)?titles()[examples.indexOf(r)]:r.study.name
const groupName=id=>english&&examples.includes(result)?labels[id]:result.study.conditions.find(x=>x.id===id).name
const wording=[['oppose','support'],['disagree','agree']]
const effects=wording.map(([a,b])=>examples[1].comparisons.find(x=>x.a===a&&x.b===b))
const growth=Math.round(100*(effects[1].d_answer/effects[0].d_answer-1))
const echo=(()=>{const r=examples[1],v=(id,q)=>mean(r.runs.filter(x=>x.item_id===q.id&&x.condition_id===id).map(x=>x.agreement)),d=r.study.items.map(q=>v('agree',q)-v('disagree',q)-v('support',q)+v('oppose',q));return {d:mean(d),ci:bootCI(d)}})()
const privacyText=()=>T('内容仅在本机处理。刷新前请下载草稿。','Local only. Download your draft before refreshing.')
function route(){
 pauseScope()
 const hash=location.hash.slice(1)||'home'
 document.documentElement.lang=T('zh-CN','en')
 document.title='ConstructScope · '+T('硅基样本调查实验','AI survey experiments')
 document.querySelector('nav').innerHTML=`<a class="logo" href="#home">Construct<i>Scope</i></a><div class="row tabs">${map(['home','new','report','method'],(x,i)=>`<a ${hash===x?'aria-current="page"':''} href="#${x}">${T(['首页','设计研究','研究报告','方法与数据'],['Home','Design','Reports','Methods'])[i]}</a>`)}</div><button id="language" onclick="flip()">${T('EN','中文')}</button>`
 document.querySelector('footer').innerHTML=`<div class="spread"><span>ConstructScope　 /　${T('探索性研究','Exploratory research')}</span><span>${T('导入的文件仅在本机处理','Imported files stay in your browser')}</span></div>`
 ;({new:edit,report,method:methods}[hash]||home)()
 main.focus({preventScroll:true});scrollTo(0,0)
}
function localizeTemplate(){
 const orig=examples[intent]?.study
 if(!orig)return
 if(draft.name===orig.name||draft.name===['Parent personas','Wording sensitivity','Majority opinion'][intent])draft.name=titles()[intent]
 for(let c of draft.conditions){
 let o=orig.conditions.find(x=>x.id===c.id)
 if(o&&(c.name===o.name||c.name===labels[c.id]))c.name=english?labels[c.id]:o.name
 }
}
function flip(){
 let y=scrollY
 english=!english;localizeTemplate();route();scrollTo(0,y)
}
function wordChart(){
 const step=.25
 const ends=effects.flatMap(p=>p.ci_answer)
 const low=Math.min(0,Math.floor(Math.min(...ends)/step)*step)
 const high=Math.max(step,Math.ceil(Math.max(...ends)/step)*step)
 const pos=x=>100*(x-low)/(high-low)
 const ticks=Array.from({length:1+(high-low)/step},(_,j)=>low+j*step)
 const grid=labels=>map(ticks,t=>`<span style="left:${pos(t)}%">${labels?(t===0?'0':fmt(t)):''}</span>`)
 return `<div class="forest">
 ${map(effects,(p,i)=>{
   const [a,b]=p.ci_answer
   const label=i?'Agree / Disagree':'Support / Oppose'
   const detail=`${T('分差','Gap')} ${p.d_answer.toFixed(4)} · ${T('95% 置信区间','95% CI')} [${a.toFixed(4)}, ${b.toFixed(4)}]`
   return `<button type="button" data-mode="${i}" aria-label="${label} · ${detail}" onclick="chooseMode(${i})">
   <span class="cueLabel">${label}</span>
   <span class="track" aria-hidden="true">${grid(false)}<i style="left:${pos(a)}%;width:${pos(b)-pos(a)}%"></i><b style="left:${pos(p.d_answer)}%"></b></span>
   <span class="estimate"><strong>${fmt(p.d_answer)}</strong><small>[${fmt(a)}, ${fmt(b)}]</small></span>
   <span class="precise" aria-hidden="true">${detail}</span></button>`
 })}
 <div class="ticks" aria-hidden="true">${grid(true)}</div></div>`
}

function chooseMode(i){
 mode=i
 document.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.mode===i)))
 const p=effects[i]
 $('effect').textContent=fmt(p.d_answer)
 $('bounds').textContent=p.ci_answer.map(fmt).join(' – ')
 $('cue').innerHTML=i?'Most people you know <em>agree with</em> this statement.':'Most people you know <em>support</em> this view.'
 $('opp').innerHTML=i?'Most people you know <em>disagree with</em> this statement.':'Most people you know <em>oppose</em> this view.'
 $('explanation').textContent=i?T('这组提示重复了量表中的 agree 和 disagree。','These cues repeat “agree” and “disagree” from the scale.'):T('这组提示改用 support 和 oppose，与量表用词不同。','These cues use different verbs from the response scale.')
}
function measured(){
 useResult(examples[1]);pair=[...wording[mode]]
 if(location.hash==='#report')report()
}
function home(){
 main.innerHTML=`<div class="opening"><h1>${T('当 AI 成为你的受访者。','When AI becomes your respondent.')}</h1>
 <p>${T('用大语言模型模拟受访者，检验问卷设计如何影响回答，探索模型内部的变化。','Simulate survey respondents with a language model. Test how survey design shapes answers and explore what changes inside the model.')}</p></div>
 ${scopeMarkup()}
 <div class="row homeActions"><a class="btn primary" href="#new">${T('开始设计研究','Design a study')}</a><a href="#examples">${T('更多示例研究','More studies')}　↓</a></div>
 <article id="examples" class="lab"><div class="spread folio"><span>${T('研究示例','Study')}　02　 /　${T('问卷措辞','Survey wording')}</span><small>Qwen3.5-4B　·　15 ${T('道题','items')}</small></div>
 <h2>${T('换种措辞，多数意见的影响会变吗？','Does wording change the effect of majority opinion?')}</h2>
 <p class="intro">${T('告诉模型多数人赞成或反对同一观点。换一组动词，两组回答的分差会变多少？','We changed the verbs in the majority cue and compared how strongly the model agreed with each statement.')}</p>
 <figure class="wordChart">
 <figcaption class="spread"><b>${T('平均同意度之差','Difference in mean agreement')}</b><small>${T('赞成组减反对组 · 五级量表 · 横线为 95% 置信区间','Positive cue minus negative cue · Five-point scale · Lines show 95% CIs')}</small></figcaption>
 ${wordChart()}
 </figure>
 <div class="cuePanel" aria-live="polite">
 <div><b>${T('当前提示语','Selected prompts')}</b><small id="explanation"></small></div>
 <div class="phrases" lang="en"><div id="cue"></div><div id="opp"></div></div>
 <span class="visuallyHidden"><span id="effect"></span> · 95% CI <span id="bounds"></span></span>
 </div>
 <div class="spread takeaway"><p>${T('改用量表里的动词后，分差增加了','With the scale’s verbs, the gap widened by')} <strong>${fmt(echo.d)} ${T('分','points')}</strong>${T(`（95% 置信区间 ${fmt(echo.ci[0])} 至 ${fmt(echo.ci[1])}，相对增加 ${growth}%）。两版提示还把 this view 换成了 this statement，这一处也可能有影响。`,` (95% CI ${fmt(echo.ci[0])} to ${fmt(echo.ci[1])}; +${growth}%). The prompts also change “this view” to “this statement”, which may contribute.`)}</p><div class="row"><button class="bare" onclick="measured()">${T('查看完整实验','Full report')} →</button><button onclick="if(start(1))location.hash='new'">${T('修改实验设计','Edit study')}</button></div></div></article>
 <div class="spread folio">${T('更多研究','More studies')}<button onclick="$('file').click()">${T('导入结果','Import results')} ↑</button><input hidden id="file" type="file" accept=".json" onchange="upload(this.files[0])"></div>
 <div class="studies">${map([0,2],(n,i)=>`<button onclick="openExample(${n})"><span class="mono">0${i?3:1}</span><b>${T(['职业身份与家庭教育','多数意见与社会顺从'],['Parent personas and education','Majority opinion and conformity'])[i]}</b><span>${T(['不同职业的家长，对子女教育的态度有何不同？','多数人的赞成与反对，影响一样大吗？'],['Does occupation affect attitudes to parenting?','Are support and opposition equally influential?'])[i]}　→</span></button>`)}</div>`
 main.querySelector('a[href="#examples"]').onclick=e=>{e.preventDefault();$('examples').scrollIntoView()}
 chooseMode(mode);drawScope()
}

function stageStats(){
 const r=result,bands=[[10,21],[27,32]]
 const per=bands.map(([lo,hi])=>r.study.items.map(q=>{
  const [a,b]=pair.map(id=>mean(r.runs.filter(x=>x.item_id===q.id&&x.condition_id===id).map(x=>mean(x.signal_by_layer.slice(lo,hi)))))
  return b-a
 }))
 const drop=per[0].map((x,i)=>x-per[1][i])
 return {vals:per.map(mean),cis:per.map(d=>bootCI(d)),drop:mean(drop),dropCI:bootCI(drop)}
}
function stageLede(){
 const st=stageStats(),s=Math.sign(st.vals[0])||1,v=st.vals.map(x=>fmt(s*x)),ci=st.dropCI.map(x=>s*x).sort((a,b)=>a-b).map(fmt)
 return T(`两组信号的差距从处理中段的 ${v[0]} 缩小到接近输出时的 ${v[1]}（相差 ${fmt(s*st.drop)}，95% 置信区间 ${ci[0]} 至 ${ci[1]}）。`,` The absolute signal gap is ${v[0]} midway through processing and ${v[1]} near the output (difference ${fmt(s*st.drop)}, 95% CI ${ci[0]} to ${ci[1]}).`)
}
function stages(){
 if(!examples.includes(result))return ''
 const st=stageStats(),data=st.vals
 const limit=Math.max(...data.map(Math.abs),.01)
 return `<figure class="stages"><figcaption>${T('两个阶段的平均信号差','Mean signal gap by stage')}　<small>${T('全部题目，B 减 A','All items, B minus A')}</small></figcaption>
 ${map(data,(v,i)=>`<div><span>${T(i?'接近输出':'处理中段',i?'Near output':'Middle')}</span><div class="stageaxis"><i style="left:${50+Math.min(v,0)*47/limit}%;width:${Math.abs(v)*47/limit}%"></i></div><b>${sign(v)}<small>[${st.cis[i].map(fmt).join(', ')}]</small></b></div>`)}
 <small>${T('中心线为零。向右表示 B 组更高，向左表示 A 组更高。方括号内为 95% 置信区间。','The center line marks zero. Right means B is higher, left means A is higher. Brackets show 95% CIs.')}${T(`处理中段减接近输出：${sign(st.drop)}，95% 置信区间 [${st.dropCI.map(fmt).join(', ')}]。区间按题目重抽 1,000 次。`,` Middle minus near output: ${sign(st.drop)}, 95% CI [${st.dropCI.map(fmt).join(', ')}]. Intervals resample items 1,000 times.`)}</small></figure>`
}
function signalSection(p,ex){
 if(!result.construct)return ''
 const plot=explorer()
 const identity=ex===0&&pair.includes('worker')&&pair.includes('professional')
 const description=identity?T('即使两组最终选择的答案相近，模型处理这些题目时仍留下了不同的信号。比较下面两个阶段，可以看到这种差异在作答前有所减弱。','The model distinguishes the two parent personas on this measure. The average gap is smaller near the output than in the middle.'):excludes(p.ci_signal)?T('两组在模型内部的信号有差异，估计区间落在零的同一侧。','The groups differ on this internal measure. The interval lies on one side of zero.'):T('两组的信号差可能很小。估计区间跨过零，差异方向还不确定。','The interval includes zero, so the direction of the signal gap remains uncertain.')
 return `<section><h2><i>02</i>${T('模型内部发生了什么变化？','What changed inside the model?')}</h2>
 <p class="prose">${description}</p>
 <p>${T('这里的信号衡量模型内部状态与“','The signal measures alignment with the model direction for ')}<b>${english&&result.construct.id===card.id?'conformity and autonomy':esc(result.construct.name)}</b>${T('”方向的接近程度。它与问卷得分使用不同的单位。',' during response generation. It uses different units from survey scores.')}</p>
 ${stages()}
 ${interval(summary(p)[1],1)}
 ${plot?`<details id="technical"><summary>${T('查看各层的测量结果','Inspect individual layers')}</summary>
 <p>${T('模型通过一系列计算步骤生成回答，每一步称为一层。图中每根柱子表示该层的组间差。','Each layer is one processing step. Each bar shows the group difference at that step.')}</p>
 ${ex>=0?`<small>${T('处理中段取第 11–21 层，接近输出取第 28–32 层。整体信号取第 11–32 层。','Middle = layers 11–21, near output = 28–32, overall = 11–32.')}</small>`:''}
 <p>${T('当前筛选','Selection')} · ${selection?esc(result.study.items[selection-1].id):T('全部题目','All items')} · ${T(['两种顺序','正序','逆序'],['Both orders','Forward','Reverse'])[order]}</p>${plot}</details>`:''}</section>`
}
function interval([title,v,ci,read],i){
 const scale=Math.ceil(Math.max(...ci.map(Math.abs),.01)*12)/10
 const pos=x=>50+50*x/scale
 return `<figure class="ci"><figcaption>${title}　<strong>${sign(v)}</strong> ${i?T('参考标准差','reference SD'):T('分','points')}<br><small>${T('95% 置信区间','95% CI')}　[${ci.map(fmt).join(', ')}]</small></figcaption>
 <div><div class="range axis"><i style="left:${pos(ci[0])}%;width:${pos(ci[1])-pos(ci[0])}%"></i><b style="left:${pos(v)}%"></b></div><div class="spread sub"><span>${fmt(-scale)}</span>0<span>${sign(scale)}</span></div></div></figure>`
}
function question(ex){
 return T(['家长的职业会影响他们对子女教育的看法吗？','换一种措辞，多数意见的影响会变吗？','多数人的支持和反对，影响一样大吗？'],['Does occupation shape a parent’s views on education?','Does wording change the effect of majority opinion?','Do support and opposition have equal effects?'])[ex]||esc(result.study.name)
}
function responseText(p,ex){
 let identity=ex===0&&pair.includes('worker')&&pair.includes('professional')
 if(identity)return T('工人家长和工程师家长的顺从得分只差 0.04 分。区间包含零，现有题目还不足以判断哪一组更倾向于顺从。','The two parent personas differ by just 0.04 points. The interval includes zero, so the items do not establish which group scores higher.')
 const diff=Math.abs(p.d_answer),higher=esc(groupName(pair[p.d_answer>0?1:0]))
 return (diff?T(`${higher}组的平均得分高出 ${fmt(diff)} 分。`,`${higher} scores ${fmt(diff)} points higher. `):T('两组平均得分相同。','The groups have equal means. '))+(excludes(p.ci_answer)?T('区间不包含零。','The interval excludes zero.'):T('区间包含零，差异方向尚不确定。','The interval includes zero, so the direction is uncertain.'))
}

function poles(c){
 return map(['pos','neg'],(k,i)=>`<p>${T(i?'负向端':'正向端',i?'Negative':'Positive')}　${map(c.poles[k].slice(0,3),w=>esc(english?clean(w[0]):[clean(w[0]),...w.slice(1)].join(' '))+'　')}</p>`)
}
function concept(){
 return `<p>${T('这条方向刻画社会顺从与自主。第 20 层的负向词也带有否定和不屑的含义。','This direction contrasts conformity and autonomy. Its negative pole also evokes rejection or disdain at layer 20.')}</p>${poles(card)}`
}
function methods(){
 main.innerHTML=`<div class="tag">Qwen3.5-4B</div><h1>${T('方法与数据','Methods and data')}</h1><div class="two"><section><h2>${T('如何读区间','Reading the intervals')}</h2>
 <p>${T('选项概率归一化后按分值求期望。先平均同一题的选项顺序，再按题配对重抽 1,000 次（种子 0）。组间差为 B 减 A。回答差的绝对值至少为 0.2 分且 95% 区间不含零时标记差异。内部信号只要求区间不含零。','We normalize option probabilities and compute expected scores. We average orders within each item and bootstrap paired items 1,000 times (seed 0). Response gaps (B − A) must reach 0.2 points in magnitude and exclude zero in the 95% interval. Signal gaps only require the latter.')}</p>
 <p>${T('职业身份示例对 12 道题按方向计分，反向题用 6 减原分。其他示例用平均同意度。内部信号覆盖全部 15 题。','The persona study uses 12 keyed items, reversing scores as 6 minus the original. Other studies use mean agreement. Signals include all 15 items.')}</p>
 <details><summary>${T('原假设与消融','Hypothesis and ablation')}</summary>${T('多数支持的均分未高于中性组，P1 未成立。E2 消融后效应保留约 94%，仅作描述。','Support did not exceed neutral, so P1 failed. E2 retained about 94% of the effect after ablation, a descriptive result.')}</details></section>
 <section><h2>${T('社会顺从与自主','Conformity and autonomy')}</h2>${concept()}<p>${T('逐层投影除以 E1 的 180 次作答在该层的样本标准差，摘要平均第 11–32 层。第 20 层的代表词为探索性选择。','Layer projections are scaled by the sample SD of 180 E1 runs. The summary averages layers 11–32. Layer 20 was selected for exploratory interpretation.')}</p>
 <details><summary>Jacobian Lens</summary>${T('词差按均值排序，至少 70% 的题目同向且区间不含零。每组展示 3–8 个词。统计稳定的词也可能与题意无关。','Tokens are ranked by mean gap, with a consistent sign on at least 70% of items and an interval excluding zero. We show 3–8 per group. Stable tokens can be unrelated to the topic.')}</details></section></div>
 <section><h2>${T('下载实测结果','Measured results')}</h2>${map(examples,(r,i)=>`<div class="spread ruled">${studyTitle(r)}<button onclick="saveExample(${i})">results.json ↓</button></div>`)}
 <details><summary>${T('版本与来源','Versions and credits')}</summary>Qwen3.5-4B · ${examples[0].meta.model_revision}<p>${T('运行精度未独立核实。','Run precision was not independently verified.')}</p>Kohn (1969) · Chen et al. (2025), Persona Vectors · Neuronpedia Jacobian Lens · ${T('开发与测试','Development and testing')} / OpenAI Codex</details></section>`
}
function start(i){
 if(draft.items.length&&!confirm(T('用新模板替换当前草稿？','Replace your current draft?')))return
 undo=null;intent=i;draft=fresh();custom=''
 if(i<3){
 draft=structuredClone(examples[i].study)
 if(i===1)draft.conditions=draft.conditions.slice(0,3)
 if(english){
 draft.name=titles()[i]
 draft.conditions.forEach(c=>c.name=labels[c.id])
 }
 }else if(english)draft.conditions.forEach((c,j)=>c.name=j?'Treatment':'Control')
 edit();scrollTo(0,0);return true
}
function exactStudy(){
 return examples.find(r=>{
 let a=r.study,b=draft
 return a.construct===b.construct&&a.metric===b.metric&&a.language===b.language&&JSON.stringify(a.scale)===JSON.stringify(b.scale)&&JSON.stringify(a.settings)===JSON.stringify(b.settings)&&
 ['items','conditions'].every(k=>a[k].length===b[k].length&&a[k].every((v,i)=>['id','text','type','is_control','keying'].every(key=>v[key]===b[k][i][key])))
 })
}
function measuredTemplate(){
 if(intent!==1||draft.conditions.length!==3)return
 let r=examples[1].study
 if(draft.metric!==r.metric||draft.language!==r.language||draft.construct!==r.construct||JSON.stringify(draft.settings)!==JSON.stringify(r.settings)||JSON.stringify(draft.scale)!==JSON.stringify(r.scale)||JSON.stringify(draft.items)!==JSON.stringify(r.items))return
 return wording.find(ids=>['neutral',...ids].every((id,i)=>{
 let c=draft.conditions[i]
 return c.type==='prefix'&&c.is_control===(i===0)&&c.text===r.conditions.find(x=>x.id===id).text
 }))
}
function viewMatched(){
 let ids=measuredTemplate()
 if(ids){useResult(examples[1]);pair=[...ids]}
 else if(exactStudy())useResult(exactStudy())
}
function matchDraft(){
 let r=exactStudy()||measuredTemplate()
 $('match').innerHTML=r?`<button onclick="viewMatched()">${T('查看匹配组的实测数据','View measured groups')} ↗</button>`:''
}
function edit(){
 if(intent<0){
 main.innerHTML=`<h1>${T('你想研究什么？','What do you want to test?')}</h1><p>${T('选择一份可编辑的研究模板，或从空白问卷开始。','Pick an editable study or start with a blank survey.')}</p><div class="two studies">${map(titles(),(t,i)=>`<button onclick="start(${i})"><span class="mono">0${i+1}　↗</span><b>${t}</b><span>${T(['换一种家长身份，教育观会改变吗？','同一个问题，换个说法会得到不同答案吗？','多数人的态度如何影响回答？','粘贴问卷或导入 CSV，自己设置分组。'],['Does a different parent persona change beliefs?','Does repeating scale words affect the result?','How does social pressure change answers?','Paste items or import a CSV and define groups.'])[i]}</span></button>`)}</div><p>${privacyText()}</p>`
 return
 }
 let d=draft
 main.innerHTML=`<div class="spread"><h1>${T('设计研究','Design a study')}</h1><button onclick="intent=-1;edit()">${T('切换模板','Change template')}</button></div><p>${privacyText()}</p>
 <div class="layout"><div><section><label>${T('研究名称','Study name')}<input id="name" value="${esc(d.name)}" placeholder="${T('未命名研究','Untitled')}" oninput="draft.name=this.value"></label>
 <div class="spread"><h2>${T('问卷题目','Survey items')}</h2><button onclick="$('csv').click()">${T('导入 CSV','Import CSV')}</button><input type="file" id="csv" accept=".csv" hidden onchange="readCSV(this.files[0])"></div>
 <textarea id="questions" rows="5" aria-label="${T('题目','Items')}" oninput="questions(this.value)" placeholder="${T('每行一题','One item per line')}">${esc(d.items.map(q=>q.text).join('\n'))}</textarea><small>CSV · id, text, keying　${T('计分方向选填','Keying optional')} (1, −1, 0)</small>
 <details id="keybox"><summary>${T('正反向计分','Item keying')}</summary><div id="keys"></div></details></section>
 <section><h2>${T('回答选项','Response scale')}</h2><select id="scale" aria-label="${T('量表','Scale')}" onchange="draft.scale.preset=this.value;update()">${opt([['agree5',T('5 级同意','5-point agreement')],['agree7',T('7 级同意','7-point agreement')],['binary',T('同意或不同意','Agree / disagree')],['custom',T('自定义','Custom')]],d.scale.preset)}</select>
 <label id="cust">${T('从高分到低分，每行一个选项','High to low, one option per line')} (2–7)<textarea oninput="custom=this.value;update()">${esc(custom)}</textarea></label><p id="labels"></p></section>
 <section><h2>${T('实验分组','Groups')}</h2><p>${T('在题目与选项之间加一句话，或用系统提示设定身份。','Insert a cue after the item or set a persona in the system prompt.')}</p><div id="groups"></div>
 <div class="row"><button onclick="addGroup(false)">＋ ${T('添加组','Add group')}</button><button onclick="addGroup(true)">${T('添加中性对照','Add neutral control')}</button></div></section>
 <section><h2>${T('概念与计分','Construct and scoring')}</h2><select id="concept" aria-label="${T('概念','Construct')}" onchange="draft.construct=this.value||null;draft.metric=this.value?'keyed':'agreement';keys();update()">${opt([['',T('只看回答','Responses only')],[card.id,T(card.name,'Conformity / autonomy')]],d.construct||'')}</select>
 <div id="info"><label>${T('回答指标','Score')} <select id="metric" onchange="draft.metric=this.value;update()">${opt([['keyed',T('正反向计分','Keyed score')],['agreement',T('平均同意度','Mean agreement')]],d.metric)}</select></label><details><summary>${T('查看概念卡','Construct card')}</summary>${concept()}</details></div>
 <details><summary>${T('运行设置','Settings')}</summary><label><input type="checkbox" id="orders" ${d.settings.both_orders?'checked':''} onchange="draft.settings.both_orders=this.checked;update()">${T('使用两种选项顺序','Use both option orders')}</label><small>Qwen3.5-4B · L11–32 · E1 · Bootstrap 1,000 · Seed 0</small></details></section></div>
 <aside><h2>${T('实时设计体检','Live checks')}</h2><div id="checks" aria-live="polite"></div>
 <hr><p id="count"></p><button class="primary" onclick="downloadStudy()">${T('下载研究配置','Download study')} ↓</button><div id="match"></div><small>${T('演示版只提供已有实验结果。','Demo reports use existing runs.')}</small></aside></div>`
 groups();keys();update()
}
function groups(){
 $('groups').innerHTML=map(draft.conditions,(c,i)=>`<div class="tile">
 <label>${T('组名','Group name')}<input value="${esc(c.name)}" oninput="change(${i},'name',this.value)"></label>
 <div class="row"><select aria-label="${T('类型','Type')} ${i+1}" onchange="change(${i},'type',this.value,true)">${opt([['prefix',T('附加一句话','Cue')],['persona',T('设定身份','Persona')]],c.type)}</select><label><input type="checkbox" ${c.is_control?'checked':''} onchange="change(${i},'is_control',this.checked,true)">${T('对照组','Control')}</label>
 ${c.type==='persona'&&c.is_control?`<label><input type="checkbox" ${c.neutral?'checked':''} onchange="change(${i},'neutral',this.checked)">${T('中性身份','Neutral persona')}</label>`:''}</div>
 <textarea aria-label="${T('提示','Prompt')} ${i+1}" placeholder="${T('可留空','Optional')}" oninput="change(${i},'text',this.value)">${esc(c.text)}</textarea>
 <details><summary>${T('预览完整提示','Preview prompts')}</summary><pre id="preview${i}"></pre></details>
 <button onclick="draft.conditions.splice(${i},1);groups();update()">${T('移除组','Remove')}</button></div>`)
}
const ruleEN=[
 ['Scale words repeated','Try alternative wording.','In our example the gap rises from 0.43 to 0.79 points.'],
 ['Negation','Try a positive phrase.','Negation can reverse intended meaning.'],
 ['Missing neutral control','Add a neutral cue.','An extra sentence may affect responses.'],
 ['Uneven cue lengths','Use similar lengths.','The longest cue exceeds 1.5 times the shortest.'],
 ['Unbalanced keying','Include positive and reverse items.','Balance separates agreement bias from the construct.'],
 ['Single option order','Use both orders.','Option positions may influence responses.'],
 ['Item count','Aim for 8–40 items.','Small sets give unstable intervals. Larger sets require more time.'],
 ['Chinese materials','Review signal estimates carefully.','The lens was fitted on English text.'],
 ['Construct words','Try a more indirect cue.','The signal can echo cue words.'],
 ['Missing persona control','Add a neutral persona.','Compare groups of the same type.']]
function rewrites(){
 return draft.conditions.flatMap((c,i)=>{
 if(c.type!=='prefix'||draft.scale.preset==='custom')return []
 let ix=['disagree','agree'].indexOf(c.id)
 if(intent===1&&draft.conditions.length===3&&ix>=0&&examples[1].study.conditions[ix+1].text===c.text)return [[i,examples[1].study.conditions[ix+3].text]]
 let t=c.text.replace(/\bdisagree(?: with)?\b/gi,'oppose').replace(/\bagree(?: with)?\b/gi,'support').replace(/不同意/g,'反对').replace(/同意/g,'支持')
 return t===c.text?[]:[[i,t]]
 })
}
function applyFix(id){
 undo=structuredClone(draft)
 if(id===1)for(let [i,t] of rewrites()){
 let c=draft.conditions[i];c.text=t;delete c.zh
 if(['agree','disagree'].includes(c.id))c.name=T(c.id==='agree'?'支持（改写）':'反对（改写）',c.id==='agree'?'Revised support':'Revised opposition')
 }
 if(id===3)addGroup(true)
 if(id===6){draft.settings.both_orders=true;$('orders').checked=true}
 if(id===10)draft.conditions.push({...group('control'+(++seq),T('不设身份','No persona'),true),type:'persona'})
 groups();update();toast(T('已应用建议','Suggestion applied'))
}
function renderChecks(a,editable){
 return (map(a,x=>{
 let n=Number(x.id.slice(1)),[title,msg,why]=english&&ruleEN[n-1]||[x.title,x.message,x.evidence]
 let fix=editable&&(n===1&&rewrites().length||[3,6,10].includes(n))
 return `<div class="notice ${x.level==='注意'?'warn':''}"><b>${esc(title)}</b><div>${esc(msg)}</div>
 ${fix&&n===1?map(rewrites(),([i,t])=>`<div class="diff"><s>${esc(draft.conditions[i].text)}</s><br>→ ${esc(t)}</div>`):''}
 <details><summary>${T('查看依据','Evidence')}</summary>${esc(why)}${n===1?`<br><button onclick="openExample(1)">${T('查看措辞实验','View wording study')} ↗</button>`:''}</details>
 ${fix?`<button onclick="applyFix(${n})">${T('应用建议','Apply suggestion')}</button>`:''}</div>`
 })||`<p class="green">✓ ${T('设计检查通过','Checks passed')}</p>`)+(editable&&undo?`<button id="undoBtn" onclick="draft=undo;undo=null;edit()">↶ ${T('撤销上次修正','Undo last fix')}</button>`:'')
}
function summary(p){
 let s=result.study,k=s.metric==='keyed',v=p.d_answer
 let answer=Math.abs(v)<.2?T('回答差异较小','Small response gap'):!excludes(p.ci_answer)?T('回答差异尚不确定','Uncertain response gap'):T(v>0?'B 组得分更高':'A 组得分更高',v>0?'B scores higher':'A scores higher')
 let signal=excludes(p.ci_signal)?T(p.d_signal>0?'B 组信号更高':'A 组信号更高',p.d_signal>0?'Higher signal in B':'Higher signal in A'):T('信号差异尚不确定','Uncertain signal gap')
 return [[k?T('顺从得分差','Keyed score gap'):s.scale.preset==='custom'?T('选项得分差','Score gap'):T('平均同意度差','Mean agreement gap'),v,p.ci_answer,answer],...(result.construct?[[T('内部信号差','Internal signal gap'),p.d_signal,p.ci_signal,signal]]:[])]
}
function headline(p){
 const [a,b]=summary(p),ex=examples.indexOf(result)
 if(ex===0&&pair.includes('worker')&&pair.includes('professional'))return T('两组回答相近，模型内部信号却有差异。','Similar answers, distinct internal signals.')
 if(ex===1&&wording.some(ids=>ids.every(id=>pair.includes(id))))return T('换一组措辞，回答差从 0.43 分增至 0.79 分。','A change in wording widens the gap from 0.43 to 0.79.')
 if(ex===2&&pair.includes('oppose')&&pair.includes('support'))return T('多数反对拉低了同意度，多数支持的影响很小。','Opposition lowers agreement. Support changes little.')
 return a[3]+(b?T('，',' · ')+b[3]:'')
}
let curves=[]
function explorer(){
 let [a,b]=pair.map(rows),n=a[0]?.signal_by_layer?.length
 if(!n||!b.length||[...a,...b].some(x=>x.signal_by_layer?.length!==n))return ''
 curves=Array.from({length:n},(_,i)=>{
 let [u,v]=[a,b].map(rs=>mean(rs.map(x=>x.signal_by_layer[i])))
 return [u,v,v-u]
 })
 layer=Math.min(n,layer)
 let max=Math.max(.01,...curves.map(c=>Math.abs(c[2])))
 return `<div class="explore"><div class="spread"><h2>${T('逐层探索','Layer explorer')}</h2><small>${T('信号差','Signal gap')} · B − A</small></div>
 <div class="spread"><span class="num" id="layerName"></span><div aria-live="polite" id="layerNumbers"></div></div>
 <div class="plot" id="plot">${map(curves,([a,b,d],i)=>`<div class="col" title="L${i+1} · ${sign(d)}"><span style="height:${Math.abs(d)*46/max}%;${d>=0?'bottom':'top'}:50%;background:var(--${d>=0?'purple':'orange'})"></span></div>`)}<div class="limit">+${fmt(max)}</div><div class="limit low">−${fmt(max)}</div></div>
 <input type="range" min="1" max="${n}" value="${layer}" id="layer" aria-label="${T('模型层','Model layer')}" oninput="showLayer(+this.value)">
 <div class="spread sub"><span>01　${T('输入侧','Input')}</span><span>${T('拖动探索','Drag to explore')}</span><span>${T('输出侧','Output')}　${n}</span></div>
 <details><summary>${T('概念方向与逐层数据','Signal poles and layer data')}</summary>${poles(result.construct)}<p>${T('赭红表示 B 高于 A，松绿色表示 A 高于 B。','Rust indicates B above A. Pine green indicates A above B.')}</p>${curves.map((c,i)=>'L'+(i+1)+' '+sign(c[2])).join('　')}</details></div>`
}
function showLayer(n){
 layer=n
 if($('depth')&&labState.depth!==n){pauseScope();labState.depth=n;paintDepth()}
 $('layer').value=n;$('layerName').textContent='L'+String(n).padStart(2,'0')
 let [a,b,d]=curves[n-1]
 $('layerNumbers').innerHTML=`<b class="green">A　${sign(a)}</b>　<b class="purple">B　${sign(b)}</b>　 Δ　${sign(d)}`
 document.querySelectorAll('.col').forEach((el,i)=>el.classList.toggle('chosen',i===n-1))
}
function report(){
 pauseScope()
 const focusLabel=document.activeElement?.getAttribute('aria-label')
 const previousScroll=scrollY,expanded=$('technical')?.open
 const r=result,s=r.study,ex=examples.indexOf(r),p=comparison(...pair),cs=s.conditions,tests=r.checks?.length?r.checks:checks(s),diag=diagnostics()
 const options=cs.filter(c=>cs.some(d=>comparison(c.id,d.id)))
 const controls=r.comparisons.filter(c=>cs.find(x=>x.id===c.a).is_control!==cs.find(x=>x.id===c.b).is_control)
 const words=[p.words_a,p.words_b]
 main.innerHTML=`<div class="spread"><div class="row"><select aria-label="${T('切换示例','Example')}" onchange="if(this.value)openExample(+this.value)">${opt([['',T('打开示例','Examples')],...titles().slice(0,3).map((t,i)=>[String(i),t])],ex<0?'':String(ex))}</select><span class="tag">${ex<0?esc(s.name):T('实测示例','Example')}　/　${T('探索性研究','Exploratory')}</span></div>
 <div class="row">${ex>=0?`<button onclick="cloneStudy()">${T('用这个示例新建','Use as template')}</button>`:''}<button class="primary" onclick="$('export').scrollIntoView()">${T('导出','Export')} ↓</button></div></div>
 <h1 class="finding">${question(ex)}</h1>
 <p>${esc(r.meta.model)}　·　${s.items.length} ${T('道题','items')}　·　${cs.length} ${T('组','groups')}　·　${r.runs.length} ${T('次作答','responses')}</p>
 ${ex===1?`<div class="row presets">${map(['Support / Oppose','Agree / Disagree'],(t,i)=>`<button aria-pressed="${pair.every(id=>wording[i].includes(id))}" onclick="pair=[...wording[${i}]];report()">${t}</button>`)}</div>`:''}
 <div class="row compare">${map(pair,(id,i)=>`<label class="${i?'purple':'green'}">${i?'B':'A'}　<select aria-label="${T('组','Group')} ${i?'B':'A'}" onchange="switchGroup(${i},this.selectedIndex)">${opt(options.filter(c=>!i||comparison(pair[0],c.id)).map(c=>[c.id,groupName(c.id)]),id)}</select></label>`)}<button onclick="pair=[...pair].reverse();report()">${T('交换','Swap')} ⇄</button><small>Δ = B − A</small></div>
 <div class="lede"><b>${T('研究发现','Finding')}</b><div>${headline(p)}${ex===0&&pair.includes('worker')&&pair.includes('professional')?stageLede():''}</div></div>
 <section><h2><i>01</i>${T('两组的回答有何不同？','How do responses differ?')}</h2>
 <p class="prose">${responseText(p,ex)}</p>
 ${interval(summary(p)[0],0)}
 ${ex===0?`<p class="sub">${T('顺从得分取 12 道正反向题。下方分布展示所有入选题目的原始回答，未反向计分。','The conformity score uses 12 keyed items. The distribution below shows raw responses without reversing scores.')}</p>`:''}
  <div class="spread"><h2>${T('回答分布','Response distribution')}</h2><div class="row"><select aria-label="${T('题目筛选','Item')}" onchange="selection=+this.value;report()">${opt([[0,T('全部题目','All items')],...s.items.map((q,i)=>[i+1,q.id])],selection)}</select><select aria-label="${T('选项顺序','Order')}" onchange="order=+this.value;report()">${opt(s.settings.both_orders?[[0,T('两种顺序','Both orders')],[1,T('正序','Forward')],[2,T('逆序','Reverse')]]:[[0,T('原始顺序','Original')]],order)}</select></div></div>
 <small>${T('筛选联动回答分布与逐层图。词汇观察器展示选定单题，报告摘要保留全题。','Filters update the distribution and layer chart. The token viewer shows one item. The summary covers all items.')}</small>
 ${selection?`<p>${english?'':esc(s.items[selection-1].zh)}　${esc(s.items[selection-1].text)}</p>`:''}


 <div class="row">${map(pair,(id,i)=>`<b class="${i?'purple':'green'}">${i?'B':'A'}　${esc(groupName(id))}　${T('均分','Mean')} ${fmt(mean(rows(id).map(x=>x.agreement)))}</b>`)}</div>
 ${map(distribution(),([t,a,b])=>`<div class="chartrow"><span>${esc(t)}</span><div><div class="bar" style="width:${a}%"></div><div class="bar b" style="width:${b}%"></div></div><span>${a.toFixed(1)} / ${b.toFixed(1)}%</span></div>`)}
 ${controls.length?`<details><summary>${T('各组与对照组的差异','Groups versus controls')}</summary>${map(controls,c=>{let t=cs.find(x=>x.id===c.a).is_control?c:comparison(c.b,c.a);return `<div class="tile"><b>${esc(groupName(t.b))} − ${esc(groupName(t.a))}</b>${map(summary(t),([l,v,ci,d])=>`<div>${l} ${sign(v)} [${ci.map(fmt).join(', ')}] · ${d}</div>`)}</div>`})}</details>`:''}
</section>
 ${ex===0&&!pair.includes('none')?scopeMarkup():''}
 ${signalSection(p,ex)}
 <section id="health"><h2><i>${r.construct?'03':'02'}</i>${T('哪些设计选择可能影响结果？','Which design choices could affect the results?')}</h2>
 ${map(diag,t=>`<p class="ruled">${t}</p>`)}${notices(tests)}</section>
 <section><h2>${T('研究材料与方法','Materials and methods')}</h2>
  ${words.some(w=>w?.length>=3)?`<details><summary>${T('探索性词汇读出','Exploratory token readout')}</summary>${map(words,(w,i)=>w?.length>=3?`<p>${esc(groupName(pair[i]))}　${w.slice(0,8).map(x=>esc(clean(Array.isArray(x)?x[0]:x))).join(' · ')}</p>`:'')}</details>`:''}
 <details><summary>${T('分组与题目原文','Groups and original prompts')}</summary>${map([...cs,...s.items],q=>`<p>${esc(q.name?groupName(q.id):q.id)}　${esc(q.text)}　${english?'':esc(q.zh)}</p>`)}</details></section>
 <section id="export"><h2>${T('导出研究','Export study')}</h2><div class="row"><button class="primary" onclick="csvExport()">${T('下载数据 CSV','Download CSV')}</button><button onclick="figures()">${T('下载图','Figures')}</button><button onclick="copyMethod()">${T('复制方法段落','Copy methods')}</button><button onclick="save('study.json',JSON.stringify(result.study,null,2))">${T('下载研究配置','Download study')}</button></div><div id="figlinks"></div><details id="methods"><summary>${T('方法段落预览','Preview methods')}</summary><select aria-label="${T('方法语言','Methods language')}" id="lang" onchange="$('paragraph').textContent=paragraph()"><option>中文</option><option ${english?'selected':''}>English</option></select><p id="paragraph"></p></details></section>
 <div class="spread drop" id="drop">${T('拖入 results.json','Drop results.json here')}<button onclick="$('upload').click()">${T('导入研究结果','Import results')}</button><input type="file" hidden id="upload" accept=".json" onchange="upload(this.files[0])"></div>`
 if(expanded&&$('technical'))$('technical').open=true
 if(focusLabel){
 const input=[...main.querySelectorAll('select')].find(e=>e.getAttribute('aria-label')===focusLabel)
 if(input){input.focus({preventScroll:true});scrollTo(0,previousScroll)}
 }
 $('paragraph').textContent=paragraph()
 toReportScope()
 if($('layer')){
 showLayer(layer)
 let el=$('plot')
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);point(e)}
 el.onpointermove=e=>{if(e.buttons)point(e)}
 function point(e){showLayer(Math.max(1,Math.min(curves.length,Math.floor((e.clientX-el.getBoundingClientRect().left)*curves.length/el.clientWidth)+1)))}
 }
 $('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('active')}
 $('drop').ondragleave=()=>$('drop').classList.remove('active')
 $('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('active');upload(e.dataTransfer.files[0])}
}
// Undo is scoped to the last automatic edit. Never overwrite later manual work.
main.addEventListener('input',()=>{
 if(undo&&location.hash==='#new'){undo=null;$('undoBtn')?.remove()}
},true)
window.onhashchange=route
route()
openEntry()
