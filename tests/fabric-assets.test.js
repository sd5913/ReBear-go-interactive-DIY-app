const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const app = path.join(__dirname, '../wechat-app')
const legacyImage = '/assets/sample-stripes.png'
const currentImage = '/assets/art/fabric-stripes.jpg'

let librarySpec, previewSpec
global.Page = spec => { librarySpec = spec }
require('../wechat-app/pages/fabric/fabric')
global.Component = spec => { previewSpec = spec }
require('../wechat-app/components/rebear-preview/index')

test('opening the existing library repairs the legacy sample without losing measurements or custom photos', () => {
  const sample = { id: 'sample-stripes', image: legacyImage, original: legacyImage,
    width: 38, height: 42, region: { x: 8, y: 12 }, selectionSize: 60, name: 'My sample' }
  const custom = { id: 'photo', image: 'wxfile://usr/cloth.png', width: 20, height: 30 }
  const storage = new Map([['rebear-fabrics', [sample, custom]]])
  global.wx = { getStorageSync: key => storage.get(key), setStorageSync: (key, value) => storage.set(key, value), setNavigationBarTitle() {} }
  const page = { ...librarySpec, data: structuredClone(librarySpec.data), setData(value) { Object.assign(this.data, value) } }
  page.onLoad({ sample: '1' })
  const repaired = storage.get('rebear-fabrics')
  assert.equal(page.data.items.length, 2, 'trying the sample again must not create a duplicate')
  assert.deepEqual(repaired[0], { ...sample, image: currentImage, original: currentImage })
  assert.deepEqual(repaired[1], custom)
  assert.equal(page.data.items[0].image, currentImage)
})

test('saved design fabric snapshots also resolve the legacy image without changing the saved design', () => {
  const { findDesign } = require('../wechat-app/utils/design-records')
  const record = { id: 'saved', name: 'Old design', createdAt: 1, updatedAt: 2,
    design: { 0: { confirmed: true, pieces: [{ index: 0, fabricId: 'sample-stripes', x: 12, y: 20 }] } },
    fabrics: [{ id: 'sample-stripes', image: legacyImage, width: 38, height: 42 }] }
  global.wx = { getStorageSync: () => [record] }
  const reopened = findDesign('saved')
  assert.deepEqual(reopened, { ...record, fabrics: [{ ...record.fabrics[0], image: currentImage }] })
  assert.equal(record.fabrics[0].image, legacyImage, 'reading must not mutate the stored snapshot in place')
})

test('an edited sample keeps its custom crop and repairing its source is idempotent', () => {
  const { normalizeFabrics } = require('../wechat-app/utils/fabric-assets')
  const edited = { id: 'sample-stripes', image: 'wxfile://usr/my-crop.png', original: legacyImage,
    width: 12, height: 15, region: { x: 5, y: 9 }, selectionSize: 35 }
  const repaired = normalizeFabrics([edited])
  assert.deepEqual(repaired[0], { ...edited, original: currentImage })
  assert.equal(normalizeFabrics(repaired), repaired)
})

test('the original sample URL remains a real packaged PNG for older cached references', () => {
  const bytes = fs.readFileSync(path.join(app, legacyImage))
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  for (const configFile of ['project.config.json', 'wechat-app/project.config.json']) {
    const config = require(path.join(__dirname, '..', configFile))
    assert.ok(!config.packOptions.ignore.some(rule => rule.value === legacyImage.slice(1)))
  }
})

test('a legacy sample loads into the real renderer and textures a model during drag and after assignment', async () => {
  const { createBear } = require('../wechat-app/components/rebear-preview/engine')
  const { getModel } = require('../wechat-app/utils/model-catalog')
  const textured = [], uploads = [], pending = [], events = []
  const gl = new Proxy({ drawingBufferWidth: 2, drawingBufferHeight: 2, NO_ERROR: 0,
    createShader: () => ({}), createProgram: () => ({}), createBuffer: () => ({}), createTexture: () => ({}),
    getShaderParameter: () => true, getProgramParameter: () => true,
    getAttribLocation: () => 0, getUniformLocation: (_, name) => name, getParameter: () => 4096, getError: () => 0,
    texImage2D(...args) { if (args.length === 6) uploads.push(args[5]) },
    uniform1f(name, value) { if (name === 'uTextured') textured.push(value) }
  }, { get: (target, key) => key in target ? target[key] : () => {} })
  const model = getModel('bear'), file = fs.readFileSync(path.join(app, model.asset))
  const bear = createBear(gl, file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength))
  const c = { ...previewSpec.methods, alive: true, bear, textures: new Map(),
    data: { fabrics: [{ id: 'sample-stripes', image: legacyImage }], assignments: {}, textureError: false },
    setData(value) { Object.assign(this.data, value) },
    triggerEvent(name, detail) { events.push({ name, detail }) },
    canvas: { createImage() {
      const image = { width: 720, height: 720,
        set src(value) { this.path = value; pending.push(() => fs.existsSync(path.join(app, value)) ? this.onload() : this.onerror()) } }
      return image
    } }
  }
  try {
    c.syncFabrics()
    pending.splice(0).forEach(load => load())
    await Promise.all([...c.textures.values()].map(entry => entry.loaded))
    assert.equal(c.data.textureError, false)
    assert.equal(uploads.length, 1)
    assert.equal(uploads[0].path, currentImage)
    let hit
    for (let v = .2; v < .9 && !hit; v += .025) if (bear.pick(.5, v)) hit = { u: .5, v, part: bear.pick(.5, v) }
    assert.ok(hit)
    c.dropRect = { left: 0, top: 0, width: 390, height: 500 }
    textured.length = 0
    c.dragFabric('sample-stripes', hit.u * 390, hit.v * 500)
    assert.ok(textured.includes(1), 'hovering must render the uploaded pattern')
    c.dragFabric('sample-stripes', hit.u * 390, hit.v * 500, true)
    assert.deepEqual(events.at(-1), { name: 'assign', detail: { partId: hit.part, fabricId: 'sample-stripes' } })
    c.data.assignments = { [hit.part]: { fabricId: 'sample-stripes' } }
    textured.length = 0
    c.drawFabrics()
    assert.ok(textured.includes(1), 'the committed part must keep the pattern')
    assert.equal(bear.getAssignments()[hit.part].fabricId, 'sample-stripes')
  } finally { bear.dispose() }
})
