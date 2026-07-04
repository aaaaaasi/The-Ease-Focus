// miniprogram/pages/experience-mode/experience-mode.js
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const sound = require('../../utils/sound.js');
const { i18n } = require('../../utils/i18n.js');

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        translations: {},
        experienceModes: [],
        selectedExperienceMode: 'balanced',

        // 自由模式下可以开关的 UI 组件（默认全部关闭）
        freeUiOptions: [],

        // 自定义颜色
        customColor: '',
        colorPresets: ['#13EC5B', '#3B82F6', '#8B5CF6', '#EF4444', '#F59E0B', '#10B981', '#6366F1', '#EC4899'],

        // 布局模板
        layoutTemplates: [],
        selectedLayout: 'center',

        // 字体选项
        fontOptions: [],
        selectedFont: 'dejavu',

        // 解释面板展开状态
        showExplanation: false,

        // 渲染标志位，防止 race condition
        _isInitialized: false,
        _isPageHandlingSync: true // 告知 behavior 不要重复初始化
    },

    updateTranslations(mergedData = {}, shouldSetData = true) {
        const defaultData = {
            translations: {
                title: i18n.t('experienceMode.title'),
                selectMode: i18n.t('experienceMode.selectMode'),
                uiOptions: i18n.t('experienceMode.uiOptions'),
                colorCustomization: i18n.t('experienceMode.colorCustomization'),
                selectColor: i18n.t('experienceMode.selectColor'),
                modeExplanationTitle: i18n.t('experienceMode.modeExplanationTitle'),
                extremePhil: i18n.t('experienceMode.extremePhil'),
                balancedPhil: i18n.t('experienceMode.balancedPhil'),
                freePhil: i18n.t('experienceMode.freePhil'),
                fontSelection: i18n.t('experienceMode.fontSelection'),
                layoutTemplate: i18n.t('experienceMode.layoutTemplate'),
                changesTakeEffect: i18n.t('experienceMode.changesTakeEffect'),
                switchedTo: i18n.t('experienceMode.switchedTo'),
                colorUpdated: i18n.t('experienceMode.colorUpdated'),
                layoutUpdated: i18n.t('experienceMode.layoutUpdated'),
                fontUpdated: i18n.t('experienceMode.fontUpdated'),
                language: i18n.getCurrentLanguage() // 用于 WXML 判断是否展示字体选择
            },
            experienceModes: [
                { id: 'extreme', name: i18n.t('experienceMode.extreme'), desc: i18n.t('experienceMode.extremeDesc'), icon: '✦' },
                { id: 'balanced', name: i18n.t('experienceMode.balanced'), desc: i18n.t('experienceMode.balancedDesc'), icon: '◎' },
                { id: 'free', name: i18n.t('experienceMode.free'), desc: i18n.t('experienceMode.freeDesc'), icon: '⊞' }
            ],
            freeUiOptions: [
                { id: 'showRing', name: i18n.t('experienceMode.showRing'), enabled: false },
                { id: 'showTime', name: i18n.t('experienceMode.showTime'), enabled: false },
                { id: 'showStatus', name: i18n.t('experienceMode.showStatus'), enabled: false },
                { id: 'showLap', name: i18n.t('experienceMode.showLap'), enabled: false },
                { id: 'showAudio', name: i18n.t('experienceMode.showAudio'), enabled: false },
                { id: 'showHeader', name: i18n.t('experienceMode.showHeader'), enabled: false },
            ],
            layoutTemplates: [
                { id: 'center', name: i18n.t('experienceMode.layoutCenter'), preview: '/image/layout_center.svg' },
                { id: 'top', name: i18n.t('experienceMode.layoutTop'), preview: '/image/layout_top.svg' },
                { id: 'minimal', name: i18n.t('experienceMode.layoutMinimal'), preview: '/image/layout_minimal.svg' }
            ],
            fontOptions: [
                { id: 'dejavu', name: 'Roboto', sample: 'Modern & Clean (Roboto)' },
                { id: 'freesans', name: 'Montserrat', sample: 'Geometric & Bold (Montserrat)' },
                { id: 'system', name: i18n.t('experienceMode.systemFont') || 'System Font', sample: 'Default iOS/Android Font' }
            ]
        };

        const finalData = { ...defaultData, ...mergedData };
        if (shouldSetData) {
            this.setData(finalData);
        }
        return finalData;
    },

    onLoad(options) {
        // 1. 同步设置导航栏
        wx.setNavigationBarTitle({
            title: i18n.t('experienceMode.title') || '体验模式'
        });

        // 2. 延后翻译加载和状态同步，避免阻塞首屏渲染
        //    翻译构建（含大量 i18n.t() 调用）和 setData 移到 onReady
    },

    onReady() {
        // 3. 第一帧后同步状态和构建翻译
        wx.nextTick(() => {
            this.syncStateWithStorage(true);
            // 如果是自由模式，可能需要再次触发一次样式应用以确保预览准确
            if (this.data.selectedExperienceMode === 'free') {
                this.applyModeStyles(this.data.selectedExperienceMode);
            }
        });
    },

    onShow() {
        // 如果页面已经初始化过，且从后台切回，只需更新可能改变的主题色
        if (this.data._isInitialized) {
            this.updateTheme();
            // 不再重复触发全量 syncState 以防干扰
        }

        wx.setNavigationBarTitle({
            title: i18n.t('experienceMode.title')
        });
    },

    // 状态同步：合并存储，避免重复渲染
    syncStateWithStorage(isFirstLoad = false) {
        if (this._syncTimer) clearTimeout(this._syncTimer);

        const performSync = () => {
            try {
                const savedMode = wx.getStorageSync('experienceMode') || 'balanced';
                const savedFree = wx.getStorageSync('freeUiOptions');
                const savedLayout = wx.getStorageSync('selectedLayout') || 'center';
                const savedFont = wx.getStorageSync('selectedFont') || 'dejavu';
                const savedColor = wx.getStorageSync('customColor') || '';

                const currentLang = typeof i18n !== 'undefined' ? i18n.getCurrentLanguage() : 'zh';

                // 1. 获取完整默认数据对象（不执行 setData）
                const completeData = this.updateTranslations({}, false);

                // 2. 构造更新集
                const updateObj = {
                    ...completeData,
                    selectedExperienceMode: savedMode,
                    selectedLayout: savedLayout,
                    selectedFont: savedFont,
                    customColor: savedColor,
                    // 修复：增加安全降级，防止 Behavior 尚未初始化完时 activeFontFamily 为空引发渲染层报错
                    activeFontFamily: this.data.activeFontFamily || '',
                    _isInitialized: true
                };

                // 3. 智能合并 freeUiOptions (基于 completeData 里的最新译文)
                if (savedFree && Array.isArray(savedFree) && savedFree.length > 0) {
                    const mergedFree = completeData.freeUiOptions.map(defaultOpt => {
                        const savedOpt = savedFree.find(s => s.id === defaultOpt.id);
                        return savedOpt ? { ...defaultOpt, enabled: savedOpt.enabled } : defaultOpt;
                    });
                    updateObj.freeUiOptions = mergedFree;
                } else {
                    updateObj.freeUiOptions = completeData.freeUiOptions;
                }

                // 4. 单次原子级更新
                this.setData(updateObj, () => {
                    // 5. 样式应用
                    if (this.applyModeStyles) {
                        this.applyModeStyles(savedMode);
                    }
                });
            } catch (e) {
                console.error('Final sync failed', e);
            }
        };

        if (isFirstLoad) {
            performSync();
        } else {
            this._syncTimer = setTimeout(performSync, 50);
        }
    },

    // 选择体验模式
    selectExperienceMode(e) {
        sound.playSound(sound.SOUNDS.TAP);
        const id = e.currentTarget.dataset.id;

        wx.setStorageSync('experienceMode', id);

        this.setData({
            selectedExperienceMode: id
        });

        // 如果是切换到具体模式，也要同步存储
        if (id === 'balanced') {
            // 平衡模式默认字体
            // 不强制覆盖用户之前的字体选择，除非用户在 Free 模式下改过
        }

        // 立即应用样式到当前页面
        if (this.applyModeStyles) {
            this.applyModeStyles(id);
        }

        wx.showToast({
            title: `${i18n.t('experienceMode.switchedTo')}${this.data.experienceModes.find(m => m.id === id).name}`,
            icon: 'none',
            duration: 1500
        });
    },

    // 切换折叠面板
    toggleExplanation() {
        sound.playSound(sound.SOUNDS.TAP);
        this.setData({
            showExplanation: !this.data.showExplanation
        });
    },

    // 自由模式开关切换
    toggleFreeUiOption(e) {
        const optId = e.currentTarget.dataset.id;
        const opts = this.data.freeUiOptions.map(o =>
            o.id === optId ? { ...o, enabled: !o.enabled } : o
        );
        this.setData({ freeUiOptions: opts });
        wx.setStorageSync('freeUiOptions', opts);
    },

    // 显示颜色选择器（微信无原生 color picker，提示从预设中选择）
    showColorPicker() {
        wx.showToast({
            title: '请从下方色板选择',
            icon: 'none',
            duration: 1500
        });
    },

    // 颜色预设选择
    selectColorPreset(e) {
        sound.playSound(sound.SOUNDS.TAP);
        const color = e.currentTarget.dataset.color;
        this.setData({ customColor: color });
        wx.setStorageSync('customColor', color);
        wx.setStorageSync('primaryColor', color);

        wx.showToast({
            title: i18n.t('experienceMode.colorUpdated'),
            icon: 'none',
            duration: 1000
        });
    },

    // 布局模板选择
    selectLayout(e) {
        sound.playSound(sound.SOUNDS.TAP);
        const layoutId = e.currentTarget.dataset.id;
        this.setData({ selectedLayout: layoutId });
        wx.setStorageSync('selectedLayout', layoutId);

        wx.showToast({
            title: i18n.t('experienceMode.layoutUpdated'),
            icon: 'none',
            duration: 1000
        });
    },

    // 字体选择
    selectFont(e) {
        sound.playSound(sound.SOUNDS.TAP);
        const fontId = e.currentTarget.dataset.id;
        console.log('ExperienceMode: Font selected:', fontId);

        this.setData({ selectedFont: fontId });
        wx.setStorageSync('selectedFont', fontId);

        // 立即应用配置到当前页面
        if (this.applyModeStyles) {
            console.log('ExperienceMode: Applying styles for mode:', this.data.selectedExperienceMode);
            this.applyModeStyles(this.data.selectedExperienceMode);
        }

        wx.showToast({
            title: i18n.t('experienceMode.fontUpdated'),
            icon: 'none',
            duration: 1000
        });
    },

    goBack() {
        sound.playSound(sound.SOUNDS.TAP);
        wx.navigateBack();
    },

    // 兜底方法，防止一些莫名其妙的事件冒泡或误触发 (根治 Component ... does not have a method "startFocus")
    startFocus() {
        console.log('Stray startFocus call swallowed');
    }
});
