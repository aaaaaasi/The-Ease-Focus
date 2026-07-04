const app = getApp();
const { checkContent, sanitizeText } = require('../../utils/safety.js');
const { i18n } = require('../../utils/i18n.js');
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        record: null,
        themeColor: '#13EC5B',
        isLoading: true,
        showRenameModal: false,
        newTaskName: '',
        showDeleteHint: false,
        isDeleting: false,
        translations: {}
    },

    updateTranslations() {
        this.setData({
            translations: {
                title: i18n.t('recordDetail.title'),
                focusDuration: i18n.t('recordDetail.focusDuration'),
                untitledFocus: i18n.t('recordDetail.untitledFocus'),
                startTime: i18n.t('recordDetail.startTime'),
                endTime: i18n.t('recordDetail.endTime'),
                backgroundLeft: i18n.t('recordDetail.backgroundLeft'),
                times: i18n.t('recordDetail.times'),
                totalDuration: i18n.t('recordDetail.totalDuration'),
                pause: i18n.t('recordDetail.pause'),
                pauseRecords: i18n.t('recordDetail.pauseRecords'),
                total: i18n.t('recordDetail.total'),
                backgroundRecords: i18n.t('recordDetail.backgroundRecords'),
                lapRecords: i18n.t('recordDetail.lapRecords'),
                noNote: i18n.t('recordDetail.noNote'),
                focus: i18n.t('recordDetail.focus'),
                rest: i18n.t('recordDetail.rest'),
                delete: i18n.t('recordDetail.delete'),
                shareRecord: i18n.t('recordDetail.shareRecord'),
                confirmDelete: i18n.t('recordDetail.confirmDelete'),
                deleteConfirmMsg: i18n.t('recordDetail.deleteConfirmMsg'),
                deleted: i18n.t('recordDetail.deleted'),
                renameFocus: i18n.t('recordDetail.renameFocus'),
                enterNewName: i18n.t('recordDetail.enterNewName'),
                nameCannotBeEmpty: i18n.t('recordDetail.nameCannotBeEmpty'),
                safetyCheck: i18n.t('recordDetail.safetyCheck'),
                updated: i18n.t('recordDetail.updated'),
                updateFailed: i18n.t('recordDetail.updateFailed'),
                loadFailed: '加载失败',
                longPressToDelete: i18n.t('recordDetail.longPressToDelete'),
                cancel: i18n.t('common.cancel'),
                confirm: i18n.t('common.confirm')
            }
        });
    },

    onLoad(options) {
        this.updateTranslations();
        this.setData({ themeColor: app.globalData.primaryColor || '#13EC5B' });
        wx.setNavigationBarTitle({
            title: i18n.t('recordDetail.title')
        });
        this.fetchRecord(options.id);
    },

    onShow() {
        this.updateTranslations();
        wx.setNavigationBarTitle({
            title: i18n.t('recordDetail.title')
        });
    },

    fetchRecord(id) {
        if (!id) return;
        const db = wx.cloud.database();
        db.collection('FocusRecords').doc(id).get()
            .then(res => {
                this.processRecord(res.data);
                this.setData({ isLoading: false });
            })
            .catch(err => {
                console.error(err);
                wx.showToast({ title: this.data.translations.loadFailed, icon: 'none' });
                this.setData({ isLoading: false });
            });
    },

    processRecord(record) {
        const lang = i18n.getCurrentLanguage();
        const startTime = new Date(record.startTime);
        const endTime = new Date(record.endTime);

        if (lang === 'en') {
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            record.dateStr = `${months[startTime.getMonth()]} ${startTime.getDate()}, ${startTime.getFullYear()}`;
        } else {
            record.dateStr = `${startTime.getFullYear()}年${startTime.getMonth() + 1}月${startTime.getDate()}日`;
        }

        record.startTimeStr = this.formatTimeHM(startTime);
        record.endTimeStr = this.formatTimeHM(endTime);

        if (record.pauseRecords) {
            record.pauseRecords = record.pauseRecords.map((p, index) => {
                const pStart = new Date(p.startTime);
                const pEnd = new Date(p.endTime);
                return {
                    ...p,
                    timeRange: `${this.formatTimeHM(pStart)} - ${this.formatTimeHM(pEnd)}`,
                    label: lang === 'en' ? `Pause ${index + 1}` : `第 ${index + 1} 次暂停`,
                    durationStr: this.formatDuration(p.duration)
                };
            });
        }

        const totalFocusTime = record.duration * 60;
        const totalPauseTime = record.pauseRecords ? record.pauseRecords.reduce((acc, cur) => acc + cur.duration, 0) : 0;
        const totalSessionTime = totalFocusTime + totalPauseTime;

        // 边界检查：确保百分比在 0-100 之间，并四舍五入为整数
        record.focusPercent = totalSessionTime > 0 ? Math.round(Math.max(0, Math.min(100, (totalFocusTime / totalSessionTime) * 100))) : 100;
        record.pausePercent = totalSessionTime > 0 ? Math.round(Math.max(0, Math.min(100, (totalPauseTime / totalSessionTime) * 100))) : 0;

        if (record.backgroundRecords && record.backgroundRecords.length > 0) {
            record.backgroundRecords = record.backgroundRecords.map((bg, index) => {
                const bgStart = new Date(bg.startTime);
                const bgEnd = new Date(bg.endTime);
                return {
                    ...bg,
                    timeRange: `${this.formatTimeHM(bgStart)} - ${this.formatTimeHM(bgEnd)}`,
                    label: lang === 'en' ? `Left ${index + 1}` : `第 ${index + 1} 次离开`,
                    durationStr: this.formatDuration(bg.duration)
                };
            });
        }

        record.totalPauseCount = record.totalPauseCount || (record.pauseRecords ? record.pauseRecords.length : 0);
        record.totalPauseDuration = record.totalPauseDuration || 0;
        record.totalBackgroundCount = record.totalBackgroundCount || (record.backgroundRecords ? record.backgroundRecords.length : 0);
        record.totalBackgroundDuration = record.totalBackgroundDuration || 0;

        record.totalPauseDurationStr = this.formatDuration(record.totalPauseDuration);
        record.totalBackgroundDurationStr = this.formatDuration(record.totalBackgroundDuration);

        // 随机鼓励语（用记录 _id 做种子，保证同一条记录每次进来看到的一样）
        const seed = (record._id || '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
        const bgList = i18n.t('recordDetail.encourageNoBackground');
        const pauseList = i18n.t('recordDetail.encourageNoPause');
        record.encourageBackground = Array.isArray(bgList) ? bgList[seed % bgList.length] : '';
        record.encouragePause = Array.isArray(pauseList) ? pauseList[(seed + 1) % pauseList.length] : '';

        this.setData({ record, newTaskName: record.taskName || '' });
    },

    formatDuration(seconds) {
        const lang = i18n.getCurrentLanguage();
        if (!seconds || seconds === 0) return lang === 'en' ? '0s' : '0秒';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        if (mins === 0) return lang === 'en' ? `${secs}s` : `${secs}秒`;
        return lang === 'en' ? `${mins}m ${secs}s` : `${mins}分${secs}秒`;
    },

    formatTimeHM(date) {
        const h = date.getHours().toString().padStart(2, '0');
        const m = date.getMinutes().toString().padStart(2, '0');
        return `${h}:${m}`;
    },

    // 第一次点击：进入警告状态，提示长按确认
    onDeleteBtnTap() {
        if (this.data.showDeleteHint) return; // 已处于警告态，忽略普通点击
        this.setData({ showDeleteHint: true });
        wx.vibrateShort({ type: 'light' });
        // 2.5s 后自动重置
        if (this._deleteHintTimer) clearTimeout(this._deleteHintTimer);
        this._deleteHintTimer = setTimeout(() => {
            this.setData({ showDeleteHint: false });
            this._deleteHintTimer = null;
        }, 2500);
    },

    deleteRecord() {
        // 防止重复触发
        if (this.data.isDeleting) return;
        // 安全检查：确保记录存在且有效
        if (!this.data.record || !this.data.record._id) {
            wx.showToast({
                title: this.data.translations.loadFailed || '记录不存在',
                icon: 'none'
            });
            return;
        }
        // 取消自动重置计时器
        if (this._deleteHintTimer) {
            clearTimeout(this._deleteHintTimer);
            this._deleteHintTimer = null;
        }
        this.setData({ showDeleteHint: false });

        // 用时长替换模板占位符
        const duration = this.data.record.duration || 0;
        const confirmMsg = (this.data.translations.deleteConfirmMsg || '').replace('{duration}', duration);

        wx.vibrateShort({ type: 'medium' });
        wx.showModal({
            title: this.data.translations.confirmDelete,
            content: confirmMsg,
            confirmColor: '#FF4B4B',
            success: (res) => {
                if (res.confirm) {
                    this.setData({ isDeleting: true });
                    wx.showLoading({ title: '删除中…', mask: true });
                    const db = wx.cloud.database();
                    db.collection('FocusRecords').doc(this.data.record._id).remove()
                        .then(() => {
                            wx.hideLoading();
                            wx.showToast({ title: this.data.translations.deleted, icon: 'success' });
                            setTimeout(() => wx.navigateBack(), 1500);
                        })
                        .catch(err => {
                            wx.hideLoading();
                            this.setData({ isDeleting: false });
                            console.error('删除记录失败', err);
                            wx.showToast({ title: this.data.translations.updateFailed, icon: 'none' });
                        });
                }
            }
        });
    },

    shareRecord() {
        wx.navigateTo({
            url: `/pages/share/share?id=${this.data.record._id}`
        });
    },

    showRenameDialog() {
        this.setData({
            showRenameModal: true,
            newTaskName: this.data.record.taskName || ''
        });
    },

    hideRenameModal() {
        this.setData({ showRenameModal: false });
    },

    onNameInput(e) {
        this.setData({ newTaskName: e.detail.value });
    },

    confirmRename() {
        const newName = sanitizeText(this.data.newTaskName.trim());
        if (!newName) {
            wx.showToast({ title: this.data.translations.nameCannotBeEmpty, icon: 'none' });
            return;
        }

        wx.showLoading({ title: this.data.translations.safetyCheck, mask: true });
        checkContent(newName).then(checkResult => {
            if (!checkResult.safe) {
                wx.hideLoading();
                wx.showToast({ title: checkResult.reason, icon: 'none' });
                return;
            }

            const db = wx.cloud.database();
            db.collection('FocusRecords').doc(this.data.record._id).update({
                data: { taskName: newName }
            }).then(() => {
                wx.hideLoading();
                wx.showToast({ title: this.data.translations.updated, icon: 'success' });
                this.setData({
                    showRenameModal: false,
                    'record.taskName': newName
                });
            }).catch(err => {
                wx.hideLoading();
                console.error('重命名失败', err);
                wx.showToast({ title: this.data.translations.updateFailed, icon: 'none' });
            });
        }).catch(err => {
            wx.hideLoading();
            console.warn('安全检测异常', err);
        });
    }
});
