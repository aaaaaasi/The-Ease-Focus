// pages/pause-config/pause-config.js
const app = getApp();
const { i18n } = require('../../utils/i18n.js');
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        enabled: true,
        vibration: true,
        intervals: [],
        intervalValues: [30, 60, 120, 300, 600], // Correspond to seconds
        intervalIndex: 1, // Default to 1 min (60s)
        translations: {}
    },

    onLoad(options) {
        this.setData({ intervals: this.getIntervals() });
        this.updateTranslations();
        this.loadSettings();
    },

    onShow() {
        wx.setNavigationBarTitle({
            title: i18n.t('pauseConfig.title')
        });
        this.updateTranslations();
    },

    updateTranslations() {
        this.setData({
            translations: {
                title: i18n.t('pauseConfig.title'),
                enable: i18n.t('pauseConfig.enable'),
                enableDesc: i18n.t('pauseConfig.enableDesc'),
                interval: i18n.t('pauseConfig.interval'),
                intervalDesc: i18n.t('pauseConfig.intervalDesc'),
                vibration: i18n.t('pauseConfig.vibration'),
                vibrationDesc: i18n.t('pauseConfig.vibrationDesc'),
                tip: i18n.t('pauseConfig.tip')
            }
        });
    },

    getIntervals() {
        const lang = i18n.getCurrentLanguage();
        if (lang === 'en') {
            return ['30s', '1min', '2min', '5min', '10min'];
        } else {
            return ['30秒', '1分钟', '2分钟', '5分钟', '10分钟'];
        }
    },

    loadSettings() {
        const config = wx.getStorageSync('pauseReminderConfig') || {};

        // Default values if not set
        const enabled = config.enabled !== undefined ? config.enabled : true;
        const vibration = config.vibration !== undefined ? config.vibration : true;
        const interval = config.interval || 60;

        // Find index
        let index = this.data.intervalValues.indexOf(interval);
        if (index === -1) index = 1; // Default to 1 min

        this.setData({
            enabled,
            vibration,
            intervalIndex: index
        });
    },

    saveSettings() {
        const config = {
            enabled: this.data.enabled,
            vibration: this.data.vibration,
            interval: this.data.intervalValues[this.data.intervalIndex]
        };
        wx.setStorageSync('pauseReminderConfig', config);
    },

    onToggleEnabled(e) {
        this.setData({ enabled: e.detail.value });
        this.saveSettings();
    },

    onToggleVibration(e) {
        this.setData({ vibration: e.detail.value });
        this.saveSettings();
    },

    onIntervalChange(e) {
        this.setData({ intervalIndex: Number(e.detail.value) });
        this.saveSettings();
    }
});
