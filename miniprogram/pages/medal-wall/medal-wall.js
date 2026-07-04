// miniprogram/pages/medal-wall/medal-wall.js
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const { i18n } = require('../../utils/i18n.js');
const app = getApp();

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        userInfo: null,
        earnedMedals: [],
        translations: {}
    },

    onLoad() {
        this.updateTranslations();
        this.setData({ userInfo: app.globalData.userInfo });
        this.loadMedals();
        this._boundOnLanguageChanged = this.onLanguageChanged.bind(this);
        if (app && app.globalData && app.globalData.globalEventBus) {
            app.globalData.globalEventBus.on('languageChanged', this._boundOnLanguageChanged);
        }
    },

    onShow() {
        this.updateTranslations();
    },

    onLanguageChanged() {
        this.updateTranslations();
        this.loadMedals();
    },

    onUnload() {
        if (app && app.globalData && app.globalData.globalEventBus && this._boundOnLanguageChanged) {
            app.globalData.globalEventBus.off('languageChanged', this._boundOnLanguageChanged);
        }
    },

    updateTranslations() {
        this.setData({
            translations: {
                title: i18n.t('medalWall.title'),
                titleBadge: i18n.t('medalWall.titleBadge'),
                wallTitle: i18n.t('medalWall.wallTitle'),
                wallCount: i18n.t('medalWall.wallCount'),
                slogan: i18n.t('medalWall.slogan'),
                share: i18n.t('medalWall.share'),
                saveImage: i18n.t('medalWall.saveImage'),
                shareToFriend: i18n.t('medalWall.shareToFriend'),
                useTopRightShare: i18n.t('medalWall.useTopRightShare'),
                generating: i18n.t('medalWall.generating'),
                saving: i18n.t('medalWall.saving'),
                saved: i18n.t('medalWall.saved'),
                needSavePermission: i18n.t('medalWall.needSavePermission'),
                pleaseAllowSave: i18n.t('medalWall.pleaseAllowSave'),
                goAuthorize: i18n.t('medalWall.goAuthorize'),
                authorizeFailed: i18n.t('medalWall.authorizeFailed'),
                focusMaster: i18n.t('medalWall.focusMaster'),
                earnedMedalsCount: i18n.t('medalWall.earnedMedalsCount'),
                microFocusSlogan: i18n.t('medalWall.microFocusSlogan'),
                saveFailed: i18n.t('medalWall.saveFailed'),
                generateFailed: i18n.t('medalWall.generateFailed'),
                privacyNotConfigured: i18n.t('medalWall.privacyNotConfigured'),
                privacyDescription: i18n.t('medalWall.privacyDescription'),
                gotIt: i18n.t('medalWall.gotIt'),
                pleaseAllowSaveApp: i18n.t('medalWall.pleaseAllowSaveApp'),
                brandName: i18n.t('medalWall.brandName')
            }
        });
    },

    loadMedals() {
        const lang = i18n.getCurrentLanguage();
        const medalTranslations = i18n.t('medalWall.medals');

        // 勋章列表与 medals.js 保持一致
        const allMedals = [
            { id: 'first_focus', icon: '/image/medal_first_focus.png', iconEarned: '/image/medal_first_focus_earned.png' },
            { id: 'deep_focus', icon: '/image/medal_deep_focus.png', iconEarned: '/image/medal_deep_focus_earned.png' },
            { id: 'early_bird', icon: '/image/medal_early_bird.png', iconEarned: '/image/medal_early_bird_earned.png' },
            { id: 'focus_master', icon: '/image/medal_focus_master.png', iconEarned: '/image/medal_focus_master_earned.png' },
            { id: 'consistent', icon: '/image/medal_consistent.png', iconEarned: '/image/medal_consistent_earned.png' },
            { id: 'flow', icon: '/image/medal_flow.png', iconEarned: '/image/medal_flow_earned.png' },
            { id: 'master', icon: '/image/medal_master.png', iconEarned: '/image/medal_master_earned.png' },
            { id: 'streak7', icon: '/image/medal_streak7.png', iconEarned: '/image/medal_streak7_earned.png' },
            { id: 'hundred', icon: '/image/medal_hundred.png', iconEarned: '/image/medal_hundred_earned.png' },
            { id: 'night_owl', icon: '/image/medal_night_owl.png', iconEarned: '/image/medal_night_owl_earned.png' },
            { id: 'zen', icon: '/image/medal_zen.png', iconEarned: '/image/medal_zen_earned.png' },
            { id: 'social', icon: '/image/medal_social.png', iconEarned: '/image/medal_social_earned.png' }
        ];

        const earnedMedalIds = wx.getStorageSync('earnedMedals') || [];

        // 标记是否已获得并添加翻译
        const medalsWithStatus = allMedals.map(m => {
            const medalData = medalTranslations[m.id];
            return {
                ...m,
                name: medalData?.name || m.id,
                condition: medalData?.condition || '',
                isEarned: earnedMedalIds.includes(m.id)
            };
        });

        this.setData({
            allMedals: medalsWithStatus,
            earnedMedals: medalsWithStatus.filter(m => m.isEarned)
        });
    },

    shareWall() {
        wx.showActionSheet({
            itemList: [this.data.translations.shareToFriend],
            success: () => {
                wx.showToast({ title: this.data.translations.useTopRightShare, icon: 'none' });
            }
        });
    },

    saveToAlbum() {
        const t = this.data.translations;
        wx.getSetting({
            success: (res) => {
                if (res.authSetting['scope.writePhotosAlbum'] === false) {
                    wx.showModal({
                        title: t.needSavePermission,
                        content: t.pleaseAllowSave,
                        confirmText: t.goAuthorize,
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
                            wx.showToast({ title: t.authorizeFailed, icon: 'none' });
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
        wx.showLoading({ title: this.data.translations.generating });
        const query = wx.createSelectorQuery();
        query.select('#wallCanvas')
            .fields({ node: true, size: true })
            .exec((res) => {
                if (!res[0]) {
                    wx.hideLoading();
                    return;
                }
                this.drawWall(res[0].node, res[0].width, res[0].height);
            });
    },

    async drawWall(canvas, width, height) {
        const t = this.data.translations;
        const ctx = canvas.getContext('2d');
        // [防御性修复] 防止 getWindowInfo 返回 null
        let dpr = 1;
        try {
            const win = wx.getWindowInfo ? wx.getWindowInfo() : null;
            dpr = (win && win.pixelRatio) ? win.pixelRatio : (wx.getSystemInfoSync().pixelRatio || 1);
        } catch (e) { dpr = 1; }
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        const themeColor = this.data.themeColor || '#13EC5B';

        // 1. Background
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, '#E8FFF0');
        gradient.addColorStop(1, '#FFFFFF');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // 2. Header
        // Avatar Circle
        const avatarY = 80;
        ctx.beginPath();
        ctx.arc(width / 2, avatarY, 40, 0, 2 * Math.PI);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow

        // Avatar Image
        if (this.data.userInfo?.avatarUrl) {
            try {
                const avatarImg = await this.loadImage(canvas, this.data.userInfo.avatarUrl);
                ctx.save();
                ctx.beginPath();
                ctx.arc(width / 2, avatarY, 40, 0, 2 * Math.PI);
                ctx.clip();
                ctx.drawImage(avatarImg, width / 2 - 40, avatarY - 40, 80, 80);
                ctx.restore();
            } catch (e) {
                this.drawDefaultAvatar(ctx, width / 2, avatarY);
            }
        } else {
            this.drawDefaultAvatar(ctx, width / 2, avatarY);
        }

        // Nickname
        ctx.fillStyle = '#1E293B';
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center'; // Ensure centered
        ctx.fillText(this.data.userInfo?.nickName || t.focusMaster, width / 2, avatarY + 60);

        // 3. Title
        const titleY = avatarY + 120;
        ctx.fillStyle = themeColor;
        ctx.font = 'bold 36px sans-serif';
        ctx.fillText(t.wallTitle, width / 2, titleY);

        ctx.fillStyle = '#64748B';
        ctx.font = '16px sans-serif';
        ctx.fillText(`—— ${t.earnedMedalsCount.replace('{count}', this.data.earnedMedals.length)} ——`, width / 2, titleY + 40);

        // 4. Medals Grid
        const startY = titleY + 80;
        const colCount = 2;
        const padding = 32;
        const gridGap = 24;
        const cardW = (width - padding * 2 - gridGap) / 2;
        const cardH = 100;

        // Clip content area
        ctx.save();
        ctx.beginPath();
        ctx.rect(padding, startY, width - padding * 2, height - startY - 60);
        ctx.clip();

        // Load all medal images first
        const loadPromises = this.data.earnedMedals.map(async (medal, index) => {
            try {
                const img = await this.loadImage(canvas, medal.iconEarned);
                return { index, img, medal };
            } catch (e) {
                console.warn('Failed to load medal image:', medal.name);
                return { index, img: null, medal };
            }
        });

        const loadedItems = await Promise.all(loadPromises);

        loadedItems.forEach(({ index, img, medal }) => {
            const col = index % colCount;
            const row = Math.floor(index / colCount);
            const x = padding + col * (cardW + gridGap);
            const y = startY + row * (cardH + gridGap);

            // Card Bg
            ctx.fillStyle = '#FFFFFF';
            // Round Rect
            const r = 12;
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.lineTo(x + cardW - r, y);
            ctx.quadraticCurveTo(x + cardW, y, x + cardW, y + r);
            ctx.lineTo(x + cardW, y + cardH - r);
            ctx.quadraticCurveTo(x + cardW, y + cardH, x + cardW - r, y + cardH);
            ctx.lineTo(x + r, y + cardH);
            ctx.quadraticCurveTo(x, y + cardH, x, y + cardH - r);
            ctx.lineTo(x, y + r);
            ctx.quadraticCurveTo(x, y, x + r, y);
            ctx.fill();

            // Icon Bg
            ctx.fillStyle = themeColor + '1A';
            ctx.beginPath();
            ctx.arc(x + 40, y + cardH / 2, 24, 0, 2 * Math.PI);
            ctx.fill();

            // Icon Image
            if (img) {
                // Draw Image centered in circle (48x48)
                ctx.drawImage(img, x + 40 - 24, y + cardH / 2 - 24, 48, 48);
            } else {
                // Fallback if image fails? Maybe just empty or text
            }

            // Name
            ctx.fillStyle = '#1E293B';
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(medal.name, x + 80, y + cardH / 2);
        });
        ctx.restore();

        // 5. Footer
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom'; // Align bottom
        ctx.fillText(t.microFocusSlogan, width / 2, height - 30);

        // Save
        this.saveCanvasImage(canvas);
    },

    loadImage(canvas, src) {
        return new Promise((resolve, reject) => {
            const img = canvas.createImage();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    },

    drawDefaultAvatar(ctx, x, y) {
        const radius = 40;
        ctx.fillStyle = '#E2E8F0';
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath();
        ctx.arc(x, y - 8, 12, 0, 2 * Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x, y + 24, 18, 14, 0, 0, 2 * Math.PI);
        ctx.fill();
    },



    saveCanvasImage(canvas) {
        const t = this.data.translations;
        wx.showLoading({ title: t.saving });
        // [防御性修复] 保持与初始化一致的 DPR 逻辑
        let dpr = 1;
        try {
            const win = wx.getWindowInfo ? wx.getWindowInfo() : null;
            dpr = (win && win.pixelRatio) ? win.pixelRatio : (wx.getSystemInfoSync().pixelRatio || 1);
        } catch (e) { dpr = 1; }

        wx.canvasToTempFilePath({
            canvas,
            x: 0,
            y: 0,
            width: canvas.width / dpr,
            height: canvas.height / dpr,
            destWidth: Math.floor(canvas.width),
            destHeight: Math.floor(canvas.height),
            fileType: 'png',
            quality: 1,
            success: (res) => {
                const filePath = res.tempFilePath;
                wx.saveImageToPhotosAlbum({
                    filePath,
                    success: () => {
                        wx.hideLoading();
                        wx.showToast({ title: t.saved, icon: 'success' });
                    },
                    fail: (err) => {
                        wx.hideLoading();
                        console.error('保存相册失败:', err);

                        // 隐私协议错误
                        if (err.errno === 112 || err.errMsg.includes('privacy')) {
                            wx.showModal({
                                title: t.privacyNotConfigured,
                                content: t.privacyDescription,
                                showCancel: false,
                                confirmText: t.gotIt
                            });
                            return;
                        }

                        // 如果因为权限失败，提示授权
                        if (err.errMsg && (err.errMsg.includes('auth') || err.errMsg.includes('deny'))) {
                            this.showAuthModal();
                        } else {
                            wx.showToast({ title: t.saveFailed + ': ' + (err.errMsg || ''), icon: 'none' });
                            this.playErrorSound();
                        }
                    }
                });
            },
            fail: (err) => {
                wx.hideLoading();
                console.error('生成图片失败:', err);
                wx.showToast({ title: t.generateFailed, icon: 'none' });
                this.playErrorSound();
            }
        });
    },

    showAuthModal() {
        const t = this.data.translations;
        wx.showModal({
            title: t.needSavePermission,
            content: t.pleaseAllowSaveApp,
            confirmText: t.goAuthorize,
            success: (res) => {
                if (res.confirm) wx.openSetting();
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


    onShareAppMessage() {
        const t = this.data.translations;
        return {
            title: t.earnedMedalsCount.replace('{count}', this.data.earnedMedals.length),
            path: '/pages/medals/medals',
            imageUrl: '/image/分享卡片封面图.png'
        };
    }
});
