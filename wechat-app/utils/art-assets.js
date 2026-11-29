// UI illustrations stay separate from model geometry, UVs and saved previews.
const modelIds = ['bear', 'cushion', 'rabbit', 'cat']
const stages = ['pattern', 'cut', 'sew', 'stuff', 'assemble']
function patternArt(modelId) {
  return '/assets/art/' + (modelIds.includes(modelId) ? modelId : 'bear') + '-pattern.png'
}
function sewingArt(modelId, step) {
  const prefix = modelIds.includes(modelId) && modelId !== 'bear' ? modelId + '-' : ''
  return '/package-sewing/assets/' + prefix + (stages[step] || stages[0]) + '.png'
}
module.exports = { patternArt, sewingArt }
