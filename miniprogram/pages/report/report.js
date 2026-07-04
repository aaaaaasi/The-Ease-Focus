// miniprogram/pages/report/report.js
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const i18n = require('../../utils/i18n');
const app = getApp();

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        weekStart: '',
        weekEnd: '',
        weekTitle: '高效专注的一周',
        weeklyHours: '0.0',
        comparisonText: '',
        trendUp: true,
        trendPercent: 0,
        dailyData: [],
        goalDays: [],
        newMedals: [],
        userInfo: null,
        translations: {}
    },

    onLoad() {
        this.updateTranslations();
        this.setData({ userInfo: app.globalData.userInfo });
        this.calculateWeekRange();
        this.fetchWeekData();
    },

    onShow() {
        this.updateTranslations();
    },

    updateTranslations() {
        const weekTitles = i18n.t('report.weekTitle');
        this.setData({
            translations: {
                headerLabel: i18n.t('report.headerLabel'),
                summary: i18n.t('report.summary'),
                hours: i18n.t('report.hours'),
                improved: i18n.t('report.improved'),
                dailyFocusDuration: i18n.t('report.dailyFocusDuration'),
                goalAchievement: i18n.t('report.goalAchievement'),
                achievements: i18n.t('report.achievements'),
                shareReport: i18n.t('report.shareReport'),
                saveToAlbum: i18n.t('report.saveToAlbum'),
                shareToFriend: i18n.t('report.shareToFriend'),
                pleaseUseTopRightShare: i18n.t('report.pleaseUseTopRightShare'),
                generatingReport: i18n.t('report.generatingReport'),
                savedToAlbum: i18n.t('report.savedToAlbum'),
                needAlbumPermission: i18n.t('report.needAlbumPermission'),
                saveFailed: i18n.t('report.saveFailed'),
                generateFailed: i18n.t('report.generateFailed'),
                weekTitles
            }
        });
    },

    calculateWeekRange() {
        const now = new Date();
        const dayOfWeek = now.getDay();
        const monday = new Date(now);
        monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);

        const lang = i18n.getCurrentLanguage();
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const formatDate = d => {
            if (lang === 'en') {
                return `${months[d.getMonth()]} ${d.getDate()}`;
            }
            return `${d.getMonth() + 1}月${d.getDate()}日`;
        };
        this.setData({
            weekStart: formatDate(monday),
            weekEnd: formatDate(sunday)
        });

        this.weekMonday = monday;
    },

    fetchWeekData() {
        const db = wx.cloud.database();
        const _ = db.command;

        const weekStart = new Date(this.weekMonday);
        weekStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);

        db.collection('FocusRecords')
            .where({
                startTime: _.gte(weekStart).and(_.lt(weekEnd))
            })
            .get()
            .then(res => {
                this.processWeekData(res.data, weekStart);
            })
            .catch(err => {
                console.error('获取周报数据失败', err);
            });
    },

    processWeekData(records, weekStart) {
        const lang = i18n.getCurrentLanguage();
        const dayLabels = lang === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['一', '二', '三', '四', '五', '六', '日'];
        const dailyMinutes = [0, 0, 0, 0, 0, 0, 0];
        const dailyGoalMet = [false, false, false, false, false, false, false];
        const DAILY_GOAL = 30; // 每日目标30分钟

        records.forEach(r => {
            const rDate = new Date(r.startTime);
            const dayIndex = Math.floor((rDate - weekStart) / (24 * 60 * 60 * 1000));
            if (dayIndex >= 0 && dayIndex < 7) {
                dailyMinutes[dayIndex] += r.duration;
            }
        });

        const maxMinutes = Math.max(...dailyMinutes, 60);
        const dailyData = dailyMinutes.map((m, i) => ({
            day: dayLabels[i],
            minutes: m,
            height: Math.max(20, (m / maxMinutes) * 200),
            isMax: m === Math.max(...dailyMinutes) && m > 0
        }));

        dailyMinutes.forEach((m, i) => {
            dailyGoalMet[i] = m >= DAILY_GOAL;
        });

        const goalDays = dayLabels.map((day, i) => ({
            day,
            achieved: dailyGoalMet[i]
        }));

        const totalMinutes = dailyMinutes.reduce((a, b) => a + b, 0);
        const weeklyHours = (totalMinutes / 60).toFixed(1);

        // 生成周报标题
        const weekTitles = this.data.translations.weekTitles;
        let weekTitle = weekTitles.keepGoing;
        if (totalMinutes >= 600) weekTitle = weekTitles.superEfficient;
        else if (totalMinutes >= 300) weekTitle = weekTitles.efficient;
        else if (totalMinutes >= 120) weekTitle = weekTitles.steady;

        this.setData({
            weeklyHours,
            weekTitle,
            dailyData,
            goalDays,
            trendUp: totalMinutes > 0,
            trendPercent: 15, // 简化处理
            comparisonText: totalMinutes > 0 ? this.data.translations.improved : ''
        });
    },

    shareReport() {
        const t = this.data.translations;
        wx.showActionSheet({
            itemList: [t.saveToAlbum, t.shareToFriend],
            success: res => {
                if (res.tapIndex === 0) {
                    this.saveToAlbum();
                } else {
                    wx.showToast({ title: t.pleaseUseTopRightShare, icon: 'none' });
                }
            },
            fail: () => { }
        });
    },

    saveToAlbum() {
        wx.showLoading({ title: this.data.translations.generatingReport });
        const query = wx.createSelectorQuery();
        query.select('#reportCanvas')
            .fields({ node: true, size: true })
            .exec((res) => {
                if (!res[0]) {
                    wx.hideLoading();
                    return;
                }
                this.drawReport(res[0].node, res[0].width, res[0].height);
            });
    },

    drawReport(canvas, width, height) {
        const t = this.data.translations;
        const lang = i18n.getCurrentLanguage();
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

        const themeColor = '#13EC5B';

        // 1. Background
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, '#F8FAFC');
        gradient.addColorStop(1, '#FFFFFF');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // 2. Head Info
        const pad = 40;
        let y = 60;

        ctx.fillStyle = themeColor;
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(t.headerLabel, pad, y);
        y += 40;

        // Date Range
        ctx.fillStyle = '#1E293B';
        ctx.font = 'bold 32px sans-serif';
        ctx.fillText(`${this.data.weekStart} - ${this.data.weekEnd}`, pad, y);
        y += 60;

        // Title
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 40px sans-serif';
        ctx.fillText(this.data.weekTitle, pad, y);
        y += 50;

        // Summary
        ctx.fillStyle = '#64748B';
        ctx.font = '18px sans-serif';
        const weekSummary = lang === 'en'
            ? `${t.summary} ${this.data.weeklyHours} ${t.hours}`
            : `${t.summary} ${this.data.weeklyHours} ${t.hours}`;
        ctx.fillText(weekSummary, pad, y);
        y += 60;

        // 3. Chart Area
        const chartH = 220;
        const chartY = y + 20;
        // Chart Bg (Card like)
        ctx.shadowColor = 'rgba(0,0,0,0.05)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 10;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(pad - 10, chartY - 20, width - (pad - 10) * 2, chartH + 120);
        ctx.shadowColor = 'transparent';

        // Bars
        const chartBaseY = chartY + chartH;
        const barAreaW = width - pad * 2;
        const barSlotW = barAreaW / 7;
        const barW = 24;

        ctx.fillStyle = '#1E293B';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';

        this.data.dailyData.forEach((item, i) => {
            const centerX = pad + i * barSlotW + barSlotW / 2;
            const barPixelH = (item.height / 200) * 180; // Scale to fit canvas area

            // Bar
            ctx.fillStyle = item.isMax ? themeColor : '#E2E8F0';
            // Simple Rect
            ctx.fillRect(centerX - barW / 2, chartBaseY - barPixelH, barW, barPixelH);

            // Label
            ctx.fillStyle = '#94A3B8';
            ctx.fillText(item.day, centerX, chartBaseY + 25);
        });

        // Chart Footer Data
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1E293B';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(this.data.weeklyHours + 'h', pad + 10, chartBaseY + 70);
        ctx.font = '14px sans-serif';
        ctx.fillStyle = (this.data.trendUp ? '#16A34A' : '#DC2626');
        const trendSymbol = this.data.trendUp ? '↗' : '↘';
        ctx.fillText(`${trendSymbol} ${this.data.trendPercent}%`, pad + 90, chartBaseY + 70);

        // 4. Footer
        ctx.textAlign = 'center';
        ctx.fillStyle = '#CBD5E1';
        const footerText = i18n.t('report.microFocusSlogan').replace('{nickname}', this.data.userInfo?.nickName || (lang === 'en' ? 'my' : '我'));
        ctx.fillText(footerText, width / 2, height - 40);

        // Save
        setTimeout(() => this.saveCanvasImage(canvas), 200);
    },

    saveCanvasImage(canvas) {
        const t = this.data.translations;
        wx.canvasToTempFilePath({
            canvas: canvas,
            success: (res) => {
                wx.saveImageToPhotosAlbum({
                    filePath: res.tempFilePath,
                    success: () => {
                        wx.hideLoading();
                        wx.showToast({ title: t.savedToAlbum, icon: 'success' });
                    },
                    fail: (err) => {
                        wx.hideLoading();
                        if (err.errMsg.includes('auth')) {
                            wx.showModal({ content: t.needAlbumPermission, showCancel: false, success: () => wx.openSetting() });
                        } else {
                            wx.showToast({ title: t.saveFailed, icon: 'none' });
                        }
                    }
                });
            },
            fail: (err) => {
                wx.hideLoading();
                wx.showToast({ title: t.generateFailed, icon: 'none' });
            }
        });
    },

    onShareAppMessage() {
        const lang = i18n.getCurrentLanguage();
        const title = i18n.t('report.weeklyReportTitle').replace('{count}', this.data.weeklyHours);
        return {
            title,
            path: '/pages/index/index',
            imageUrl: '/image/分享卡片封面图.png'
        };
    }
});
