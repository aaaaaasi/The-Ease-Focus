// miniprogram/pages/onboarding/onboarding.js
const { i18n } = require('../../utils/i18n.js');

Page({
    data: {
        currentAct: 1,
        isTransitioning: false,

        // 文字内容
        displayTitle: '',
        displaySub: '',
        subVisible: false,

        // 导航按钮文本
        leftBtnText: '',
        rightBtnText: '',

        // 常驻退出提示
        exitHint: '',

        // 动态定位（适配不同机型状态栏高度 + 胶囊按钮位置）
        exitHintTop: 56,
        exitHintRight: 16,
        navBottom: 52,

        // 导航是否可见
        showNav: false,
    },

    // ─── 内部状态（不用 setData，避免不必要的渲染）───
    _typeTimer: null,
    _delayTimer: null,
    _navTimer: null,

    // ─────────────────────────────────────────────────
    onLoad() {
        // 如果已完成引导，直接跳转到首页
        const done = wx.getStorageSync('hasCompletedOnboarding');
        if (done) {
            wx.redirectTo({ url: '/pages/index/index' });
            return;
        }

        // 获取安全区域 + 胶囊按钮位置，动态计算定位
        try {
            const info = wx.getSystemInfoSync();
            const safeBottom = info.safeArea
                ? (info.screenHeight - info.safeArea.bottom)
                : 0;

            // 胶囊按钮坐标（像素）
            let exitHintTop  = (info.statusBarHeight || 44) + 18;
            let exitHintRight = 16;
            try {
                const menu = wx.getMenuButtonBoundingClientRect();
                if (menu && menu.top > 0) {
                    // 垂直居中对齐胶囊按钮
                    const midY = (menu.top + menu.bottom) / 2;
                    exitHintTop  = Math.round(midY) - 6; // 约半个字高
                    // 水平：紧贴胶囊左边，留 16px 间距
                    exitHintRight = (info.screenWidth - menu.left) + 16;
                }
            } catch (e2) { /* 无法获取胶囊位置时用默认值 */ }

            this.setData({
                exitHintTop,
                exitHintRight,
                navBottom: safeBottom + 52
            });
        } catch (e) {
            // 使用默认值
        }

        this._startAct(1);
    },

    onUnload() {
        this._clearTimers();
    },

    // ─── 工具：取翻译 ───
    _t(key) {
        return i18n.t(`onboarding.${key}`);
    },

    // ─── 更新导航按钮文本和退出提示 ───
    _updateNavTexts(act) {
        const map = {
            1: { left: this._t('skip'),  right: this._t('next') },
            2: { left: this._t('prev'),  right: this._t('next') },
            3: { left: this._t('start'), right: this._t('continue') },
        };
        const { left, right } = map[act];
        this.setData({
            leftBtnText:  left,
            rightBtnText: right,
            exitHint: this._t('exitHint'),
        });
    },

    // ─── 启动幕动画序列 ───
    _startAct(act) {
        this._clearTimers();
        this._updateNavTexts(act);
        this.setData({
            currentAct: act,
            displayTitle: '',
            displaySub: '',
            subVisible: false,
            showNav: false,
        });

        if (act === 1) {
            // 主标题：打字机效果
            this._typeText(this._t('act1Title'), 'displayTitle', () => {
                // 延迟 1 秒后开始副标题打字
                this._delayTimer = setTimeout(() => {
                    this.setData({ subVisible: true }); // 先让副标题区域可见
                    this._typeText(this._t('act1Sub'), 'displaySub', () => {
                        // 副标题打字完成 → 3 秒后显示导航（或用户点击立即显示）
                        this._navTimer = setTimeout(() => {
                            this.setData({ showNav: true });
                        }, 3000);
                    });
                }, 1000);
            });

        } else if (act === 2) {
            // 主标题瞬间出现
            this.setData({ displayTitle: this._t('act2Title') });
            // 延迟 1 秒后副标题打字
            this._delayTimer = setTimeout(() => {
                this.setData({ subVisible: true });
                this._typeText(this._t('act2Sub'), 'displaySub', () => {
                    this.setData({ showNav: true });
                });
            }, 1000);

        } else if (act === 3) {
            // 主标题瞬间出现（呼吸感）
            this.setData({ displayTitle: this._t('act3Title') });
            // 延迟 1 秒后副标题淡入（无打字效果，更有禅意）
            this._delayTimer = setTimeout(() => {
                this.setData({
                    displaySub: this._t('act3Sub'),
                    subVisible: true,
                    showNav: true,
                });
            }, 1100);
        }
    },

    // ─── 打字机核心：逐字追加 ───
    _typeText(text, key, callback) {
        let i = 0;
        const speed = 68; // ms/字
        this._typeTimer = setInterval(() => {
            if (i < text.length) {
                this.setData({ [key]: text.slice(0, ++i) });
            } else {
                clearInterval(this._typeTimer);
                this._typeTimer = null;
                if (callback) callback();
            }
        }, speed);
    },

    // ─── 清空所有计时器 ───
    _clearTimers() {
        if (this._typeTimer)  { clearInterval(this._typeTimer);  this._typeTimer  = null; }
        if (this._delayTimer) { clearTimeout(this._delayTimer);  this._delayTimer = null; }
        if (this._navTimer)   { clearTimeout(this._navTimer);    this._navTimer   = null; }
    },

    // ─── 点击屏幕：跳过动画，立即显示全部文字和导航 ───
    onScreenTap() {
        if (this.data.showNav || this.data.isTransitioning) return;
        this._clearTimers();
        const act = this.data.currentAct;
        this.setData({
            displayTitle: this._t(`act${act}Title`),
            displaySub:   this._t(`act${act}Sub`),
            subVisible:   true,
            showNav:      true,
        });
    },

    // ─── 幕间切换（带淡入淡出）───
    _switchAct(nextAct) {
        this._clearTimers();
        this.setData({ isTransitioning: true, showNav: false });
        setTimeout(() => {
            this.setData({ isTransitioning: false });
            this._startAct(nextAct);
        }, 340); // 略长于 CSS transition 的 320ms
    },

    // ─── 导航按钮 ───
    onLeftBtn() {
        const act = this.data.currentAct;
        if (act === 1) {
            // 跳过 → 直接进入首页
            this._completeOnboarding();
            wx.reLaunch({ url: '/pages/index/index' });
        } else if (act === 2) {
            // 上一步
            this._switchAct(1);
        } else if (act === 3) {
            // 直接开始 → 首页
            this._completeOnboarding();
            wx.reLaunch({ url: '/pages/index/index' });
        }
    },

    onRightBtn() {
        const act = this.data.currentAct;
        if (act === 1 || act === 2) {
            this._switchAct(act + 1);
        } else if (act === 3) {
            // 继续 → 个性化设置页
            this._completeOnboarding();
            // 恢复跳转到 setup.js
            wx.reLaunch({ url: '/pages/setup/setup' });
        }
    },

    // ─── 标记引导完成 ───
    _completeOnboarding() {
        wx.setStorageSync('hasCompletedOnboarding', true);
    },

    // ─── 阻止导航区域的点击冒泡到容器 ───
    noop() {},
});
