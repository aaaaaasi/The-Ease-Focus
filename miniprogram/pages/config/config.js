// miniprogram/pages/config/config.js
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const safety = require('../../utils/safety.js');
const sound = require('../../utils/sound.js');
const { i18n } = require('../../utils/i18n.js');

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        durations: [5, 10, 25, 45, 60, 90],
        selectedDuration: 1,
        modes: [],
        selectedMode: 'standard',
        taskName: '',
        isSystemGenerated: false,
        presetTasks: [],
        hours: Array.from({ length: 12 }, (_, i) => i),
        minutes: Array.from({ length: 60 }, (_, i) => i),
        pickerValue: [0, 0],
        translations: {},

        // 体验模式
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
    },

    onLoad() {
        this.updateTranslations();
        // 读取已保存的体验模式
        const saved = wx.getStorageSync('experienceMode');
        if (saved) {
            this.setData({ selectedExperienceMode: saved });
        }
        const savedFree = wx.getStorageSync('freeUiOptions');
        if (savedFree && savedFree.length > 0) {
            this.setData({ freeUiOptions: savedFree });
        }
        const savedFont = wx.getStorageSync('selectedFont') || 'dejavu';
        const fontNames = {
            'dejavu': 'Roboto',
            'freesans': 'Montserrat',
            'system': i18n.t('experienceMode.systemFont') || '系统字体'
        };

        this.setData({
            showFreeOptions: (saved === 'free'),
            selectedFontName: fontNames[savedFont] || 'DejaVu Sans'
        });

        // 检查"一键专注"设置，未开启时预下载音频
        // this.checkAndPreloadAudios(); // 音频管理器已移除
    },

    onShow() {
        this.updateTranslations();
    },

    updateTranslations() {
        this.setData({
            translations: {
                taskSection: i18n.t('config.taskSection'),
                taskPlaceholder: i18n.t('config.taskPlaceholder'),
                randomTask: i18n.t('config.randomTask'),
                timerModeSection: i18n.t('config.timerModeSection'),
                durationSection: i18n.t('config.durationSection'),
                customDuration: i18n.t('config.customDuration'),
                startFocus: i18n.t('config.startFocus'),
                hours: i18n.t('config.hours'),
                minutes: i18n.t('config.minutes'),
                experienceModeTitle: i18n.t('profile.experienceMode'),
                goConfigure: i18n.t('common.edit') || '配置'
            },
            modes: [
                { id: 'standard', name: i18n.t('config.standardMode'), icon: '/image/mode_countdown.png' },
                { id: 'hidden', name: i18n.t('config.hiddenMode'), icon: '/image/mode_hidden.png' },
                { id: 'pomodoro', name: i18n.t('config.pomodoroMode'), icon: '/image/mode_pomodoro.png' },
                { id: 'stopwatch', name: i18n.t('config.stopwatchMode'), icon: '/image/mode_stopwatch.png' }
            ],
            presetTasks: [i18n.t('config.presetTask.reading'), i18n.t('config.presetTask.writing'), i18n.t('config.presetTask.programming'), i18n.t('config.presetTask.thinking'), i18n.t('config.presetTask.exercise'), i18n.t('config.presetTask.meditation'), i18n.t('config.presetTask.vocabulary'), i18n.t('config.presetTask.drawing')],
            experienceModes: [
                {
                    id: 'extreme',
                    name: i18n.t('experienceMode.extreme'),
                    desc: i18n.t('experienceMode.extremeDesc'),
                    icon: '✦'
                },
                {
                    id: 'balanced',
                    name: i18n.t('experienceMode.balanced'),
                    desc: i18n.t('experienceMode.balancedDesc'),
                    icon: '◎'
                },
                {
                    id: 'free',
                    name: i18n.t('experienceMode.free'),
                    desc: i18n.t('experienceMode.freeDesc'),
                    icon: '⊞'
                }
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
            ]
        });
    },

    selectDuration(e) {
        sound.playSound(sound.SOUNDS.TAP);
        const val = e.currentTarget.dataset.val;
        this.updatePickerFromDuration(val);
        this.setData({ selectedDuration: val, selectedMode: 'standard' });
    },

    updatePickerFromDuration(minutes) {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        this.setData({ pickerValue: [h, m] });
    },

    onPickerChange(e) {
        const [hIndex, mIndex] = e.detail.value;
        const totalMinutes = hIndex * 60 + mIndex;
        this.setData({
            selectedDuration: totalMinutes,
            pickerValue: e.detail.value,
            selectedMode: 'standard'
        });
    },

    generateRandomTask() {
        sound.playSound(sound.SOUNDS.TAP);
        
        const hour = new Date().getHours();
        const lang = i18n.getCurrentLanguage();
        
        // 扩展词库 (支持中英)
        const WORD_POOL = {
            zh: {
                morning: ['晨读', '规划今日', '背单词', '写日记', '运动/拉伸', '练习口语', '深度思考'],
                afternoon: ['专注办公', '整理代码', '阅读文献', '速写/绘画', '整理课件', '写读书笔记', '复习知识点'],
                evening: ['睡前复盘', '整理桌面', '放松冥想', '阅读非虚构', '写明天的计划', '整理照片', '听播客记录'],
                anytime: ['书法/练字', '极简生活记录', '查漏补缺', '整理收纳', '灵感捕获', '修图', '剪辑视频']
            },
            en: {
                morning: ['Morning Reading', 'Daily Planning', 'Vocabs', 'Journaling', 'Stretching', 'Oral Practice', 'Deep Thinking'],
                afternoon: ['Work', 'Coding', 'Research', 'Sketching', 'Coursework', 'Reading Notes', 'Reviews'],
                evening: ['Retrospective', 'De-clutter', 'Meditation', 'Non-fiction', 'Tomorrow\'s Plan', 'Photo Clean', 'Podcast Notes'],
                anytime: ['Calligraphy', 'Minimalist Log', 'Checklist', 'Organizing', 'Idea Catching', 'Editing', 'Video Cut']
            }
        };

        const pool = WORD_POOL[lang] || WORD_POOL.en;
        let candidates = [...pool.anytime];
        
        if (hour >= 5 && hour < 11) candidates.push(...pool.morning);
        else if (hour >= 11 && hour < 18) candidates.push(...pool.afternoon);
        else candidates.push(...pool.evening);

        const currentTask = this.data.taskName;
        let newTask = candidates[Math.floor(Math.random() * candidates.length)];
        
        // 避免重复检测
        if (newTask === currentTask && candidates.length > 1) {
            candidates = candidates.filter(t => t !== currentTask);
            newTask = candidates[Math.floor(Math.random() * candidates.length)];
        }

        this.setData({ 
            taskName: newTask,
            isSystemGenerated: true 
        });
    },

    onTaskInput(e) {
        this.setData({ 
            taskName: e.detail.value,
            isSystemGenerated: false // 手动修改后不再标记为系统生成
        });
    },

    selectMode(e) {
        sound.playSound(sound.SOUNDS.TAP);
        const mode = e.currentTarget.dataset.id;
        let duration = this.data.selectedDuration;
        if (mode === 'pomodoro') duration = 25;
        else if (mode === 'stopwatch') duration = 0;
        else if (mode === 'standard' && duration === 0) duration = 25;
        this.setData({ selectedMode: mode, selectedDuration: duration });
    },

    // 选择体验模式
    selectExperienceMode(e) {
        sound.playSound(sound.SOUNDS.TAP);
        const id = e.currentTarget.dataset.id;
        wx.setStorageSync('experienceMode', id);

        // 如果是自由模式，加载保存的配置
        if (id === 'free') {
            const savedFree = wx.getStorageSync('freeUiOptions');
            const savedColor = wx.getStorageSync('customColor');
            const savedLayout = wx.getStorageSync('selectedLayout') || 'center';

            this.setData({
                selectedExperienceMode: id,
                showFreeOptions: true,
                freeUiOptions: savedFree || this.data.freeUiOptions,
                customColor: savedColor || '',
                selectedLayout: savedLayout
            });
        } else {
            this.setData({
                selectedExperienceMode: id,
                showFreeOptions: false
            });
        }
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

    // 颜色预设选择
    selectColorPreset(e) {
        sound.playSound(sound.SOUNDS.TAP);
        const color = e.currentTarget.dataset.color;
        this.setData({ customColor: color });
        wx.setStorageSync('customColor', color);
        wx.setStorageSync('primaryColor', color);
    },

    // 布局模板选择
    selectLayout(e) {
        sound.playSound(sound.SOUNDS.TAP);
        const layoutId = e.currentTarget.dataset.id;
        this.setData({ selectedLayout: layoutId });
        wx.setStorageSync('selectedLayout', layoutId);
    },

    onExperienceModeTap() {
        sound.playSound(sound.SOUNDS.TAP);
        wx.navigateTo({
            url: '/pages/experience-mode/experience-mode'
        });
    },

    onTaskInput(e) {
        this.setData({ 
            taskName: e.detail.value,
            isSystemGenerated: false 
        });
    },

    startFocus() {
        sound.playSound(sound.SOUNDS.START);
        let { selectedDuration, selectedMode, taskName } = this.data;
        taskName = safety.truncateText(taskName, 20);
        if (taskName) {
            wx.showLoading({ title: '安全检测中...', mask: true });
            safety.checkContent(taskName).then(checkResult => {
                wx.hideLoading();
                if (!checkResult.safe) {
                    wx.showToast({ title: checkResult.reason, icon: 'none' });
                    return;
                }
                this.executeStartFocus(selectedDuration, selectedMode, taskName);
            }).catch(() => {
                wx.hideLoading();
                this.executeStartFocus(selectedDuration, selectedMode, taskName);
            });
        } else {
            this.executeStartFocus(selectedDuration, selectedMode, taskName);
        }
    },

    executeStartFocus(selectedDuration, selectedMode, taskName) {
        wx.navigateTo({
            url: `/pages/focus/focus?duration=${selectedDuration}&mode=${selectedMode}&task=${encodeURIComponent(taskName)}&system=${this.data.isSystemGenerated ? 1 : 0}`
        });
    },

    // 检查"一键专注"设置并预下载音频（音频管理器已移除）
    checkAndPreloadAudios() {
        // 音频管理器功能已移除，此方法为空实现
        console.log('音频预下载功能已禁用（音频管理器已移除）');
    }
});
