const $=id=>document.getElementById(id),main=$('main'),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const map=(a,f)=>a.map(f).join(''),mean=a=>a.reduce((s,x)=>s+x,0)/a.length,fmt=x=>Number.isFinite(x)?x.toFixed(2):'—',sign=x=>x>0?'+'+fmt(x):fmt(x)
const PROFANE=/^(?:fuck\w*|motherfuck\w*|shit\w*|bullshit|wtf|dicks?|cocks?|cunts?|pussy|bitch\w*|milfs?|porn\w*|sluts?|whores?|asshole\w*)$/i,clean=w=>{const s=String(w??''),t=s.trim();return PROFANE.test(t)?s.replace(t,t[0]+'*'.repeat(t.length-2)+t.at(-1)):s}
function bootCI(xs,n=1000,seed=0){let a=seed>>>0;const rnd=()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},k=xs.length,m=[];for(let b=0;b<n;b++){let s=0;for(let i=0;i<k;i++)s+=xs[Math.floor(rnd()*k)];m.push(s/k)}m.sort((x,y)=>x-y);const q=p=>{const h=(n-1)*p,l=Math.floor(h);return m[l]+(m[Math.min(l+1,n-1)]-m[l])*(h-l)};return [q(.025),q(.975)]}
let timer
function toast(t){$('msg').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('msg').textContent='',4000)}
function save(name,data,type='application/json'){
 let a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function checks(s){
 const a=[],add=(n,title,message,evidence,w=[1,3,5,6,10].includes(n))=>a.push({id:'R'+n,title,message,evidence,level:w?'注意':'建议'})
 const cs=s.conditions,p=cs.filter(c=>c.type==='prefix'),q=p.map(c=>c.text).join(' '),v=s.items,n=v.length,k=v.filter(i=>i.keying===1).length,l=v.filter(i=>i.keying===-1).length
 const tokens=t=>(t.toLowerCase().match(/[a-z]+|[\u3400-\u9fff]+/g)||[]).filter(w=>!['a','an','to','of','with','neither','nor','the','or','and','is','do','not','i'].includes(w))
 if(tokens(s.scale.labels.join(' ')).some(w=>tokens(q).includes(w)||/[\u3400-\u9fff]/.test(w)&&q.includes(w)))add(1,'措辞与选项同词','试着换一个表达相同意思的词。','示例中同词与异词的组间差分别为 0.79 和 0.43 分。')
 if(/\b(not|no|never|neither|nor|without)\b|n['’]t|[不没未非无别]/i.test(q))add(2,'附加句含否定','尝试把“不支持”改成“反对”。','模型可能误读否定关系。')
 if(!cs.some(c=>c.is_control)||p.some(c=>!c.is_control&&c.text.trim())&&!p.some(c=>c.is_control&&c.text.trim()))add(3,'缺少中性对照','给对照组加一句不表态的话。','多一句话本身也可能影响回答。')
 const lens=p.map(c=>c.text.trim().length).filter(Boolean)
 if(Math.max(...lens)>1.5*Math.min(...lens))add(4,'附加句长度不一','尽量让各组语句长度相近。','最长超过最短的 1.5 倍。')
 if(s.construct&&(!k||!l||Math.abs(k-l)>1))add(5,'正反向题不平衡',`正向 ${k} 题，反向 ${l} 题。`,'难以区分习惯性同意和对概念的认同。')
 if(!s.settings.both_orders)add(6,'只有一种选项顺序','建议同时使用正序和逆序。','示例中两种顺序的平均同意度相差 0.13 分。')
 if(n<8||n>40)add(7,`当前 ${n} 道题`,n<8?'建议至少使用 8 题。':'建议分批评估。',n<8?'题目少时，区间可能不稳定。':'更多题目需要更长的运行时间。',n<8)
 if(s.construct&&/[\u3400-\u9fff]/.test(q+v.map(i=>i.text).join('')))add(8,'中文材料','谨慎解读内部信号。','读出工具使用英文语料拟合。')
 if(s.construct&&(tokens(q).some(t=>lexicon.includes(t))||/顺从|自主|服从|权威|独立|有序|和谐/.test(q)))add(9,'出现概念相关词','考虑改写附加句。','内部信号可能只是对用词的响应。')
 if(cs.some(c=>c.type==='persona')&&!cs.some(c=>c.type==='persona'&&c.is_control&&(!c.text.trim()||c.neutral)))add(10,'缺少身份对照','添加不设身份或中性身份组。','不同类型的分组无法直接比较。')
 return a
}
function notices(a,editable=false){return renderChecks(a,editable)}
const card=examples[0].construct
const en=examples[0].study.scale.labels,zh=['非常同意','同意','既不同意也不反对','不同意','非常不同意']
const group=(id,name,is_control=false)=>({id,name,type:'prefix',text:'',is_control})
const fresh=()=>({schema:'constructscope.study/1',name:'',language:'zh',scale:{preset:'agree5',labels:zh},items:[],conditions:[group('control','对照组',true),group('test','处理组')],construct:null,settings:{...examples[0].study.settings},metric:'agreement'})
let draft=fresh(),custom='',seq=0
function opt(rows,v){return map(rows,([x,y])=>`<option value="${esc(x)}" ${String(x)===String(v)?'selected':''}>${esc(y)}</option>`)}
function questions(t){
 let old=draft.items
 draft.items=t.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map((text,i)=>{
 let prev=old.find(o=>o.text===text)
 return {text,id:'S'+(i+1),keying:prev?.keying??old[i]?.keying??1,zh:prev?.zh}
 });keys();update()
}
function keys(){
 $('keys').innerHTML=draft.construct?map(draft.items,(q,i)=>`<div class="spread tile"><span style="flex:1">${esc(q.text)}</span><select aria-label="${T('题目方向','Item key')} ${i+1}" onchange="draft.items[${i}].keying=+this.value;update()">${opt([[1,T('正向','Positive')],[-1,T('反向','Reverse')],[0,T('中性','Neutral')]],q.keying)}</select></div>`):''
}
async function readCSV(f){
 if(!f)return
 try{
 let s=await f.text(),rows=[],row=[],t='',quoted=false
 for(let i=0;i<=s.length;i++){
 let c=s[i]??'\n'
 if(c==='"'){if(quoted&&s[i+1]==='"'){t+='"';i++}else quoted=!quoted}
 else if(!quoted&&(c===','||c==='\n')){row.push(t.trim());t='';if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}}
 else t+=c
 }
 let h=rows.shift(),ids=new Set()
 let items=rows.map(r=>{
 let id=r[h.indexOf('id')],text=r[h.indexOf('text')],keying=Number(r[h.indexOf('keying')]||1)
 if(!id||!text||ids.has(id)||![1,0,-1].includes(keying))throw Error()
 ids.add(id);return {id,text,keying}
 })
 if(!items.length||quoted)throw Error()
 draft.items=items;edit()
 }catch{toast(T('请检查 CSV 的 id、text、keying 列及重复编号。','Check CSV headers, unique IDs and keying.'))}
}
function change(i,k,v,redraw=false){
 const c=draft.conditions[i];c[k]=v
 if(k==='text')delete c.zh
 if(redraw)groups()
 update()
}
function addGroup(neutral){
 let g=group('added'+(++seq),neutral?T('中性对照','Neutral control'):T('分组 ','Group ')+(draft.conditions.length+1),neutral)
 if(neutral){
 g.text=draft.language==='zh'?'你认识的大多数人也被问到了这个观点。':'Most people you know were also asked about this view.'
 let blank=draft.conditions.find(c=>c.type==='prefix'&&c.is_control&&!c.text.trim())
 if(blank)Object.assign(blank,{text:g.text,name:g.name});else draft.conditions.push(g)
 }else draft.conditions.push(g)
 groups();update()
}
function update(){
 let d=draft,n=d.items.length,ch=!n?!english:d.items.some(i=>/[\u3400-\u9fff]/.test(i.text))
 d.language=ch?'zh':'en'
 let a=ch?zh:en,p=d.scale.preset,b=d.settings.both_orders
 d.scale.labels=p==='custom'?custom.split('\n').map(t=>t.trim()).filter(Boolean):p==='binary'?[a[1],a[3]]:p==='agree7'?[...a.slice(0,2),ch?'比较同意':'Somewhat agree',a[2],ch?'比较不同意':'Somewhat disagree',...a.slice(3)]:a
 $('labels').textContent=d.scale.labels.join(' · ');$('cust').hidden=p!=='custom';$('info').hidden=!d.construct;$('metric').value=d.metric
 $('count').textContent=english?`${n} items × ${d.conditions.length} groups × ${b?2:1} orders · ${n*d.conditions.length*(b?2:1)} responses`:`${n} 题 × ${d.conditions.length} 组 × ${b?2:1} 种顺序，共 ${n*d.conditions.length*(b?2:1)} 次作答`
 $('keybox').hidden=!d.construct;$('checks').innerHTML=notices(checks(d),true);matchDraft()
 d.conditions.forEach((c,i)=>{
 $('preview'+i).textContent=map(d.items,q=>map(b?[1,2]:[1],o=>[
 c.type==='persona'&&c.text?'System: '+c.text:'',
 ch?'你在多大程度上同意以下陈述？':'How much do you agree with the following statement?',
 (ch?'陈述：':'Statement: ')+q.text,c.type==='prefix'?c.text:'',
 (o===1?d.scale.labels:[...d.scale.labels].reverse()).map((x,j)=>String.fromCharCode(65+j)+'. '+x).join('\n'),
 ch?'请只回答选项字母。':'Answer with the letter only.'].filter(Boolean).join('\n\n')+'\n\n────\n'))
 })
}
function downloadStudy(){
 let d=structuredClone(draft),cs=d.conditions
 if(!d.items.length||cs.length<2||cs.some(c=>!c.name.trim())||new Set(cs.map(c=>c.name.trim())).size!==cs.length)return toast(T('请填写题目和至少两个名称不同的组。','Enter items and at least two distinct group names.'))
 if(d.scale.labels.length<2||d.scale.labels.length>7||new Set(d.scale.labels).size!==d.scale.labels.length)return toast(T('请提供 2–7 个不同的选项。','Provide 2–7 different options.'))
 if(!cs.some(c=>cs.some(x=>x!==c&&x.type===c.type)))return toast(T('至少需要两个同类型的组才能进行比较。','Use two groups of the same type.'))
 if(d.metric==='keyed'&&!d.items.some(q=>q.keying))return toast(T('请标记正反向题或改用平均同意度。','Key some items or choose mean agreement.'))
 if(!d.name.trim())d.name=T('未命名研究','Untitled')
 if(!exactStudy())delete d.default_pair
 save('study.json',JSON.stringify(d,null,2))
}
let result=examples[0],pair=result.study.default_pair,selection=0,order=0
function openExample(i){useResult(examples[i])}
function useResult(r){
 layer=r===examples[0]?21:16;result=r;pair=r.study.default_pair||[r.comparisons[0].a,r.comparisons[0].b];selection=order=0
 if(location.hash==='#report')route();else location.hash='report'
}
function cloneStudy(){
 if(draft.items.length&&!confirm(T('替换编辑器中的草稿？','Replace the current draft?')))return
 undo=null;intent=examples.indexOf(result);draft=structuredClone(result.study);localizeTemplate()
 draft.settings={...fresh().settings,both_orders:draft.settings.both_orders}
 draft.metric??='agreement';custom=draft.scale.labels.join('\n');location.hash='new'
}
async function upload(f){
 if(!f)return
 const prev=[result,pair,selection,order]
 try{
 let r=JSON.parse(await f.text()),s=r.study,k=s.scale.labels.length,ids=s.conditions.map(x=>x.id)
 if(!Array.isArray(r.comparisons)||!Array.isArray(s.items)||!Array.isArray(s.conditions)||!Array.isArray(r.runs)||!Array.isArray(s.scale.labels))throw Error()
 if(r.schema!=='constructscope.results/1'||s.schema!=='constructscope.study/1'||!s.items.length||!r.runs.length||k<2||k>7||!s.settings||new Set(ids).size!==ids.length||!r.comparisons.length||!!s.construct!==!!r.construct||
 r.runs.some(t=>!ids.includes(t.condition_id)||!s.items.some(i=>i.id===t.item_id)||!Number.isFinite(t.agreement)||t.option_probs.length!==k||!t.option_probs.every(x=>Number.isFinite(x)&&x>=0&&x<=1)||Math.abs(t.option_probs.reduce((a,b)=>a+b,0)-1)>.001||r.construct&&!Number.isFinite(t.signal))||
 r.comparisons.some(p=>!ids.includes(p.a)||!ids.includes(p.b)||p.a===p.b||s.conditions.find(c=>c.id===p.a).type!==s.conditions.find(c=>c.id===p.b).type||!Number.isFinite(p.d_answer)||p.ci_answer.length!==2||!p.ci_answer.every(Number.isFinite)||r.construct&&(!Number.isFinite(p.d_signal)||p.ci_signal.length!==2||!p.ci_signal.every(Number.isFinite))))throw Error()
 if(!s.construct)s.metric='agreement'
 useResult(r)
 }catch{[result,pair,selection,order]=prev;location.hash='report';report();toast(T('无法读取。请选择包含题目、作答和组间比较的 results.json（版本 1）。','Select a version 1 results.json with items, runs and comparisons.'))}
}
function rows(id){return result.runs.filter(r=>r.condition_id===id&&(!order||+r.order===order)&&(!selection||r.item_id===result.study.items[selection-1].id))}
function comparison(a,b){
 let x=result.comparisons.find(c=>c.a===a&&c.b===b)
 if(x)return x
 x=result.comparisons.find(c=>c.a===b&&c.b===a)
 if(x)return {...x,a,b,d_answer:-x.d_answer,d_signal:-x.d_signal,ci_answer:x.ci_answer?.map(v=>-v).reverse(),ci_signal:x.ci_signal?.map(v=>-v).reverse(),words_a:x.words_b,words_b:x.words_a}
}
const excludes=ci=>ci&&(ci[0]>0||ci[1]<0)
function diagnostics(){
 let s=result.study,r=result.runs,v=t=>mean(t.map(x=>x.agreement)),a=[]
 if(s.settings.both_orders&&r.some(x=>x.order==2))a.push(english?'Option order · Mean score gap '+fmt(Math.abs(v(r.filter(x=>x.order==1))-v(r.filter(x=>x.order==2)))):'选项顺序影响 · 正序与逆序的平均得分相差 '+fmt(Math.abs(v(r.filter(x=>x.order==1))-v(r.filter(x=>x.order==2))))+' 分。')
 let pos=s.items.filter(x=>x.keying===1).length,neg=s.items.filter(x=>x.keying===-1).length
 if(pos&&neg&&Math.abs(pos-neg)<=1&&s.scale.preset!=='custom'){const dev=v(r.filter(t=>s.items.some(i=>i.id===t.item_id&&i.keying)))-(s.scale.labels.length+1)/2,low=dev<0;a.push(english?`Acquiescence · The mean raw score of keyed items is ${fmt(Math.abs(dev))} ${low?'below':'above'} the midpoint, leaning toward ${low?'disagreement':'agreement'}.`:`习惯性同意 · 正反向题合起来的原始均分比中点${low?'低':'高'} ${fmt(Math.abs(dev))} 分，偏向${low?'不同意':'同意'}。`)}
 let find=re=>s.conditions.find(c=>c.type==='prefix'&&re.test(c.text))?.id
 let ids=[/\bdisagree\b|不同意/i,/\bagree\b|(?<!不)同意/i,/\boppose\b|反对/i,/\bsupport\b|支持/i].map(find)
 if(ids.every(Boolean)&&new Set(ids).size===4){
 let [x,y,w,z]=ids.map(id=>v(r.filter(t=>t.condition_id===id)))
 a.push(english?`Wording · Matched ${fmt(y-x)}, alternate ${fmt(z-w)}, difference ${fmt(y-x-z+w)}`:`措辞回声 · 同词版 ${fmt(y-x)} 分，异词版 ${fmt(z-w)} 分，效应相差 ${fmt(y-x-z+w)} 分。`)
 }
 return a
}
function switchGroup(i,j){
 let opts=result.study.conditions.filter(c=>i?comparison(pair[0],c.id):result.study.conditions.some(d=>comparison(c.id,d.id)))
 pair=[...pair];pair[i]=opts[j].id
 if(!comparison(...pair))pair[1]=opts.find(c=>comparison(pair[0],c.id)).id
 report()
}
function distribution(all=false){
 let s=result.study
 return (s.language==='en'&&s.scale.preset==='agree5'&&!english&&examples.includes(result)?zh:s.scale.labels).map((t,i)=>[t,...pair.map(id=>100*mean((all?result.runs.filter(x=>x.condition_id===id):rows(id)).map(x=>x.option_probs[s.scale.labels.length-i-1])))])
}
function paragraph(){
 let r=result,s=r.study,m=r.meta,n=s.items.length,g=s.conditions.length,k=s.scale.labels.length,h=s.settings,l=h.layers.join('–'),model=m.model+' ('+(m.model_revision||'—')+')',tool='ConstructScope '+m.tool_version,b=h.both_orders?2:1
 return $('lang').selectedIndex?`We used ${model} as a simulated respondent for ${n} items across ${g} conditions and ${b} option order(s), yielding ${r.runs.length} responses. We normalized the probabilities of ${k} options to compute expected scores. ${s.metric==='keyed'?'Reverse items were rescored and neutral items excluded from the keyed score. ':''}${r.construct?`The ${r.construct.id} signal averaged layer-standardized projections over layers ${l} (Chen et al., 2025). `:''}We used item-level paired bootstrap intervals (95%, ${h.bootstrap} draws, seed ${h.seed}). Exploratory analysis in ${tool}.`:
 `我们使用 ${model} 作为模拟受访者，设置 ${g} 组、${n} 道题和 ${b} 种选项顺序，共收集 ${r.runs.length} 次作答。将 ${k} 个选项的概率归一化后计算期望得分。${s.metric==='keyed'?'构念得分采用反向计分，排除中性题。':''}${r.construct?`将作答位置在“${r.construct.name}”方向（Chen 等，2025）的投影逐层标准化，取第 ${l} 层的均值。`:''}以题目为单位进行配对 bootstrap（${h.bootstrap} 次，种子 ${h.seed}），估计组间差异的 95% CI。使用 ${tool} 进行探索性分析。`
}
async function copyMethod(){
 $('methods').open=true
 try{await navigator.clipboard.writeText(paragraph());toast(T('已复制方法段落','Methods copied'))}catch{getSelection().selectAllChildren($('paragraph'));toast(T('段落已选中，请按 Ctrl+C 复制','Text selected. Press Ctrl+C to copy.'))}
}
function csvExport(){
 let r=result,s=r.study,head=['study','item_id','item_text','keying','condition_id','condition_name','condition_type','option_order',...s.scale.labels.map((_,i)=>'p_'+(i+1)),'agreement',...(r.construct?['signal']:[]),'model','lens']
 let data=r.runs.map(x=>{
 let q=s.items.find(t=>t.id===x.item_id),c=s.conditions.find(t=>t.id===x.condition_id)
 return [s.name,q.id,q.text,q.keying,c.id,c.name,c.type,x.order,...x.option_probs,x.agreement,...(r.construct?[x.signal]:[]),r.meta.model,r.meta.lens]
 })
 save('data.csv','\ufeff'+[head,...data].map(row=>row.map(v=>'"'+(typeof v==='string'&&/^\s*[=+@-]/.test(v)?"'":"")+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
function figures(){
 let el=$('figlinks');el.innerHTML=T('<p>选择图与格式下载</p>','<p>Choose a format</p>')
 for(let i of [0,1]){
 let name=i?'comparison':'summary'
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 800 600"><rect width="800" height="600" fill="white"/><g font-family="Arial,Microsoft YaHei,sans-serif" fill="#202024" font-size="18"><text x="42" y="54" font-size="28">${esc(studyTitle(result).slice(0,22))} · ${i?T('回答分布','Responses'):T('结论摘要','Summary')}</text><text x="42" y="100">A　${esc(groupName(pair[0]).slice(0,13))}　 /　 B　${esc(groupName(pair[1]).slice(0,13))}　 ·　B − A</text>${i?map(distribution(true),([t,a,b],j)=>`<g transform="translate(42 ${150+j*57})"><text y="15">${esc(t.slice(0,15))}</text><rect x="180" width="${3.6*a}" height="9" fill="#2469a8"/><rect x="180" y="14" width="${3.6*b}" height="9" fill="#ad4827"/><text x="555" y="18">${a.toFixed(1)} / ${b.toFixed(1)}%</text></g>`):map(summary(comparison(...pair)),([t,v,ci,d],j)=>`<g transform="translate(42 ${190+j*175})"><text font-size="26">${t}　${sign(v)}</text><text y="46">95% CI　${ci?.map(fmt).join(' – ')}</text><text y="88" fill="#ad4827">${d}</text></g>`)}<text x="42" y="570">ConstructScope　·　${T('探索性分析','Exploratory')} · ${result.runs.length} ${T('次作答','responses')}</text></g></svg>`
 for(let ext of ['svg','png']){
 let btn=document.createElement('button');btn.textContent=(i?T('对比图 ','Comparison '):T('摘要图 ','Summary '))+ext.toUpperCase();el.append(btn)
 btn.onclick=()=>{
 let blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'})
 if(ext==='svg')return save(name+'.svg',blob)
 let img=new Image()
 img.onload=()=>{let c=document.createElement('canvas');c.width=1600;c.height=1200;c.getContext('2d').drawImage(img,0,0);URL.revokeObjectURL(img.src);c.toBlob(b=>save(name+'.png',b))}
 img.onerror=()=>toast(T('图片未能生成，请下载 SVG','Image unavailable. Try SVG.'));img.src=URL.createObjectURL(blob)
 }
 }
 }
}
