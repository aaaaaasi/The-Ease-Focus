// miniprogram/pages/result/result.js
const { i18n } = require('../../utils/i18n.js');
const sound = require('../../utils/sound.js');
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const app = getApp();

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        duration: 0,
        exp: 0,
        taskName: '',
        language: 'zh',
        translations: {}
    },

    updateTranslations() {
        this.setData({
            translations: {
                congrats: i18n.t('result.congrats'),
                youDidIt: i18n.t('result.youDidIt'),
                focusMinutes: i18n.t('result.focusMinutes'),
                expPoints: i18n.t('result.expPoints'),
                task: i18n.t('result.task'),
                generateShare: i18n.t('result.generateShare'),
                backHome: i18n.t('result.backHome')
            }
        });
    },

    onLoad(options) {
        const lang = i18n.getCurrentLanguage();
        const duration = Math.max(1, parseInt(options.duration || 1));
        const expGained = parseInt(options.exp || 10);
        const taskName = decodeURIComponent(options.task || '');

        // --- Gamification Level Up Logic ---
        const savedStats = wx.getStorageSync(app.getUserCacheKey('user_stats'));
        const previousExp = savedStats ? (savedStats.totalExp || 0) : 0;
        const previousLevel = 1 + Math.floor(previousExp / 200);
        const newExp = previousExp + expGained;
        const newLevel = 1 + Math.floor(newExp / 200);

        let showLevelUp = false;
        let newLevelName = '';
        if (newLevel > previousLevel) {
            showLevelUp = true;
            newLevelName = i18n.t('profile.levelApprentice');
            if (newLevel >= 5) newLevelName = i18n.t('profile.levelTraveler');
            if (newLevel >= 10) newLevelName = i18n.t('profile.levelExpert');
            if (newLevel >= 20) newLevelName = i18n.t('profile.levelMaster');
            if (newLevel >= 50) newLevelName = i18n.t('profile.levelSupreme');
            wx.vibrateHeavy();
            sound.playSound(sound.SOUNDS.COMPLETE);
        }

        this.setData({
            language: lang,
            duration: duration,
            exp: expGained,
            taskName: taskName,
            showLevelUp,
            newLevel,
            newLevelName
        });

        // Optimistically update cache to prevent double-upgrade
        if (savedStats && showLevelUp) {
            savedStats.totalExp = newExp;
            savedStats.level = newLevel;
            savedStats.levelName = newLevelName;
            wx.setStorageSync(app.getUserCacheKey('user_stats'), savedStats);
        }
        // -----------------------------------

        this.updateTranslations();
        // 设置导航栏标题
        wx.setNavigationBarTitle({
            title: i18n.t('result.congrats')
        });
        // 首次专注：展示数据归属说明（比勋章弹窗早 500ms，避免叠弹窗）
        this._maybeShowSyncNotice();
        // 延迟检测，等待动画开始（延长至 1500ms，给 syncNotice 让路）
        setTimeout(() => this.checkNewMedals(), 1500);
    },

    // 首次专注完成时，向用户说明记录自动同步机制（每个账号仅弹一次）
    _maybeShowSyncNotice() {
        const noticeKey = app.getUserCacheKey('hasShownSyncNotice');
        if (wx.getStorageSync(noticeKey)) return;
        // 略延迟，等结果页动画完成
        setTimeout(() => {
            wx.showModal({
                title: i18n.t('index.syncNoticeTitle'),
                content: i18n.t('index.syncNoticeContent'),
                showCancel: false,
                confirmText: i18n.t('index.syncNoticeConfirm'),
                confirmColor: '#13EC5B',
                success: () => {
                    wx.setStorageSync(noticeKey, true);
                }
            });
        }, 800);
    },

    closeLevelUp() {
        sound.playSound(sound.SOUNDS.TAP);
        this.setData({ showLevelUp: false });
    },

    onShow() {
        this.updateTranslations();
    },
    goBack() { sound.playSound(sound.SOUNDS.TAP); wx.reLaunch({ url: '/pages/index/index' }); },

    generateShareImage() {
        sound.playSound(sound.SOUNDS.TAP);

        // 权限预检
        wx.getSetting({
            success: (res) => {
                if (res.authSetting['scope.writePhotosAlbum'] === false) {
                    wx.showModal({
                        title: i18n.t('result.needPermission'),
                        content: i18n.t('result.allowPhotoAccess'),
                        confirmText: i18n.t('result.goToSettings'),
                        success: (modalRes) => {
                            if (modalRes.confirm) wx.openSetting();
                        }
                    });
                } else if (res.authSetting['scope.writePhotosAlbum'] === undefined) {
                    wx.authorize({
                        scope: 'scope.writePhotosAlbum',
                        success: () => this.performGenerate(),
                        fail: () => {
                            this.playErrorSound();
                            wx.showToast({ title: i18n.t('errors.authFailed'), icon: 'none' });
                        }
                    });
                } else {
                    this.performGenerate();
                }
            },
            fail: () => this.performGenerate()
        });
    },

    performGenerate() {
        wx.showLoading({ title: i18n.t('result.generating') });
        const query = wx.createSelectorQuery();
        query.select('#shareCanvas').fields({ node: true, size: true }).exec((res) => {
            if (!res[0]) {
                wx.hideLoading();
                return;
            }
            const canvas = res[0].node;
            const ctx = canvas.getContext('2d');
            const dpr = wx.getWindowInfo().pixelRatio;

            // Set dimensions (fixed size for poster logic)
            canvas.width = 375 * dpr;
            canvas.height = 500 * dpr;
            ctx.scale(dpr, dpr);

            // Draw Background
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, 375, 500);

            // Draw Header Decoration
            ctx.fillStyle = '#10B981'; // Primary Color
            ctx.beginPath();
            ctx.arc(187.5, -100, 300, 0, 2 * Math.PI);
            ctx.fill();

            // Draw Title
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 24px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const posterTitle = this.data.language === 'en' ? 'Ease Focus' : '微专注';
            ctx.fillText(posterTitle, 187.5, 60);

            // Draw Main Time
            ctx.fillStyle = '#1F2937';
            ctx.font = 'bold 80px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.data.duration + 'm', 187.5, 220);

            // Draw Label
            ctx.fillStyle = '#6B7280';
            ctx.font = '20px sans-serif';
            const labelText = this.data.language === 'en' ? 'Focus Duration' : '专注时长';
            ctx.fillText(labelText, 187.5, 260);

            // Draw Task Name
            if (this.data.taskName) {
                ctx.fillStyle = '#10B981';
                ctx.font = 'bold 24px sans-serif';
                ctx.fillText(this.data.taskName, 187.5, 340);
            }

            // Draw Footer
            ctx.fillStyle = '#9CA3AF';
            ctx.font = '14px sans-serif';
            const footerText = this.data.language === 'en'
                ? '”Too busy being excellent.”'
                : '”我现在没空，忙着优秀”';
            ctx.fillText(footerText, 187.5, 450);

            // Save
            setTimeout(() => {
                wx.canvasToTempFilePath({
                    canvas,
                    x: 0,
                    y: 0,
                    width: 375,
                    height: 500,
                    destWidth: 375 * dpr,
                    destHeight: 500 * dpr,
                    success: (res) => {
                        this.saveImageToAlbum(res.tempFilePath);
                    },
                    fail: (err) => {
                        wx.hideLoading();
                        this.playErrorSound();
                        wx.showToast({ title: i18n.t('result.generateFailed'), icon: 'none' });
                    }
                });
            }, 200);
        });
    },

    saveImageToAlbum(tempFilePath) {
        wx.saveImageToPhotosAlbum({
            filePath: tempFilePath,
            success: () => {
                wx.hideLoading();
                wx.showToast({ title: i18n.t('result.savedToAlbum'), icon: 'success' });
            },
            fail: (err) => {
                wx.hideLoading();
                if (err.errMsg.includes('auth deny') || err.errMsg.includes('authorize:fail')) {
                    wx.showModal({
                        title: i18n.t('common.tip'),
                        content: i18n.t('result.needAlbumPermission'),
                        success: (res) => {
                            if (res.confirm) wx.openSetting();
                        }
                    });
                } else {
                    this.playErrorSound();
                    wx.showToast({ title: i18n.t('result.saveFailed'), icon: 'none' });
                }
            }
        });
    },

    playErrorSound() {
        const audio = wx.createInnerAudioContext();
        audio.src = '/audio/error.mp3';
        audio.onEnded(() => audio.destroy());
        audio.onError(() => audio.destroy());
        audio.play();
    },

    // Issue 12: 新勋章检测
    checkNewMedals() {
        const duration = this.data.duration;
        const lang = this.data.language || 'zh';
        const now = new Date();
        const hour = now.getHours();

        let earnedMedals = wx.getStorageSync(app.getUserCacheKey('earnedMedals')) || [];
        const newMedals = [];

        // 勋章定义（中英文）
        const medalDefs = {
            first_focus: { zh: '首次专注', en: 'First Focus', icon: '/image/medal_first_focus.png' },
            deep_focus: { zh: '深度专注', en: 'Deep Focus', icon: '/image/medal_deep_focus.png' },
            early_bird: { zh: '早起鸟', en: 'Early Bird', icon: '/image/medal_early_bird.png' },
            night_owl: { zh: '夜猫子', en: 'Night Owl', icon: '/image/medal_night_owl.png' },
            flow: { zh: '心流状态', en: 'Flow State', icon: '/image/medal_flow.png' }
        };

        // 1. 首次专注
        if (!earnedMedals.includes('first_focus')) {
            newMedals.push({ id: 'first_focus', ...medalDefs.first_focus });
        }

        // 2. 深度专注 (>45min)
        if (duration >= 45 && !earnedMedals.includes('deep_focus')) {
            newMedals.push({ id: 'deep_focus', ...medalDefs.deep_focus });
        }

        // 3. 早起鸟 (6-9)
        if (hour >= 6 && hour < 9 && !earnedMedals.includes('early_bird')) {
            newMedals.push({ id: 'early_bird', ...medalDefs.early_bird });
        }

        // 4. 夜猫子 (22-2)
        if ((hour >= 22 || hour < 2) && !earnedMedals.includes('night_owl')) {
            newMedals.push({ id: 'night_owl', ...medalDefs.night_owl });
        }

        // 5. 心流状态 (>120min)
        if (duration >= 120 && !earnedMedals.includes('flow')) {
            newMedals.push({ id: 'flow', ...medalDefs.flow });
        }

        if (newMedals.length > 0) {
            // 保存新勋章
            const newIds = newMedals.map(m => m.id);
            earnedMedals = [...earnedMedals, ...newIds];
            wx.setStorageSync(app.getUserCacheKey('earnedMedals'), earnedMedals);

            // 提示用户
            const names = newMedals.map(m => lang === 'en' ? m.en : m.zh).join(lang === 'en' ? ', ' : '、');
            wx.showModal({
                title: lang === 'en' ? '🎉 New Medal Unlocked!' : '🎉 解锁新勋章',
                content: lang === 'en' ?
                    `You earned: ${names}!` :
                    `恭喜获得：${names}！`,
                showCancel: false,
                confirmText: lang === 'en' ? 'View' : '去查看',
                success: (res) => {
                    if (res.confirm) {
                        wx.navigateTo({ url: '/pages/medal-wall/medal-wall' });
                    }
                }
            });
        }
    },

    onShareAppMessage() {
        const lang = i18n.getCurrentLanguage();
        const duration = this.data.duration;
        return {
            title: lang === 'en' ? `I focused for ${duration} minutes!` : `我专注了 ${duration} 分钟！`,
            path: '/pages/index/index',
            imageUrl: '/image/分享卡片封面图.png'
        };
    },

    onShareTimeline() {
        const lang = i18n.getCurrentLanguage();
        const duration = this.data.duration;
        return {
            title: lang === 'en' ? `I focused for ${duration} minutes!` : `我专注了 ${duration} 分钟！`,
            imageUrl: '/image/分享卡片封面图.png',
            query: ''
        };
    }
});
