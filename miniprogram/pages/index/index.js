// miniprogram/pages/index/index.js
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const Timer = require('../../utils/timer.js');
const sound = require('../../utils/sound.js');
const { i18n } = require('../../utils/i18n.js');

const app = getApp();

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        dateStr: '',
        dayStr: '',
        progress: 0.7,
        hasSyncError: false,
        syncStatusText: '',
        syncAccountHint: '',
        oneClickFocus: false,
        language: 'zh',
        translations: {}
    },

    onLoad() {
        // 首次启动：跳转引导页
        if (!wx.getStorageSync('hasCompletedOnboarding')) {
            wx.redirectTo({ url: '/pages/onboarding/onboarding' });
            return;
        }

        // 初始化语言
        const lang = i18n.getCurrentLanguage();
        this.setData({
            language: lang,
            syncStatusText: i18n.t('common.loading')
        });
        // updateTranslations() deferred to onReady() to reduce first paint time
        this.initDate();
        setTimeout(() => { this.drawVisuals(); }, 300);

        // 优先使用预拉取的数据
        this.tryUsePreFetchData();

        // 监听语言变更事件
        const app = getApp();
        if (app && app.globalData && app.globalData.globalEventBus) {
            this._onLanguageChanged = () => {
                const newLang = i18n.getCurrentLanguage();
                this.setData({ language: newLang });
                this.updateTranslations();
                this.initDate();
            };
            app.globalData.globalEventBus.on('languageChanged', this._onLanguageChanged);
        }
    },

    onReady() {
        // Defer translations to onReady to reduce first paint time
        this.updateTranslations();
        // [修复] 确保首屏 Canvas 能够正确渲染，增加 onReady 触发保护
        setTimeout(() => { this.drawVisuals(); }, 300);
    },

    // 尝试使用预拉取的数据
    tryUsePreFetchData() {
        const app = getApp();
        const preFetchData = app.getPreFetchData ? app.getPreFetchData() : null;

        if (preFetchData) {
            console.log('使用预拉取数据:', preFetchData);
            if (preFetchData.quickStats) {
                this.setData({
                    hasSyncError: false,
                    syncStatusText: i18n.t('index.syncSuccess')
                });
            }
        }
    },

    onShow() {
        const app = getApp();

        // [修复] 每次 show 都刷新系统主题与窗口信息，适配 Canvas 绘制与解决弃用警告
        // 增加防御性校验，防止在某些极端情况下返回 null 导致的 crash (TypeError: Cannot read property... of null)
        const windowInfo = wx.getWindowInfo ? wx.getWindowInfo() : null;
        const systemSetting = wx.getSystemSetting ? wx.getSystemSetting() : null;

        if (windowInfo && systemSetting) {
            // [修复] wx.getSystemSetting() 不含 theme 字段，必须用 getAppBaseInfo() 获取主题
            const appBaseInfo = wx.getAppBaseInfo ? wx.getAppBaseInfo() : null;
            this.sysTheme = (appBaseInfo && appBaseInfo.theme) || 'light';
            this.sysScaleWidth = (windowInfo.windowWidth || 375) / 750;
        } else {
            const sys = wx.getSystemInfoSync();
            this.sysTheme = sys.theme || 'light';
            this.sysScaleWidth = (sys.windowWidth || 375) / 750;
        }

        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({
                selected: 0
            });
        }

        const lang = i18n.getCurrentLanguage();
        if (lang !== this.data.language) {
            this.setData({ language: lang });
        }
        this.updateTranslations();

        if (app.globalData.settings) {
            const oneClickSetting = app.globalData.settings.find(s => s.id === 'oneClickFocus');
            this.setData({
                oneClickFocus: oneClickSetting ? oneClickSetting.enabled : false
            });
        } else {
            const settings = wx.getStorageSync('settings') || [];
            app.globalData.settings = settings;
            const oneClickSetting = settings.find(s => s.id === 'oneClickFocus');
            this.setData({
                oneClickFocus: oneClickSetting ? oneClickSetting.enabled : false
            });
        }

        if (!this._hasCheckedSync) {
            this._hasCheckedSync = true;
            this.checkSyncStatus();
        }

        this.checkResumeSession();
        setTimeout(() => { this.drawVisuals(); }, 300);
    },

    checkSyncStatus() {
        const app = getApp();
        let offlineRecords = null;

        const offlineCacheKey = app.getUserCacheKey('offline_records');
        const loadOffline = new Promise((resolve) => {
            wx.getStorage({
                key: offlineCacheKey,
                success: (res) => {
                    offlineRecords = res.data || [];
                    resolve(offlineRecords);
                },
                fail: () => {
                    offlineRecords = [];
                    resolve([]);
                }
            });
        });

        loadOffline.then((records) => {
            const db = wx.cloud.database();
            db.collection('Users').limit(1).get()
                .then(() => {
                    app.globalData.isCloudAvailable = true;
                    if (records.length > 0) {
                        this.syncOfflineRecords(records);
                        this.setData({
                            hasSyncError: true,
                            syncStatusText: i18n.t('common.loading')
                        });
                    } else {
                        this.setData({
                            hasSyncError: false,
                            syncStatusText: i18n.t('index.syncSuccess')
                        });
                    }
                })
                .catch((err) => {
                    app.globalData.isCloudAvailable = false;
                    this.setData({
                        hasSyncError: true,
                        syncStatusText: i18n.t('errors.offlineMode')
                    });
                });
        });
    },

    // 显示诊断与反馈弹窗
    showDiagnosticModal() {
        sound.playSound(sound.SOUNDS.TAP);
        wx.showModal({
            title: i18n.t('diagnostics.modalTitle', '遇到数据或体验异常？'),
            content: i18n.t('diagnostics.modalContent', '您可以进入诊断反馈中心查看应用状态或联系我们。'),
            confirmText: i18n.t('diagnostics.yes', '去诊断'),
            cancelText: i18n.t('common.cancel', '否'),
            confirmColor: this.data.themeColor || '#13EC5B',
            success: (res) => {
                if (res.confirm) {
                    wx.navigateTo({
                        url: '/pages/diagnostics/diagnostics'
                    });
                }
            }
        });
    },

    // 检查异常中断的会话
    checkResumeSession() {
        const session = wx.getStorageSync('current_focus_session');
        if (session && session.startTime) {
            const now = Date.now();
            const lastActive = session.lastActive || Date.parse(session.startTime);

            // 如果超过2小时未活动，则清除（视为已放弃）
            if (now - lastActive > 2 * 60 * 60 * 1000) {
                wx.removeStorageSync('current_focus_session');
                return;
            }

            // 提示恢复
            wx.showModal({
                title: i18n.t('index.resumeFocus'),
                content: i18n.t('index.continueSession', { task: session.taskName || i18n.t('focus.running') }),
                confirmText: i18n.t('index.resumeFocus'),
                cancelText: i18n.t('focus.giveUp'),
                success: (res) => {
                    if (res.confirm) {
                        let duration = session.duration;
                        const elapsed = Math.floor((now - Date.parse(session.startTime)) / 1000);

                        getApp().globalData.isFocusing = true;

                        let remaining = duration;
                        let extraParams = '';
                        if (session.mode !== 'stopwatch') {
                            remaining = Math.max(1, duration - Math.floor(elapsed / 60));
                        } else {
                            extraParams = `&elapsed=${elapsed}`;
                        }

                        wx.reLaunch({
                            url: `/pages/focus/focus?mode=${session.mode}&duration=${remaining}&task=${encodeURIComponent(session.taskName)}${extraParams}`
                        });
                    } else {
                        wx.removeStorageSync('current_focus_session');
                    }
                }
            });
        }
    },

    // 静默同步离线记录 (带去重)
    async syncOfflineRecords(records) {
        const db = wx.cloud.database();
        const _ = db.command;

        try {
            // 1. 获取本地记录的所有指纹（startTime）
            const startTimes = records.map(r => r.startTime);

            // 2. 检查云端是否已存在这些记录
            const existingRes = await db.collection('FocusRecords')
                .where({
                    startTime: _.in(startTimes)
                }).get();

            const existingStartTimes = existingRes.data.map(r => r.startTime);

            // 3. 过滤并准备上传任务
            const tasks = records.map(record => {
                const { _localId, ...data } = record;

                // 如果云端已存在，直接视为同步成功
                if (existingStartTimes.includes(data.startTime)) {
                    return Promise.resolve({ success: true, _localId });
                }

                // 否则执行上传
                return db.collection('FocusRecords').add({ data })
                    .then(res => {
                        return { success: true, _localId };
                    })
                    .catch(err => {
                        return { success: false, _localId };
                    });
            });

            const results = await Promise.all(tasks);
            const successIds = results.filter(r => r.success).map(r => r._localId);

            if (successIds.length > 0) {
                const remaining = records.filter(r => !successIds.includes(r._localId));

                wx.setStorage({
                    key: app.getUserCacheKey('offline_records'),
                    data: remaining,
                    success: () => {
                        this.setData({
                            hasSyncError: remaining.length > 0
                        });

                        if (remaining.length === 0) {
                            wx.showToast({
                                title: i18n.t('common.success'),
                                icon: 'success'
                            });
                            this.setData({
                                syncStatusText: i18n.t('index.syncSuccess')
                            });
                        }
                    }
                });
            } else {
            }
        } catch (err) {
        }
    },

    initDate() {
        const now = new Date();
        const weekDays = this.data.language === 'en' ?
            ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] :
            ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

        const dateStr = this.data.language === 'en' ?
            `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}` :
            `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;

        this.setData({
            dateStr: dateStr,
            dayStr: weekDays[now.getDay()]
        });
    },
    drawVisuals() {
        // 任何模式下都开启实时时钟效果
        this.initClockTimer();
    },

    initClockTimer() {
        if (this.clockAnimId && this.ringCanvasNode) {
            this.ringCanvasNode.cancelAnimationFrame(this.clockAnimId);
            this.clockAnimId = null;
        }

        const renderClock = () => {
            const now = new Date();
            const h = now.getHours().toString().padStart(2, '0');
            const m = now.getMinutes().toString().padStart(2, '0');
            const newTimeText = `${h}:${m}`; // 只显示到分钟，秒走圆环

        if (this.timeText !== newTimeText) {
                this.timeText = newTimeText;
            }

            // 计算包含毫秒在内的秒进度，形成柔和流动的呼吸指针
            const s = now.getSeconds();
            const ms = now.getMilliseconds();
            const progress = (s + ms / 1000) / 60;

            if (this.ringCtx) {
                const ctx = this.ringCtx;
                // 注意缩放过 dpr，但是清除时只需要按未 scale 之前的宽高即可，或者保留原始 canvas 宽高
                ctx.clearRect(0, 0, this.ringCanvasNode.width, this.ringCanvasNode.height);

                const centerX = this.ringWidth / 2;
                const centerY = this.ringHeight / 2;
                const radius = (this.ringWidth - 10) / 2;

                ctx.beginPath();
                ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
                // 极致模式下背景色可以透明点，其他模式用柔和底色
                ctx.strokeStyle = this.data.experienceMode === 'extreme' ? 'rgba(226,232,240,0.1)' : '#E2E8F0';
                ctx.lineWidth = 6;
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(centerX, centerY, radius, -Math.PI / 2, (-Math.PI / 2) + (2 * Math.PI * progress));
                // 极致模式时稍加强亮度和对比度
                ctx.strokeStyle = this.data.themeColor || '#13EC5B';
                if (this.data.experienceMode === 'extreme' && !this.data.themeColor) {
                    ctx.strokeStyle = '#13EC5B';
                }
                ctx.lineWidth = 6;
                ctx.lineCap = 'round';
                ctx.stroke();

                // [核心修复] 移除对体验模式的依赖，直接根据当前系统主题决定文字颜色
                // 浅色模式用深色字 (#1E293B)，深色模式用白字 (#FFFFFF)
                const isLight = (this.sysTheme !== 'dark');
                const scaleWidth = this.sysScaleWidth || 0.5;

                // 主时间文字
                ctx.fillStyle = isLight ? '#1E293B' : '#FFFFFF';
                // 模拟 font-size: 100rpx; font-weight: 300
                ctx.font = '300 ' + (100 * scaleWidth) + 'px -apple-system';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(newTimeText, centerX, centerY - (10 * scaleWidth));

                // 次级标签文字
                ctx.fillStyle = isLight ? '#64748B' : '#B8C5D6';
                ctx.font = 'normal ' + (24 * scaleWidth) + 'px -apple-system';
                const labelText = this.data.translations.startFocus || '开始专注';
                ctx.fillText(labelText, centerX, centerY + (50 * scaleWidth));
            }

            if (this.ringCanvasNode) {
                this.clockAnimId = this.ringCanvasNode.requestAnimationFrame(renderClock);
            }
        };

        if (!this.ringCanvasNode) {
            const query = wx.createSelectorQuery();
            query.select('#timerRing')
                .fields({ node: true, size: true })
                .exec((res) => {
                    if (res[0]) {
                        this.ringCanvasNode = res[0].node;
                        this.ringCtx = this.ringCanvasNode.getContext('2d');

                        // [防御性修复] 防止 getWindowInfo 返回 null 导致的 crash
                        let dpr = 1;
                        try {
                            const win = wx.getWindowInfo ? wx.getWindowInfo() : null;
                            if (win && win.pixelRatio) {
                                dpr = win.pixelRatio;
                            } else {
                                dpr = wx.getSystemInfoSync().pixelRatio || 1;
                            }
                        } catch (e) { dpr = 1; }

                        this.ringWidth = res[0].width;
                        this.ringHeight = res[0].height;
                        this.ringCanvasNode.width = this.ringWidth * dpr;
                        this.ringCanvasNode.height = this.ringHeight * dpr;
                        this.ringCtx.scale(dpr, dpr);

                        const wInfo = wx.getWindowInfo ? wx.getWindowInfo() : null;

                        if (wInfo) {
                            // [修复] wx.getSystemSetting() 不含 theme，用 getAppBaseInfo() 获取
                            const appBase = wx.getAppBaseInfo ? wx.getAppBaseInfo() : null;
                            this.sysTheme = (appBase && appBase.theme) || 'light';
                            this.sysScaleWidth = (wInfo.windowWidth || 375) / 750;
                        } else {
                            const sys = wx.getSystemInfoSync();
                            this.sysTheme = sys.theme || 'light';
                            this.sysScaleWidth = (sys.windowWidth || 375) / 750;
                        }

                        this.clockAnimId = this.ringCanvasNode.requestAnimationFrame(renderClock);
                    }
                });
        } else {
            this.clockAnimId = this.ringCanvasNode.requestAnimationFrame(renderClock);
        }
    },

    stopClockTimer() {
        if (this.clockAnimId && this.ringCanvasNode) {
            this.ringCanvasNode.cancelAnimationFrame(this.clockAnimId);
            this.clockAnimId = null;
        }
    },


    // (注：已移除算法艺术粒子引擎相关逻辑以优化首页性能与白屏稳定性)

    startFocus() {
        sound.playSound(sound.SOUNDS.START);
        if (this.data.oneClickFocus) {
            wx.navigateTo({
                url: '/pages/focus/focus?mode=stopwatch&duration=0&task=' + encodeURIComponent(i18n.t('focus.running'))
            });
        } else {
            wx.navigateTo({ url: '/pages/config/config' });
        }
    },

    updateTranslations() {
        this.setData({
            syncAccountHint: i18n.t('index.syncAccountHint'),
            translations: {
                startFocus: i18n.t('index.startFocus'),
                quickStart: i18n.t('index.quickStart'),
                quote: this.getGreeting(),
                diagnostic: i18n.t('diagnostics.title')
            }
        });
    },

    getGreeting() {
        const lang = i18n.getCurrentLanguage();
        const now = new Date();
        const hour = now.getHours();
        const month = now.getMonth() + 1;
        const date = now.getDate();

        // 简易节日判断 (中国等常见节日)
        let holiday = '';
        if (month === 1 && date === 1) holiday = lang === 'en' ? 'Happy New Year' : '元旦快乐';
        // 农历春节由于每年不同，这里做个简单示例或通用，这里省略具体农历计算，直接列举固定日期
        if (month === 2 && date === 14) holiday = lang === 'en' ? 'Happy Valentine\'s Day' : '情人节快乐';
        if (month === 5 && date === 1) holiday = lang === 'en' ? 'Happy Labor Day' : '劳动节快乐';
        if (month === 10 && date >= 1 && date <= 7) holiday = lang === 'en' ? 'Happy National Day holidays' : '国庆节假期愉快';
        if (month === 12 && date === 25) holiday = lang === 'en' ? 'Merry Christmas' : '圣诞节快乐';

        let timeGreeting = '';
        if (hour >= 0 && hour < 5) {
            timeGreeting = lang === 'en' ? 'Good late night' : '凌晨好';
        } else if (hour >= 5 && hour < 11) {
            timeGreeting = lang === 'en' ? 'Good morning' : '早上好';
        } else if (hour >= 11 && hour < 13) {
            timeGreeting = lang === 'en' ? 'Good noon' : '中午好';
        } else if (hour >= 13 && hour < 18) {
            timeGreeting = lang === 'en' ? 'Good afternoon' : '下午好';
        } else {
            timeGreeting = lang === 'en' ? 'Good evening' : '晚上好';
        }

        const greetingBase = holiday ? `${holiday}，${timeGreeting}` : `${timeGreeting}`;
        return lang === 'en' ?
            `${greetingBase}. What do you want to focus on today?` :
            `${greetingBase}，今天有什么需要专注的吗？`;
    },

    goToConfig() {
        sound.playSound(sound.SOUNDS.TAP);
        if (this.data.oneClickFocus) {
            wx.navigateTo({
                url: '/pages/focus/focus?mode=stopwatch&duration=0&task=' + encodeURIComponent(i18n.t('focus.running'))
            });
        } else {
            wx.navigateTo({ url: '/pages/config/config' });
        }
    },

    // 系统主题切换时（深色↔浅色）立即更新 sysTheme 并重绘 Canvas
    onThemeChange({ theme }) {
        this.sysTheme = theme || 'light';
        // 无需额外操作：renderClock 的 rAF 循环会在下一帧自动用新颜色绘制
    },

    onHide() {
        this.stopClockTimer();
    },

    onUnload() {
        this.stopClockTimer();
        // 移除语言变更事件监听
        const app = getApp();
        if (app && app.globalData && app.globalData.globalEventBus && this._onLanguageChanged) {
            app.globalData.globalEventBus.off('languageChanged', this._onLanguageChanged);
        }
    },

    onShareAppMessage() {
        const lang = i18n.getCurrentLanguage();
        return {
            title: lang === 'en' ? 'Ease Focus - Stay Focused' : '微专注 - 专注每一刻',
            path: '/pages/index/index',
            imageUrl: '/image/分享卡片封面图.png'
        };
    },

    onShareTimeline() {
        const lang = i18n.getCurrentLanguage();
        return {
            title: lang === 'en' ? 'Ease Focus - Stay Focused' : '微专注 - 专注每一刻',
            imageUrl: '/image/focus-active.png',
            query: ''
        };
    }
});
