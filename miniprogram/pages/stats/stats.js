// miniprogram/pages/stats/stats.js
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const { i18n } = require('../../utils/i18n.js');
const app = getApp();

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        // 翻译内容
        translations: {},
        // 统计数据
        weeklyHours: '0.0',
        monthlyHours: '0.0',
        totalHours: '0.0',
        totalCount: 0,

        // 日历数据
        currentYear: 2026,
        currentMonth: 2,
        calendarDays: [],
        selectedDate: null,
        selectedDateInfo: null,
        focusDates: {},  // { 'YYYY-MM-DD': { count, minutes, tasks: [{name, minutes}] } }

        // 记录列表
        records: [],
        hasRecentData: false,
        noChartDataHint: '',

        experienceMode: 'balanced',
        // 分页相关
        pageSize: 20,
        pageOffset: 0,
        isLoadingMore: false,
        allLoaded: false,
        listEndHint: ''
    },

    onLoad() {
        // 设置导航栏标题
        wx.setNavigationBarTitle({
            title: i18n.t('stats.title')
        });

        // 初始化翻译内容和体验模式
        this.updateTranslations();
        this.initExperienceMode();

        const now = new Date();
        this.setData({
            currentYear: now.getFullYear(),
            currentMonth: now.getMonth() + 1
        });
        this.generateCalendar();
        this.fetchStats();

        // 监听语言变更事件
        if (app && app.globalData && app.globalData.globalEventBus) {
            this._onLanguageChanged = () => {
                this.updateTranslations();
                wx.setNavigationBarTitle({
                    title: i18n.t('stats.title')
                });
                this.generateCalendar();
            };
            app.globalData.globalEventBus.on('languageChanged', this._onLanguageChanged);
        }
    },

    onShow() {
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({
                selected: 1
            });
        }

        this.updateTheme();
        // 更新导航栏标题
        wx.setNavigationBarTitle({
            title: i18n.t('stats.title')
        });
        // 更新翻译内容
        this.updateTranslations();
        this.fetchStats();
    },

    // 更新翻译内容
    updateTranslations() {
        this.setData({
            translations: {
                title: i18n.t('stats.title'),
                weekFocus: i18n.t('stats.weekFocus'),
                monthFocus: i18n.t('stats.monthFocus'),
                totalFocus: i18n.t('stats.totalFocus'),
                weekTrend: i18n.t('stats.weekTrend'),
                weekReport: i18n.t('stats.weekReport'),
                weekReportDesc: i18n.t('stats.weekReportDesc'),
                focusRecords: i18n.t('stats.focusRecords'),
                viewAll: i18n.t('stats.viewAll'),
                hours: i18n.t('stats.hours'),
                weekdays: i18n.t('stats.weekdays'),
                untitledTask: i18n.t('stats.untitledTask'),
                loading: i18n.t('common.loading', '加载中...'),
                noMore: i18n.t('stats.noMore', '没有更多记录了')
            }
        });
    },

    // 初始化体验模式
    initExperienceMode() {
        const mode = wx.getStorageSync('experienceMode') || 'balanced';
        this.setData({
            experienceMode: mode
        });
    },

    // 生成日历
    generateCalendar() {
        const { currentYear, currentMonth } = this.data;
        const firstDay = new Date(currentYear, currentMonth - 1, 1);
        const lastDay = new Date(currentYear, currentMonth, 0);
        const startWeekday = firstDay.getDay();
        const totalDays = lastDay.getDate();

        const today = new Date();
        const todayStr = this.formatDateStr(today);

        const days = [];

        // 填充月初空白
        for (let i = 0; i < startWeekday; i++) {
            days.push({ isEmpty: true, day: '', date: '' });
        }

        // 填充日期
        for (let d = 1; d <= totalDays; d++) {
            const date = new Date(currentYear, currentMonth - 1, d);
            const dateStr = this.formatDateStr(date);
            const focusData = this.data.focusDates[dateStr];

            days.push({
                day: d,
                date: dateStr,
                isToday: dateStr === todayStr,
                isSelected: dateStr === this.data.selectedDate,
                hasFocus: !!focusData
            });
        }

        // 根据语言生成日历标题
        const lang = i18n.getCurrentLanguage();
        const calendarTitle = lang === 'en'
            ? `${this.getEnglishMonth(currentMonth)} ${currentYear}`
            : `${currentYear}年 ${currentMonth}月`;

        this.setData({ calendarDays: days, calendarTitle });
    },

    getEnglishMonth(month) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months[month - 1];
    },

    formatDateStr(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    },

    prevMonth() {
        let { currentYear, currentMonth } = this.data;
        currentMonth--;
        if (currentMonth < 1) {
            currentMonth = 12;
            currentYear--;
        }
        this.setData({ currentYear, currentMonth });
        this.generateCalendar();
    },

    nextMonth() {
        let { currentYear, currentMonth } = this.data;
        currentMonth++;
        if (currentMonth > 12) {
            currentMonth = 1;
            currentYear++;
        }
        this.setData({ currentYear, currentMonth });
        this.generateCalendar();
    },

    selectDate(e) {
        const dateStr = e.currentTarget.dataset.date;
        if (!dateStr) return;

        const focusData = this.data.focusDates[dateStr];
        const dateParts = dateStr.split('-');
        const lang = i18n.getCurrentLanguage();
        const displayStr = lang === 'en'
            ? `${this.getEnglishMonth(parseInt(dateParts[1]))} ${parseInt(dateParts[2])}`
            : `${dateParts[1]}月${parseInt(dateParts[2])}日`;

        let selectedDateInfo = null;
        if (focusData) {
            // 聚合任务
            const taskMap = {};
            (focusData.tasks || []).forEach(t => {
                if (!taskMap[t.name]) taskMap[t.name] = 0;
                taskMap[t.name] += t.minutes;
            });
            const tasks = Object.keys(taskMap).map(name => ({
                name,
                timeStr: this.formatDuration(taskMap[name])
            }));

            selectedDateInfo = {
                dateStr: displayStr,
                count: focusData.count,
                timeStr: this.formatDuration(focusData.minutes),
                tasks
            };
        }

        this.setData({
            selectedDate: dateStr,
            selectedDateInfo
        });
        this.generateCalendar();
    },

    fetchStats() {
        const app = getApp();

        // 优先使用预拉取的数据
        const preFetchData = app.getPreFetchData ? app.getPreFetchData() : null;
        if (preFetchData && preFetchData.stats) {
            console.log('使用预拉取的统计数据');
            this.applyCachedStats(preFetchData.stats);
        }

        // 周期性更新的缓存数据与节流 (3分钟缓存减少云端调用)
        const CACHE_TTL = 3 * 60 * 1000;
        const cachedRawData = wx.getStorageSync(app.getUserCacheKey('stats_all_records'));
        const cachedTime = wx.getStorageSync(app.getUserCacheKey('stats_all_records_time'));

        if (cachedRawData && cachedTime && (Date.now() - cachedTime < CACHE_TTL)) {
            console.log('使用缓存的统计记录数据，跳过云端请求');
            this.processAndRenderStats(cachedRawData);
            return;
        }

        // 缓存失效或无缓存，则去云端拉取最新数据
        this.fetchStatsFromCloud();
    },

    applyCachedStats(cachedData) {
        if (cachedData.weeklyHours) {
            this.setData({
                weeklyHours: cachedData.weeklyHours,
                monthlyHours: cachedData.monthlyHours || '0.0',
                totalHours: cachedData.totalHours || '0.0',
                totalCount: cachedData.totalCount || 0
            });
        }
    },

    fetchStatsFromCloud() {
        const db = wx.cloud.database();
        
        // 1. 先获取真实的绝对总量（仅获取 count，消耗极低）
        db.collection('FocusRecords').where({
            _openid: app.globalData.openid
        }).count().then(res => {
            // totalCount is set later in processAndRenderStats

            // 2. 模拟聚合获取总时长：还是需要拉取数据，但我们分步骤
            // 这里为了性能，先处理第一页 20 条用于显示
            this.loadPage(0);
        });
    },

    loadPage(offset) {
        if (this.data.isLoadingMore || (this.data.allLoaded && offset > 0)) return;
        
        this.setData({ isLoadingMore: true });
        const db = wx.cloud.database();
        
        db.collection('FocusRecords')
            .where({
                _openid: app.globalData.openid
            })
            .orderBy('startTime', 'desc')
            .skip(offset)
            .limit(this.data.pageSize)
            .get()
            .then(res => {
                const newRecordsRaw = res.data;
                const isFirstPage = offset === 0;
                
                // 处理列表展示数据
                const records = newRecordsRaw.map(item => ({
                    id: item._id,
                    date: this.formatRecordDate(new Date(item.startTime)),
                    task: item.taskName || this.data.translations.untitledTask,
                    duration: item.duration,
                    status: item.status === 'completed' ? 'success' : 'fail'
                }));

                const allRecords = isFirstPage ? records : [...this.data.records, ...records];
                
                // stats 页只展示第一页（最近 20 条），不再分页加载
                const nowAllLoaded = isFirstPage ? true : newRecordsRaw.length < this.data.pageSize;
                let listEndHint = this.data.listEndHint;
                if (isFirstPage) {
                    // 固定提示文案，告知用户这是最近 20 条预览
                    listEndHint = i18n.t('stats.statsRecordsEnd');
                } else if (nowAllLoaded && !listEndHint) {
                    const hints = i18n.t('stats.listEndHints');
                    listEndHint = Array.isArray(hints) ? hints[Math.floor(Math.random() * hints.length)] : '';
                }
                this.setData({
                    records: allRecords,
                    pageOffset: offset + newRecordsRaw.length,
                    allLoaded: nowAllLoaded,
                    listEndHint,
                    isLoadingMore: false
                });

                if (isFirstPage) {
                    // 第一页完成后，尝试计算统计数据
                    // 依然使用缓存策略，如果有 stats_all_records 缓存且未过期，用缓存算全量
                    const cachedRawData = wx.getStorageSync(app.getUserCacheKey('stats_all_records'));
                    if (cachedRawData) {
                        this.processAndRenderStats(cachedRawData);
                    } else {
                        // 实在没有缓存，则异步拉取全量（最大500条）用于图表，不阻塞列表
                        this.fetchFullAndRender();
                    }
                }
            })
            .catch(err => {
                this.setData({ isLoadingMore: false });
            });
    },

    fetchFullAndRender() {
        const db = wx.cloud.database();
        db.collection('FocusRecords')
            .where({
                _openid: app.globalData.openid
            })
            .orderBy('startTime', 'desc')
            .limit(500)
            .get()
            .then(res => {
                wx.setStorageSync(app.getUserCacheKey('stats_all_records'), res.data);
                wx.setStorageSync(app.getUserCacheKey('stats_all_records_time'), Date.now());
                this.processAndRenderStats(res.data);
            });
    },

    // 触底加载
    onReachBottom() {
        if (!this.data.allLoaded) {
            this.loadPage(this.data.pageOffset);
        }
    },

    processAndRenderStats(allRecords) {
        const now = new Date();
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        weekStart.setHours(0, 0, 0, 0);

        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const sevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);

        const focusDates = {};
        let weeklyMinutes = 0, monthlyMinutes = 0;
        let totalDuration = 0;
        let totalCount = allRecords.length;

        allRecords.forEach(r => {
            const dateStr = this.formatDateStr(new Date(r.startTime));
            totalDuration += r.duration;

            const rTime = new Date(r.startTime);
            
            // 为所有记录添加到 focusDates，用于日历显示
            if (!focusDates[dateStr]) {
                focusDates[dateStr] = { count: 0, minutes: 0, tasks: [] };
            }
            focusDates[dateStr].count++;
            focusDates[dateStr].minutes += r.duration;
            focusDates[dateStr].tasks.push({
                name: r.taskName || i18n.t('stats.defaultTask'),
                minutes: r.duration
            });

            // 统计计算：只计算当前月份和本周的数据
            if (rTime >= monthStart) {
                monthlyMinutes += r.duration;
                if (rTime >= weekStart) {
                    weeklyMinutes += r.duration;
                }
            }
        });

        this.setData({ focusDates });
        this.generateCalendar();

        this.setData({
            weeklyHours: this.formatDuration(weeklyMinutes),
            monthlyHours: this.formatDuration(monthlyMinutes)
        });

        const chartData = this.generateChartData(allRecords.filter(r =>
            new Date(r.startTime) >= sevenDaysAgo
        ));

        // [AUDIT FIX] chartData 不在 WXML 绑定，不应传入 setData
        // 存为实例变量以供 canvas 绘制使用
        this._chartData = chartData;

        const hasRecentData = chartData.some(val => val > 0);

        // 无数据时随机选取提示文案
        let noChartDataHint = this.data.noChartDataHint;
        if (!hasRecentData) {
            const hints = i18n.t('stats.noChartDataHints');
            noChartDataHint = Array.isArray(hints) ? hints[Math.floor(Math.random() * hints.length)] : '';
        }

        // 先更新 hasRecentData，有数据时让 canvas 挂载到 DOM
        // 然后延迟一帧再画（避免 canvas 节点尚未挂载导致 querySelector 返回 null）
        this.setData({ hasRecentData, noChartDataHint }, () => {
            if (hasRecentData) {
                wx.nextTick(() => {
                    this.drawChart(chartData);
                });
            }
        });

        // [修复] 不再用全量缓存数据覆盖分页列表 — 列表由 loadPage() 管理

        const totalHours = this.formatDuration(totalDuration);
        this.setData({
            totalHours: totalHours,
            totalCount: totalCount
        });
        this.saveStatsToCache(totalHours);
    },

    saveStatsToCache(totalHours) {
        const cacheData = {
            weeklyHours: this.data.weeklyHours,
            monthlyHours: this.data.monthlyHours,
            totalHours: totalHours,
            totalCount: this.data.totalCount,
            timestamp: Date.now()
        };
        wx.setStorage({
            key: 'cached_stats',
            data: cacheData,
            success: () => {
                console.log('简单统计概览已缓存');
            }
        });
    },

    generateChartData(records) {
        const data = [0, 0, 0, 0, 0, 0, 0];
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const oneDay = 24 * 60 * 60 * 1000;

        records.forEach(r => {
            const rDate = new Date(r.startTime);
            const rDateZero = new Date(rDate.getFullYear(), rDate.getMonth(), rDate.getDate()).getTime();
            const daysDiff = (rDateZero - (todayStart - 6 * oneDay)) / oneDay;
            if (daysDiff >= 0 && daysDiff <= 6) {
                data[Math.round(daysDiff)] += r.duration;
            }
        });
        return data;
    },

    formatRecordDate(date) {
        const lang = i18n.getCurrentLanguage();
        const now = new Date();
        const isToday = date.getDate() === now.getDate() && date.getMonth() === now.getMonth();
        const isYesterday = new Date(now - 86400000).getDate() === date.getDate();
        const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        if (isToday) return `${i18n.t('stats.today')} ${timeStr}`;
        if (isYesterday) return `${i18n.t('stats.yesterday')} ${timeStr}`;
        if (lang === 'en') {
            return `${this.getEnglishMonth(date.getMonth() + 1)} ${date.getDate()} ${timeStr}`;
        } else {
            return `${date.getMonth() + 1}月${date.getDate()}日 ${timeStr}`;
        }
    },

    formatDuration(minutes) {
        const lang = i18n.getCurrentLanguage();
        if (minutes < 60) {
            return lang === 'en' ? `${Math.round(minutes)} min` : `${Math.round(minutes)} ${i18n.t('stats.minutes')}`;
        }
        return lang === 'en' ? `${(minutes / 60).toFixed(1)} h` : `${(minutes / 60).toFixed(1)} ${i18n.t('stats.hours')}`;
    },

    getRecentDayLabels() {
        const lang = i18n.getCurrentLanguage();
        const labels = [];
        const now = new Date();
        for (let i = 6; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(now.getDate() - i);
            if (lang === 'en') {
                labels.push(`${this.getEnglishMonth(d.getMonth() + 1).substring(0, 3)} ${d.getDate()}`);
            } else {
                labels.push(`${d.getMonth() + 1}/${d.getDate()}`);
            }
        }
        return labels;
    },

    drawChart(data) {
        const query = wx.createSelectorQuery();
        query.select('#statsChart')
            .fields({ node: true, size: true })
            .exec((res) => {
                if (!res[0]) return;
                const canvas = res[0].node;
                const ctx = canvas.getContext('2d');

                // [防御性修复] 防止 getWindowInfo 返回 null
                let dpr = 1;
                try {
                    const win = wx.getWindowInfo ? wx.getWindowInfo() : null;
                    dpr = (win && win.pixelRatio) ? win.pixelRatio : (wx.getSystemInfoSync().pixelRatio || 1);
                } catch (e) { dpr = 1; }

                canvas.width = res[0].width * dpr;
                canvas.height = res[0].height * dpr;
                ctx.scale(dpr, dpr);

                const w = res[0].width;
                const h = res[0].height;
                const padding = { top: 30, right: 20, bottom: 30, left: 40 }; // Increased left for Y-axis
                const chartW = w - padding.left - padding.right;
                const chartH = h - padding.top - padding.bottom;

                // Issue 10: Y轴刻度优化，最小刻度改为10分钟，避免小数据时显示过大
                let maxVal = Math.max(...data);
                if (maxVal < 10) maxVal = 10;
                else maxVal = Math.ceil(maxVal / 5) * 5; // Round up to nearest 5

                // Store point coordinates for hit testing
                this.chartPoints = [];
                const segW = chartW / 6;

                // Y轴网格线 and labels
                ctx.beginPath();
                ctx.strokeStyle = '#F1F5F9'; // Light grid color
                ctx.fillStyle = '#94A3B8'; // Label color
                ctx.font = '10px sans-serif';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'middle';

                for (let i = 0; i <= 4; i++) {
                    const y = padding.top + (chartH / 4) * i;
                    ctx.moveTo(padding.left, y);
                    ctx.lineTo(w - padding.right, y);
                    ctx.font = '10px sans-serif';
                    ctx.textAlign = 'right';
                    ctx.textBaseline = 'middle';
                    const val = Math.round(maxVal - (maxVal / 4) * i);
                    ctx.fillText(this.formatDurationShort(val), padding.left - 5, y);
                }
                ctx.stroke();

                // 绘制渐变区域图
                const gradient = ctx.createLinearGradient(0, padding.top, 0, h - padding.bottom);
                gradient.addColorStop(0, (this.data.themeColor || '#13EC5B') + '80');
                gradient.addColorStop(1, (this.data.themeColor || '#13EC5B') + '10');

                ctx.beginPath();
                ctx.moveTo(padding.left, h - padding.bottom);

                const days = this.getRecentDayLabels();

                data.forEach((val, i) => {
                    const x = padding.left + i * segW;
                    const y = padding.top + chartH - (val / maxVal) * chartH;
                    this.chartPoints.push({ x, y, val, date: days[i] }); // Store for tap
                    ctx.lineTo(x, y);
                });

                ctx.lineTo(padding.left + chartW, h - padding.bottom);
                ctx.closePath();
                ctx.fillStyle = gradient;
                ctx.fill();

                // 绘制线条
                ctx.beginPath();
                data.forEach((val, i) => {
                    const x = padding.left + i * segW;
                    const y = padding.top + chartH - (val / maxVal) * chartH;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                });
                ctx.strokeStyle = this.data.themeColor || '#13EC5B';
                ctx.lineWidth = 2;
                ctx.stroke();

                // 绘制数据点
                ctx.fillStyle = '#FFFFFF';
                data.forEach((val, i) => {
                    const x = padding.left + i * segW;
                    const y = padding.top + chartH - (val / maxVal) * chartH;
                    ctx.beginPath();
                    ctx.arc(x, y, 3, 0, 2 * Math.PI);
                    ctx.fill();
                    ctx.stroke();
                });

                // 绘制X轴标签
                ctx.fillStyle = '#94A3B8';
                ctx.font = '11px sans-serif';
                ctx.textAlign = 'center';
                days.forEach((day, i) => {
                    ctx.fillText(day, padding.left + i * segW, h - 5);
                });
            });
    },

    formatDurationShort(minutes) {
        if (minutes >= 60) return (minutes / 60).toFixed(1) + 'h';
        return minutes + 'm';
    },

    handleChartTap(e) {
        if (!this.chartPoints) return;
        const x = e.detail.x - e.currentTarget.offsetLeft;
        // Simple hit test: find closest point X
        const paddingLeft = 40;
        const chartW = 300; // Approx or calculated if possible, but simplest is to map index
        // Since we stored coords (which are scaled by dpr in drawChart? Wait, tap is logic pixels)
        // Need to be careful. The stored points in drawChart were logic pixels or physical?
        // In drawChart: `canvas.width` is physical. `ctx.scale(dpr, dpr)`.
        // The commands `ctx.lineTo(x, y)` use logic pixels (pre-scale). 
        // So `this.chartPoints` are logic pixels. good.

        // Find closest point
        let closest = null;
        let minDist = Infinity;

        this.chartPoints.forEach(p => {
            const dist = Math.abs(p.x - x);
            if (dist < minDist) {
                minDist = dist;
                closest = p;
            }
        });

        if (closest && minDist < 30) {
            wx.showToast({
                title: `${closest.date}: ${this.formatDuration(closest.val)}`,
                icon: 'none'
            });
        }
    },

    viewAllRecords() {
        wx.navigateTo({ url: '/pages/records/records' });
    },

    viewRecordDetail(e) {
        const id = e.currentTarget.dataset.id;
        if (id) {
            wx.navigateTo({ url: `/pages/record-detail/record-detail?id=${id}` });
        }
    },

    viewWeeklyReport() {
        wx.navigateTo({ url: '/pages/weekly-report/weekly-report' });
    },

    onUnload() {
        // 移除语言变更事件监听
        if (app && app.globalData && app.globalData.globalEventBus && this._onLanguageChanged) {
            app.globalData.globalEventBus.off('languageChanged', this._onLanguageChanged);
        }
    },

    onShareAppMessage() {
        const lang = i18n.getCurrentLanguage();
        const totalHours = this.data.totalHours;
        return {
            title: lang === 'en' ? `My focus stats: ${totalHours} hours!` : `我的专注统计：${totalHours} 小时！`,
            path: '/pages/index/index',
            imageUrl: '/image/分享卡片封面图.png'
        };
    },

    onShareTimeline() {
        const lang = i18n.getCurrentLanguage();
        const totalHours = this.data.totalHours;
        return {
            title: lang === 'en' ? `My focus stats: ${totalHours} hours!` : `我的专注统计：${totalHours} 小时！`,
            imageUrl: '/image/分享卡片封面图.png',
            query: ''
        };
    }
});
