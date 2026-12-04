Component({
  properties: { active: String, language: { type: String, value: 'zh' } },
  data: {
    labels: { zh: ['首页', '布料库', '设计稿'], en: ['Home', 'Fabrics', 'Designs'] },
    items: [
      { id: 'home', icon: '/assets/art/icon-home.png' },
      { id: 'fabric', icon: '/assets/art/icon-fabric.png' },
      { id: 'designs', icon: '/assets/art/icon-design.png' }
    ]
  },
  methods: {
    navigate(event) {
      const destination = event.currentTarget.dataset.id
      if (destination === this.data.active) return
      const routes = { home: '/pages/index/index', fabric: '/package-upload/pages/fabric/fabric', designs: '/pages/designs/index' }
      wx.reLaunch({ url: routes[destination] })
    }
  }
})
