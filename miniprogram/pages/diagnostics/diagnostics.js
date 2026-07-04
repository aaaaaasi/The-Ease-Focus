// pages/diagnostics/diagnostics.js
const app = getApp();
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const { i18n } = require('../../utils/i18n.js');
const sound = require('../../utils/sound.js');

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        translations: {},
        networkStatus: 'checking', // 'checking', 'ok', 'error'
        networkType: '',
        cloudStatus: 'checking', // 'checking', 'ok', 'error'
        cloudLatency: 0,
        storageSize: 0,
        storageLimit: 0,
        offlineRecordsCount: 0
    },

    onLoad() {
        this.updateTranslations();
    },

    onShow() {
        this.updateTranslations();
        // [优化] 不再自动运行诊断，由用户点击触发，节约云端资源
    },

    updateTranslations() {
        this.setData({
            translations: {
                diagnosticsTitle: i18n.t('diagnostics.title', '诊断与反馈'),
                diagnosticsDesc: i18n.t('diagnostics.desc', '如果您在使用中遇到问题，可以在此检查应用状态并尝试修复。'),
                statusCheck: i18n.t('diagnostics.statusCheck', '系统状态检查'),
                networkStatus: i18n.t('diagnostics.networkStatus', '网络连接'),
                cloudStatus: i18n.t('diagnostics.cloudStatus', '云端同步服务'),
                storageStatus: i18n.t('diagnostics.storageStatus', '本地缓存占用'),
                unsyncedData: i18n.t('diagnostics.unsyncedData', '待同步记录'),
                items: i18n.t('common.items', '条'),
                quickActions: i18n.t('diagnostics.quickActions', '快捷操作'),
                oneClickFix: i18n.t('diagnostics.oneClickFix', '一键修复数据'),
                oneClickFixDesc: i18n.t('diagnostics.oneClickFixDesc', '当记录不显示、不同步或出现严重错误时尝试。会清除错误缓存并重新拉取。'),
                forceSync: i18n.t('diagnostics.forceSync', '强制同步数据'),
                forceSyncDesc: i18n.t('diagnostics.forceSyncDesc', '合并云端与本地记录，确保双向数据一致。'),
                clearCacheHint: i18n.t('diagnostics.clearCacheHint', '手动清理缓存引导'),
                clearCacheSteps: i18n.t('diagnostics.clearCacheSteps', '如需彻底清理缓存，请前往：微信 -> 我 -> 设置 -> 通用 -> 存储空间 -> 清理缓存'),
                submitFeedback: i18n.t('diagnostics.submitFeedback', '提交体验反馈'),
                feedbackHint: i18n.t('diagnostics.feedbackHint', '通过微信官方页面反馈并自动附带日志，帮助我们改进。'),
                contactSupport: i18n.t('diagnostics.contactSupport', '联系人工客服'),
                supportHint: i18n.t('diagnostics.supportHint', '请注意：客服团队仅有 1 人，消息回复可能不够及时，感谢您的理解与耐心等待。'),
                startDiagnostics: i18n.t('diagnostics.startDiagnostics', '开始系统诊断'),
                diagnosing: i18n.t('diagnostics.diagnosing', '诊断中...'),
                fixSuccess: i18n.t('diagnostics.fixSuccess', '修复成功'),
                syncSuccess: i18n.t('diagnostics.syncSuccess', '同步成功'),
                syncPartialFail: i18n.t('diagnostics.syncPartialFail', '同步操作部分失败'),
                fixInstruction: i18n.t('diagnostics.fixInstruction', '本地缓存已被重置，为了彻底生效，点击确定将退出小程序。请手动重新打开以加载最新数据。')
            }
        });
        wx.setNavigationBarTitle({
            title: i18n.t('diagnostics.title', '诊断与反馈')
        });
    },

    async runDiagnostics() {
        this.setData({
            networkStatus: 'checking',
            cloudStatus: 'checking'
        });

        // 1. 检查网络
        wx.getNetworkType({
            success: (res) => {
                const type = res.networkType;
                this.setData({
                    networkType: type,
                    networkStatus: (type === 'none' || type === 'unknown') ? 'error' : 'ok'
                });
            },
            fail: () => {
                this.setData({ networkStatus: 'error', networkType: '未知' });
            }
        });

        // 2. 检查本地缓存使用情况
        try {
            const storageInfo = wx.getStorageInfoSync();
            this.setData({
                storageSize: storageInfo.currentSize,
                storageLimit: storageInfo.limitSize
            });
        } catch (e) {
            console.error('Storage check failed', e);
        }

        // 3. 检查待同步离线队列
        const offlineQueue = wx.getStorageSync('offline_records') || [];
        this.setData({ offlineRecordsCount: offlineQueue.length });

        // 4. 检查云端连通性 (Ping)
        if (app.globalData.isCloudAvailable !== false) {
            const startPing = Date.now();
            try {
                const db = wx.cloud.database();
                await db.collection('FocusRecords').limit(1).get(); // 轻量查询
                const latency = Date.now() - startPing;
                this.setData({
                    cloudStatus: 'ok',
                    cloudLatency: latency
                });
            } catch (err) {
                this.setData({ cloudStatus: 'error', cloudLatency: 0 });
            }
        } else {
            this.setData({ cloudStatus: 'error', cloudLatency: 0 });
        }
    },

    // 强制双向同步数据（本地 -> 云端 & 云端 -> 本地）
    forceSyncOffline() {
        sound.playSound(sound.SOUNDS.TAP);
        const queue = wx.getStorageSync('offline_records') || [];

        wx.showLoading({ title: i18n.t('diagnostics.checking', '同步中...') });

        // 1. 如果有离线待上传队列，先并行上传
        const uploadTask = queue.length > 0 ? this.uploadOfflineQueue(queue) : Promise.resolve();

        // 2. 无论是否有离线记录，都强制从云端拉取最新数据覆盖本地缓存，确保双向一致
        uploadTask.then(() => {
            return this.refreshCloudData();
        }).then(() => {
            wx.hideLoading();
            wx.showToast({
                title: i18n.t('diagnostics.syncSuccess'),
                icon: 'success'
            });
            this.runDiagnostics(); // 重新检查状态位
        }).catch(err => {
            wx.hideLoading();
            wx.showToast({ title: i18n.t('diagnostics.syncPartialFail'), icon: 'none' });
            console.error('Manual sync failed:', err);
        });
    },

    // 辅助：上传队列逻辑（增加云端去重检查）
    async uploadOfflineQueue(queue) {
        const db = wx.cloud.database();
        const _ = db.command;

        // 1. 获取本地待上传记录的所有开始时间
        const startTimes = queue.map(r => r.startTime);

        // 2. 批量查询云端是否已存在这些记录（防止重复上传导致的冗余数据）
        // 微信小程序单次查询限制较多，但离线队列通常较小，此处采用 where 检查
        const existingRecords = await db.collection('FocusRecords')
            .where({
                startTime: _.in(startTimes)
            }).get();

        const existingStartTimes = existingRecords.data.map(r => r.startTime);

        // 3. 过滤掉云端已存在的记录
        const filteredQueue = queue.filter(r => !existingStartTimes.includes(r.startTime));

        if (filteredQueue.length === 0) {
            wx.removeStorageSync('offline_records');
            return Promise.resolve();
        }

        const uploadPromises = filteredQueue.map(record => {
            const dataToUpload = { ...record };
            // 移除本地临时 ID
            if (dataToUpload._id && (dataToUpload._id.startsWith('local_') || dataToUpload._id.length < 10)) {
                delete dataToUpload._id;
            }
            return db.collection('FocusRecords').add({ data: dataToUpload });
        });

        return Promise.all(uploadPromises).then(() => {
            wx.removeStorageSync('offline_records');
        });
    },

    // 辅助：从云端拉取最新记录同步到本地缓存（带去重）
    refreshCloudData() {
        const db = wx.cloud.database();
        if (!db) return Promise.resolve();

        // 强制从服务器拉取最近的 100 条记录进行同步
        return db.collection('FocusRecords')
            .orderBy('startTime', 'desc')
            .limit(100)
            .get()
            .then(res => {
                if (res.data) {
                    // 客户端逻辑去重：虽然云端 startTime 理论唯一，但多端同步可能偶发并发现象
                    const uniqueData = [];
                    const seenTimes = new Set();

                    // 排序确保处理逻辑一致（虽然 orderBy 已经排过了）
                    const sortedData = res.data.sort((a, b) =>
                        new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
                    );

                    for (const item of sortedData) {
                        if (!seenTimes.has(item.startTime)) {
                            uniqueData.push(item);
                            seenTimes.add(item.startTime);
                        }
                    }

                    // 写入本地通用缓存（与 stats.js 等共用）
                    wx.setStorageSync('records_cache', uniqueData);
                    wx.setStorageSync('stats_all_records', uniqueData); // 同时更新统计页面的全量缓存
                    wx.setStorageSync('stats_all_records_time', Date.now());
                    wx.setStorageSync('last_sync_time', Date.now());

                    this.setData({ offlineRecordsCount: 0 });
                }
            });
    },

    // 一键修复
    handleOneClickFix() {
        sound.playSound(sound.SOUNDS.TAP);
        wx.showModal({
            title: i18n.t('diagnostics.fixConfirmTitle', '确认一键修复？'),
            content: i18n.t('diagnostics.fixConfirmContent', '这将会清除应用本地的数据缓存（您的实际专注记录已保存在云端不会丢失），并重启应用以尝试恢复正常状态。'),
            confirmColor: '#ff4d4f',
            success: (res) => {
                if (res.confirm) {
                    this.executeOneClickFix();
                }
            }
        });
    },

    executeOneClickFix() {
        // 记录日志
        const logManager = wx.getRealtimeLogManager ? wx.getRealtimeLogManager() : null;
        if (logManager) logManager.info('User executed one-click fix');

        wx.showLoading({ title: i18n.t('common.loading') });

        try {
            // 清理缓存
            wx.removeStorageSync('records_cache');
            wx.removeStorageSync('stats_cache');
            wx.removeStorageSync('cached_stats');
            wx.removeStorageSync('stats_all_records');
            wx.removeStorageSync('stats_all_records_time');
            wx.removeStorageSync('medals_cache');
            wx.removeStorageSync('weekly_report_cache_v2');
            wx.removeStorageSync('cloud_db_cache');
            wx.removeStorageSync('last_sync_time');

            wx.hideLoading();
            wx.showModal({
                title: i18n.t('diagnostics.fixSuccess'),
                content: i18n.t('diagnostics.fixInstruction', '本地缓存已被重置，为了彻底生效，点击确定将退出小程序。请手动重新打开以加载最新数据。'),
                showCancel: false,
                success: () => {
                    if (wx.exitMiniProgram) {
                        wx.exitMiniProgram();
                    } else {
                        wx.reLaunch({ url: '/pages/index/index' });
                    }
                }
            });
        } catch (e) {
            wx.hideLoading();
            wx.showToast({ title: i18n.t('errors.operationFailed'), icon: 'none' });
            if (logManager) logManager.error('One-click fix failed', e);
        }
    },

    // 联系客服
    handleContactSupport() {
        sound.playSound(sound.SOUNDS.TAP);
        wx.showModal({
            title: i18n.t('diagnostics.supportWarningTitle', '提示'),
            content: i18n.t('diagnostics.supportWarningContent', '客服团队目前仅有开发者 1 人，消息回复可能不够及时，请见谅。'),
            confirmText: i18n.t('diagnostics.continue', '继续'),
            cancelText: i18n.t('common.cancel', '取消'),
            success: (err) => {
                if (err.confirm) {
                    // 必须企业微信或微信开放平台绑定才可以，目前调用原生即可
                    wx.openCustomerServiceChat({
                        extInfo: { url: '' }, // 如有企业微信客服链接可填入，目前为空则走默认配置
                        corpId: '', // 此处留空，由微信后台配置的客服页面接管
                        showMessageCard: true,
                        sendMessageTitle: '微专注用户求助',
                        sendMessagePath: '/pages/diagnostics/diagnostics',
                        success: () => { },
                        fail: (e) => {
                            if (e.errMsg && e.errMsg.includes('not empty')) {
                                wx.showToast({
                                    title: '需要填写企业ID，若为个人号请直接在反馈页面留言',
                                    icon: 'none',
                                    duration: 3000
                                });
                            }
                        }
                    });
                }
            }
        });
    }
});
