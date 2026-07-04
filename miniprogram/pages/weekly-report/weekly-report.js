// miniprogram/pages/weekly-report/weekly-report.js
const app = getApp();
const { i18n } = require('../../utils/i18n.js');
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        dateRange: '',
        userInfo: {},
        totalHours: 0,
        trend: 0,
        trendAbs: 0,
        weeklyData: [],
        achievements: [],
        posterTemplates: [],
        selectedTemplate: 'minimal',
        posterOptions: {
            showAchievement: false
        },
        translations: {}
    },

    updateTranslations() {
        this.setData({
            translations: {
                title: i18n.t('weeklyReport.title'),
                weeklyReport: i18n.t('weeklyReport.weeklyReport'),
                focusMaster: i18n.t('weeklyReport.focusMaster'),
                efficientWeek: i18n.t('weeklyReport.efficientWeek'),
                thisWeekYouFocused: i18n.t('weeklyReport.thisWeekYouFocused'),
                hours: i18n.t('weeklyReport.hours'),
                increased: i18n.t('weeklyReport.increased'),
                decreased: i18n.t('weeklyReport.decreased'),
                by: i18n.t('weeklyReport.by'),
                dailyFocusDuration: i18n.t('weeklyReport.dailyFocusDuration'),
                dailyCheckIn: i18n.t('weeklyReport.dailyCheckIn'),
                achievementsThisWeek: i18n.t('weeklyReport.achievementsThisWeek'),
                noNewAchievements: i18n.t('weeklyReport.noNewAchievements'),
                selectPosterStyle: i18n.t('weeklyReport.selectPosterStyle'),
                showAchievementBadge: i18n.t('weeklyReport.showAchievementBadge'),
                generatePoster: i18n.t('weeklyReport.generatePoster'),
                generating: i18n.t('weeklyReport.generating'),
                generateFailed: i18n.t('weeklyReport.generateFailed'),
                savedToAlbum: i18n.t('weeklyReport.savedToAlbum'),
                saveFailed: i18n.t('weeklyReport.saveFailed')
            },
            posterTemplates: [
                { id: 'minimal', name: i18n.t('weeklyReport.minimal') },
                { id: 'gradient', name: i18n.t('weeklyReport.gradient') },
                { id: 'dark', name: i18n.t('weeklyReport.dark') },
                { id: 'warm', name: i18n.t('weeklyReport.warm') }
            ]
        });
    },

    onLoad() {
        this.updateTranslations();
        this.setData({
            userInfo: app.globalData.userInfo || {}
        });

        this.calculateWeeklyStats();
    },

    onShow() {
        this.updateTranslations();
        if (app.globalData.userInfo) {
            this.setData({ userInfo: app.globalData.userInfo });
        }
        // 设置导航栏标题
        wx.setNavigationBarTitle({
            title: i18n.t('weeklyReport.title')
        });
    },

    selectTemplate(e) {
        const id = e.currentTarget.dataset.id;
        this.setData({ selectedTemplate: id });
    },

    toggleShowAchievement() {
        this.setData({
            'posterOptions.showAchievement': !this.data.posterOptions.showAchievement
        });
    },

    generatePoster() {
        wx.showLoading({ title: this.data.translations.generating, mask: true });

        const query = wx.createSelectorQuery();
        query.select('#reportCanvas')
            .fields({ node: true, size: true })
            .exec(res => {
                if (!res[0]) {
                    wx.hideLoading();
                    wx.showToast({ title: this.data.translations.generateFailed, icon: 'none' });
                    return;
                }

                const canvas = res[0].node;
                const ctx = canvas.getContext('2d');

                canvas.width = 375;
                canvas.height = 667;

                this.drawPoster(ctx, canvas).then(() => {
                    this.saveToAlbum(canvas);
                }).catch(err => {
                    wx.hideLoading();
                    console.error('绘制失败:', err);
                    wx.showToast({ title: this.data.translations.generateFailed, icon: 'none' });
                });
            });
    },

    async drawPoster(ctx, canvas) {
        const w = canvas.width;
        const h = canvas.height;
        const themeColor = this.data.themeColor;
        const tpl = this.data.selectedTemplate;

        // 1. Background
        this.drawBackground(ctx, w, h, themeColor, tpl);

        // 2. Header
        this.drawHeader(ctx, w, themeColor);

        // 3. Stats
        await this.drawStats(ctx, w, themeColor);

        // 4. Chart
        this.drawChart(ctx, w, themeColor);

        // 5. Achievements (optional)
        if (this.data.posterOptions.showAchievement && this.data.achievements.length > 0) {
            this.drawAchievements(ctx, w, themeColor);
        }

        // 6. Footer
        this.drawFooter(ctx, w, h, themeColor);
    },

    drawBackground(ctx, w, h, color, tpl) {
        let gradient;

        switch (tpl) {
            case 'gradient':
                gradient = ctx.createLinearGradient(0, 0, w, h);
                gradient.addColorStop(0, '#F0FDF4');
                gradient.addColorStop(1, '#DCFCE7');
                break;
            case 'dark':
                gradient = ctx.createLinearGradient(0, 0, 0, h);
                gradient.addColorStop(0, '#1E293B');
                gradient.addColorStop(1, '#0F172A');
                break;
            case 'warm':
                gradient = ctx.createLinearGradient(0, 0, w, h);
                gradient.addColorStop(0, '#FEF3C7');
                gradient.addColorStop(1, '#FDE68A');
                break;
            default:
                gradient = ctx.createLinearGradient(0, 0, 0, h);
                gradient.addColorStop(0, '#F8FAFC');
                gradient.addColorStop(1, '#F1F5F9');
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        // Decorative circle
        ctx.fillStyle = color + '15';
        ctx.beginPath();
        ctx.arc(w * 0.8, -50, 150, 0, Math.PI * 2);
        ctx.fill();
    },

    drawHeader(ctx, w, color) {
        const isDark = this.data.selectedTemplate === 'dark';
        const lang = i18n.getCurrentLanguage();

        ctx.textAlign = 'left';

        // Title
        ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
        ctx.font = '600 14px system-ui';
        ctx.fillText(i18n.t('weeklyReport.weeklyReport'), 24, 40);

        // Date
        ctx.fillStyle = isDark ? '#F1F5F9' : '#1E293B';
        ctx.font = '800 22px system-ui';
        ctx.fillText(this.data.dateRange, 24, 68);

        // User info
        const userInfo = this.data.userInfo;
        if (userInfo && userInfo.nickName) {
            ctx.fillStyle = isDark ? '#CBD5E1' : '#475569';
            ctx.font = '500 12px system-ui';
            ctx.textAlign = 'right';
            ctx.fillText(userInfo.nickName, w - 24, 50);
        }
        ctx.textAlign = 'left';
    },

    async drawStats(ctx, w, color) {
        const isDark = this.data.selectedTemplate === 'dark';
        const lang = i18n.getCurrentLanguage();
        const y = 110;

        // Main highlight
        ctx.fillStyle = isDark ? '#F1F5F9' : '#1E293B';
        ctx.font = '800 28px system-ui';
        ctx.fillText(i18n.t('weeklyReport.efficientWeek'), 24, y);

        // Stats text
        ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
        ctx.font = '500 15px system-ui';

        const trendText = this.data.trend >= 0 ? i18n.t('weeklyReport.increased') : i18n.t('weeklyReport.decreased');
        const statsText = lang === 'en'
            ? `${i18n.t('weeklyReport.thisWeekYouFocused')} ${this.data.totalHours} ${i18n.t('weeklyReport.hours')}, ${trendText} ${this.data.trendAbs}% ${i18n.t('weeklyReport.by')} last week`
            : `本周专注 ${this.data.totalHours} 小时，比上周${trendText} ${this.data.trendAbs}%`;
        ctx.fillText(statsText, 24, y + 28);

        // Big number
        ctx.fillStyle = color;
        ctx.font = '900 72px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(this.data.totalHours.toString(), w / 2, y + 120);

        ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
        ctx.font = '500 16px system-ui';
        ctx.fillText(i18n.t('weeklyReport.hours'), w / 2, y + 145);
        ctx.textAlign = 'left';
    },

    drawChart(ctx, w, color) {
        const isDark = this.data.selectedTemplate === 'dark';
        const data = this.data.weeklyData;
        const startX = 24;
        const chartW = w - 48;
        const barW = chartW / 7 - 8;
        const baseY = 340;
        const maxH = 120;

        // Chart background
        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.05)' : '#FFFFFF';
        this.roundRect(ctx, startX - 8, 260, chartW + 16, 160, 16);
        ctx.fill();

        // Bars
        data.forEach((item, i) => {
            const x = startX + i * (barW + 8);
            const barH = Math.max((item.percentage / 100) * maxH, 8);

            if (item.hours > 0) {
                const gradient = ctx.createLinearGradient(x, baseY - barH, x, baseY);
                gradient.addColorStop(0, color);
                gradient.addColorStop(1, color + '80');
                ctx.fillStyle = gradient;
            } else {
                ctx.fillStyle = isDark ? '#334155' : '#E2E8F0';
            }

            this.roundRect(ctx, x, baseY - barH, barW, barH, 4);
            ctx.fill();

            // Day label
            ctx.fillStyle = item.hours > 0
                ? (isDark ? '#F1F5F9' : '#1E293B')
                : (isDark ? '#64748B' : '#94A3B8');
            ctx.font = '700 11px system-ui';
            ctx.textAlign = 'center';
            ctx.fillText(item.dayName, x + barW / 2, baseY + 16);
        });
        ctx.textAlign = 'left';
    },

    drawAchievements(ctx, w, color) {
        const isDark = this.data.selectedTemplate === 'dark';
        const achievements = this.data.achievements;
        const y = 430;

        ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
        ctx.font = '700 13px system-ui';
        ctx.fillText(i18n.t('weeklyReport.achievementsThisWeek'), 24, y);

        achievements.forEach((ach, i) => {
            const ay = y + 28 + i * 40;

            // Badge
            ctx.fillStyle = '#FEF9C3';
            this.roundRect(ctx, 24, ay - 12, 40, 40, 12);
            ctx.fill();

            // Text
            ctx.fillStyle = isDark ? '#F1F5F9' : '#1E293B';
            ctx.font = '600 14px system-ui';
            ctx.fillText(ach.name, 72, ay + 8);

            ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
            ctx.font = '400 11px system-ui';
            ctx.fillText(ach.desc, 72, ay + 24);
        });
    },

    drawFooter(ctx, w, h, color) {
        const isDark = this.data.selectedTemplate === 'dark';
        const lang = i18n.getCurrentLanguage();

        ctx.fillStyle = isDark ? '#64748B' : '#94A3B8';
        ctx.font = '400 12px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom'; // Align bottom
        ctx.fillText(lang === 'en' ? 'Ease Focus · Focus Every Moment' : '微专注 · 专注每一刻', w / 2, h - 30);
    },

    roundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    },

    // [核心优化] 获取 DPR 并防御性处理 null 情况
    getDPR() {
        let dpr = 1;
        try {
            const win = wx.getWindowInfo ? wx.getWindowInfo() : null;
            dpr = (win && win.pixelRatio) ? win.pixelRatio : (wx.getSystemInfoSync().pixelRatio || 1);
        } catch (e) { dpr = 1; }
        return dpr;
    },

    saveToAlbum(canvas) {
        const dpr = this.getDPR();
        const destW = Math.floor(canvas.width * dpr);
        const destH = Math.floor(canvas.height * dpr);

        wx.canvasToTempFilePath({
            canvas,
            x: 0,
            y: 0,
            width: canvas.width,
            height: canvas.height,
            destWidth: destW,
            destHeight: destH,
            fileType: 'png',
            quality: 1,
            success: (res) => {
                this.saveImage(res.tempFilePath);
            },
            fail: (err) => {
                wx.hideLoading();
                console.error('生成图片失败:', err);
                wx.showToast({ title: this.data.translations.generateFailed, icon: 'none' });
            }
        });
    },

    saveImage(filePath) {
        wx.saveImageToPhotosAlbum({
            filePath,
            success: () => {
                wx.hideLoading();
                wx.showToast({ title: this.data.translations.savedToAlbum, icon: 'success' });
            },
            fail: (err) => {
                wx.hideLoading();

                if (err.errno === 112 || (err.errMsg && err.errMsg.includes('privacy'))) {
                    wx.showModal({
                        title: i18n.t('result.needPermission'),
                        content: i18n.t('result.allowPhotoAccess'),
                        confirmText: i18n.t('result.goToSettings'),
                        success: (res) => {
                            if (res.confirm) wx.openSetting();
                        }
                    });
                    return;
                }

                if (err.errMsg && (err.errMsg.includes('auth') || err.errMsg.includes('deny'))) {
                    wx.showModal({
                        title: i18n.t('result.needPermission'),
                        content: i18n.t('result.allowPhotoAccess'),
                        confirmText: i18n.t('result.goToSettings'),
                        success: (res) => {
                            if (res.confirm) {
                                wx.authorize({
                                    scope: 'scope.writePhotosAlbum',
                                    success: () => this.saveImage(filePath),
                                    fail: () => wx.showToast({ title: this.data.translations.saveFailed, icon: 'none' })
                                });
                            }
                        }
                    });
                } else {
                    wx.showToast({ title: this.data.translations.saveFailed, icon: 'none' });
                }
            }
        });
    },

    async calculateWeeklyStats() {
        const lang = i18n.getCurrentLanguage();
        const now = new Date();
        const currentDay = (now.getDay() || 7);
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - currentDay + 1);
        startOfWeek.setHours(0, 0, 0, 0);

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        const formatDate = (d) => {
            if (lang === 'en') {
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                return `${months[d.getMonth()]} ${d.getDate()}`;
            }
            return `${d.getMonth() + 1}月${d.getDate()}日`;
        };
        this.setData({
            dateRange: `${formatDate(startOfWeek)} - ${formatDate(endOfWeek)}`
        });

        // [优化] 添加缓存逻辑
        const CACHE_KEY = `weekly_report_${startOfWeek.getTime()}`;
        const CACHE_TIME_KEY = `${CACHE_KEY}_time`;
        const TTL = 10 * 60 * 1000;
        const cachedData = wx.getStorageSync(CACHE_KEY);
        const cachedTime = wx.getStorageSync(CACHE_TIME_KEY);

        if (cachedData && cachedTime && (Date.now() - cachedTime < TTL)) {
            console.log('Using cached weekly report data');
            this.setData(cachedData);
            return;
        }

        const fourteenDaysAgo = new Date(startOfWeek);
        fourteenDaysAgo.setDate(startOfWeek.getDate() - 7);

        wx.showLoading({ title: this.data.translations.generating });

        let cloudRecords = [];
        if (app.globalData.isCloudAvailable) {
            try {
                const db = wx.cloud.database();
                const _ = db.command;
                const res = await db.collection('FocusRecords')
                    .where({
                        startTime: _.gte(fourteenDaysAgo.toISOString())
                    })
                    .limit(100)
                    .get();
                cloudRecords = res.data;
            } catch (err) {
                console.error('云端数据拉取失败:', err);
            }
        }

        let localRecords = wx.getStorageSync('offline_records') || [];
        const allRecords = [...cloudRecords];
        localRecords.forEach(local => {
            if (!cloudRecords.some(cloud => cloud.timestamp === local.timestamp)) {
                allRecords.push(local);
            }
        });

        const sumDuration = (arr) => arr.reduce((acc, cur) => acc + (cur.duration || 0), 0) / 60;

        const thisWeekRecords = allRecords.filter(r => {
            const t = new Date(r.startTime).getTime();
            return t >= startOfWeek.getTime() && t <= endOfWeek.getTime();
        });

        const startOfLastWeek = fourteenDaysAgo;
        const endOfLastWeek = new Date(startOfWeek);
        endOfLastWeek.setMilliseconds(-1);

        const lastWeekRecords = allRecords.filter(r => {
            const t = new Date(r.startTime).getTime();
            return t >= startOfLastWeek.getTime() && t <= endOfLastWeek.getTime();
        });

        const thisWeekHours = parseFloat(sumDuration(thisWeekRecords).toFixed(1));
        const lastWeekHours = parseFloat(sumDuration(lastWeekRecords).toFixed(1));

        let trend = 0;
        if (lastWeekHours > 0) {
            trend = ((thisWeekHours - lastWeekHours) / lastWeekHours) * 100;
        } else if (thisWeekHours > 0) {
            trend = 100;
        }

        const days = lang === 'en'
            ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
            : ['一', '二', '三', '四', '五', '六', '日'];
        const dailyStats = days.map((dayName, index) => {
            const dayDate = new Date(startOfWeek);
            dayDate.setDate(startOfWeek.getDate() + index);

            const dayRecords = thisWeekRecords.filter(r => {
                const d = new Date(r.startTime);
                return d.getDate() === dayDate.getDate() && d.getMonth() === dayDate.getMonth();
            });

            const dayHours = parseFloat(sumDuration(dayRecords).toFixed(1));
            return { dayName, hours: dayHours, percentage: 0 };
        });

        const maxDuration = Math.max(...dailyStats.map(d => d.hours), 1);
        dailyStats.forEach(d => {
            d.percentage = Math.min((d.hours / maxDuration) * 100, 100);
            if (d.hours > 0 && d.percentage < 5) d.percentage = 5;
        });

        const achievements = [];
        if (thisWeekHours >= 20) {
            achievements.push({
                name: i18n.t('weeklyReport.flowMaster'),
                desc: i18n.t('weeklyReport.thisWeekOver20Hours'),
                icon: '/image/medal_master.png'
            });
        } else if (thisWeekHours >= 10) {
            achievements.push({
                name: i18n.t('weeklyReport.focusPioneer'),
                desc: i18n.t('weeklyReport.thisWeekOver10Hours'),
                icon: '/image/medal_consistent.png'
            });
        }

        const activeDays = dailyStats.filter(d => d.hours > 0).length;
        if (activeDays >= 5) {
            achievements.push({
                name: i18n.t('weeklyReport.persistent'),
                desc: i18n.t('weeklyReport.checkedInOver5Days'),
                icon: '/image/medal_streak7.png'
            });
        }

        const reportData = {
            totalHours: thisWeekHours,
            trend: trend,
            trendAbs: Math.round(Math.abs(trend)),
            weeklyData: dailyStats,
            achievements: achievements
        };

        this.setData(reportData);

        // 保存缓存
        startOfWeek.setHours(0, 0, 0, 0);
        // CACHE_KEY 已经在函数开头定义了
        wx.setStorageSync(CACHE_KEY, reportData);
        wx.setStorageSync(`${CACHE_KEY}_time`, Date.now());

        wx.hideLoading();
    }
});
