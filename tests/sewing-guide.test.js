const test = require('node:test')
const assert = require('node:assert/strict')
let spec
global.Page = value => { spec = value }
require('../wechat-app/package-sewing/pages/guide/index')

test('sewing guide renders five scrolling steps, restores reading position and returns to the same design', () => {
  const writes = new Map()
  const calls = []
  const record = {id:'saved-bear',name:'My Bear',updatedAt:12,modelId:'bear',fabrics:[],design:{}}
  global.wx = {
    getStorageSync(key) { if(key==='rebear-saved-designs')return [record]; return writes.get(key) },
    setStorageSync(key,value) {writes.set(key,value)},
    setNavigationBarTitle() {}, getWindowInfo:()=>({statusBarHeight:44}),
    pageScrollTo(options) { calls.push(options.scrollTop) }, navigateBack(){calls.push('back')},
  }
  global.getCurrentPages=()=>[{route:'pages/design-detail/index'},{route:'package-sewing/pages/guide/index'}]
  const page={...spec,data:{...spec.data},setData(data){Object.assign(this.data,data)}}
  page.onLoad({id:record.id})
  assert.equal(page.data.steps.length,5)
  assert.equal(page.data.steps[0].number,'01')
  assert.equal(page.data.steps[4].number,'05')
  assert.match(page.data.steps[4].images[0],/guide-complete-bear\.jpg$/)
  assert.equal(page.data.steps[2].images.length, 4)
  assert.equal(page.data.steps[3].images.length, 4)
  page.showNextStepImage({currentTarget:{dataset:{stepIndex:'2'}}})
  assert.equal(page.data.steps[2].imageIndex,1)
  assert.equal(page.data.steps[2].currentImage,page.data.steps[2].images[1])
  page.onPageScroll({scrollTop:480})
  page.onHide()
  assert.deepEqual(writes.get('rebear-sewing-progress-saved-bear'),{scrollTop:480,updatedAt:12})
  page.onLoad({id:record.id})
  page.onReady()
  assert.deepEqual(calls,[480])
  calls.length=0
  page.back()
  assert.deepEqual(calls,['back'])
  assert.equal(record.name,'My Bear')
  record.updatedAt=13
  page.onLoad({id:record.id})
  assert.equal(page.restoreScrollTop,0)
})

test('missing saved design is shown as unavailable',()=>{
  global.wx={getStorageSync:()=>[],setNavigationBarTitle(){}}
  const page={...spec,data:{...spec.data},setData(data){Object.assign(this.data,data)}}
  page.onLoad({id:'gone'})
  assert.ok(page.data.error)
})

test('each current model loads its guide images and only bear steps 3 and 4 have image sequences', () => {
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
    assert.equal(page.data.steps.length, 5)
    const images = new Set(page.data.steps.flatMap(step => step.images))
    for (const image of images) assert.ok(fs.existsSync(path.join(__dirname, '../wechat-app', image)), image)
    if (modelId === 'bear') {
      assert.equal(page.data.steps[0].images.length, 1)
      assert.equal(page.data.steps[2].images.length, 4)
      assert.equal(page.data.steps[3].images.length, 4)
      assert.equal(page.data.steps[1].images.length, 1)
      assert.equal(page.data.steps[4].images.length, 1)
      assert.deepEqual(page.data.steps.flatMap((step, index) => step.images.length > 1 ? [index] : []), [2, 3])
      assert.equal(page.data.steps[2].currentImage, page.data.steps[2].images[0])
      assert.equal(images.size, 10)
    } else {
      assert.ok(page.data.steps.every(step => step.images.length === 1))
      assert.equal(images.size, 5, modelId + ' must not reuse its pattern for every stage')
    }
    assert.ok(fs.existsSync(path.join(__dirname, '../wechat-app', patternArt(modelId))))
  }
})

test('tutorial image arrows move only within the selected step image sequence', () => {
  const record = { id: 'arrow-bear', updatedAt: 1, modelId: 'bear', fabrics: [], design: {} }
  global.wx = {
    getStorageSync: key => key === 'rebear-saved-designs' ? [record] : undefined,
    setNavigationBarTitle() {},
    getWindowInfo: () => ({ statusBarHeight: 44 })
  }
  const page = { ...spec, data: { ...spec.data }, setData(data) { Object.assign(this.data, data) } }
  page.onLoad({ id: record.id })
  const event = { currentTarget: { dataset: { stepIndex: '2' } } }
  page.showPreviousStepImage(event)
  assert.equal(page.data.steps[2].imageIndex, 0)
  page.showNextStepImage(event)
  assert.equal(page.data.steps[2].imageIndex, 1)
  page.showNextStepImage(event)
  page.showNextStepImage(event)
  page.showNextStepImage(event)
  assert.equal(page.data.steps[2].imageIndex, 3)
  assert.equal(page.data.steps[2].currentImage, page.data.steps[2].images[3])
  assert.equal(page.data.steps[3].imageIndex, 0)
})

test('bear guide shows its saved fabric in step one without adding a carousel', () => {
  const record = {
    id: 'bear-with-fabric',
    updatedAt: 1,
    modelId: 'bear',
    fabrics: [{ id: 'fabric-1', name: '格纹', image: '/assets/art/fabric-checks.jpg', width: 10, height: 12 }],
    design: { 0: { pieces: [{ index: 0, fabricId: 'fabric-1' }] } }
  }
  global.wx = {
    getStorageSync: key => key === 'rebear-saved-designs' ? [record] : undefined,
    setNavigationBarTitle() {},
    getWindowInfo: () => ({ statusBarHeight: 44 })
  }
  const page = { ...spec, data: { ...spec.data }, setData(data) { Object.assign(this.data, data) } }
  page.onLoad({ id: record.id })
  assert.equal(page.data.materials.length, 1)
  assert.equal(page.data.materials[0].displayName, '格纹')
  assert.deepEqual(page.data.steps[0].images, [])
})
