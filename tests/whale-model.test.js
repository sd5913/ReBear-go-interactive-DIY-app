const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { getModel } = require('../wechat-app/utils/model-catalog')
const { readWhale } = require('../wechat-app/components/rebear-preview/whale-reader')
const { createBear } = require('../wechat-app/components/rebear-preview/engine')
const { pieceOutline, pieceSeams } = require('../wechat-app/utils/pattern-placement')
const app = path.join(__dirname, '../wechat-app')
const model = getModel('whale')
function buffer() { const b = fs.readFileSync(path.join(app, model.asset)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }

test('actual whale GLB preserves all 870 triangles and independently selectable UV panels', () => {
  const parts = readWhale(buffer())
  assert.equal(parts.length, 7)
  assert.equal(parts.reduce((n, p) => n + p.pos.length / 9, 0), 870)
  assert.deepEqual(new Set(parts.map(p => p.id)), new Set(model.faces.flat()))
  for (const p of parts) {
    assert.ok([...p.pos, ...p.normal, ...p.uv].every(Number.isFinite))
    assert.ok([...p.uv].every(v => v >= -1e-6 && v <= 1.000001))
    assert.equal(model.faces[p.group].includes(p.id), true)
  }
  for (const file of [model.thumbnail, model.uvAtlas, ...model.pieceMasks.flat()]) assert.ok(fs.existsSync(path.join(app, file)), file)
})

test('every whale cloth panel has a real silhouette and a one-centimetre seam boundary', () => {
  const placement = {origin:[.5,.5],axisX:[.2,0],axisY:[0,.2]}
  model.faces.forEach((ids, part) => ids.forEach((id, slot) => {
    const outline = pieceOutline(part, placement, 'whale', slot)
    assert.ok(outline.length >= 3, id)
    const seams = pieceSeams(part, placement, {width:100,height:100}, 'whale', slot)
    assert.ok(seams.length > 0, id)
    assert.ok(seams.flat().every(p => Number.isFinite(p.x) && Number.isFinite(p.y)))
    assert.ok(Math.min(...seams.flat().map(p => p.x)) < Math.min(...outline.map(p => p.x)))
  }))
})

test('whale can load and apply a fabric to all seven pieces in the real preview engine', () => {
  const textured = []
  const gl = new Proxy({drawingBufferWidth:512,drawingBufferHeight:512,NO_ERROR:0,getError:()=>0,
    createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),createTexture:()=>({}),
    getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:(_,n)=>n,
    getParameter:()=>4096,uniform1f:(n,v)=>{if(n==='uTextured')textured.push(v)}
  },{get:(o,k)=>k in o?o[k]:()=>{}})
  const preview = createBear(gl,buffer(),{modelId:'whale'})
  try {
    preview.addImage('fabric',{width:64,height:64})
    for(const id of model.faces.flat())assert.equal(preview.apply('fabric',id),true,id)
    textured.length=0;preview.render()
    assert.equal(textured.filter(Boolean).length,7)
    assert.equal(preview.parts.length,7)
  } finally {preview.dispose()}
})

test('model selector offers whale with seven pieces and opens its design page', () => {
  let page,route,selected
  global.Page = p => {page=p}
  delete require.cache[require.resolve('../wechat-app/pages/models/index')]
  require('../wechat-app/pages/models/index')
  global.wx = {getStorageSync:key=>key==='rebear-fabrics'?[{id:'cloth'}]:key==='rebear-language'?'zh':null,
    setStorageSync:(k,v)=>{selected=v},setNavigationBarTitle(){},navigateTo(options){route=options.url;options.success({eventChannel:{emit(){}}});options.complete()}}
  const p={...page,data:{...page.data},setData(v){Object.assign(this.data,v)},getOpenerEventChannel:()=>null}
  p.onLoad();assert.equal(p.data.models.find(m=>m.id==='whale').count,7)
  p.selectedIds=['cloth'];p.select({currentTarget:{dataset:{id:'whale'}}});p.start()
  assert.equal(route,'/package-design/pages/design/design?model=whale');assert.equal(selected,'whale')
})

test('both fin UV surfaces share one placement and retain their relative fabric scale', () => {
  const parts = readWhale(buffer())
  const layout = require('../wechat-app/utils/whale-layout')
  for (const side of ['left','right']) {
    const p = parts.find(p => p.id === 'whale_fin_' + side)
    assert.equal(p.pos.length / 9,85)
    const source = layout.filter(q => q.pieceId === p.id)
    assert.equal(source.length,2)
    assert.deepEqual(source[0].pieceBounds,source[1].pieceBounds)
    assert.ok(Math.abs(source[1].bounds[0] - source[0].bounds[2] - 1/1024) < 1e-6)
    const us = Array.from(p.uv).filter((_,i) => i%2===0)
    assert.ok(Math.min(...us)<1e-5 && Math.max(...us)>.99999)
  }
})

test('legacy four-panel fins migrate to one left and one right piece and need confirmation', () => {
  const { migrateModelDesign } = require('../wechat-app/utils/model-catalog')
  const original = {0:{confirmed:true,pieces:[]},3:{confirmed:true,pieces:[0,1,2,3].map(index=>({index,fabricId:'fabric-'+index}))}}
  const next = migrateModelDesign(original,'whale')
  assert.deepEqual(next[3].pieces.map(p=>[p.index,p.fabricId]),[[0,'fabric-0'],[1,'fabric-2']])
  assert.equal(next[3].confirmed,false)
  assert.equal(next[0],original[0])
  assert.equal(original[3].pieces.length,4)
  assert.deepEqual(migrateModelDesign(next,'whale'),next)
})
