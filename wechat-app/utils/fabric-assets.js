const SAMPLE_STRIPES_IMAGE = '/assets/art/fabric-stripes.jpg'

function resolveFabricImage(image) {
  return image === '/assets/sample-stripes.png' || image === 'assets/sample-stripes.png'
    ? SAMPLE_STRIPES_IMAGE : image
}

// Repair only known bundled paths. IDs, measurements, placements and user photos
// must survive an artwork update, including edited samples saved to wxfile://.
function normalizeFabrics(fabrics) {
  let changed = false
  const normalized = fabrics.map(fabric => {
    const image = resolveFabricImage(fabric.image)
    const original = resolveFabricImage(fabric.original)
    if (image === fabric.image && original === fabric.original) return fabric
    changed = true
    return { ...fabric, image, ...(original !== fabric.original ? { original } : {}) }
  })
  return changed ? normalized : fabrics
}

function isDataUri(value) {
  return typeof value === 'string' && /^data:image\//i.test(value)
}

function persistImage(image, cache) {
  const resolved = resolveFabricImage(image)
  if (!isDataUri(resolved)) return Promise.resolve(resolved)
  if (cache.has(resolved)) return Promise.resolve(cache.get(resolved))

  const match = /^data:(image\/[a-z0-9.+-]+);base64,([\s\S]+)$/i.exec(resolved)
  if (!match) return Promise.reject(new Error('Invalid fabric image data'))
  const extension = match[1].split('/')[1].toLowerCase().replace('jpeg', 'jpg')
  const root = wx.env && wx.env.USER_DATA_PATH
  const fs = wx.getFileSystemManager && wx.getFileSystemManager()
  if (!root || !fs || typeof fs.writeFile !== 'function') {
    return Promise.reject(new Error('Persistent file storage is unavailable'))
  }

  const filePath = root + '/rebear-fabric-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9) + '.' + extension
  const saved = new Promise((resolve, reject) => fs.writeFile({
    filePath,
    data: match[2],
    encoding: 'base64',
    success: () => resolve(filePath),
    fail: reject
  }))
  cache.set(resolved, saved)
  return saved
}

async function persistFabricImages(fabrics, cache = new Map()) {
  if (!Array.isArray(fabrics)) return fabrics
  let changed = false
  const persisted = await Promise.all(fabrics.map(async fabric => {
    if (!fabric || typeof fabric !== 'object') return fabric
    const [image, original] = await Promise.all([
      persistImage(fabric.image, cache),
      persistImage(fabric.original, cache)
    ])
    if (image === fabric.image && original === fabric.original) return fabric
    changed = true
    return { ...fabric, image, ...(original !== fabric.original ? { original } : {}) }
  }))
  return changed ? persisted : fabrics
}

// Convert legacy inline photos before saving a library or design record. One cache
// keeps the same image shared by the fabric library and its saved designs on disk.
async function migrateStoredFabricImages(extraFabrics = []) {
  const cache = new Map()
  let library = []
  let designs = []
  try {
    const stored = wx.getStorageSync('rebear-fabrics')
    library = Array.isArray(stored) ? stored : []
    const saved = wx.getStorageSync('rebear-saved-designs')
    designs = Array.isArray(saved) ? saved : []
  } catch (error) {
    throw error
  }

  const [persistedLibrary, persistedDesigns, persistedExtra] = await Promise.all([
    persistFabricImages(library, cache),
    Promise.all(designs.map(async record => {
      if (!record || !Array.isArray(record.fabrics)) {
        if (!record || !isDataUri(record.thumbnail)) return record
        return { ...record, thumbnail: await persistImage(record.thumbnail, cache) }
      }
      const [fabrics, thumbnail] = await Promise.all([
        persistFabricImages(record.fabrics, cache),
        persistImage(record.thumbnail, cache)
      ])
      if (fabrics === record.fabrics && thumbnail === record.thumbnail) return record
      return { ...record, fabrics, thumbnail }
    })),
    persistFabricImages(extraFabrics, cache)
  ])

  // Write the potentially largest record key first, after its inline images have
  // been externalized into USER_DATA_PATH files.
  if (persistedDesigns.some((record, index) => record !== designs[index])) {
    wx.setStorageSync('rebear-saved-designs', persistedDesigns)
  }
  if (persistedLibrary !== library) wx.setStorageSync('rebear-fabrics', persistedLibrary)

  return { fabrics: persistedLibrary, designs: persistedDesigns, extraFabrics: persistedExtra }
}

module.exports = {
  SAMPLE_STRIPES_IMAGE,
  resolveFabricImage,
  normalizeFabrics,
  persistFabricImages,
  migrateStoredFabricImages
}
