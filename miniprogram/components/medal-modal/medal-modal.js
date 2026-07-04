const { i18n } = require('../../utils/i18n.js');

Component({
    properties: {
        show: {
            type: Boolean,
            value: false
        },
        medal: {
            type: Object,
            value: null
        }
    },

    data: {
        translations: {}
    },

    lifetimes: {
        attached() {
            this.updateTranslations();
        }
    },

    methods: {
        updateTranslations() {
            this.setData({
                translations: {
                    unlockCondition: i18n.t('medals.unlockCondition'),
                    gotIt: i18n.t('profile.gotIt')
                }
            });
        },
        
        close() {
            this.triggerEvent('close');
        },
        preventDefault() {
            // 阻止冒泡，不处理
        }
    }
});
