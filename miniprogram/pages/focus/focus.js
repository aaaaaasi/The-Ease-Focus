// miniprogram/pages/focus/focus.js
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const Timer = require('../../utils/timer.js');
const sound = require('../../utils/sound.js');
const { i18n } = require('../../utils/i18n.js');
// [FIX] 避免在模块级调用 getApp()，热重载时 App 可能尚未初始化
// 在各生命周期方法内部按需调用 getApp()

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        displayTime: '00:00',
        isPaused: false,
        showStopModal: false,
        mode: 'standard',
        taskName: '',
        showWhiteNoiseModal: false,
        currentWhiteNoise: null,
        isBreak: false,
        hiddenDarkMode: true,
        currentSession: 1,
        pauseDuration: '00:00',
        language: 'zh',
        whiteNoises: [],
        pauseRecords: [],
        backgroundRecords: [],
        showBackgroundModal: false,
        backgroundAwayDuration: 0,
        backgroundAwayText: '',
        isDark: false,
        translations: {},

        lapRecords: [],
        showLapModal: false,
        currentLapEdit: null,
        _wasPlayingBeforeLapEdit: false,

        // 体验模式相关
        experienceMode: 'balanced',
        freeUiOptions: {},
        uiShowRing: true,
        uiShowTime: true,
        uiShowStatus: true,
        uiShowLap: true,
        uiShowAudio: true,
        uiShowHeader: true,

        // 极致模式相关
        showExtremeLap: false,
        hasShownDoubleTapHint: false,
        
        // 防挫败半屏弹窗
        showEncourageSheet: false,
        encourageSheetText: '',
    },

    // 极致模式：双击交互相关变量
    lastTapTime: null,
    touchStartX: 0,
    touchStartY: 0,
    timer: null,
    audioCtx: null,
    pauseStartTime: null,
    pauseDurationTimer: null, // 暂停时长计时器
    audioURLCache: {}, // 临时URL缓存
    audioLocalCache: {}, // 本地文件路径缓存
    backgroundStartTime: null, // 切后台开始时间
    _progress: 1.0,          // 仅内部使用，不需要 setData
    _totalPauseDuration: 0,  // 仅内部使用，不需要 setData

    updateTranslations() {
        const lang = i18n.getCurrentLanguage();
        const whiteNoises = [
            { id: 'cozy', name: lang === 'en' ? 'Cozy' : '舒适', icon: '/image/wn_cozy.png', activeIcon: '/image/wn_cozy_active.png', file: 'juraganvisi-calm-rhodes-piano-and-smooth-synth-pads-with-mellow-sub-bass-flow-416032.mp3', recommended: true },
            { id: 'rhodes2', name: lang === 'en' ? 'Rhodes' : '电钢琴', icon: '/image/wn_rhodes2.png', activeIcon: '/image/wn_rhodes2_active.png', file: 'juraganvisi-calm-rhodes-piano-and-smooth-synth-pads-with-mellow-sub-bass-flow-416033.mp3' },
            { id: 'piano', name: lang === 'en' ? 'Piano' : '钢琴', icon: '/image/wn_piano.png', activeIcon: '/image/wn_piano_active.png', file: 'clavier-music-calm-classical-piano-291012.mp3' },
            { id: 'rain', name: lang === 'en' ? 'Rain' : '雨声', icon: '/image/wn_rain.png', activeIcon: '/image/wn_rain_active.png', file: 'clavier-music-rain-whisper-calm-amp-relaxing-ambient-soundscape-318237.mp3' },
            { id: 'ambient', name: lang === 'en' ? 'Ambient' : '氛围', icon: '/image/wn_ambient.png', activeIcon: '/image/wn_ambient_active.png', file: 'freemusicforvideo-dark-ambient-soundscape-dreamscape-462864.mp3' },
            { id: 'calm', name: lang === 'en' ? 'Meditation' : '冥想', icon: '/image/wn_calm.png', activeIcon: '/image/wn_calm_active.png', file: 'music_for_video-please-calm-my-mind-125566.mp3' }
        ];

        this.setData({
            whiteNoises: whiteNoises,
            translations: {
                commonClose: i18n.t('common.close'),
                sessionTitle: i18n.t('focus.sessionTitle'),
                breakTime: i18n.t('focus.breakTime'),
                running: i18n.t('focus.running'),
                paused: i18n.t('focus.paused'),
                onBreak: i18n.t('focus.onBreak'),
                focusing: i18n.t('focus.focusing'),
                pauseDuration: i18n.t('focus.pauseDuration'),
                session: i18n.t('focus.session'),
                extremeModeHint: i18n.t('focus.extremeModeHint'),
                addNote: i18n.t('focus.addNote'),
                notePlaceholder: i18n.t('focus.notePlaceholder'),
                lap: i18n.t('focus.lap'),
                commonCancel: i18n.t('common.cancel'),
                commonConfirm: i18n.t('common.confirm'),
                giveUp: i18n.t('focus.giveUp'),
                resume: i18n.t('focus.resume'),
                pause: i18n.t('focus.pause'),
                longPressToStop: i18n.t('focus.longPressToStop'),
                takeBreak: i18n.t('focus.takeBreak'),
                reallyGiveUp: i18n.t('focus.reallyGiveUp'),
                giveUpDesc: i18n.t('focus.giveUpDesc'),
                persist: i18n.t('focus.persist'),
                cruelGiveUp: i18n.t('focus.cruelGiveUp'),
                keepGoingHint: i18n.t('focus.keepGoingHint'),
                backgroundAway: i18n.t('focus.backgroundAway'),
                leftFor: i18n.t('focus.leftFor'),
                continueFocus: i18n.t('focus.continueFocus'),
                whiteNoise: i18n.t('focus.whiteNoise'),
                clickToStop: i18n.t('focus.clickToStop'),
                playing: i18n.t('focus.playing'),
                lapShown: i18n.t('focus.lapShown'),
                lapHidden: i18n.t('focus.lapHidden'),
                focusComplete: i18n.t('focus.focusComplete'),
                sessionComplete: i18n.t('focus.sessionComplete'),
                breakEnd: i18n.t('focus.breakEnd'),
                readyNextSession: i18n.t('focus.readyNextSession'),
                end: i18n.t('focus.end'),
                focusTimeTooShort: i18n.t('focus.focusTimeTooShort'),
                savedLocally: i18n.t('focus.savedLocally'),
                commonLoading: i18n.t('common.loading'),
                dismissSheet: i18n.t('focus.dismissSheet') || '好的，我知道了',
                encourageZero: i18n.t('focus.encourageZero') || null
            }
        });
    },

    onLoad(options) {
        const app = getApp();
        if (!app || !app.globalData) {
            // 极端情况：App 还未初始化（开发工具热重载可能触发）
            console.error('[focus] getApp() returned null, retrying...');
            setTimeout(() => this.onLoad(options), 100);
            return;
        }

        const { duration = 0, mode = 'stopwatch', task = 'Test', elapsed = 0 } = options;
        const isStopwatch = mode === 'stopwatch';

        // [FIX] 重置提交锁，防止恢复专注后按钮失效
        this.isSubmitting = false;

        // 初始化语言和白噪音名称
        // Note: updateTranslations() is deferred to onReady() to avoid blocking first paint
        this._deferredTranslations = true;

        // 番茄钟模式使用独立的橙色主题
        const pomodoroColor = '#EC4913';
        const themeColor = mode === 'pomodoro' ? pomodoroColor : (app.globalData.primaryColor || '#13EC5B');

        // 读取体验模式
        const experienceMode = wx.getStorageSync('experienceMode') || 'balanced';
        const savedFreeOpts = wx.getStorageSync('freeUiOptions') || [];
        // 将数组转换为 map 方便查找
        const freeOptsMap = {};
        savedFreeOpts.forEach(o => { freeOptsMap[o.id] = o.enabled; });

        // 计算各元素可见性
        const isExtreme = experienceMode === 'extreme';
        const isFree = experienceMode === 'free';
        const uiVis = (key, defaultVal = true) => {
            if (isFree) return freeOptsMap[key] !== undefined ? freeOptsMap[key] : defaultVal;
            return true; // extreme 和 balanced 均完整显示（extreme 由 CSS 处理特效）
        };

        this.setData({
            language: i18n.getCurrentLanguage(),
            mode,
            taskName: decodeURIComponent(task),
            themeColor: themeColor,
            experienceMode,
            freeUiOptions: freeOptsMap,
            uiShowRing: uiVis('showRing'),
            uiShowTime: uiVis('showTime'),
            uiShowStatus: uiVis('showStatus'),
            uiShowLap: uiVis('showLap'),
            uiShowAudio: uiVis('showAudio'),
            uiShowHeader: uiVis('showHeader'),
        });
        this.initTimer(isStopwatch ? 0 : parseInt(duration) * 60, isStopwatch ? 'stopwatch' : 'countdown');
        if (isStopwatch && elapsed) {
            this.timer.accumulated = parseInt(elapsed);
        }
        const appForFocus = getApp();
        if (appForFocus) appForFocus.globalData.isFocusing = true;

        // 方案 C: 延迟预加载音频URL（不阻塞页面渲染）
        setTimeout(() => {
            this.preloadAudioURLs();
        }, 500);

        // 保持屏幕常亮 (加强版)
        if (wx.setKeepScreenOn) {
            wx.setKeepScreenOn({
                keepScreenOn: true,
                success: () => console.log('屏幕常亮已开启'),
                fail: (err) => console.error('屏幕常亮开启失败', err)
            });
        }

        // 开启侧滑返回拦截
        if (wx.enableAlertBeforeUnload) {
            wx.enableAlertBeforeUnload({
                message: '专注中退出将中断计时，确定要离开吗？',
                success: () => console.log('侧滑拦截已开启'),
                fail: (err) => console.error('侧滑拦截开启失败', err)
            });
        }

        // 定期同步当前状态（异常恢复用 - 每30秒）
        this.statusSyncTimer = setInterval(() => {
            if (!this.data.isPaused) {
                const currentSession = {
                    taskName: this.data.taskName,
                    startTime: new Date(Date.now() - (this.timer ? (this.timer.duration - this.timer.remaining) * 1000 : 0)), // 估算开始时间
                    duration: this.data.mode === 'stopwatch' ? 0 : parseInt(duration),
                    mode: this.data.mode,
                    lastActive: Date.now()
                };

                // 改为异步存储，避免阻塞倒计时渲染
                wx.setStorage({
                    key: 'current_focus_session',
                    data: currentSession
                });
            }
        }, 30000);

        // 监听语言变更事件（复用 onLoad 内已声明的 app 变量）
        if (app && app.globalData && app.globalData.globalEventBus) {
            this._onLanguageChanged = () => {
                const newLang = i18n.getCurrentLanguage();
                this.setData({ language: newLang });
                this.updateTranslations();
            };
            app.globalData.globalEventBus.on('languageChanged', this._onLanguageChanged);
        }
    },

    onReady() {
        // Defer translations to onReady to reduce first paint time
        if (this._deferredTranslations) {
            this.updateTranslations();
            this._deferredTranslations = false;
        }
    },

    onUnload() {
        if (this.timer) this.timer.stop();
        if (this.audioCtx) this.audioCtx.destroy();
        if (this.pauseDurationTimer) clearInterval(this.pauseDurationTimer);

        // 清除状态同步定时器
        if (this.statusSyncTimer) clearInterval(this.statusSyncTimer);
        // Issue 9: 不在 onUnload 清除 session，以便异常退出恢复 (Allow recovery)
        // wx.removeStorageSync('current_focus_session');

        const appUnload = getApp();
        if (appUnload && appUnload.globalData) appUnload.globalData.isFocusing = false;

        // 取消屏幕常亮
        wx.setKeepScreenOn({
            keepScreenOn: false
        });

        // 关闭侧滑返回拦截
        if (wx.disableAlertBeforeUnload) {
            wx.disableAlertBeforeUnload();
        }

        // 移除语言变更事件监听
        const appInst = getApp();
        if (appInst && appInst.globalData && appInst.globalData.globalEventBus && this._onLanguageChanged) {
            appInst.globalData.globalEventBus.off('languageChanged', this._onLanguageChanged);
        }
    },

    // 切后台检测：小程序进入后台
    onHide() {
        const app = getApp();
        // 只有在专注中（非暂停状态）才处理
        if (app && app.globalData && app.globalData.isFocusing && !this.data.isPaused) {
            this.backgroundStartTime = new Date();

            // 暂停计时器
            if (this.timer) this.timer.pause();

            // 暂停音频
            this.pauseAudio();
        }
    },

    // 切后台检测：小程序返回前台
    onShow() {
        this.updateTranslations();
        const app = getApp();
        // 如果有切后台记录，处理返回逻辑
        if (this.backgroundStartTime && app && app.globalData && app.globalData.isFocusing) {
            const now = new Date();
            const awayDuration = Math.floor((now - this.backgroundStartTime) / 1000);

            // [改进] 后台宽容期 (Background Tolerance Period)
            // 离开时间 <= 5 秒，视为误触或看消息，静默恢复，不弹窗打断心流
            if (awayDuration <= 5) {
                this.backgroundStartTime = null;
                if (this.timer) this.timer.start();
                this.resumeAudio();
                return;
            }

            // 记录切后台详情
            const bgRecord = {
                startTime: this.backgroundStartTime,
                endTime: now,
                duration: awayDuration
            };

            // [CRITICAL FIX] 清除可能存在的旧暂停计时器
            if (this.pauseDurationTimer) {
                clearInterval(this.pauseDurationTimer);
                this.pauseDurationTimer = null;
            }

            // 记录切后台时间到暂停记录
            this._totalPauseDuration += awayDuration;
            // 标记暂停原因，避免 resumeTimer 重复计算
            this.pauseReason = 'background';

            this.setData({
                backgroundRecords: [...this.data.backgroundRecords, bgRecord],
                showBackgroundModal: true,
                backgroundAwayDuration: awayDuration,
                // [FIX] WXML 不支持 .replace()，在 JS 中提前格式化好文案
                backgroundAwayText: this.data.translations.leftFor ? this.data.translations.leftFor.replace('{seconds}', awayDuration) : `您离开了 ${awayDuration} 秒，专注已自动暂停`,
                isPaused: true,  // 保持暂停状态，让用户手动恢复
                pauseDuration: this.formatDuration(this._totalPauseDuration)
            });

            this.backgroundStartTime = null;
            // 设置暂停开始时间，以便后续暂停计时器正确计算
            this.pauseStartTime = new Date();

            // [CRITICAL FIX] 启动新的暂停计时器，确保 UI 实时更新
            this.pauseDurationTimer = setInterval(() => {
                const now = new Date();
                const elapsed = Math.floor((now - this.pauseStartTime) / 1000);
                const total = (this._totalPauseDuration || 0) + elapsed;
                this.setData({ pauseDuration: this.formatDuration(total) });
            }, 1000);
        }
    },

    // 关闭切后台提醒弹窗并恢复计时
    dismissBackgroundModal() {
        // [CRITICAL FIX] 在关闭modal前清除暂停计时器
        if (this.pauseDurationTimer) {
            clearInterval(this.pauseDurationTimer);
            this.pauseDurationTimer = null;
        }
        this.setData({ showBackgroundModal: false });
        this.resumeTimer();
    },

    // 格式化持续时间（秒 -> MM:SS）
    formatDuration(totalSeconds) {
        if (!totalSeconds || totalSeconds < 0) return '00:00';
        const mins = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
        const secs = (totalSeconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    },

    noop() { }, // Empty function for catchtap

    toggleTheme() {
        if (this.data.mode === 'hidden') {
            this.setData({ hiddenDarkMode: !this.data.hiddenDarkMode });
        } else {
            // 切换全局/页面级深色模式 (模拟)
            const newDark = !this.data.isDark;
            this.setData({ isDark: newDark });
            // 如果是深色，设置背景色
            if (newDark) {
                wx.setBackgroundColor({ backgroundColor: '#111111', backgroundColorTop: '#111111', backgroundColorBottom: '#111111' });
                wx.setNavigationBarColor({ frontColor: '#ffffff', backgroundColor: '#111111' });
            } else {
                wx.setBackgroundColor({ backgroundColor: '#F8FAFC', backgroundColorTop: '#F8FAFC', backgroundColorBottom: '#F8FAFC' });
                wx.setNavigationBarColor({ frontColor: '#000000', backgroundColor: '#F8FAFC' });
            }
        }
    },

    initTimer(seconds, type) {
        this.timer = new Timer({
            duration: seconds,
            type: type,
            onTick: (val) => {
                const display = this.timer.formatTime(val);
                let progress = 0;
                if (type === 'countdown') {
                    progress = val / seconds;
                } else {
                    // [优化] 正计时环形进度显示当前专注秒数 (0-59s 循环)
                    progress = (val % 60) / 60;
                }
                this._progress = progress;
                this.setData({ displayTime: display });
                this.drawRing();
            },
            onEnd: () => { this.onFocusComplete(); }
        });
        this.timer.start();
    },

    onReady() {
        // [极致修复] 延迟初始化 Canvas，确保 WXML 节点已完全渲染且隐藏属性同步
        setTimeout(() => {
            if (this.initFocusRing) {
                this.initFocusRing();
            }
        }, 300);
    },

    // 专注环在 behavior 中初始化，这里保留 drawRing 逻辑即可
    drawRing() {
        if (this.data.mode === 'hidden' || !this.ringCtx) return;

        const ctx = this.ringCtx;
        const width = this.ringWidth;
        const height = this.ringHeight;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = (width - 20) / 2;

        ctx.clearRect(0, 0, width, height);

        // Draw Background Ring
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 8;
        ctx.stroke();

        // Draw Progress Ring
        ctx.beginPath();
        // -90 degrees start
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + (2 * Math.PI * (this._progress || 0));

        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.strokeStyle = this.data.themeColor || '#13EC5B';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.stroke();
    },

    pauseTimer() {
        sound.playSound(sound.SOUNDS.PAUSE);
        // [FIX] 添加 timer 存在性检查，防止未初始化时崩溃
        if (!this.timer) {
            console.warn('[pauseTimer] timer not initialized, skipping pause');
            this.setData({ isPaused: true });
            return;
        }
        this.timer.pause();
        this.pauseStartTime = new Date();
        this.setData({ isPaused: true, pauseDuration: '00:00' });
        const app = getApp();
        if (app && app.globalData) app.globalData.isFocusing = false;

        // 启动暂停时长计时器 (Accumulated)
        this.pauseDurationTimer = setInterval(() => {
            const now = new Date();
            const elapsed = Math.floor((now - this.pauseStartTime) / 1000);
            // [FIX] 使用 this._totalPauseDuration 而非 this.data.totalPauseDuration
            const total = (this._totalPauseDuration || 0) + elapsed;
            const mins = Math.floor(total / 60).toString().padStart(2, '0');
            const secs = (total % 60).toString().padStart(2, '0');
            this.setData({ pauseDuration: `${mins}:${secs}` });

            // Feature: Pause Reminder (Dynamic Interval)
            this.checkPauseReminder(total);
        }, 1000);

        // 暂停白噪音
        this.pauseAudio();
    },

    resumeTimer() {
        sound.playSound(sound.SOUNDS.TAP);
        if (!this.data.isPaused) return;

        // 如果当时是因为切后台弹出的被动暂停，取消它
        const wasBackgroundPause = this.pauseReason === 'background';
        if (wasBackgroundPause) {
            this.pauseReason = null;
        }

        // 停止并累加暂停倒计时 (Issue 6)
        if (this.pauseDurationTimer) {
            clearInterval(this.pauseDurationTimer);
            this.pauseDurationTimer = null;
        }
        // [CRITICAL FIX] 修复暂停时间时常“因漏算弹窗停留时间而倒退”的错乱 Bug
        if (this.pauseStartTime) {
            const pauseTime = Math.floor((Date.now() - this.pauseStartTime) / 1000);
            
            // 无论是不是切后台期间，都需要把停留在这个被动/主动暂停弹窗上的真实逝去时间计入总暂停时长
            this._totalPauseDuration += pauseTime;

            // 切后台已经有一条独立的 backgroundRecord，这里不再生成琐细的 pauseRecord 防污染列表
            if (!wasBackgroundPause) {
                const records = [...this.data.pauseRecords, pauseTime];
                this.setData({ pauseRecords: records });
            }
        }
        this.pauseStartTime = null;

        let resumeDelay = 0;
        // 如果是因为切后台暂停的，或者用户在 pause 时长较长，先执行恢复状态，但不立刻开始 Timer
        // 以便解决 Canvas 在后台和前台切换时的闪烁问题 (Issue 13)
        this.setData({ isPaused: false, pauseDuration: '00:00' });

        // 恢复音乐
        this.resumeAudio();

        setTimeout(() => {
            if (this.timer) {
                this.timer.start();
            }
        }, resumeDelay);
    },

    // ========== Lap (记录时间) ==========

    onEditLap(e) {
        sound.playSound(sound.SOUNDS.TAP);
        const index = e.currentTarget.dataset.index;

        let wasPlaying = false;
        // 自动暂停倒计时
        if (!this.data.isPaused) {
            this.pauseTimer();
            wasPlaying = true;
        }

        this.setData({
            showLapModal: true,
            currentLapEdit: {
                index,
                note: this.data.lapRecords[index].note || ''
            },
            _wasPlayingBeforeLapEdit: wasPlaying
        });
    },

    onEditLapInput(e) {
        this.setData({
            'currentLapEdit.note': e.detail.value
        });
    },

    cancelEditLap() {
        sound.playSound(sound.SOUNDS.TAP);
        const wasPlaying = this.data._wasPlayingBeforeLapEdit;
        this.setData({
            showLapModal: false,
            currentLapEdit: null,
            _wasPlayingBeforeLapEdit: false
        });

        if (wasPlaying) {
            this.resumeTimer();
        }
    },

    confirmEditLap() {
        sound.playSound(sound.SOUNDS.TAP);
        const { index, note } = this.data.currentLapEdit;
        const lapRecords = [...this.data.lapRecords];
        lapRecords[index].note = note;

        const wasPlaying = this.data._wasPlayingBeforeLapEdit;

        this.setData({
            lapRecords,
            showLapModal: false,
            currentLapEdit: null,
            _wasPlayingBeforeLapEdit: false
        });

        if (wasPlaying) {
            this.resumeTimer();
        }
    },

    // UI Interactions
    // 长按结束 (Issue 8)
    handleLongPressStop() {
        sound.vibrateLight();
        this.confirmStop();
    },

    // 短按提示 (Issue 8)
    handleShortPressStop() {
        wx.vibrateShort({ type: 'medium' });
        wx.showToast({
            title: i18n.t('focus.longPressToStop'),
            icon: 'none',
            duration: 1500
        });
    },

    // 专门用于显示放弃确认页 (无论什么模式)
    showGiveUpModal() {
        // [FIX] 添加 timer 存在性检查
        if (this.timer) {
            this.timer.pause();
        } else {
            console.warn('Timer not initialized in showGiveUpModal, skipping timer.pause()');
        }
        if (!this.data.isPaused) {
            this.pauseStartTime = new Date();
        }
        this.setData({ showStopModal: true, isPaused: true });
    },

    confirmStop() {
        // [改进] 统一的不足1分钟防挫败弹窗逻辑
        let elapsedMinutes = 0;
        if (this.timer) {
             if (this.data.mode === 'stopwatch') {
                 elapsedMinutes = Math.floor(this.timer.remaining / 60);
             } else {
                 elapsedMinutes = Math.floor((this.timer.duration - this.timer.remaining) / 60);
             }
        }

        if (elapsedMinutes < 1) {
             // 触发半屏防挫败面板，首先暂停
             if (!this.data.isPaused) {
                 this.pauseTimer();
                 this._wasPlayingBeforeEncourage = true; // 记录以备继续时恢复
             } else {
                 this._wasPlayingBeforeEncourage = false;
             }

             // 随机抽取文案
             const texts = this.data.translations.encourageZero && this.data.translations.encourageZero.length > 0
                ? this.data.translations.encourageZero 
                : [
                    '开始专注，哪怕一分钟，也是迈出的第一步。',
                    '每次尝试都有意义，下次试试从5分钟开始？',
                    '万事开头难，再来一次，你一定可以的。',
                    '专注是一种技能，慢慢练习就会越来越好。'
                  ];
             const text = texts[Math.floor(Math.random() * texts.length)];

             this.setData({
                 showEncourageSheet: true,
                 encourageSheetText: text
             });
             return;
        }

        // 大于 1 分钟的原逻辑
        if (this.data.mode === 'stopwatch') {
            this.onFocusComplete();
        } else {
            this.showGiveUpModal();
        }
    },

    continueFromEncourageSheet() {
        sound.playSound(sound.SOUNDS.TAP);
        this.setData({ showEncourageSheet: false });
        if (this._wasPlayingBeforeEncourage) {
            this.resumeTimer();
        }
    },

    dismissEncourageSheet() {
        sound.playSound(sound.SOUNDS.TAP);
        if (this.isSubmitting) return;
        this.isSubmitting = true;
        
        if (wx.disableAlertBeforeUnload) {
            wx.disableAlertBeforeUnload();
        }
        if (this.timer) this.timer.stop();
        this.stopAudio();
        const appStop = getApp();
        if (appStop && appStop.globalData) appStop.globalData.isFocusing = false;
        
        wx.removeStorageSync('current_focus_session');
        wx.setKeepScreenOn({ keepScreenOn: false });
        wx.reLaunch({ url: '/pages/index/index' });
    },

    hideStopModal() {
        this.setData({ showStopModal: false });
        this.resumeTimer();
    },

    // 放弃确认页 - 残忍放弃
    stopTimer() {
        if (this.isSubmitting) return; // Prevent duplicate clicks
        this.isSubmitting = true;

        sound.playSound(sound.SOUNDS.PAUSE);
        // Issue Fix: Disable alert before quitting
        if (wx.disableAlertBeforeUnload) {
            wx.disableAlertBeforeUnload();
        }

        // [FIX] 添加 timer 存在性检查，防止恢复专注后 timer 未正确初始化
        if (this.timer) {
            this.timer.stop();
        } else {
            console.warn('Timer not initialized, skipping timer.stop()');
        }

        this.stopAudio();
        const appStop = getApp();
        if (appStop && appStop.globalData) appStop.globalData.isFocusing = false;

        // Issue 10: 放弃时彻底清除当前会话状态，防止残留
        wx.removeStorageSync('current_focus_session');

        wx.setKeepScreenOn({
            keepScreenOn: false
        });
        wx.reLaunch({ url: '/pages/index/index' });
    },

    // UI Toggle
    toggleControls() {
        // Optional: Toggle header/footer visibility
    },

    // ========== 极致模式：双击交互 ==========
    onTouchStart(e) {
        // 记录触摸开始时间（用于判断双击）
        this.touchStartTime = Date.now();
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
    },

    onTouchEnd(e) {
        // 只在极致模式下处理双击
        if (this.data.experienceMode !== 'extreme') return;

        const touchEndTime = Date.now();
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;

        // 计算触摸移动距离（避免滑动误触）
        const moveDistance = Math.sqrt(
            Math.pow(touchEndX - this.touchStartX, 2) +
            Math.pow(touchEndY - this.touchStartY, 2)
        );

        // 如果移动距离太大，不认为是点击
        if (moveDistance > 10) return;

        // 判断是否双击（300ms内）
        if (this.lastTapTime && (touchEndTime - this.lastTapTime) < 300) {
            // 双击事件
            this.handleDoubleTap();
            this.lastTapTime = null; // 重置
        } else {
            // 单击事件，记录时间
            this.lastTapTime = touchEndTime;
        }
    },

    handleDoubleTap() {
        sound.playSound(sound.SOUNDS.TAP);

        // 切换Lap记录显示状态
        const currentShowLap = this.data.showExtremeLap;
        const newShowLap = !currentShowLap;

        this.setData({
            showExtremeLap: newShowLap,
            hasShownDoubleTapHint: true // 标记已显示过提示
        });

        // 显示/隐藏提示
        if (newShowLap) {
            wx.showToast({
                title: i18n.t('focus.lapShown'),
                icon: 'none',
                duration: 1500
            });
        } else {
            wx.showToast({
                title: i18n.t('focus.lapHidden'),
                icon: 'none',
                duration: 1500
            });
        }
    },

    // 记录Lap时间
    onRecordLap() {
        if (!this.timer) return;

        const lapTime = this.timer.formatTime(this.timer.duration - this.timer.remaining);
        const lapRecords = this.data.lapRecords;

        const newLap = {
            index: lapRecords.length + 1,
            timeLabel: lapTime,
            time: Date.now(),
            note: ''
        };

        lapRecords.push(newLap);

        this.setData({ lapRecords });

        // 震动反馈（极致模式增强体验）
        if (this.data.experienceMode === 'extreme') {
            wx.vibrateShort({ type: 'light' });
        }

        sound.playSound(sound.SOUNDS.TAP);
    },

    // ... (White Noise Logic)
    toggleWhiteNoiseModal() {
        sound.playSound(sound.SOUNDS.TAP);
        this.setData({
            showWhiteNoiseModal: !this.data.showWhiteNoiseModal
        });
    },

    selectWhiteNoise(e) {
        const id = e.currentTarget.dataset.id;
        sound.playSound(sound.SOUNDS.TAP);

        if (this.data.currentWhiteNoise === id) {
            // 点击正在播放的则停止
            this.setData({ currentWhiteNoise: null });
            this.stopAudio();
        } else {
            this.setData({ currentWhiteNoise: id });
            this.playAudio(id);
        }
    },

    checkPauseReminder() { },
    playAudio(id) {
        // 停止当前播放
        this.stopAudio();

        // 获取对应的音频文件
        const noise = this.data.whiteNoises.find(n => n.id === id);
        if (!noise || !noise.file) return;

        // 创建音频上下文
        this.audioCtx = wx.createInnerAudioContext();
        this.audioCtx.loop = true;
        this.audioCtx.volume = 0.6;

        // 优先级: 本地缓存 > 临时URL > 动态获取
        const localPath = this.audioLocalCache[id];
        if (localPath) {
            // 方案 B: 使用本地缓存（最快）
            this.audioCtx.src = localPath;
            this.audioCtx.play();
            wx.showToast({
                title: `${i18n.t('focus.playing')}: ${noise.name}`,
                icon: 'none'
            });
            return;
        }

        const fileID = `cloud://your-cloud-env-id.7577-your-cloud-env-id-1398906646/audio/${noise.file}`;
        const cachedURL = this.audioURLCache[fileID];

        if (cachedURL) {
            // 方案 A: 使用缓存的临时URL（快）
            this.audioCtx.src = cachedURL;
            this.audioCtx.play();
            wx.showToast({
                title: `${i18n.t('focus.playing')}: ${noise.name}`,
                icon: 'none'
            });
        } else {
            // 回退: 动态获取临时URL（慢）
            wx.showLoading({ title: i18n.t('common.loading') });

            wx.cloud.getTempFileURL({
                fileList: [fileID],
                success: res => {
                    wx.hideLoading();
                    if (res.fileList && res.fileList[0] && res.fileList[0].tempFileURL) {
                        const tempUrl = res.fileList[0].tempFileURL;
                        this.audioURLCache[fileID] = tempUrl; // 缓存

                        this.audioCtx.src = tempUrl;
                        this.audioCtx.play();
                        wx.showToast({ title: `正在播放: ${noise.name}`, icon: 'none' });
                    } else {
                        wx.showToast({ title: '获取音频失败', icon: 'none' });
                    }
                },
                fail: err => {
                    wx.hideLoading();
                    console.error('获取临时URL失败:', err);
                    wx.showToast({ title: '加载失败', icon: 'none' });
                }
            });
        }

        this.audioCtx.onError((err) => {
            console.error('音频播放错误:', err);
            wx.showToast({
                title: i18n.t('errors.playbackError'),
                icon: 'none'
            });
        });
    },

    // 暂停时暂停音频
    pauseAudio() {
        if (this.audioCtx && !this.audioCtx.paused) {
            this.audioCtx.pause();
        }
    },

    // 继续时恢复音频
    resumeAudio() {
        if (this.audioCtx && this.audioCtx.paused && this.data.currentWhiteNoise) {
            this.audioCtx.play();
        }
    },

    stopAudio() {
        if (this.audioCtx) {
            this.audioCtx.stop();
            this.audioCtx.destroy();
            this.audioCtx = null;
        }
    },

    // 方案 A: 预加载所有音频的临时URL
    preloadAudioURLs() {
        const fileIDs = this.data.whiteNoises.map(n =>
            `cloud://your-cloud-env-id.7577-your-cloud-env-id-1398906646/audio/${n.file}`
        );

        wx.cloud.getTempFileURL({
            fileList: fileIDs,
            success: res => {
                const urlMap = {};
                res.fileList.forEach(item => {
                    if (item.tempFileURL) {
                        urlMap[item.fileID] = item.tempFileURL;
                    }
                });
                this.audioURLCache = urlMap;

                // 方案 B: 空闲时下载到本地
                this.downloadAudiosWhenIdle();
            },
            fail: err => {
                console.error('预加载音频URL失败:', err);
            }
        });
    },

    // 方案 B: 空闲时下载音频到本地（带缓存检测）
    downloadAudiosWhenIdle() {
        const fs = wx.getFileSystemManager();
        const basePath = `${wx.env.USER_DATA_PATH}/audio`;

        // 确保目录存在
        try {
            fs.accessSync(basePath);
        } catch {
            fs.mkdirSync(basePath, true);
        }

        this.data.whiteNoises.forEach(noise => {
            const localPath = `${basePath}/${noise.id}.mp3`;
            const fileID = `cloud://your-cloud-env-id.7577-your-cloud-env-id-1398906646/audio/${noise.file}`;

            // 检查本地是否已缓存
            try {
                fs.accessSync(localPath);
                this.audioLocalCache[noise.id] = localPath;
            } catch {
                // 未缓存，后台下载
                wx.cloud.downloadFile({
                    fileID: fileID,
                    success: res => {
                        fs.saveFile({
                            tempFilePath: res.tempFilePath,
                            filePath: localPath,
                            success: () => {
                                this.audioLocalCache[noise.id] = localPath;
                            }
                        });
                    },
                    fail: err => {
                        console.warn(`下载音频失败: ${noise.name}`, err);
                    }
                });
            }
        });
    },

    onFocusComplete() {
        if (this.isSubmitting) return; // Lock submission
        this.isSubmitting = true;

        // Issue Fix: Disable alert interception before completing/redirecting
        if (wx.disableAlertBeforeUnload) {
            wx.disableAlertBeforeUnload();
        }

        // 计算时长（分钟）
        let duration = 0;
        if (this.data.mode === 'stopwatch') {
            // [FIX] 添加 timer 存在性检查
            duration = this.timer ? Math.floor(this.timer.remaining / 60) : 0;
        } else {
            duration = this.timer ? Math.floor(this.timer.duration / 60) : 0;
        }

        // 原有正计时 <1m 被前置拦截，此处不再重复验证

        // Upload Record with Local Fallback (Skip if break mode)
        if (!this.data.isBreak) {
            // ... (Preparation logic same as before)
            // 计算暂停统计
            const pauseRecords = this.data.pauseRecords || [];
            const totalPauseCount = pauseRecords.length;
            const totalPauseDuration = pauseRecords.reduce((sum, p) => sum + (p.duration || 0), 0);

            // 计算切后台统计
            const backgroundRecords = this.data.backgroundRecords || [];
            const totalBackgroundCount = backgroundRecords.length;
            const totalBackgroundDuration = backgroundRecords.reduce((sum, bg) => sum + (bg.duration || 0), 0);

            const now = new Date();
            // Build focus record object
            const record = {
                // 基础信息
                taskName: this.data.taskName || '无标题专注',
                mode: this.data.mode,
                status: 'completed',

                // 时间信息
                focusDate: new Date(now.getFullYear(), now.getMonth(), now.getDate()), // 只保留日期
                startTime: wx.getStorageSync('current_focus_session')?.startTime || new Date(Date.now() - duration * 60 * 1000).toISOString(),
                endTime: now.toISOString(),
                duration: duration,

                // 暂停信息
                pauseRecords: this.data.pauseRecords,
                totalPauseCount: totalPauseCount,
                totalPauseDuration: totalPauseDuration,

                // 切后台信息
                backgroundRecords: this.data.backgroundRecords,
                totalBackgroundCount: totalBackgroundCount,
                totalBackgroundDuration: totalBackgroundDuration,

                // 新增白噪音与Lap
                whiteNoise: this.data.currentWhiteNoise || 'none',
                lapRecords: this.data.lapRecords,
                timestamp: Date.now(),

                // 经验值与元数据 (Plan B: 10 + Duration * 2)
                exp: 10 + (duration * 2),
                created_at: now
            };

            const app = getApp();

            // 定义保存任务
            const saveTask = new Promise((resolve) => {
                // 如果云端不可用，直接存本地
                if (!app.globalData.isCloudAvailable) {
                    this.saveRecordToLocal(record);
                    resolve();
                    return;
                }

                // 尝试云端保存
                const db = wx.cloud.database();
                db.collection('FocusRecords').add({
                    data: record
                }).then(res => {
                    resolve();
                }).catch(err => {
                    console.error('记录上传失败，转存本地', err);
                    this.saveRecordToLocal(record);
                    wx.showToast({
                        title: i18n.t('focus.savedLocally'),
                        icon: 'none'
                    });
                    // 给一点点时间让 Toast 显示
                    setTimeout(resolve, 500);
                });
            });

            // 等待保存完成后再跳转
            saveTask.then(() => {
                // 番茄钟模式下，专注记录保存后不直接跳转，而是继续休息逻辑
                if (this.data.mode === 'pomodoro') {
                    this.isSubmitting = false; // Release lock for next cycle
                    return;
                }

                app.globalData.isFocusing = false;
                wx.setKeepScreenOn({ keepScreenOn: false });
                // Clean up session on success
                wx.removeStorageSync('current_focus_session');

                sound.playSound(sound.SOUNDS.COMPLETE);
                wx.vibrateLong();
                wx.redirectTo({
                    url: `/pages/result/result?duration=${Math.max(1, duration)}&mode=${this.data.mode}&task=${encodeURIComponent(this.data.taskName)}&exp=${record.exp}`
                });
            });
        }

        // Pomodoro Cycle Logic
        if (this.data.mode === 'pomodoro') {
            // ... (Rest of logic)
            wx.vibrateLong();

            if (!this.data.isBreak) {
                // Focus ended, start Break
                this._progress = 1.0;
                this.setData({
                    isBreak: true,
                    displayTime: '05:00' // Update display immediately
                });

                // 5 min break
                this.initTimer(5 * 60, 'countdown');

                wx.showModal({
                    title: i18n.t('focus.focusComplete'),
                    content: i18n.t('focus.sessionComplete', { session: this.data.currentSession }),
                    showCancel: false,
                    confirmText: '开始休息',
                    confirmColor: this.data.themeColor || '#13EC5B'
                });
            } else {
                // Break ended logic
                this.handlePomodoroBreakEnd();
            }
            this.isSubmitting = false; // Release lock if strictly Pomodoro cycle transition
            return;
        }
    },

    // 处理番茄钟休息结束
    handlePomodoroBreakEnd() {
        const nextSession = this.data.currentSession + 1;
        const app = getApp();

        // 简单逻辑：假设番茄钟一轮结束就是直接到下一轮或者完成
        // 这里简化为提示用户是否继续
        if (app && app.globalData) app.globalData.isFocusing = false;

        wx.showModal({
            title: i18n.t('focus.breakEnd'),
            content: i18n.t('focus.readyNextSession', { session: nextSession }),
            cancelText: i18n.t('focus.end'),
            confirmText: '继续专注',
            confirmColor: this.data.themeColor || '#13EC5B',
            success: (res) => {
                if (res.confirm) {
                    this._progress = 1.0;
                    this.setData({
                        isBreak: false,
                        displayTime: '25:00',
                        currentSession: nextSession
                    });
                    this.initTimer(25 * 60, 'countdown');
                    app.globalData.isFocusing = true;
                } else {
                    const totalDuration = this.data.currentSession * 25; // 估算
                    wx.redirectTo({
                        url: `/pages/result/result?duration=${totalDuration}&task=${encodeURIComponent(this.data.taskName)}`
                    });
                }
            }
        });
    },

    // 保存到本地缓存
    saveRecordToLocal(record) {
        // 异步保存到本地缓存
        wx.getStorage({
            key: 'offline_records',
            success: (res) => {
                let offlineRecords = res.data || [];
                offlineRecords.push({
                    ...record,
                    _localId: Date.now()
                });
                wx.setStorage({
                    key: 'offline_records',
                    data: offlineRecords
                });
            },
            fail: () => {
                // 初次存储
                const offlineRecords = [{
                    ...record,
                    _localId: Date.now()
                }];
                wx.setStorage({
                    key: 'offline_records',
                    data: offlineRecords
                });
            }
        });
    }
});
