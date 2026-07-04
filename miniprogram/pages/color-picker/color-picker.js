const app = getApp();
const i18n = require('../../utils/i18n');

Page({
    data: {
        hue: 150,
        saturation: 96,
        lightness: 76,
        hexColor: '#13EC5B',
        textColor: 'white', // for preview text
        presets: [
            '#07C160', '#FF4B4B', '#007AFF', '#AF52DE', '#FF9500', '#5856D6'
        ],
        translations: {}
    },

    onLoad() {
        this.updateTranslations();
        // Initialize with current global color if possible, or default
        // Converting Hex to HSL is complex, so maybe just start with default Green
    },

    onShow() {
        this.updateTranslations();
    },

    updateTranslations() {
        this.setData({
            translations: {
                previewLabel: i18n.t('colorPicker.previewLabel'),
                hue: i18n.t('colorPicker.hue'),
                saturation: i18n.t('colorPicker.saturation'),
                lightness: i18n.t('colorPicker.lightness'),
                classicColors: i18n.t('colorPicker.classicColors'),
                applyColor: i18n.t('colorPicker.applyColor'),
                applied: i18n.t('colorPicker.applied')
            }
        });
    },

    onHueChange(e) {
        this.setData({ hue: e.detail.value });
        this.updateColor();
    },

    onSatChange(e) {
        this.setData({ saturation: e.detail.value });
        this.updateColor();
    },

    onLightChange(e) {
        this.setData({ lightness: e.detail.value });
        this.updateColor();
    },

    updateColor() {
        const { hue, saturation, lightness } = this.data;
        const hex = this.hslToHex(hue, saturation, lightness);

        this.setData({
            hexColor: hex,
            textColor: lightness > 70 ? 'black' : 'white'
        });
    },

    hslToHex(h, s, l) {
        l /= 100;
        const a = s * Math.min(l, 1 - l) / 100;
        const f = n => {
            const k = (n + h / 30) % 12;
            const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
            return Math.round(255 * color).toString(16).padStart(2, '0');
        };
        return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
    },

    selectPreset(e) {
        const color = e.currentTarget.dataset.color;
        // Simple preset selection - just set hex, slider sync is hard without reverse conversion
        this.setData({ hexColor: color });
        this.applyColor();
    },

    applyColor() {
        const color = this.data.hexColor;
        app.globalData.primaryColor = color;
        wx.setStorageSync('primaryColor', color);

        wx.showToast({ title: this.data.translations.applied, icon: 'success' });
        setTimeout(() => wx.navigateBack(), 1000);
    }
});
