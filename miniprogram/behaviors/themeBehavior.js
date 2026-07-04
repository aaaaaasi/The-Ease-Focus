// miniprogram/behaviors/themeBehavior.js
module.exports = Behavior({
    lifetimes: {
        attached() {
            this.updateTheme();
        }
    },
    pageLifetimes: {
        show() {
            this.updateTheme();
        }
    },
    methods: {
        updateTheme() {
            const app = getApp();
            if (app.globalData.primaryColor) {
                this.setData({ themeColor: app.globalData.primaryColor });
            }
        }
    }
})
