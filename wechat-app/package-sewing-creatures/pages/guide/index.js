const { getLanguage } = require('../../../utils/i18n')
const { findDesign, designView } = require('../../../utils/design-records')
const { getModel, pieceMask } = require('../../../utils/model-catalog')
const { fabricDimensions } = require('../../../utils/seam-allowance')
const { pieceSeams } = require('../../../utils/pattern-placement')
const { sewingArt } = require('../../../utils/art-assets')

const copy = {
  zh: {
    title: '缝纫指导', heading: '跟着步骤，把小熊缝起来', subtitle: '慢慢来，每一步都很简单。共 5 个步骤',
    titles: ['预览图纸与布料', '裁剪布片', '缝合各个部位', '填充与组装', '整理与收口'],
    descriptions: ['先确认纸样数量、布料种类和各部位的对应关系。',
      '将纸样平整放在布料上，沿边缘描画并剪下对应布片。',
      '按照头部、耳朵、身体、手脚等部位逐一缝合。',
      '将缝好的部件翻到正面，适量填充棉花，再组合身体。',
      '藏针缝合翻口，整理多余线头。'],
    tipLabel: '小提示', tips: ['先把相同部位的纸样归类摆放，避免遗漏。',
      '注意布料正反面与裁片方向，剪裁时预留缝份。',
      '缝线尽量保持均匀，转弯处放慢速度。',
      '棉花不要一次塞太多，保持小熊外形均匀。',
      '检查缝合口，藏针收口，整理线头。'],
    previous: '返回', previousImage: '上一张图片', nextImage: '下一张图片', view: '查看', modalTitle: '按照对应位置裁剪', fabric: '布料', close: '关闭',
    noFabric: '这个设计还没有可预览的布料。', chooseFabric: '选择要预览的布料',
    completionTitle: '小熊快完成啦！', completionDescription: '小熊完成啦！准备好把它带回家了吗？', finish: '完成制作，收下我的小熊',
    fabricStep: '预览图纸与布料', fabricDescription: '先确认纸样数量、布料种类和各部位的对应关系。',
    processStep: '根据步骤完成', processDescription: '参考下面的制作过程，一步步缝出你的小熊。',
    fabricHint: '点按布料，可查看它对应的小熊裁片。',
    rabbitCompletionTitle: '小兔子快完成啦！', rabbitCompletionDescription: '小兔子完成啦！准备好把它带回家了吗？', rabbitFinish: '完成制作，收下我的小兔子',
    rabbitFabricStep: '预览图纸与布料', rabbitFabricDescription: '先确认头部、身体和耳朵裁片对应的布料。',
    rabbitProcessStep: '根据步骤完成', rabbitProcessDescription: '跟着图示，完成裁剪、缝合与组装。',
    rabbitFabricHint: '点按布料，可查看它对应的小兔子裁片。',
    galleryClose: '关闭图片', galleryPrevious: '上一张', galleryNext: '下一张',
    missing: '找不到此设计，请返回设计库。', back: '返回设计库'
  },
  en: {
    title: 'Sewing Guide', heading: 'Let’s sew your bear together', subtitle: 'Take your time, one step at a time · 5 steps',
    titles: ['Review patterns and fabrics', 'Cut the fabric pieces', 'Sew the body parts', 'Stuff and assemble', 'Close the openings'],
    descriptions: ['Check the pattern pieces, fabrics and their assignments.',
      'Lay each pattern flat, trace around it and cut out the matching fabric.',
      'Sew the head, ears, body, arms and legs one by one.',
      'Turn each sewn piece right side out, add stuffing and assemble the body.',
      'Close each opening with a ladder stitch and trim loose threads.'],
    tipLabel: 'Tip', tips: ['Group the pattern pieces by body part before cutting.',
      'Check the fabric right side and pattern direction; leave a seam allowance.',
      'Keep stitches even and slow down around curves.',
      'Add stuffing gradually to keep the bear evenly shaped.',
      'Check every opening, close it neatly and secure loose threads.'],
    previous: 'Back', previousImage: 'Previous image', nextImage: 'Next image', view: 'View', modalTitle: 'Cut at the assigned positions', fabric: 'Fabric', close: 'Close',
    noFabric: 'There is no fabric to preview in this design.', chooseFabric: 'Choose a fabric to preview',
    completionTitle: 'Your bear is almost ready!', completionDescription: 'Your bear is ready! Ready to take your new friend home?', finish: 'Finish sewing · Meet my bear',
    fabricStep: 'Review patterns and fabrics', fabricDescription: 'Check the pattern pieces, fabrics and their assignments.',
    processStep: 'Follow the steps', processDescription: 'Use the photos below to sew your bear, one step at a time.',
    fabricHint: 'Tap a fabric to see its assigned bear pieces.',
    rabbitCompletionTitle: 'Your little rabbit is almost ready!', rabbitCompletionDescription: 'Your rabbit is ready! Ready to take your new friend home?', rabbitFinish: 'Finish sewing · Meet my rabbit',
    rabbitFabricStep: 'Review patterns and fabrics', rabbitFabricDescription: 'Check the fabrics assigned to the head, body and ears.',
    rabbitProcessStep: 'Follow the steps', rabbitProcessDescription: 'Follow the illustrations to cut, sew and assemble your rabbit.',
    rabbitFabricHint: 'Tap a fabric to see its assigned rabbit pieces.',
    galleryClose: 'Close image', galleryPrevious: 'Previous image', galleryNext: 'Next image',
    missing: 'This design is unavailable. Return to your designs.', back: 'Back to Designs'
  }
}

Page({
  data: { t: copy.en, language: 'en', record: null, steps: [], materials: [], showFabricPicker: false, selectedMaterial: null, selectedPieces: [], selectedSeams: [], boardWidth: 0, boardHeight: 0, error: '' },
  onLoad(options) {
    const language = getLanguage()
    const t = copy[language]
    this.id = options.id
    wx.setNavigationBarTitle({ title: t.title })
    try {
      const record = findDesign(this.id)
      if (!record) throw new Error('Missing design')
      const model = getModel(record.modelId)
      if (model.id === 'bear' || model.id === 'rabbit' || model.id === 'rabbit2' || model.id === 'cat' || model.id === 'cat2' || model.id === 'cat3' || model.id === 'elephant' || model.id === 'pocket-cat' || model.id === 'whale' || model.id === 'cushion') {
        const view = designView(record.design, record.fabrics, model.parts[language], t.fabric, model.id)
        const window = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
        this.setData({
          t, language, record, modelId: model.id, materials: view.materials, topInset: window.statusBarHeight || 0,
          guideCanvas: `/package-sewing-creatures/assets/guide-${model.id}-canvas.jpg`
        })
        return
      }
      const view = designView(record.design, record.fabrics, model.parts[language], t.fabric, model.id)
      this.progressKey = 'rebear-sewing-progress-' + record.id
      const saved = wx.getStorageSync(this.progressKey)
      this.restoreScrollTop = saved?.updatedAt === record.updatedAt && Number.isFinite(saved.scrollTop) ? Math.max(0, saved.scrollTop) : 0
      const window = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
      const topInset = window.statusBarHeight || 0
      // Leave the WeChat capsule its own top row on custom navigation pages.
      this.setData({
        t, language, record, modelId: model.id, materials: view.materials,
        topInset,
        brandText: 'MAKE YOUR ' + model.names.en.toUpperCase(),
        ...(model.id === 'cushion' ? { t: { ...t,
          heading: language === 'en' ? 'Let’s sew your cushion together' : '跟着步骤，把坐垫缝起来',
          titles: language === 'en' ? ['Review patterns and fabrics', 'Check and cut the pieces', 'Join the sides, top and bottom', 'Stuff the cushion', 'Close the turning opening']
            : ['预览图纸与布料', '确认并裁剪布片', '拼接侧围与上下面', '填充坐垫', '封闭翻口'],
          descriptions: language === 'en' ? [t.descriptions[0], t.descriptions[1], 'Sew the sides to the top and bottom, leaving a turning opening.', 'Turn right side out and add stuffing.', 'Close the opening with a ladder stitch.']
            : [t.descriptions[0], t.descriptions[1], '拼接侧围，再与上下面缝合，预留翻口。', '翻到正面，填入珍珠棉。', '用藏针法封闭翻口。']
        }} : {}),
        ...(model.id === 'rabbit' ? { t: { ...t,
          heading: language === 'en' ? 'Let’s sew your little rabbit together' : '跟着步骤，把小兔子缝起来',
          subtitle: language === 'en' ? 'Take your time, one step at a time · 5 steps' : '慢慢来，每一步都很简单。共 5 个步骤',
          completionTitle: t.rabbitCompletionTitle,
          completionDescription: t.rabbitCompletionDescription,
          finish: t.rabbitFinish,
          fabricStep: t.rabbitFabricStep,
          fabricDescription: t.rabbitFabricDescription,
          processStep: t.rabbitProcessStep,
          processDescription: t.rabbitProcessDescription,
          fabricHint: t.rabbitFabricHint,
          titles: language === 'en' ? ['Review rabbit patterns', 'Check and cut the panels', 'Sew the head, body and ears', 'Stuff each part', 'Assemble and close the opening']
            : ['预览小兔裁片与布料', '确认并裁剪布片', '缝合头部、身体与耳朵', '填充各个部位', '组装并封闭翻口'],
          descriptions: language === 'en' ? [t.descriptions[0], t.descriptions[1], 'Sew the front and back panels together, matching the ear pairs.', 'Turn each piece right side out and add stuffing.', 'Attach the ears and close all openings.']
            : [t.descriptions[0], t.descriptions[1], '头部、身体和耳朵的正反面分别对应缝合。', '翻到正面，分别填入珍珠棉。', '装好耳朵，并用藏针法封闭翻口。']
        }} : {}),
        ...(model.id === 'cat' ? { t: { ...t,
          heading: language === 'en' ? 'Let’s sew your cat together' : '跟着步骤，把小猫缝起来',
          titles: language === 'en' ? ['Review the cat patterns', 'Check and cut the panels', 'Sew the head and body', 'Stuff both pieces', 'Assemble and close the openings']
            : ['预览小猫裁片与布料', '确认并裁剪布片', '缝合头部和身体', '填充头部与身体', '组装并封闭翻口'],
          descriptions: language === 'en' ? [t.descriptions[0], t.descriptions[1], 'Sew the matching front and back panels for the head and body.', 'Turn each piece right side out and add stuffing.', 'Attach the head to the body and close the openings.']
            : [t.descriptions[0], t.descriptions[1], '头部、身体的正反面裁片分别对应缝合。', '翻到正面，分别填入珍珠棉。', '将头部与身体组装，并用藏针法封闭翻口。']
        }} : {})
      })
      const stepCopy = this.data.t
      this.setData({
        steps: stepCopy.titles.map((title, index) => ({
          number: String(index + 1).padStart(2, '0'),
          title,
          description: stepCopy.descriptions[index],
          images: [sewingArt(model.id, index)],
          imageIndex: 0,
          currentImage: sewingArt(model.id, index)
        }))
      })
    } catch (_) { this.setData({ t, language, error: t.missing }) }
  },
  onReady() {
    if (this.restoreScrollTop > 0) wx.pageScrollTo({ scrollTop: this.restoreScrollTop, duration: 0 })
  },
  onPageScroll(event) { this.scrollTop = event.scrollTop },
  onHide() {
    if (!this.progressKey || !this.data.record) return
    try { wx.setStorageSync(this.progressKey, { scrollTop: this.scrollTop || 0, updatedAt: this.data.record.updatedAt }) } catch (_) {}
  },
  showPreviousStepImage(event) { this.shiftStepImage(event, -1) },
  showNextStepImage(event) { this.shiftStepImage(event, 1) },
  shiftStepImage(event, direction) {
    const stepIndex = Number(event.currentTarget.dataset.stepIndex)
    if (!Number.isInteger(stepIndex) || !this.data.steps[stepIndex]) return
    const steps = this.data.steps.slice()
    const step = steps[stepIndex]
    if (step.images.length < 2) return
    const imageIndex = Math.max(0, Math.min(step.images.length - 1, step.imageIndex + direction))
    if (imageIndex === step.imageIndex) return
    steps[stepIndex] = { ...step, imageIndex, currentImage: step.images[imageIndex] }
    this.setData({ steps })
  },
  previewCanvasFabric() {
    if (!this.data.materials.length) {
      wx.showToast({ title: this.data.t.noFabric, icon: 'none' })
      return
    }
    if (this.data.materials.length === 1) {
      this.openMaterialAt(0)
      return
    }
    this.setData({ showFabricPicker: true })
  },
  selectCanvasFabric(event) {
    const index = Number(event.currentTarget.dataset.index)
    if (!Number.isInteger(index) || !this.data.materials[index]) return
    this.setData({ showFabricPicker: false })
    this.openMaterialAt(index)
  },
  closeFabricPicker() { this.setData({ showFabricPicker: false }) },
  openMaterial(event) {
    this.openMaterialAt(Number(event.currentTarget.dataset.index))
  },
  openMaterialAt(index) {
    const material = this.data.materials[index]
    if (!material) return
    const model = getModel(this.data.modelId)
    const dimensions = fabricDimensions(material)
    const fallbackRatio = Number(material.width) / Number(material.height)
    const ratio = dimensions ? dimensions.width / dimensions.height : (Number.isFinite(fallbackRatio) && fallbackRatio > 0 ? fallbackRatio : 1)
    const window = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    const unit = window.windowWidth / 750
    const maxWidth = window.windowWidth / unit - 2 * 38.46 - 2 * 29 - 4
    const maxHeight = Math.max(220, Math.min(610, window.windowHeight / unit - 430))
    const boardWidth = Math.max(180, Math.min(maxWidth, maxHeight * ratio))
    const boardHeight = boardWidth / ratio
    const selectedPieces = []
    const selectedSeams = []
    model.faces.forEach((ids, part) => {
      const pieces = this.data.record.design[part]?.pieces || []
      pieces.forEach(piece => {
        if (piece.fabricId !== material.id || !ids[piece.index]) return
        const placement = piece.placement
        if (!placement || !Array.isArray(placement.origin) || !Array.isArray(placement.axisX) || !Array.isArray(placement.axisY) ||
          ![...placement.origin, ...placement.axisX, ...placement.axisY].every(Number.isFinite)) return
        const xAxis = [placement.axisX[0] * boardWidth, placement.axisX[1] * boardHeight]
        const yAxis = [placement.axisY[0] * boardWidth, placement.axisY[1] * boardHeight]
        const slotName = model.pieceNames?.[this.data.language]?.[part]?.[piece.index]
        const pieceName = slotName || piece.label || String.fromCharCode(65 + piece.index)
        selectedPieces.push({
          id: part + '-' + piece.index,
          mask: pieceMask(model.id, part, piece.index),
          centerX: placement.origin[0] * boardWidth,
          centerY: placement.origin[1] * boardHeight,
          width: Math.hypot(xAxis[0], xAxis[1]),
          height: Math.hypot(yAxis[0], yAxis[1]),
          angle: Math.atan2(xAxis[1], xAxis[0]) * 180 / Math.PI,
          label: model.parts[this.data.language][part] + ' ' + pieceName
        })
        if (dimensions) pieceSeams(part, placement, dimensions, model.id, piece.index).forEach(path => selectedSeams.push(path))
      })
    })
    this.setData({ selectedMaterial: material, selectedPieces, selectedSeams, boardWidth, boardHeight }, () => this.drawMaterialSeams())
  },
  drawMaterialSeams() {
    if (!this.data.selectedMaterial) return
    this.createSelectorQuery().select('#material-seam-canvas').fields({ node: true, size: true }, result => {
      if (!result?.node || !result.width || !result.height) return
      const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
      const dpr = Math.min(info.pixelRatio || 1, 3)
      const canvas = result.node
      const width = Math.max(1, Math.round(result.width * dpr))
      const height = Math.max(1, Math.round(result.height * dpr))
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      context.setTransform(width / result.width, 0, 0, height / result.height, 0, 0)
      context.clearRect(0, 0, result.width, result.height)
      context.setLineDash([4, 3])
      context.lineJoin = 'round'
      context.strokeStyle = '#53605b'
      context.lineWidth = 1.25
      for (const path of this.data.selectedSeams) {
        if (!path.length) continue
        context.beginPath()
        path.forEach((point, index) => {
          const x = point.x * result.width
          const y = point.y * result.height
          if (index === 0) context.moveTo(x, y)
          else context.lineTo(x, y)
        })
        context.closePath()
        context.stroke()
      }
    }).exec()
  },
  closeMaterial() { this.setData({ selectedMaterial: null }) },
  finish() { wx.reLaunch({ url: '/pages/designs/index' }) },
  back() {
    const previous = getCurrentPages().slice(-2)[0]
    if (previous?.route === 'pages/design-detail/index') wx.navigateBack()
    else wx.redirectTo({ url: '/pages/design-detail/index?id=' + encodeURIComponent(this.id), fail: () => this.backToDesigns() })
  },
  backToDesigns() { wx.reLaunch({ url: '/pages/designs/index' }) },
  stop() {}
})
