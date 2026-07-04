// miniprogram/pages/medals/medals.js
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const { i18n } = require('../../utils/i18n.js');
const app = getApp();

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        unlockedCount: 0,
        totalCount: 12,
        earnedMedals: [],
        lockedMedals: [],
        translations: {},
        medals: [],
        selectedMedal: {},
        showModal: false
    },

    medalBaseData: [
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
    ],

    onLoad() {
        this._boundOnLanguageChanged = this.onLanguageChanged.bind(this);
        if (app && app.globalData && app.globalData.globalEventBus) {
            app.globalData.globalEventBus.on('languageChanged', this._boundOnLanguageChanged);
        }
    },

    onShow() {
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({
                selected: 2
            });
        }

        this.checkMedals();
        this.updateTranslations();
    },

    updateTranslations() {
        wx.setNavigationBarTitle({
            title: i18n.t('medals.title')
        });
        this.setData({
            translations: {
                pageTitle: i18n.t('medals.pageTitle'),
                wallButton: i18n.t('medals.wallButton'),
                recentActivity: i18n.t('medals.recentActivity'),
                earnedSection: i18n.t('medals.earnedSection'),
                lockedSection: i18n.t('medals.lockedSection'),
                overviewLabel: i18n.t('medals.overviewLabel')
            }
        });
    },

    onLanguageChanged() {
        this.updateTranslations();
        this.checkMedals();
    },

    onUnload() {
        if (app && app.globalData && app.globalData.globalEventBus && this._boundOnLanguageChanged) {
            app.globalData.globalEventBus.off('languageChanged', this._boundOnLanguageChanged);
        }
    },

    openMedalDetail(e) {
        const id = e.currentTarget.dataset.id;
        const medal = this.data.medals.find(m => m.id === id);
        if (medal) {
            // Add dynamic detail info if needed
            const detailMedal = {
                ...medal,
                color: medal.unlocked ? (this.data.themeColor || '#FFBE00') : '#9CA3AF',
                condition: this.getConditionText(medal.id)
            };
            this.setData({
                selectedMedal: detailMedal,
                showModal: true
            });
        }
    },

    closeModal() {
        this.setData({ showModal: false });
    },

    getConditionText(id) {
        const map = {
            'first_focus': i18n.t('medals.firstFocusDesc'),
            'deep_focus': i18n.t('medals.deepFocusDesc'),
            'early_bird': i18n.t('medals.earlyBirdDesc'),
            'master': i18n.t('medals.masterDesc'),
            'night_owl': i18n.t('medals.nightOwlDesc'),
            'focus_master': i18n.t('medals.focusMasterDesc'),
            'consistent': i18n.t('medals.consistentDesc'),
            'flow': i18n.t('medals.flowDesc'),
            'streak7': i18n.t('medals.streak7Desc'),
            'zen': i18n.t('medals.zenDesc'),
            'social': i18n.t('medals.socialDesc'),
            'hundred': i18n.t('medals.hundredDesc')
        };
        return map[id] || i18n.t('medals.unknownCondition');
    },

    getMedalTranslations(id) {
        const translationMap = {
            'first_focus': { name: i18n.t('medals.firstFocus'), desc: i18n.t('medals.firstFocusDesc') },
            'deep_focus': { name: i18n.t('medals.deepFocus'), desc: i18n.t('medals.deepFocusDesc') },
            'early_bird': { name: i18n.t('medals.earlyBird'), desc: i18n.t('medals.earlyBirdDesc') },
            'focus_master': { name: i18n.t('medals.focusMaster'), desc: i18n.t('medals.focusMasterDesc') },
            'consistent': { name: i18n.t('medals.consistent'), desc: i18n.t('medals.consistentDesc') },
            'flow': { name: i18n.t('medals.flow'), desc: i18n.t('medals.flowDesc') },
            'master': { name: i18n.t('medals.master'), desc: i18n.t('medals.masterDesc') },
            'streak7': { name: i18n.t('medals.streak7'), desc: i18n.t('medals.streak7Desc') },
            'hundred': { name: i18n.t('medals.hundred'), desc: i18n.t('medals.hundredDesc') },
            'night_owl': { name: i18n.t('medals.nightOwl'), desc: i18n.t('medals.nightOwlDesc') },
            'zen': { name: i18n.t('medals.zen'), desc: i18n.t('medals.zenDesc') },
            'social': { name: i18n.t('medals.social'), desc: i18n.t('medals.socialDesc') }
        };
        return translationMap[id] || { name: id, desc: '' };
    },

    checkMedals() {
        const db = wx.cloud.database();
        const _ = db.command;
        const cacheKey = 'medalsData';
        const cacheTimeKey = 'medalsDataTime';
        const now = Date.now();
        const cacheValid = 5 * 60 * 1000;

        const cachedData = wx.getStorageSync(cacheKey);
        const cachedTime = wx.getStorageSync(cacheTimeKey);

        if (cachedData && cachedTime && (now - cachedTime < cacheValid)) {
            const newMedals = this.medalBaseData.map(baseMedal => {
                const translations = this.getMedalTranslations(baseMedal.id);
                const unlocked = cachedData.earnedIds.includes(baseMedal.id);
                return {
                    ...baseMedal,
                    name: translations.name,
                    desc: translations.desc,
                    unlocked,
                    date: unlocked ? i18n.t('medals.unlocked') : i18n.t('medals.notUnlocked')
                };
            });
            const earnedMedals = newMedals.filter(m => m.unlocked);
            const lockedMedals = newMedals.filter(m => !m.unlocked);
            this.setData({
                medals: newMedals,
                earnedMedals,
                lockedMedals,
                unlockedCount: earnedMedals.length,
                totalCount: newMedals.length
            });
        }

        db.collection('FocusRecords')
            .orderBy('startTime', 'desc')
            .limit(1000)
            .get()
            .then(res => {
                const allRecords = res.data;
                const totalCount = allRecords.length;
                const deepCount = allRecords.filter(r => r.duration >= 45).length;
                const totalDuration = allRecords.reduce((sum, r) => sum + r.duration, 0);
                const totalHours = totalDuration / 60;

                const hasEarlyBird = allRecords.some(r => {
                    const h = new Date(r.startTime).getHours();
                    return h >= 6 && h < 9;
                });
                const hasNightOwl = allRecords.some(r => {
                    const h = new Date(r.startTime).getHours();
                    return h >= 22 || h < 2;
                });

                const earnedIds = [];
                const newMedals = this.medalBaseData.map(baseMedal => {
                    const translations = this.getMedalTranslations(baseMedal.id);
                    let unlocked = false;
                    let date = i18n.t('medals.notUnlocked');

                    if (baseMedal.id === 'first_focus') unlocked = totalCount >= 1;
                    else if (baseMedal.id === 'deep_focus') unlocked = deepCount >= 1;
                    else if (baseMedal.id === 'early_bird') unlocked = hasEarlyBird;
                    else if (baseMedal.id === 'master') unlocked = totalHours >= 100;
                    else if (baseMedal.id === 'hundred') unlocked = totalCount >= 100;
                    else if (baseMedal.id === 'night_owl') unlocked = hasNightOwl;
                    else if (baseMedal.id === 'focus_master') unlocked = false;
                    else if (baseMedal.id === 'consistent') unlocked = false;
                    else if (baseMedal.id === 'flow') unlocked = allRecords.some(r => r.duration >= 120);
                    else if (baseMedal.id === 'streak7') unlocked = false;
                    else if (baseMedal.id === 'zen') unlocked = false;
                    else if (baseMedal.id === 'social') unlocked = false;

                    if (unlocked) {
                        date = i18n.t('medals.unlocked');
                        earnedIds.push(baseMedal.id);
                    }

                    return {
                        ...baseMedal,
                        name: translations.name,
                        desc: translations.desc,
                        unlocked,
                        date
                    };
                });

                const earnedMedals = newMedals.filter(m => m.unlocked);
                const lockedMedals = newMedals.filter(m => !m.unlocked);

                wx.setStorageSync(cacheKey, { earnedIds });
                wx.setStorageSync(cacheTimeKey, now);
                wx.setStorageSync('earnedMedals', earnedIds);

                this.setData({
                    medals: newMedals,
                    earnedMedals,
                    lockedMedals,
                    unlockedCount: earnedMedals.length,
                    totalCount: newMedals.length
                });
            }).catch(err => {
                console.warn('勋章状态检查失败，显示默认状态');
                const newMedals = this.medalBaseData.map(baseMedal => {
                    const translations = this.getMedalTranslations(baseMedal.id);
                    return {
                        ...baseMedal,
                        name: translations.name,
                        desc: translations.desc,
                        unlocked: false,
                        date: i18n.t('medals.notUnlocked')
                    };
                });
                this.setData({
                    medals: newMedals,
                    lockedMedals: newMedals
                });
            });
    },

    goToMedalWall() {
        wx.navigateTo({ url: '/pages/medal-wall/medal-wall' });
    },

    onShareAppMessage() {
        const lang = i18n.getCurrentLanguage();
        const unlockedCount = this.data.unlockedCount;
        const totalCount = this.data.totalCount;
        return {
            title: lang === 'en' ? `I've unlocked ${unlockedCount}/${totalCount} medals!` : `我已解锁 ${unlockedCount}/${totalCount} 枚勋章！`,
            path: '/pages/index/index',
            imageUrl: '/image/分享卡片封面图.png'
        };
    },

    onShareTimeline() {
        const lang = i18n.getCurrentLanguage();
        const unlockedCount = this.data.unlockedCount;
        const totalCount = this.data.totalCount;
        return {
            title: lang === 'en' ? `I've unlocked ${unlockedCount}/${totalCount} medals!` : `我已解锁 ${unlockedCount}/${totalCount} 枚勋章！`,
            imageUrl: '/image/分享卡片封面图.png',
            query: ''
        };
    }
});
