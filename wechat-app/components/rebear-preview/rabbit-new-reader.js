'use strict'
const { readPanelModel } = require('./panel-reader')
const panels = require('../../utils/rabbit-new-layout')
function readNewRabbit(buffer) { return readPanelModel(buffer, panels, [.87,.76,.76]) }
module.exports = { readNewRabbit }
