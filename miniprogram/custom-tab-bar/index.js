const { i18n } = require('../utils/i18n.js');
const app = getApp();

Component({
  data: {
    selected: 0,
    color: '#6B7280',
    selectedColor: '#13EC5B',
    list: []
  },

  lifetimes: {
    attached() {
      this.initTabBar();
      app.globalData.globalEventBus.on('languageChanged', this.updateTabBarText.bind(this));
    },
    detached() {
      app.globalData.globalEventBus.off('languageChanged', this.updateTabBarText.bind(this));
    }
  },

  methods: {
    initTabBar() {
      this.setData({
        list: [
          {
            pagePath: '/pages/index/index',
            text: i18n.t('tabBar.focus'),
            iconPath: '/image/focus.png',
            selectedIconPath: '/image/focus-active.png'
          },
          {
            pagePath: '/pages/stats/stats',
            text: i18n.t('tabBar.stats'),
            iconPath: '/image/records.png',
            selectedIconPath: '/image/records-active.png'
          },
          {
            pagePath: '/pages/medals/medals',
            text: i18n.t('tabBar.records'),
            iconPath: '/image/medals.png',
            selectedIconPath: '/image/medals-active.png'
          },
          {
            pagePath: '/pages/profile/profile',
            text: i18n.t('tabBar.profile'),
            iconPath: '/image/profile.png',
            selectedIconPath: '/image/profile-active.png'
          }
        ]
      });
    },

    updateTabBarText() {
      const list = this.data.list;
      list[0].text = i18n.t('tabBar.focus');
      list[1].text = i18n.t('tabBar.stats');
      list[2].text = i18n.t('tabBar.records');
      list[3].text = i18n.t('tabBar.profile');
      this.setData({ list });
    },

    switchTab(e) {
      if (app.globalData.isLanguageSwitching) return;
      
      const data = e.currentTarget.dataset;
      const url = data.path;
      
      wx.switchTab({
        url: url
      });
    }
  }
});
