const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { getModel } = require('../wechat-app/utils/model-catalog')
const { readOpenArmsCat } = require('../wechat-app/components/rebear-preview/open-arms-cat-reader')
const { createBear } = require('../wechat-app/components/rebear-preview/engine')
const { pieceOutline, pieceSeams } = require('../wechat-app/utils/pattern-placement')
const app = path.join(__dirname, '../wechat-app')
const model = getModel('open-arms-cat')
function buffer() { const b = fs.readFileSync(path.join(app, model.asset)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }

test('actual open arms cat GLB preserves all 1832 triangles and independently selectable UV panels', () => {
  const parts = readOpenArmsCat(buffer())
  assert.equal(parts.length, 6)
  assert.equal(parts.reduce((n, p) => n + p.pos.length / 9, 0), 1832)
  assert.deepEqual(new Set(parts.map(p => p.id)), new Set(model.faces.flat()))
  for (const p of parts) {
    assert.ok([...p.pos, ...p.normal, ...p.uv].every(Number.isFinite))
    assert.ok([...p.uv].every(v => v >= -1e-6 && v <= 1.000001))
    assert.equal(model.faces[p.group].includes(p.id), true)
  }
  for (const file of [model.thumbnail, model.uvAtlas, ...model.pieceMasks.flat()]) assert.ok(fs.existsSync(path.join(app, file)), file)
})

test('every open-arms-cat cloth panel has a real silhouette and a one-centimetre seam boundary', () => {
  const placement = {origin:[.5,.5],axisX:[.2,0],axisY:[0,.2]}
  model.faces.forEach((ids, part) => ids.forEach((id, slot) => {
    const outline = pieceOutline(part, placement, 'open-arms-cat', slot)
    assert.ok(outline.length >= 3, id)
    const seams = pieceSeams(part, placement, {width:100,height:100}, 'open-arms-cat', slot)
    assert.ok(seams.length > 0, id)
    assert.ok(seams.flat().every(p => Number.isFinite(p.x) && Number.isFinite(p.y)))
    assert.ok(Math.min(...seams.flat().map(p => p.x)) < Math.min(...outline.map(p => p.x)))
  }))
})

test('open-arms-cat can load and apply a fabric to all six panels in the real preview engine', () => {
  const textured = []
  const gl = new Proxy({drawingBufferWidth:56,drawingBufferHeight:56,NO_ERROR:0,getError:()=>0,
    createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),createTexture:()=>({}),
    getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:(_,n)=>n,
    getParameter:()=>4096,uniform1f:(n,v)=>{if(n==='uTextured')textured.push(v)}
  },{get:(o,k)=>k in o?o[k]:()=>{}})
  const preview = createBear(gl,buffer(),{modelId:'open-arms-cat'})
  try {
    preview.addImage('fabric',{width:64,height:64})
    for(const id of model.faces.flat())assert.equal(preview.apply('fabric',id),true,id)
    textured.length=0;preview.render()
    assert.equal(textured.filter(Boolean).length,6)
    assert.equal(preview.parts.length,6)
  } finally {preview.dispose()}
})

test('model selector offers the open arms cat with six pieces and opens its design page', () => {
  let page,route,selected
  global.Page = p => {page=p}
  delete require.cache[require.resolve('../wechat-app/pages/models/index')]
  require('../wechat-app/pages/models/index')
  global.wx = {getStorageSync:key=>key==='rebear-fabrics'?[{id:'cloth'}]:key==='rebear-language'?'zh':null,
    setStorageSync:(k,v)=>{selected=v},setNavigationBarTitle(){},navigateTo(options){route=options.url;options.success({eventChannel:{emit(){}}});options.complete()}}
  const p={...page,data:{...page.data},setData(v){Object.assign(this.data,v)},getOpenerEventChannel:()=>null}
  p.onLoad();assert.equal(p.data.models.find(m=>m.id==='open-arms-cat').name,'张手小猫');assert.equal(p.data.models.find(m=>m.id==='open-arms-cat').count,6)
  p.selectedIds=['cloth'];p.select({currentTarget:{dataset:{id:'open-arms-cat'}}});p.start()
  assert.equal(route,'/package-design/pages/design/design?model=open-arms-cat');assert.equal(selected,'open-arms-cat')
})
