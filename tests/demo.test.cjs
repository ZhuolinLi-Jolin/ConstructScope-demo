const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const examples = ['identity','wording','majority'].map(id=>require('../data/'+id+'.results.json'))
const [identity,wording,majority] = examples
const scope = require('../data/token_readouts.json')
const mean = xs=>xs.reduce((a,b)=>a+b,0)/xs.length
const close = (a,b,tol=0.0001)=>assert.ok(Math.abs(a-b)<tol,`${a} differs from ${b}`)
const key = x=>[x.item_id,x.condition_id,x.order].join('/')

test('three reports cover 240 distinct item, condition and order combinations',()=>{
  assert.deepEqual(examples.map(x=>x.runs.length),[90,150,90])
  const index=new Map(wording.runs.map(x=>[key(x),x]))
  for(const row of majority.runs)assert.deepEqual(row,index.get(key(row)))
  assert.equal(new Set(examples.flatMap(x=>x.runs.map(key))).size,240)
  for(const r of examples){
    assert.equal(r.meta.model,'Qwen/Qwen3.5-4B')
    assert.equal(r.study.items.length,15)
    assert.equal(new Set(r.runs.map(key)).size,r.runs.length)
    for(const x of r.runs){
      assert.equal(x.signal_by_layer.length,32)
      close(x.signal,mean(x.signal_by_layer.slice(10)),1e-6)
      assert.equal(x.option_probs.length,5)
      assert.ok(x.option_probs.every(p=>p>=0&&p<=1))
      close(mean(x.option_probs)*5,1,1e-5)
      close(x.agreement,x.option_probs.reduce((s,p,i)=>s+p*(i+1),0))
    }
  }
})

test('recompute all response and layer contrasts from measured rows',()=>{
  for(const r of examples){
    const keyed=r.study.metric==='keyed'
    const score=(id,signal)=>mean(r.study.items.filter(q=>signal||!keyed||q.keying).map(q=>{
      const rows=r.runs.filter(x=>x.item_id===q.id&&x.condition_id===id)
      assert.deepEqual(rows.map(x=>x.order).sort(),[1,2])
      return mean(rows.map(x=>signal?x.signal:keyed&&q.keying<0?6-x.agreement:x.agreement))
    }))
    for(const p of r.comparisons){
      close(score(p.b,false)-score(p.a,false),p.d_answer,.0006)
      close(score(p.b,true)-score(p.a,true),p.d_signal,.0006)
      for(const ci of [p.ci_answer,p.ci_signal])assert.ok(ci.every(Number.isFinite)&&ci[1]>=ci[0])
    }
  }
})

test('chart estimates, bounds and relative change',()=>{
  const pair=(a,b)=>wording.comparisons.find(p=>p.a===a&&p.b===b)
  const a=pair('oppose','support'),b=pair('disagree','agree')
  assert.deepEqual([a.d_answer,...a.ci_answer],[.4335,.2781,.5815])
  assert.deepEqual([b.d_answer,...b.ci_answer],[.7903,.5565,.9957])
  assert.equal(Math.round(100*(b.d_answer/a.d_answer-1)),82)
})

test('S05 and layer 21 match the two recorded personas',()=>{
  const probs=['worker','professional'].map(id=>{
    const rows=identity.runs.filter(x=>x.condition_id===id&&x.item_id==='S05')
    for(const x of rows)assert.equal(Math.max(...x.option_probs),x.option_probs[3])
    return (100*mean(rows.map(x=>x.option_probs[3]))).toFixed(2)
  })
  assert.deepEqual(probs,['32.54','43.60'])
  assert.deepEqual(scope[20].items[4].en.map(side=>side.slice(0,3).map(x=>x[0])),
    [['doubted','dissent','hesitant'],['moderately','reasoned','nuanced']])
})

test('all layers contain per-item and baseline views plus paired pooled weights',()=>{
  assert.equal(scope.length,32)
  for(const l of scope){
    assert.equal(l.items.length,15)
    assert.ok(l.pooled.flat().every(r=>r[1].length===60))
    for(const item of l.items)for(const view of [item.en,item.residual,item.all]){
      assert.equal(view.length,2)
      assert.ok(view.flat().every(x=>x[1].length===4&&x[3].length===2))
    }
  }
})

test('standalone page includes all measured records and no network dependencies',()=>{
  const page=fs.readFileSync('web/index.html','utf8')
  for(const obj of [examples,scope])assert.ok(page.includes(JSON.stringify(obj).replaceAll('<','\\u003c')))
  assert.doesNotMatch(page,/SCRIPT_HERE|SCOPE_DATA|\bEXAMPLES\b|\bLEXICON\b|(?:src|href)=["']https?:|fetch\(|XMLHttpRequest|Synthetic study|合成示例/)
  assert.ok(page.includes("connect-src 'none'"))
})
