// pages/about/about.js
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const { i18n } = require('../../utils/i18n.js');

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        aiModels: [
            'Gemini 3 Pro', 'Gemini 3 Flash', 'Gemini 3.1 Pro',
            'Claude Sonnet 4.6', 'Claude Opus 4.6',
            'Kimi-K2.5', 'Kimi-K2-thinking',
            'Doubao-Seed-2.0-Code', 'Doubao-Seed-Code',
            'GLM5', 'GLM4.6', 'GLM4.7',
            'Hunyuan-2.0-instruct',
            'GPT-5 nano',
            'MiniMax 2.1', 'MiniMax-M2.5', 'MiniMax-M2',
            'DeepSeek V3.2'
        ],
        devTools: [
            'Google Antigravity',
            'CodeBuddy CN',
            'Trae CN',
            'OpenCode',
            '微信开发者工具'
        ]
    },

    onLoad() {
        wx.setNavigationBarTitle({ title: i18n.t('profile.aboutTitle') });
    },

    onShow() {
        this.updateTheme();
    },

    // 打开表情包
    openStickerPack() {
        const url = 'http://weixin.qq.com/jumpemoticonstore?token=AAshJxQFAAABAAAAAAB8mrJxfkSWRhAQ5RWsaRAAAABQfF0uS5S5suWyaDJKBpGHcs5JCWRB0N4MTSxnaryU8T2YVxjzfNJRfOdv2DINreZplPTUDcyZO5hwhcMfNwPhfGoIZGFQVdkkgu0thcd0j0Y3UkqM5ngKUKbjPfh-m-Bg-Ycn0OJYQKeJWb77Yo73wqY3gq_9LftC';
        this._openEmoticonStore(url);
    },

    _openEmoticonStore(url) {
        if (typeof wx.openStickerSetView === 'function') {
            wx.openStickerSetView({
                url: url,
                fail: (err) => {
                    wx.showToast({
                        title: '打开专辑失败',
                        icon: 'none'
                    });
                    console.error('打开表情专辑失败', err);
                }
            });
        } else {
            wx.showToast({
                title: '请升级微信后重试',
                icon: 'none'
            });
        }
    },

    // 打开表情包形象 IP
    goToChangelog() {
        wx.navigateTo({ url: '/pages/changelog/changelog' });
    },

    openStickerIP() {
        const url = 'http://weixin.qq.com/jumpemoticonstore?token=AAshJxQFAAABAAAAAAAfotjMT0_08dGhgCGsaRAAAABQfF0uS5S5suWyaDJKBpGHlHu16Q1708B7h1zqds5aRpQ8ePwlPWYTLK9Z-qMnJ5t8zQ1zNWxhjLwCpZ7CYf5ywARCB939rc_YGqmYPN6CLQ1kSAV-ml-opE38s3qPNSi5';
        if (typeof wx.openStickerIPView === 'function') {
            wx.openStickerIPView({
                url: url,
                fail: (err) => {
                    wx.showToast({ title: '打开形象失败', icon: 'none' });
                    console.error('打开表情形象失败', err);
                }
            });
        } else {
            wx.showToast({ title: '当前版本暂不支持', icon: 'none' });
        }
    }
});
