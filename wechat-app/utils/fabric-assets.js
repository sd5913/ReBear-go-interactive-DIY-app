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

module.exports = { SAMPLE_STRIPES_IMAGE, resolveFabricImage, normalizeFabrics }
