// 全局体验模式行为组件
// 确保所有页面保持一致的用户体验和功能实现

const app = getApp();

module.exports = Behavior({
  properties: {
    themeColor: {
      type: String,
      value: '#13EC5B'
    }
  },

  data: {
    experienceMode: 'balanced',

    // 体验模式配置
    modeConfig: {
      extreme: {
        name: '极致体验',
        font: 'FreeSans',
        hasGlow: true,
        hasBreath: true,
        hasGlassMorphism: true,
        hasDynamicBackground: true,
        backgroundType: 'dark-tech'
      },
      balanced: {
        name: '平衡模式',
        font: 'DejaVu Sans',
        hasGlow: false,
        hasBreath: false,
        hasGlassMorphism: false,
        hasDynamicBackground: false,
        backgroundType: 'clean'
      },
      free: {
        name: '自由定制',
        font: 'DejaVu Sans',
        hasGlow: false,
        hasBreath: false,
        hasGlassMorphism: false,
        hasDynamicBackground: false,
        backgroundType: 'custom'
      }
    },

    // 默认数据，防止初始化时为 undefined
    activeFontFamily: "-apple-system, sans-serif",
    experienceModeClass: 'balanced-mode'
  },

  attached() {
    // 延迟到下一渲染周期，避免与页面的 onLoad setData 冲突 (根治 Expected updated data 报错)
    wx.nextTick(() => {
      if (!this.data._isPageHandlingSync) {
        this.loadExperienceMode();
      }
    });
  },

  pageLifetimes: {
    show() {
      // 页面显示时重新检查模式和系统主题，适配系统主题切换
      this.loadExperienceMode();
    }
  },

  methods: {
    // 加载体验模式配置
    loadExperienceMode() {
      // 如果页面已经在处理同步，Behavior 就不再独立触发
      if (this.data._isPageHandlingSync && this.data._isInitialized) return;

      const savedMode = wx.getStorageSync('experienceMode') || 'balanced';
      const savedCustomConfig = wx.getStorageSync('freeModeConfig') || {};

      this.setData({
        experienceMode: savedMode
      });

      // 应用模式样式
      this.applyModeStyles(savedMode);
    },

    // 注册并加载字体 (已弃用，改为使用 CSS @font-face 定义)
    initFonts() {
      // 现在的字体加载完全依赖于 common/fonts/fonts-optimal.wxss 中的全局定义
      console.log('ExperienceMode: Font loading handled by CSS @font-face');
    },

    // 绘制环形进度条的通用逻辑
    initFocusRing(retryCount = 0) {
      if (!this.drawRing) {
        console.warn('initFocusRing: drawRing method not found on host');
        return;
      }

      const query = wx.createSelectorQuery().in(this);
      query.select('#focusRing').fields({ node: true, size: true }).exec((res) => {
        if (!res || !res[0] || !res[0].node) {
          if (retryCount < 5) {
            setTimeout(() => this.initFocusRing(retryCount + 1), 300);
          } else {
            console.error('initFocusRing: Canvas node not found after retries');
          }
          return;
        }

        const canvas = res[0].node;
        let dpr = 1;
        try {
          const win = wx.getWindowInfo ? wx.getWindowInfo() : null;
          const dev = wx.getDeviceInfo ? wx.getDeviceInfo() : null;

          if (win && win.pixelRatio) {
            dpr = win.pixelRatio;
          } else {
            const sys = wx.getSystemInfoSync();
            dpr = sys.pixelRatio || 1;
          }
        } catch (e) { dpr = 1; }

        canvas.width = res[0].width * dpr;
        canvas.height = res[0].height * dpr;
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);

        this.ringCanvas = canvas;
        this.ringCtx = ctx;
        this.ringWidth = res[0].width;
        this.ringHeight = res[0].height;

        this.drawRing();
      });
    },

    // 核心样式应用引擎
    applyModeStyles(mode) {
      if (!mode || !this.data.modeConfig[mode]) return;

      const config = this.data.modeConfig[mode];
      let selectedFont = wx.getStorageSync('selectedFont') || 'dejavu';
      let fontFamily = "";
      let formalName = "";
      let fontUrl = "";

      const currentLang = typeof i18n !== 'undefined' ? i18n.getCurrentLanguage() : 'zh';

      // [修复] 极致模式强制暗黑逻辑优化：浅色模式下禁用暗黑强制样式
      let sysTheme = 'light';
      try {
        if (wx.getSystemSetting) {
          sysTheme = wx.getSystemSetting().theme || 'light';
        } else {
          const sys = wx.getSystemInfoSync();
          sysTheme = sys.theme || 'light';
        }
      } catch (e) { }

      const effectiveClass = (mode === 'extreme' && sysTheme === 'light') ? 'balanced-mode' : `${mode}-mode`;
      const effectiveBg = (mode === 'extreme' && sysTheme === 'light') ? 'bg-clean' : ((mode === 'extreme') ? 'bg-dark-tech' : (mode === 'balanced' ? 'bg-clean' : 'bg-custom'));

      const effectClasses = [];
      if (config.hasGlow) effectClasses.push('text-glow');
      if (config.hasBreath) effectClasses.push('text-breath');
      if (config.hasGlassMorphism) effectClasses.push('glass-morphism');
      if (config.hasDynamicBackground) effectClasses.push('dynamic-background');

      // 核心性能优化：仅在英文模式下加载额外字库
      if (currentLang !== 'en') {
        this.setData({
          experienceMode: mode,
          experienceModeClass: effectiveClass
        });
        return;
      }

      // 字体映射逻辑 (仅在英文模式下运行)
      if (selectedFont === 'freesans') {
        formalName = 'FreeSans-EN';
        fontFamily = "'FreeSans-EN', -apple-system, sans-serif";
        wx.nextTick(() => {
          this._loadDualWeightFont(formalName,
            'https://gstatic.loli.net/s/montserrat/v31/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCtr6Hw5aX8.ttf',
            'https://gstatic.loli.net/s/montserrat/v31/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCuM73w5aX8.ttf'
          );
        });
      } else if (selectedFont === 'system') {
        fontFamily = "-apple-system, sans-serif";
      } else {
        formalName = (mode === 'extreme' && selectedFont === 'dejavu') ? 'FreeSans-EN' : 'DejaVu Sans-EN';
        if (formalName === 'FreeSans-EN') {
          fontFamily = "'FreeSans-EN', -apple-system, sans-serif";
          wx.nextTick(() => {
            this._loadDualWeightFont(formalName,
              'https://gstatic.loli.net/s/montserrat/v31/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCtr6Hw5aX8.ttf',
              'https://gstatic.loli.net/s/montserrat/v31/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCuM73w5aX8.ttf'
            );
          });
        } else {
          fontFamily = "'DejaVu Sans-EN', -apple-system, sans-serif";
          wx.nextTick(() => {
            this._loadDualWeightFont(formalName,
              'https://gstatic.loli.net/s/roboto/v51/KFOmCnqEu92Fr1Me5WZLCzYlKw.ttf',
              'https://gstatic.loli.net/s/roboto/v51/KFOlCnqEu92Fr1MmWUlfBBc4.ttf'
            );
          });
        }
      }

      // 2. 通过 setPageStyle 设置全局样式和 CSS 变量
      try {
        wx.setPageStyle({
          style: `
              --page-font: ${fontFamily};
              font-family: ${fontFamily} !important;
            `
        });
      } catch (e) {
        console.warn('setPageStyle failed', e);
      }


      if (this._styleSyncing) return;
      this._styleSyncing = true;

      this.setData({
        experienceMode: mode,
        experienceModeClass: effectiveClass
      }, () => {
        this._styleSyncing = false;
      });
    },

    // 切换体验模式
    switchExperienceMode(mode) {
      if (mode === this.data.experienceMode) return;

      wx.setStorageSync('experienceMode', mode);

      this.setData({
        experienceMode: mode
      });

      this.applyModeStyles(mode);

      this.triggerEvent('modeChange', {
        mode: mode,
        config: this.data.modeConfig[mode]
      });

      wx.showToast({
        title: `已切换到${this.data.modeConfig[mode].name}`,
        icon: 'success'
      });
    },

    getCurrentModeConfig() {
      return this.data.modeConfig[this.data.experienceMode];
    },

    isExtremeMode() {
      return this.data.experienceMode === 'extreme';
    },

    isBalancedMode() {
      return this.data.experienceMode === 'balanced';
    },

    isFreeMode() {
      return this.data.experienceMode === 'free';
    }
  }
});
