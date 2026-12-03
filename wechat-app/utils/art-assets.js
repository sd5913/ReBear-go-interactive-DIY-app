// UI illustrations stay separate from model geometry, UVs and saved previews.
const modelIds = ['bear', 'cushion', 'rabbit', 'rabbit2', 'cat']
const stages = ['pattern', 'cut', 'sew', 'stuff', 'assemble']
function artModelId(modelId) {
  if (modelId === 'rabbit2') return 'rabbit'
  if (modelId === 'cat2') return 'cat'
  if (modelId === 'pocket-cat') return 'cat'
  if (modelId === 'elephant') return 'bear'
  if (modelId === 'cat3') return 'cat'
  if (modelId === 'whale') return 'bear'
  return modelId
}
function patternArt(modelId) {
  const artId = artModelId(modelId)
  return '/assets/art/' + (modelIds.includes(artId) ? artId : 'bear') + '-pattern.png'
}
function sewingArt(modelId, step) {
  const artId = artModelId(modelId)
  const prefix = modelIds.includes(artId) && artId !== 'bear' ? artId + '-' : ''
  return '/package-sewing/assets/' + prefix + (stages[step] || stages[0]) + '.png'
}
module.exports = { patternArt, sewingArt }
