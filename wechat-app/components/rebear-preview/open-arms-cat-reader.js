'use strict'
const { readPanelModel } = require('./panel-reader')
const panels = require('../../utils/open-arms-cat-layout')
function readOpenArmsCat(buffer) { return readPanelModel(buffer, panels, [.69,.66,.61]).map(p => ({...p,base:p.id.includes('eye_')?[.94,.92,.86]:p.base})) }
module.exports = { readOpenArmsCat }
