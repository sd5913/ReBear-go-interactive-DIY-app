const test = require('node:test')
const assert = require('node:assert/strict')
let spec
global.Page = value => { spec = value }
require('../wechat-app/package-sewing/pages/guide/index')

test('cushion canvas guide returns to the same design and finishes back at the design library', () => {
  const calls = []
  const record = {id:'saved-cushion',name:'My Cushion',updatedAt:12,modelId:'cushion',fabrics:[],design:{}}
  global.wx = {
    getStorageSync(key) { if(key==='rebear-saved-designs')return [record] },
    setNavigationBarTitle() {}, getWindowInfo:()=>({statusBarHeight:44}),
    navigateBack(){calls.push('back')},
    reLaunch(options) { calls.push(options.url) },
  }
  global.getCurrentPages=()=>[{route:'pages/design-detail/index'},{route:'package-sewing/pages/guide/index'}]
  const page={...spec,data:{...spec.data},setData(data){Object.assign(this.data,data)}}
  page.onLoad({id:record.id})
  assert.equal(page.data.guideCanvas, '/package-sewing/assets/guide-cushion-canvas.png')
  assert.equal(page.data.steps.length,0)
  page.back()
  assert.deepEqual(calls,['back'])
  calls.length=0
  page.finish()
  assert.deepEqual(calls,['/pages/designs/index'])
  assert.equal(record.name,'My Cushion')
})

test('missing saved design is shown as unavailable',()=>{
  global.wx={getStorageSync:()=>[],setNavigationBarTitle(){}}
  const page={...spec,data:{...spec.data},setData(data){Object.assign(this.data,data)}}
  page.onLoad({id:'gone'})
  assert.ok(page.data.error)
})

test('bear, rabbit, cat and cushion use their supplied Figma pages, and other models retain step guides', () => {
  const fs = require('node:fs')
  const path = require('node:path')
  const { patternArt } = require('../wechat-app/utils/art-assets')
  for (const modelId of ['bear', 'cushion', 'rabbit', 'cat']) {
    const writes = new Map()
    const record = { id: 'art-' + modelId, updatedAt: 1, modelId, fabrics: [], design: {} }
    global.wx = {
      getStorageSync(key) { return key === 'rebear-saved-designs' ? [record] : writes.get(key) },
      setStorageSync(key, value) { writes.set(key, value) },
      setNavigationBarTitle() {}, getWindowInfo: () => ({ statusBarHeight: 44 }), pageScrollTo() {}
    }
    const page = { ...spec, data: { ...spec.data }, setData(data) { Object.assign(this.data, data) } }
    page.onLoad({ id: record.id })
    if (modelId === 'bear' || modelId === 'rabbit' || modelId === 'cat' || modelId === 'cushion') {
      assert.equal(page.data.guideCanvas, `/package-sewing/assets/guide-${modelId}-canvas.png`)
      assert.equal(page.data.steps.length, 0)
      assert.ok(fs.existsSync(path.join(__dirname, '../wechat-app', page.data.guideCanvas)))
      continue
    }
    assert.equal(page.data.steps.length, 5)
    const images = new Set(page.data.steps.flatMap(step => step.images))
    for (const image of images) assert.ok(fs.existsSync(path.join(__dirname, '../wechat-app', image)), image)
    assert.ok(page.data.steps.every(step => step.images.length === 1))
    assert.equal(images.size, 5, modelId + ' must not reuse its pattern for every stage')
    assert.ok(fs.existsSync(path.join(__dirname, '../wechat-app', patternArt(modelId))))
  }
})

test('bear Figma page shows the saved fabric and opens its cutting preview', () => {
  const record = {
    id: 'bear-with-fabric',
    updatedAt: 1,
    modelId: 'bear',
    fabrics: [{ id: 'fabric-1', name: '格纹', image: '/assets/art/fabric-checks.jpg', width: 10, height: 12 }],
    design: { 0: { pieces: [{
      index: 0,
      fabricId: 'fabric-1',
      placement: { origin: [0.5, 0.5], axisX: [0.25, 0], axisY: [0, 0.25] }
    }] } }
  }
  global.wx = {
    getStorageSync: key => key === 'rebear-saved-designs' ? [record] : undefined,
    setNavigationBarTitle() {},
    getWindowInfo: () => ({ statusBarHeight: 44, windowWidth: 375, windowHeight: 812 })
  }
  const page = { ...spec, data: { ...spec.data }, setData(data) { Object.assign(this.data, data) } }
  page.onLoad({ id: record.id })
  assert.equal(page.data.guideCanvas, '/package-sewing/assets/guide-bear-canvas.png')
  assert.equal(page.data.materials.length, 1)
  assert.equal(page.data.materials[0].displayName, '格纹')
  assert.equal(page.data.steps.length, 0)
  page.previewCanvasFabric()
  assert.equal(page.data.selectedMaterial.id, 'fabric-1')
  assert.equal(page.data.selectedPieces.length, 1)
})

test('rabbit guide uses the supplied Figma page and loads saved fabrics for preview', () => {
  const record = {
    id: 'rabbit-with-fabric',
    updatedAt: 1,
    modelId: 'rabbit',
    fabrics: [{ id: 'fabric-1', name: '藍白條紋', image: '/assets/art/fabric-stripes.jpg', width: 18, height: 24 }],
    design: { 0: { pieces: [{
      index: 0,
      fabricId: 'fabric-1',
      placement: { origin: [0.5, 0.5], axisX: [0.25, 0], axisY: [0, 0.25] }
    }] } }
  }
  global.wx = {
    getStorageSync: key => key === 'rebear-saved-designs' ? [record] : undefined,
    setNavigationBarTitle() {},
    getWindowInfo: () => ({ statusBarHeight: 44, windowWidth: 375, windowHeight: 812 })
  }
  const page = { ...spec, data: { ...spec.data }, setData(data) { Object.assign(this.data, data) } }
  page.onLoad({ id: record.id })
  assert.equal(page.data.guideCanvas, '/package-sewing/assets/guide-rabbit-canvas.png')
  assert.equal(page.data.materials.length, 1)
  assert.equal(page.data.steps.length, 0)
  page.previewCanvasFabric()
  assert.equal(page.data.selectedMaterial.id, 'fabric-1')
  assert.equal(page.data.selectedPieces.length, 1)
  assert.equal(page.data.showFabricPicker, false)
})

test('cat guide uses the supplied Figma page and opens its saved fabric preview', () => {
  const record = {
    id: 'cat-with-fabric',
    updatedAt: 1,
    modelId: 'cat',
    fabrics: [{ id: 'fabric-1', name: '格纹', image: '/assets/art/fabric-checks.jpg', width: 18, height: 24 }],
    design: { 0: { pieces: [{
      index: 0,
      fabricId: 'fabric-1',
      placement: { origin: [0.5, 0.5], axisX: [0.25, 0], axisY: [0, 0.25] }
    }] } }
  }
  global.wx = {
    getStorageSync: key => key === 'rebear-saved-designs' ? [record] : undefined,
    setNavigationBarTitle() {},
    getWindowInfo: () => ({ statusBarHeight: 44, windowWidth: 375, windowHeight: 812 })
  }
  const page = { ...spec, data: { ...spec.data }, setData(data) { Object.assign(this.data, data) } }
  page.onLoad({ id: record.id })
  assert.equal(page.data.guideCanvas, '/package-sewing/assets/guide-cat-canvas.png')
  assert.equal(page.data.materials.length, 1)
  assert.equal(page.data.steps.length, 0)
  page.previewCanvasFabric()
  assert.equal(page.data.selectedMaterial.id, 'fabric-1')
  assert.equal(page.data.selectedPieces.length, 1)
})

test('cushion guide uses the supplied Figma page and opens its saved fabric preview', () => {
  const record = {
    id: 'cushion-with-fabric',
    updatedAt: 1,
    modelId: 'cushion',
    fabrics: [{ id: 'fabric-1', name: '格纹', image: '/assets/art/fabric-checks.jpg', width: 18, height: 24 }],
    design: { 0: { pieces: [{
      index: 0,
      fabricId: 'fabric-1',
      placement: { origin: [0.5, 0.5], axisX: [0.25, 0], axisY: [0, 0.25] }
    }] } }
  }
  global.wx = {
    getStorageSync: key => key === 'rebear-saved-designs' ? [record] : undefined,
    setNavigationBarTitle() {},
    getWindowInfo: () => ({ statusBarHeight: 44, windowWidth: 375, windowHeight: 812 })
  }
  const page = { ...spec, data: { ...spec.data }, setData(data) { Object.assign(this.data, data) } }
  page.onLoad({ id: record.id })
  assert.equal(page.data.guideCanvas, '/package-sewing/assets/guide-cushion-canvas.png')
  assert.equal(page.data.materials.length, 1)
  assert.equal(page.data.steps.length, 0)
  page.previewCanvasFabric()
  assert.equal(page.data.selectedMaterial.id, 'fabric-1')
  assert.equal(page.data.selectedPieces.length, 1)
})

test('rabbit canvas fabric tap offers a selector for multiple used fabrics', () => {
  const record = {
    id: 'rabbit-multiple-fabrics',
    updatedAt: 1,
    modelId: 'rabbit',
    fabrics: [
      { id: 'fabric-1', name: '条纹', image: '/assets/art/fabric-stripes.jpg', width: 18, height: 24 },
      { id: 'fabric-2', name: '格纹', image: '/assets/art/fabric-checks.jpg', width: 20, height: 20 }
    ],
    design: {
      0: { pieces: [{ index: 0, fabricId: 'fabric-1' }] },
      1: { pieces: [{ index: 0, fabricId: 'fabric-2' }] }
    }
  }
  global.wx = {
    getStorageSync: key => key === 'rebear-saved-designs' ? [record] : undefined,
    setNavigationBarTitle() {},
    getWindowInfo: () => ({ statusBarHeight: 44 })
  }
  const page = { ...spec, data: { ...spec.data }, setData(data) { Object.assign(this.data, data) } }
  page.onLoad({ id: record.id })
  assert.equal(page.data.materials.length, 2)
  page.previewCanvasFabric()
  assert.equal(page.data.showFabricPicker, true)
  page.selectCanvasFabric({ currentTarget: { dataset: { index: '1' } } })
  assert.equal(page.data.showFabricPicker, false)
  assert.equal(page.data.selectedMaterial.id, 'fabric-2')
})
