// components/privacy-popup/privacy-popup.js
Component({
    data: {
        show: false,
        privacyContractName: ''
    },
    lifetimes: {
        attached() {
            // 注册响应式回调：当隐私敏感 API 被调用时，微信会自动触发此回调
            if (wx.onNeedPrivacyAuthorization) {
                wx.onNeedPrivacyAuthorization(resolve => {
                    this._resolvePrivacy = resolve;
                    // 获取协议名称
                    const contractName = wx.getPrivacyContractName
                        ? wx.getPrivacyContractName()
                        : '用户隐私保护指引';
                    this.setData({
                        show: true,
                        privacyContractName: typeof contractName === 'string' ? contractName : '用户隐私保护指引'
                    });
                });
            }
        }
    },
    methods: {
        handleAgree() {
            this.setData({ show: false });
            if (this._resolvePrivacy) {
                this._resolvePrivacy({ buttonId: 'agree-btn', event: 'agree' });
                this._resolvePrivacy = null;
            }
            this.triggerEvent('agree');
        },
        handleDisagree() {
            this.setData({ show: false });
            if (this._resolvePrivacy) {
                this._resolvePrivacy({ event: 'disagree' });
                this._resolvePrivacy = null;
            }
            this.triggerEvent('disagree');
        },
        openPrivacyContract() {
            wx.openPrivacyContract({
                success: () => { },
                fail: () => {
                    wx.showToast({ title: '无法打开隐私协议', icon: 'none' });
                }
            });
        }
    }
});
