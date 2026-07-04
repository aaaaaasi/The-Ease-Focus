// miniprogram/pages/profile/profile.js
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const { i18n } = require('../../utils/i18n.js');
const app = getApp();
const safety = require('../../utils/safety.js');
const sound = require('../../utils/sound.js');


Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        isLoggedIn: false,
        userInfo: {
            nickName: '',
            avatarUrl: ''
        },
        stats: {
            totalHours: 0,
            totalSessions: 0,
            currentStreak: 0
        },
        experienceMode: 'balanced',
        language: 'zh',
        settings: [],
        menuItems: []
    },

    onLoad() {
        const lang = i18n.getCurrentLanguage();
        this.setData({ language: lang });
        this.loadTranslations();

        wx.setNavigationBarTitle({
            title: i18n.t('profile.profile')
        });

        this.checkLoginStatus();

        if (app.globalData.settings) {
            const mergedSettings = this.data.settings.map(defaultSetting => {
                const saved = app.globalData.settings.find(s => s.id === defaultSetting.id);
                return saved ? saved : defaultSetting;
            });
            this.setData({ settings: mergedSettings });
        } else {
            const savedSettings = wx.getStorageSync('settings');
            if (savedSettings && savedSettings.length > 0) {
                app.globalData.settings = savedSettings;
                const mergedSettings = this.data.settings.map(defaultSetting => {
                    const saved = savedSettings.find(s => s.id === defaultSetting.id);
                    return saved ? saved : defaultSetting;
                });
                this.setData({ settings: mergedSettings });
            }
        }

        if (app && app.globalData && app.globalData.globalEventBus) {
            this._onLanguageChanged = () => {
                const newLang = i18n.getCurrentLanguage();
                this.setData({ language: newLang });
                this.loadTranslations();
                wx.setNavigationBarTitle({
                    title: i18n.t('profile.profile')
                });
            };
            app.globalData.globalEventBus.on('languageChanged', this._onLanguageChanged);
        }
    },

    loadTranslations() {
        const lang = this.data.language;
        const savedFont = wx.getStorageSync('selectedFont') || 'dejavu';
        const fontMap = {
            'dejavu': 'Roboto',
            'freesans': 'Montserrat',
            'system': i18n.t('experienceMode.systemFont') || 'System Font'
        };
        const currentFontName = fontMap[savedFont] || 'Roboto';

        this.setData({
            userInfo: {
                nickName: i18n.t('profile.defaultNickname'),
                avatarUrl: ''
            },
            uiText: {
                loginHint: i18n.t('profile.loginHint'),
                oneClickLogin: i18n.t('profile.oneClickLogin'),
                placeholderNickname: i18n.t('profile.placeholderNickname'),
                totalHoursLabel: i18n.t('profile.totalHours'),
                hoursUnit: i18n.t('profile.hours'),
                totalSessionsLabel: i18n.t('profile.totalSessions'),
                currentStreakLabel: i18n.t('profile.currentStreak'),
                featuresTitle: i18n.t('profile.features'),
                settingsTitle: i18n.t('profile.settings'),
                logoutBtn: i18n.t('profile.logout'),
                deleteAccountBtn: i18n.t('profile.deleteAccount'),
                languageLabel: i18n.t('profile.languageSetting')
            },
            settings: [
                {
                    id: 'experienceMode',
                    name: i18n.t('profile.experienceMode'),
                    hint: currentFontName,
                    icon: '/image/icon_component.png',
                    type: 'link',
                    url: '/pages/experience-mode/experience-mode'
                },
                { id: 'oneClickFocus', name: i18n.t('profile.oneClickFocus'), icon: '/image/icon_component.png', enabled: false },
                { id: 'vibration', name: i18n.t('profile.vibration'), icon: '/image/icon_API.png', enabled: true },
                { id: 'keepScreenOn', name: i18n.t('profile.keepScreenOn'), icon: '/image/theme_light.png', enabled: true },
                { id: 'soundEnabled', name: i18n.t('profile.soundEnabled'), icon: '/image/wn_playing.png', enabled: true },
                { id: 'pauseReminder', name: i18n.t('profile.pauseReminder'), icon: '/image/plus.png', type: 'link', url: '/pages/pause-config/pause-config' }
            ],
            menuItems: [
                { id: 'records', name: i18n.t('profile.myRecords'), icon: '/image/records.png', url: '/pages/records/records' },
                { id: 'medals', name: i18n.t('profile.myMedals'), icon: '/image/medals.png', url: '/pages/medals/medals' },
                { id: 'feedback', name: i18n.t('profile.feedback'), icon: '/image/plus.png', openType: 'feedback' },
                { id: 'contact', name: i18n.t('profile.contactSupport'), icon: '/image/wechat.png', openType: 'contact' },
                { id: 'about', name: i18n.t('profile.about'), icon: '/image/icon_component.png', url: '/pages/about/about' },
                { id: 'changelog', name: i18n.t('profile.changelog'), icon: '/image/icon_timer.svg', url: '/pages/changelog/changelog' }
            ]
        });
    },

    onShow() {
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({
                selected: 3
            });
        }

        this.updateTheme();

        const lang = i18n.getCurrentLanguage();
        if (lang !== this.data.language) {
            this.setData({ language: lang });
            this.loadTranslations();
        }

        wx.setNavigationBarTitle({
            title: i18n.t('profile.profile')
        });

        if (this.data.isLoggedIn) {
            this.loadUserStats();
        }

        if (!this._experienceMode) {
            const savedMode = wx.getStorageSync('experienceMode') || 'balanced';
            this._experienceMode = savedMode;
        }
        const modeNames = {
            'extreme': i18n.t('experienceMode.extreme'),
            'balanced': i18n.t('experienceMode.balanced'),
            'free': i18n.t('experienceMode.free')
        };
        this.setData({
            experienceMode: this._experienceMode
        });
    },

    checkLoginStatus() {
        wx.getStorage({
            key: 'userInfo',
            success: (res) => {
                const userInfo = res.data;
                if (userInfo && userInfo.nickName) {
                    this.setData({
                        isLoggedIn: true,
                        userInfo: userInfo
                    });
                    this.loadUserStats();
                }
            },
            fail: () => {
                // Not logged in or no data, stay in default state
            }
        });
    },

    // 登录 - 静默登录/获取OpenID (增加隐私协议校验)
    handleLogin() {
        if (wx.requirePrivacyAuthorize) {
            wx.requirePrivacyAuthorize({
                success: () => {
                    console.log(i18n.t('profile.privacyAgree'));
                    this.doLoginAction();
                },
                fail: () => {
                    console.log(i18n.t('profile.privacyReject'));
                    wx.showToast({ title: i18n.t('profile.needAgreePrivacy'), icon: 'none' });
                    // 虽然拒绝了，但可能还是想登录，我们允许它进入基础登录流程
                    this.doLoginAction();
                }
            });
        } else {
            this.doLoginAction();
        }
    },

    doLoginAction() {
        this.callLoginCloud({
            nickName: '', // 空值表示未设置
            avatarUrl: ''
        });
    },

    // 更新头像 (修复 500 错误：选择后立即上传云端)
    onChooseAvatar(e) {
        if (this._choosingAvatar) return;
        this._choosingAvatar = true;

        const { avatarUrl } = e.detail;
        if (!avatarUrl) {
            this._choosingAvatar = false;
            return;
        }

        wx.showLoading({ title: i18n.t('common.uploading') });

        // 将临时路径上传至云存储，获取永久 cloud:// 路径
        const cloudPath = `avatars/${app.globalData.openid || Date.now()}-${Math.floor(Math.random() * 1000)}.jpg`;

        wx.cloud.uploadFile({
            cloudPath,
            filePath: avatarUrl,
            success: res => {
                const cloudUrl = res.fileID;
                // 更新本地显示
                this.setData({ 'userInfo.avatarUrl': cloudUrl });
                // 更新全局和缓存
                this.updateUserInfo({ avatarUrl: cloudUrl });
                wx.hideLoading();
            },
            fail: err => {
                console.error('头像上传失败:', err);
                wx.hideLoading();
                wx.showToast({ title: i18n.t('profile.uploadFailed'), icon: 'none' });
            },
            complete: () => {
                setTimeout(() => { this._choosingAvatar = false; }, 1000);
            }
        });
    },

    // 更新昵称（静默云端检测，严格区分系统错误与真实违规）
    onUpdateNickname(e) {
        const nickName = e.detail.value;
        if (!nickName || nickName.trim() === '') return;

        if (this._lastNickName === nickName && Date.now() - (this._lastUpdateTs || 0) < 2000) {
            return;
        }
        this._lastNickName = nickName;
        this._lastUpdateTs = Date.now();

        const oldNickName = this.data.userInfo.nickName;

        // 乐观更新
        this.setData({ 'userInfo.nickName': nickName });

        // 后台检测
        safety.checkContent(nickName).then(result => {
            if (result.safe) {
                // 真正更新
                this.updateUserInfo({ nickName });
            } else {
                // 真实违规：回滚
                this.setData({ 'userInfo.nickName': oldNickName });
                wx.showToast({ title: result.reason || i18n.t('profile.nameInvalid'), icon: 'none' });
            }
        }).catch((err) => {
            // 系统错误：默认允许（不再误报“违规”）
            console.warn('审核接口调用异常，已放行:', err);
            this.updateUserInfo({ nickName });
        });
    },

    updateUserInfo(data) {
        const userInfo = { ...this.data.userInfo, ...data };
        wx.setStorageSync('userInfo', userInfo);
        app.globalData.userInfo = userInfo;

        // 同步到云数据库 Users 集合
        if (this.data.isLoggedIn && app.globalData.isCloudAvailable) {
            const db = wx.cloud.database();
            db.collection('Users').where({
                _openid: '{openid}'
            }).get().then(res => {
                if (res.data.length > 0) {
                    const userId = res.data[0]._id;
                    return db.collection('Users').doc(userId).update({
                        data: {
                            nickName: userInfo.nickName,
                            avatarUrl: userInfo.avatarUrl,
                            lastLoginAt: db.serverDate()
                        }
                    });
                }
            }).catch(err => {
                console.error('云端用户信息同步失败:', err);
            });
        }
    },

    callLoginCloud(userInfo) {
        wx.showLoading({ title: i18n.t('profile.loggingIn') });

        wx.cloud.callFunction({
            name: 'login',
            data: {
                nickName: userInfo.nickName,
                avatarUrl: userInfo.avatarUrl
            }
        }).then(res => {
            wx.hideLoading();
            if (res.result.code === 0) {
                const data = res.result.data;
                const savedUserInfo = {
                    nickName: data.userInfo.nickName || userInfo.nickName,
                    avatarUrl: data.userInfo.avatarUrl || userInfo.avatarUrl,
                    openid: data.openid
                };

                wx.setStorageSync('userInfo', savedUserInfo);
                app.globalData.userInfo = savedUserInfo;

                // 存储 OpenID 到全局，用于上传头像路径命名
                app.globalData.openid = data.openid;

                this.setData({
                    isLoggedIn: true,
                    userInfo: savedUserInfo
                });

                wx.showToast({
                    title: data.isNewUser ? i18n.t('profile.welcome') : i18n.t('profile.loginSuccess'),
                    icon: 'success'
                });

                this.loadUserStats();
            } else {
                wx.showToast({ title: i18n.t('profile.loginFailed'), icon: 'none' });
            }
        }).catch(err => {
            wx.hideLoading();
            console.error(i18n.t('profile.cloudFuncError'), err);
            wx.showToast({ title: i18n.t('profile.networkError'), icon: 'none' });
        });
    },

    loadUserStats() {
        const db = wx.cloud.database();
        const cacheKey = 'userStats';
        const cacheTimeKey = 'userStatsTime';

        const cachedStats = wx.getStorageSync(cacheKey);
        const cachedTime = wx.getStorageSync(cacheTimeKey);
        const now = Date.now();
        const cacheValid = cachedTime && (now - cachedTime < 5 * 60 * 1000);

        if (cachedStats && cacheValid) {
            this.setData({
                'stats.totalHours': cachedStats.totalHours,
                'stats.totalSessions': cachedStats.totalSessions,
                'stats.currentStreak': cachedStats.currentStreak,
                'stats.level': cachedStats.level,
                'stats.levelName': cachedStats.levelName,
                'stats.totalExp': cachedStats.totalExp
            });
            return; // [FIX] 缓存有效，跳过云端查询
        }

        db.collection('FocusRecords')
            .orderBy('startTime', 'desc')
            .get()
            .then(res => {
                if (res.data.length > 0) {
                    const data = res.data;
                    const totalDuration = data.reduce((sum, record) => sum + record.duration, 0);
                    const totalExp = data.reduce((sum, record) => sum + (record.exp || 0), 0);

                    const currentStreak = this.calculateStreak(data);

                    const level = 1 + Math.floor(totalExp / 200);

                    let levelName = i18n.t('profile.levelApprentice');
                    if (level >= 5) levelName = i18n.t('profile.levelTraveler');
                    if (level >= 10) levelName = i18n.t('profile.levelExpert');
                    if (level >= 20) levelName = i18n.t('profile.levelMaster');
                    if (level >= 50) levelName = i18n.t('profile.levelSupreme');

                    const stats = {
                        totalHours: Math.round(totalDuration / 60 * 10) / 10,
                        totalSessions: data.length,
                        currentStreak: currentStreak,
                        level: level,
                        levelName: levelName,
                        totalExp: totalExp
                    };

                    this.setData({
                        'stats.totalHours': stats.totalHours,
                        'stats.totalSessions': stats.totalSessions,
                        'stats.currentStreak': stats.currentStreak,
                        'stats.level': stats.level,
                        'stats.levelName': stats.levelName,
                        'stats.totalExp': stats.totalExp
                    });

                    wx.setStorageSync(cacheKey, stats);
                    wx.setStorageSync(cacheTimeKey, now);
                } else {
                    const stats = {
                        totalHours: 0,
                        totalSessions: 0,
                        currentStreak: 0,
                        level: 1,
                        levelName: i18n.t('profile.levelApprentice'),
                        totalExp: 0
                    };

                    this.setData({
                        'stats.totalHours': stats.totalHours,
                        'stats.totalSessions': stats.totalSessions,
                        'stats.currentStreak': stats.currentStreak,
                        'stats.level': stats.level,
                        'stats.levelName': stats.levelName,
                        'stats.totalExp': stats.totalExp
                    });

                    wx.setStorageSync(cacheKey, stats);
                    wx.setStorageSync(cacheTimeKey, now);
                }
            })
            .catch(err => {
                console.warn(i18n.t('profile.loadStatsError'), err);
            });
    },

    calculateStreak(records) {
        if (!records || records.length === 0) return 0;

        const formatDateKey = (date) => {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            return `${y}-${m}-${d}`;
        };

        const dates = records.map(r => {
            const date = new Date(r.startTime);
            return formatDateKey(date);
        });

        const uniqueDates = [...new Set(dates)];
        uniqueDates.sort((a, b) => new Date(b.replace(/-/g, '/')) - new Date(a.replace(/-/g, '/')));

        const today = formatDateKey(new Date());
        const yesterday = formatDateKey(new Date(Date.now() - 86400000));

        let streak = 0;
        let currentDate = today;

        if (uniqueDates.includes(today)) {
            streak = 1;
            currentDate = today;
        } else if (uniqueDates.includes(yesterday)) {
            streak = 1;
            currentDate = yesterday;
        } else {
            return 0;
        }

        for (let i = uniqueDates.indexOf(currentDate) + 1; i < uniqueDates.length; i++) {
            const prevDate = new Date(uniqueDates[i - 1].replace(/-/g, '/'));
            const currDate = new Date(uniqueDates[i].replace(/-/g, '/'));
            const dayDiff = Math.floor((prevDate - currDate) / 86400000);

            if (dayDiff === 1) {
                streak++;
            } else {
                break;
            }
        }

        return streak;
    },

    // 设置开关
    onToggleSetting(e) {
        sound.playSound(sound.SOUNDS.TAP);
        const { id } = e.currentTarget.dataset;
        const settings = this.data.settings.map(s =>
            s.id === id ? { ...s, enabled: !s.enabled } : s
        );
        this.setData({ settings });

        // 保存设置，并同步更新全局内存（index.js 等页面 onShow 会读取它）
        wx.setStorageSync('settings', settings);
        app.globalData.settings = settings;

        if (id === 'keepScreenOn') {
            const enabled = settings.find(s => s.id === id).enabled;
            wx.setKeepScreenOn({ keepScreenOn: enabled });
        }

        if (id === 'soundEnabled') {
            const enabled = settings.find(s => s.id === id).enabled;
            sound.setSoundEnabled(enabled);
        }

        if (id === 'vibration') {
            const enabled = settings.find(s => s.id === id).enabled;
            sound.setVibrationEnabled(enabled);
        }
    },

    onSettingTap(e) {
        const { id, type, url } = e.currentTarget.dataset;
        if (type === 'link' && url) {
            wx.navigateTo({ url });
        }
    },

    onExperienceModeTap() {
        sound.playSound(sound.SOUNDS.TAP);
        wx.navigateTo({
            url: '/pages/experience-mode/experience-mode'
        });
    },

    onMenuTap(e) {
        const { url, id } = e.currentTarget.dataset;
        console.log('Menu Tap:', id, url);
        if (url) {
            // tabBar 页面需用 switchTab
            if (url.includes('/medals/medals') || url.includes('/stats/stats')) {
                wx.switchTab({ url });
            } else {
                wx.navigateTo({
                    url,
                    fail: (err) => {
                        console.error('Navigation failed:', err);
                        wx.showToast({ title: i18n.t('profile.pageJumpFailed'), icon: 'none' });
                    }
                });
            }
        } else if (id === 'feedback') {
            // Handled by open-type="feedback"
        } else if (id === 'contact') {
            // Handled by open-type="contact"
        } else if (id === 'about') {
            wx.navigateTo({
                url: '/pages/about/about',
                fail: () => wx.showToast({ title: '页面跳转失败', icon: 'none' })
            });
        } else if (id === 'changelog') {
            wx.navigateTo({
                url: '/pages/changelog/changelog',
                fail: () => wx.showToast({ title: '页面跳转失败', icon: 'none' })
            });
        }
    },

    // 退出登录
    handleLogout() {
        wx.showModal({
            title: i18n.t('profile.logoutTitle'),
            content: i18n.t('profile.logoutContent'),
            success: (res) => {
                if (res.confirm) {
                    wx.removeStorageSync('userInfo');
                    app.globalData.userInfo = null;
                    this.setData({
                        isLoggedIn: false,
                        userInfo: { nickName: i18n.t('profile.defaultNickname'), avatarUrl: '' }
                    });
                    wx.showToast({ title: i18n.t('profile.loggedOut'), icon: 'success' });
                }
            }
        });
    },

    // 注销账户（删除所有数据）
    handleDeleteAccount() {
        wx.showModal({
            title: i18n.t('profile.deleteAccountTitle'),
            content: i18n.t('profile.deleteAccountContent'),
            confirmColor: '#FF4B4B',
            confirmText: i18n.t('profile.confirmDelete'),
            success: (res) => {
                if (res.confirm) {
                    wx.showLoading({ title: i18n.t('profile.deleting') });

                    const db = wx.cloud.database();

                    // 分批删除所有 FocusRecords（客户端每次 get 最多返回 20 条，递归清完）
                    const deleteAllFocusRecords = () => {
                        return db.collection('FocusRecords').where({
                            _openid: '{openid}'
                        }).limit(20).get().then(res => {
                            if (!res.data || res.data.length === 0) return; // 已全部删完
                            return Promise.all(
                                res.data.map(r => db.collection('FocusRecords').doc(r._id).remove())
                            ).then(() => deleteAllFocusRecords()); // 递归继续下一批
                        });
                    };

                    deleteAllFocusRecords().then(() => {
                        // 删除 Users 集合中的用户档案
                        return db.collection('Users').where({
                            _openid: '{openid}'
                        }).get().then(res => {
                            if (res.data && res.data.length > 0) {
                                return db.collection('Users').doc(res.data[0]._id).remove();
                            }
                        });
                    }).then(() => {
                        // 清除本地数据
                        wx.clearStorageSync();
                        app.globalData.userInfo = null;

                        wx.hideLoading();
                        wx.showModal({
                            title: i18n.t('profile.deleteCompleteTitle'),
                            content: i18n.t('profile.deleteCompleteContent'),
                            showCancel: false,
                            success: () => {
                                this.setData({
                                    isLoggedIn: false,
                                    userInfo: { nickName: i18n.t('profile.defaultNickname'), avatarUrl: '' },
                                    stats: { totalHours: 0, totalSessions: 0, currentStreak: 0 }
                                });
                            }
                        });
                    }).catch(err => {
                        wx.hideLoading();
                        console.error(i18n.t('profile.deleteFailed'), err);
                        wx.showToast({ title: i18n.t('profile.deleteFailedRetry'), icon: 'none' });
                    });
                }
            }
        });
    },

    // 语言切换
    toggleLanguage() {
        const currentLang = this.data.language;
        const newLang = currentLang === 'zh' ? 'en' : 'zh';

        const toastTitle = newLang === 'en' ? i18n.t('profile.langSwitchedEN') : i18n.t('profile.langSwitchedZH');

        app.globalData.isLanguageSwitching = true;

        wx.showLoading({
            title: '切换中...',
            mask: true
        });

        i18n.setLanguage(newLang);
        this.setData({ language: newLang });
        this.loadTranslations();

        setTimeout(() => {
            wx.hideLoading();
            app.globalData.isLanguageSwitching = false;
            wx.showToast({
                title: toastTitle,
                icon: 'success',
                duration: 1500
            });
        }, 400);
    },

    // 应用语言
    applyLanguage(lang) {
        // 使用 i18n 获取翻译
        const idToKey = {
            'experienceMode': 'experienceMode',
            'oneClickFocus': 'oneClickFocus',
            'vibration': 'vibration',
            'keepScreenOn': 'keepScreenOn',
            'soundEnabled': 'soundEnabled',
            'pauseReminder': 'pauseReminder',
            'records': 'myRecords',
            'medals': 'myMedals',
            'feedback': 'feedback',
            'contact': 'contactSupport',
            'about': 'about',
            'changelog': 'changelog'
        };

        const updatedSettings = this.data.settings.map(item => {
            const key = idToKey[item.id];
            if (key) {
                return { ...item, name: i18n.t('profile.' + key) };
            }
            return item;
        });

        const updatedMenuItems = this.data.menuItems.map(item => {
            const key = idToKey[item.id];
            if (key) {
                return { ...item, name: i18n.t('profile.' + key) };
            }
            return item;
        });

        this.setData({
            settings: updatedSettings,
            menuItems: updatedMenuItems
        });
    },

    // 显示隐私政策
    showPrivacyPolicy() {
        wx.showModal({
            title: i18n.t('profile.privacyPolicy'),
            content: i18n.t('profile.privacyContent'),
            showCancel: false,
            confirmText: i18n.t('profile.gotIt')
        });
    },

    onUnload() {
        // 移除语言变更事件监听
        const app = getApp();
        if (app && app.globalData && app.globalData.globalEventBus && this._onLanguageChanged) {
            app.globalData.globalEventBus.off('languageChanged', this._onLanguageChanged);
        }
    },

    onShareAppMessage() {
        const lang = i18n.getCurrentLanguage();
        const nickName = this.data.userInfo.nickName || '专注达人';
        return {
            title: lang === 'en' ? `${nickName} is using Ease Focus!` : `${nickName} 正在使用 Ease Focus！`,
            path: '/pages/index/index',
            imageUrl: '/image/分享卡片封面图.png'
        };
    },

    onShareTimeline() {
        const lang = i18n.getCurrentLanguage();
        const nickName = this.data.userInfo.nickName || '专注达人';
        return {
            title: lang === 'en' ? `${nickName} is using Ease Focus!` : `${nickName} 正在使用 Ease Focus！`,
            imageUrl: '/image/分享卡片封面图.png',
            query: ''
        };
    }
});

