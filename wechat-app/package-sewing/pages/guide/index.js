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
    missing: 'This design is unavailable. Return to your designs.', back: 'Back to Designs'
  }
}

const bearTutorialImages = [
  [],
  ['/package-sewing/assets/guide-pattern.jpg'],
  [
    '/package-sewing/assets/guide-sew-pieces.jpg',
    '/package-sewing/assets/guide-sew-body-detail.jpg',
    '/package-sewing/assets/guide-sew-body.jpg',
    '/package-sewing/assets/guide-sew-body-shell.jpg'
  ],
  [
    '/package-sewing/assets/guide-stuff-head.jpg',
    '/package-sewing/assets/guide-sew-body-shell.jpg',
    '/package-sewing/assets/guide-assembly-detail.jpg',
    '/package-sewing/assets/guide-assembly.jpg'
  ],
  ['/package-sewing/assets/guide-complete-bear.jpg']
]

Page({
  data: { t: copy.en, language: 'en', record: null, steps: [], materials: [], selectedMaterial: null, selectedPieces: [], selectedSeams: [], boardWidth: 0, boardHeight: 0, error: '' },
  onLoad(options) {
    const language = getLanguage()
    const t = copy[language]
    this.id = options.id
    wx.setNavigationBarTitle({ title: t.title })
    try {
      const record = findDesign(this.id)
      if (!record) throw new Error('Missing design')
      const model = getModel(record.modelId)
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
          heading: language === 'en' ? 'Let’s sew your rabbit together' : '跟着步骤，把小兔缝起来',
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
          images: model.id === 'bear'
            ? index === 0
              ? (view.materials.length ? [] : ['/assets/art/fabric-checks.jpg'])
              : bearTutorialImages[index]
            : [sewingArt(model.id, index)],
          imageIndex: 0,
          currentImage: model.id === 'bear'
            ? index === 0
              ? (view.materials.length ? '' : '/assets/art/fabric-checks.jpg')
              : bearTutorialImages[index][0]
            : sewingArt(model.id, index)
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
  openMaterial(event) {
    const material = this.data.materials[Number(event.currentTarget.dataset.index)]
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
  back() {
    const previous = getCurrentPages().slice(-2)[0]
    if (previous?.route === 'pages/design-detail/index') wx.navigateBack()
    else wx.redirectTo({ url: '/pages/design-detail/index?id=' + encodeURIComponent(this.id), fail: () => this.backToDesigns() })
  },
  backToDesigns() { wx.reLaunch({ url: '/pages/designs/index' }) },
  stop() {}
})
