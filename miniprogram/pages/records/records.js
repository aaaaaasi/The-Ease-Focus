const app = getApp();
const { i18n } = require('../../utils/i18n.js');
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        records: [],
        groupedRecords: [], // { title: 'Today', totalTime: '3h', items: [] }
        isLoading: true,
        listEndHint: '',
        translations: {}
    },

    updateTranslations() {
        this.setData({
            translations: {
                weeklyReport: i18n.t('records.weeklyReport'),
                weeklyReportDesc: i18n.t('records.weeklyReportDesc'),
                noRecords: i18n.t('records.noRecords'),
                retryUpload: i18n.t('records.retryUpload'),
                minutes: i18n.t('records.minutes')
            }
        });
    },

    onLoad() {
        this.updateTranslations();
        this.fetchRecords();
    },

    goToWeeklyReport() {
        wx.navigateTo({
            url: '/pages/weekly-report/weekly-report'
        });
    },

    onShow() {
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 1 });
        }
        this.updateTranslations();
        wx.setNavigationBarTitle({
            title: i18n.t('records.title')
        });
        // [FIX] onShow 时只做轻量检查：缓存有效则直接用缓存，不请求云端
        this.fetchRecords(false);
        this.syncOfflineRecords();
    },

    // 下拉刷新：强制从云端更新
    onPullDownRefresh() {
        this.fetchRecords(true).then(() => {
            wx.stopPullDownRefresh();
        });
    },

    fetchRecords(forceRefresh = false) {
        const CACHE_KEY = 'records_cache';
        const CACHE_TIME_KEY = 'records_cache_time';
        const CACHE_TTL = 3 * 60 * 1000; // 3 minutes

        // [FIX] 先展示缓存（骨架屏效果）
        const cachedRecords = wx.getStorageSync(CACHE_KEY);
        const cachedTime = wx.getStorageSync(CACHE_TIME_KEY);
        const isCacheValid = cachedRecords && cachedTime && (Date.now() - cachedTime < CACHE_TTL);

        if (isCacheValid && !forceRefresh) {
            // 缓存有效且非强制刷新：直接显示缓存，不发起云端请求
            this.processRecords(cachedRecords);
            this.setData({ isLoading: false });
            return Promise.resolve();
        }

        this.setData({ isLoading: true });
        return new Promise((resolve) => {
            wx.getStorage({
                key: 'offline_records',
                success: (res) => {
                    this._handleRecordsLoaded(res.data || [], CACHE_KEY, CACHE_TIME_KEY, resolve);
                },
                fail: () => {
                    this._handleRecordsLoaded([], CACHE_KEY, CACHE_TIME_KEY, resolve);
                }
            });
        });
    },

    _handleRecordsLoaded(localRecords, cacheKey, cacheTimeKey, resolve) {
        localRecords = localRecords.map(item => ({
            ...item,
            startTime: new Date(item.startTime),
            endTime: new Date(item.endTime),
            isLocal: true
        }));

        const app = getApp();
        if (!app.globalData.isCloudAvailable) {
            this.processRecords(localRecords);
            this.setData({ isLoading: false });
            resolve && resolve();
            return;
        }

        const db = wx.cloud.database();
        db.collection('FocusRecords')
            .where({
                _openid: app.globalData.openid
            })
            .orderBy('startTime', 'desc')
            .limit(20)
            .get()
            .then(res => {
                const cloudRecords = res.data || [];
                const allRecords = [...localRecords, ...cloudRecords];
                allRecords.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));

                // [FIX] 保存到缓存
                if (cacheKey) {
                    wx.setStorageSync(cacheKey, allRecords);
                    wx.setStorageSync(cacheTimeKey, Date.now());
                }

                this.processRecords(allRecords);
                this.setData({ isLoading: false });
                resolve && resolve();
            })
            .catch(err => {
                this.processRecords(localRecords);
                this.setData({ isLoading: false });
                resolve && resolve();
            });
    },

    processRecords(data) {
        if (!data || data.length === 0) {
            this.setData({ groupedRecords: [] });
            return;
        }

        const formatDateKey = (date) => {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            return `${y}-${m}-${d}`;
        };

        const groups = {};
        const now = new Date();
        const todayKey = formatDateKey(now);
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayKey = formatDateKey(yesterday);

        data.forEach(item => {
            let date;
            try {
                date = item.startTime instanceof Date ? item.startTime : new Date(item.startTime);
            } catch (e) { return; }

            const dateKey = formatDateKey(date);
            let groupTitle = '';

            if (dateKey === todayKey) groupTitle = i18n.t('records.today');
            else if (dateKey === yesterdayKey) groupTitle = i18n.t('records.yesterday');
            else {
                const lang = i18n.getCurrentLanguage();
                groupTitle = lang === 'en'
                    ? `${this.getEnglishMonth(date.getMonth() + 1)} ${date.getDate()}`
                    : `${date.getMonth() + 1}月${date.getDate()}日`;
            }

            if (!groups[groupTitle]) {
                groups[groupTitle] = {
                    title: groupTitle,
                    totalMinutes: 0,
                    items: [],
                    sortOrder: date.getTime()
                };
            }

            const durationMin = item.duration || 0;
            groups[groupTitle].totalMinutes += durationMin;

            const startStr = this.formatTimeHM(date);
            let end;
            try {
                end = item.endTime instanceof Date ? item.endTime : new Date(item.endTime);
            } catch (e) {
                end = new Date(date.getTime() + (item.duration || 0) * 60000);
            }
            const endStr = this.formatTimeHM(end);

            groups[groupTitle].items.push({
                ...item,
                timeRange: `${startStr} - ${endStr}`,
                icon: this.getIconForTask(item.taskName || item.mode),
                displayStatus: item.isLocal ? i18n.t('records.notSynced') : (item.status === 'completed' ? i18n.t('records.completed') : i18n.t('records.incomplete'))
            });
        });

        // 将对象转为数组，并按日期倒序排列
        const groupedRecords = Object.values(groups)
            .sort((a, b) => b.sortOrder - a.sortOrder)
            .map(g => {
                const h = Math.floor(g.totalMinutes / 60);
                const m = g.totalMinutes % 60;
                g.totalTimeStr = h > 0 ? `${h}h ${m}m` : `${m}m`;
                return g;
            });

        // 随机到底提示（只选一次，整个 session 不变）
        let listEndHint = this.data.listEndHint;
        if (!listEndHint && groupedRecords.length > 0) {
            const hints = i18n.t('stats.listEndHints');
            listEndHint = Array.isArray(hints) ? hints[Math.floor(Math.random() * hints.length)] : '';
        }
        this.setData({ groupedRecords, listEndHint });
    },

    formatTimeHM(date) {
        try {
            const h = date.getHours().toString().padStart(2, '0');
            const m = date.getMinutes().toString().padStart(2, '0');
            return `${h}:${m}`;
        } catch (e) { return '00:00'; }
    },

    getEnglishMonth(month) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months[month - 1];
    },

    // 手动上传某条本地记录 (增加去重检查)
    async uploadRecord(e) {
        const index = e.currentTarget.dataset.index;
        const groupIndex = e.currentTarget.dataset.groupindex;
        const record = this.data.groupedRecords[groupIndex].items[index];

        if (!record.isLocal) return;

        wx.showLoading({ title: i18n.t('common.uploading') });
        const db = wx.cloud.database();
        const { _localId, isLocal, displayStatus, ...dataToUpload } = record;

        try {
            // 查重：检查云端是否已存在（通过 startTime）
            const checkRes = await db.collection('FocusRecords')
                .where({ startTime: dataToUpload.startTime })
                .get();

            if (checkRes.data && checkRes.data.length > 0) {
                // 已存在，视为上传成功，直接进入清理逻辑
                this._finishUpload(record, true);
                return;
            }

            // 执行上传
            await db.collection('FocusRecords').add({ data: dataToUpload });
            this._finishUpload(record);
        } catch (err) {
            wx.hideLoading();
            wx.showToast({ title: i18n.t('common.uploadFailed'), icon: 'none' });
            console.error(err);
        }
    },

    _finishUpload(record, alreadyExists = false) {
        wx.hideLoading();
        wx.showToast({ title: alreadyExists ? i18n.t('common.success') : i18n.t('common.uploadSuccess') });

        // 从本地缓存移除
        const offlineRecords = wx.getStorageSync('offline_records') || [];
        const remaining = offlineRecords.filter(r => r._localId !== record._localId);
        wx.setStorageSync('offline_records', remaining);

        // 刷新列表
        this.fetchRecords();
    },

    getIconForTask(task) {
        if (!task) return 'default';
        const t = String(task).toLowerCase();
        if (t.includes('阅读')) return 'read';
        if (t.includes('写作')) return 'write';
        if (t.includes('编程')) return 'code';
        if (t.includes('运动') || t.includes('健身')) return 'sport';
        if (t.includes('冥想')) return 'meditate';
        return 'default';
    },

    getColorForTask(task) {
        if (!task) return 'green';
        const t = String(task).toLowerCase();
        if (t.includes('阅读')) return 'orange';
        if (t.includes('写作')) return 'teal';
        if (t.includes('编程')) return 'blue';
        if (t.includes('运动')) return 'red';
        if (t.includes('冥想')) return 'purple';
        return 'green';
    },

    handleCardTap(e) {
        const { islocal } = e.currentTarget.dataset;
        if (islocal) {
            this.uploadRecord(e);
        } else {
            this.goToDetail(e);
        }
    },

    goToDetail(e) {
        const id = e.currentTarget.dataset.id;
        if (!id) {
            wx.showToast({ title: '记录ID无效', icon: 'none' });
            return;
        }
        wx.navigateTo({
            url: `/pages/record-detail/record-detail?id=${id}`,
            fail: (err) => {
                console.error('Navigation failed:', err);
                wx.showToast({ title: i18n.t('common.pageOpenFailed'), icon: 'none' });
            }
        });
    },

    // 批量同步离线数据 (带去重)
    async syncOfflineRecords() {
        const offlineRecords = wx.getStorageSync('offline_records') || [];
        if (offlineRecords.length === 0) return;

        const app = getApp();
        if (!app.globalData.isCloudAvailable) return;

        const db = wx.cloud.database();
        const _ = db.command;

        try {
            // 1. 获取本地记录指纹
            const startTimes = offlineRecords.map(r => r.startTime);

            // 2. 批量查重
            const existingRes = await db.collection('FocusRecords')
                .where({ startTime: _.in(startTimes) })
                .get();

            const existingStartTimes = existingRes.data.map(r => r.startTime);

            // 3. 准备并发任务
            const tasks = offlineRecords.map(record => {
                const { _localId, isLocal, displayStatus, ...data } = record;

                if (existingStartTimes.includes(data.startTime)) {
                    return Promise.resolve({ success: true, _localId });
                }

                return db.collection('FocusRecords').add({ data })
                    .then(() => ({ success: true, _localId }))
                    .catch(() => ({ success: false, _localId }));
            });

            const results = await Promise.all(tasks);
            const successIds = results.filter(r => r.success).map(r => r._localId);

            if (successIds.length > 0) {
                const remaining = offlineRecords.filter(r => !successIds.includes(r._localId));
                wx.setStorageSync('offline_records', remaining);

                this.fetchRecords();
                wx.showToast({ title: `已同步${successIds.length}条记录`, icon: 'none' });
            }
        } catch (err) {
            console.error('[Records Sync] failed:', err);
        }
    },

    navigateBack() {
        wx.navigateBack();
    }
});
