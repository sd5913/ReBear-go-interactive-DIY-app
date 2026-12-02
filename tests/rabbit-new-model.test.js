const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { getModel } = require('../wechat-app/utils/model-catalog')
const { readNewRabbit } = require('../wechat-app/components/rebear-preview/rabbit-new-reader')
const { createBear } = require('../wechat-app/components/rebear-preview/engine')
const { pieceOutline, pieceSeams } = require('../wechat-app/utils/pattern-placement')
const app = path.join(__dirname, '../wechat-app')
const model = getModel('rabbit-new')
function buffer() { const b = fs.readFileSync(path.join(app, model.asset)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }

test('actual lounging cat GLB preserves all 1677 triangles and independently selectable UV panels', () => {
  const parts = readNewRabbit(buffer())
  assert.equal(parts.length, 12)
  assert.equal(parts.reduce((n, p) => n + p.pos.length / 9, 0), 1677)
  assert.deepEqual(new Set(parts.map(p => p.id)), new Set(model.faces.flat()))
  for (const p of parts) {
    assert.ok([...p.pos, ...p.normal, ...p.uv].every(Number.isFinite))
    assert.ok([...p.uv].every(v => v >= -1e-6 && v <= 1.000001))
    assert.equal(model.faces[p.group].includes(p.id), true)
  }
  for (const file of [model.thumbnail, model.uvAtlas, ...model.pieceMasks.flat()]) assert.ok(fs.existsSync(path.join(app, file)), file)
})

test('every rabbit-new cloth panel has a real silhouette and a one-centimetre seam boundary', () => {
  const placement = {origin:[.5,.5],axisX:[.2,0],axisY:[0,.2]}
  model.faces.forEach((ids, part) => ids.forEach((id, slot) => {
    const outline = pieceOutline(part, placement, 'rabbit-new', slot)
    assert.ok(outline.length >= 3, id)
    const seams = pieceSeams(part, placement, {width:100,height:100}, 'rabbit-new', slot)
    assert.ok(seams.length > 0, id)
    assert.ok(seams.flat().every(p => Number.isFinite(p.x) && Number.isFinite(p.y)))
    assert.ok(Math.min(...seams.flat().map(p => p.x)) < Math.min(...outline.map(p => p.x)))
  }))
})

test('rabbit-new can load and apply a fabric to all twelve panels in the real preview engine', () => {
  const textured = []
  const gl = new Proxy({drawingBufferWidth:512,drawingBufferHeight:512,NO_ERROR:0,getError:()=>0,
    createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),createTexture:()=>({}),
    getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:(_,n)=>n,
    getParameter:()=>4096,uniform1f:(n,v)=>{if(n==='uTextured')textured.push(v)}
  },{get:(o,k)=>k in o?o[k]:()=>{}})
  const preview = createBear(gl,buffer(),{modelId:'rabbit-new'})
  try {
    preview.addImage('fabric',{width:64,height:64})
    for(const id of model.faces.flat())assert.equal(preview.apply('fabric',id),true,id)
    textured.length=0;preview.render()
    assert.equal(textured.filter(Boolean).length,12)
    assert.equal(preview.parts.length,12)
  } finally {preview.dispose()}
})

test('model selector offers the lounging cat with twelve pieces and opens its design page', () => {
  let page,route,selected
  global.Page = p => {page=p}
  delete require.cache[require.resolve('../wechat-app/pages/models/index')]
  require('../wechat-app/pages/models/index')
  global.wx = {getStorageSync:key=>key==='rebear-fabrics'?[{id:'cloth'}]:key==='rebear-language'?'zh':null,
    setStorageSync:(k,v)=>{selected=v},setNavigationBarTitle(){},navigateTo(options){route=options.url;options.success({eventChannel:{emit(){}}});options.complete()}}
  const p={...page,data:{...page.data},setData(v){Object.assign(this.data,v)},getOpenerEventChannel:()=>null}
  p.onLoad();assert.equal(p.data.models.find(m=>m.id==='rabbit-new').name,'趴趴猫');assert.equal(p.data.models.find(m=>m.id==='rabbit-new').count,12)
  p.selectedIds=['cloth'];p.select({currentTarget:{dataset:{id:'rabbit-new'}}});p.start()
  assert.equal(route,'/package-design/pages/design/design?model=rabbit-new');assert.equal(selected,'rabbit-new')
})

test('lounging cat preview uses fifteen percent more breathing room and still supports picking', () => {
  const scales=[]
  const gl=new Proxy({drawingBufferWidth:512,drawingBufferHeight:512,NO_ERROR:0,getError:()=>0,
    createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),createTexture:()=>({}),
    getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:(_,n)=>n,
    getParameter:()=>4096,uniform4fv:(n,v)=>{if(n==='uScale')scales.push(v)}
  },{get:(o,k)=>k in o?o[k]:()=>{}})
  const parts=readNewRabbit(buffer())
  const extents=[0,1].map(axis=>{
    const values=parts.flatMap(p=>Array.from(p.pos).filter((_,i)=>i%3===axis))
    return Math.max(...values)-Math.min(...values)
  })
  const preview=createBear(gl,buffer(),{modelId:'rabbit-new'})
  try {
    preview.render()
    const actualFit=Math.max(...extents.map((span,i)=>span*scales.at(-1)[i]/2))
    assert.ok(Math.abs(actualFit-.86*.85)<1e-6)
    let target
    for(let v=.15;v<.9&&!target;v+=.05)for(let u=.15;u<.9&&!target;u+=.05)target=preview.pick(u,v)
    assert.ok(target,'the reduced preview remains selectable')
  } finally {preview.dispose()}
})
