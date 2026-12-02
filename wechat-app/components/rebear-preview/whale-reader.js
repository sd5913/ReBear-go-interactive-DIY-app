'use strict'
const { readPanelModel } = require('./panel-reader')
const panels = require('../../utils/whale-layout')
function readWhale(buffer) {
  const pieces = new Map()
  for (const panel of readPanelModel(buffer, panels)) {
    const id = panel.pieceId
    const existing = pieces.get(id)
    if (existing) {
      for (const key of ['pos', 'normal', 'uv']) existing[key] = new Float32Array([...existing[key], ...panel[key]])
    } else pieces.set(id, { ...panel, id, label: id === 'whale_fin_left' ? '左胸鳍' : id === 'whale_fin_right' ? '右胸鳍' : panel.label })
  }
  return [...pieces.values()]
}
module.exports = { readWhale }
