const copy = require('../../utils/design-copy')
const { getLanguage } = require('../../utils/i18n')
const { findDesign, designView, displayDate } = require('../../utils/design-records')
const { getModel } = require('../../utils/model-catalog')

Page({
  data: { t: copy.en, language: 'en', record: null, rows: [], materials: [], assignments: {}, error: '' },
  onLoad(options) { this.id = options.id },
  onShow() {
    const language = getLanguage()
    const t = copy[language]
    wx.setNavigationBarTitle({ title: t.detail })
    try {
      const record = findDesign(this.id)
      if (!record) throw new Error('Missing record')
      const model = getModel(record.modelId)
      this.setData({ t, language, record, modelId: model.id, modelName: model.names[language], date: displayDate(record.updatedAt), ...designView(record.design, record.fabrics, model.parts[language], t.fabric, model.id), error: '' })
    } catch (_) { this.setData({ t, language, record: null, error: t.missing }) }
  },
  guide() {
    const record = findDesign(this.id)
    if (!record) {
      wx.showToast({ title: this.data.t.missing, icon: 'none' })
      return
    }
    const roots = {
      bear: 'package-sewing',
      rabbit: 'package-sewing-rabbits', rabbit2: 'package-sewing-rabbits',
      cat: 'package-sewing-cats', cat2: 'package-sewing-cats', cat3: 'package-sewing-cats',
      cushion: 'package-sewing-home', elephant: 'package-sewing-home',
      'pocket-cat': 'package-sewing-creatures', whale: 'package-sewing-creatures'
    }
    const root = roots[getModel(record.modelId).id] || 'package-sewing'
    wx.navigateTo({ url: `/${root}/pages/guide/index?id=` + encodeURIComponent(this.id) })
  },
  back() { wx.reLaunch({ url: '/pages/designs/index' }) },
  stop() {}
})
