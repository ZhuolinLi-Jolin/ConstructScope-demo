const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const files=fs.readdirSync('site').sort()
const page=fs.readFileSync('site/index.html','utf8')
const name=page.match(/const layerAsset="(layers-[a-f0-9]{12})"/)[1]
const read=file=>fs.readFileSync('site/'+file)

test('only reviewed demo files are published, with no external script dependencies',()=>{
 assert.deepEqual(files,['index.html','share.png',name+'.json','identity.results.json','majority.results.json','wording.results.json'].sort())
 assert.match(page,/connect-src 'self'/)
 assert.doesNotMatch(page,/<script[^>]*src=|<iframe|XMLHttpRequest|top_tokens|[-]{5}BEGIN .*PRIVATE KEY/)
 assert.ok(Buffer.byteLength(page)<450000)
 for(const id of ['identity','majority','wording']){
  const file=id+'.results.json'
  assert.deepEqual(read(file),fs.readFileSync('data/'+file))
 }
})

test('first render includes layer 21 and the deferred payload restores all other layers exactly',()=>{
 const layers=require('../data/token_readouts.json')
 const initial=JSON.parse(page.match(/const scopeData=(.*)\n/)[1])
 assert.deepEqual(initial,layers.map((l,i)=>i===20?l:null))
 const json=read(name+'.json')
 assert.deepEqual(JSON.parse(json).map((x,i)=>x||initial[i]),layers)
})
