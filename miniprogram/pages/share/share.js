const app = getApp();
const { i18n } = require('../../utils/i18n.js');

// 励志名言库
const QUOTES = [
    { text: '专注是成功的秘诀', author: '爱迪生' },
    { text: '时间就是生命', author: '鲁迅' },
    { text: '坚持就是胜利', author: '毛泽东' },
    { text: '效率是智慧的灵魂', author: '亚里士多德' },
    { text: '集中精力做一件事', author: '乔布斯' },
    { text: '专注当下，不念过往', author: '王阳明' },
    { text: '成功源于专注', author: '比尔盖茨' },
    { text: '时间花在哪里，成就就在哪里', author: '李嘉诚' }
];

const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        record: null,
        themeColor: '#13EC5B',
        canvasWidth: 375,
        canvasHeight: 667,
        translations: {},

        // 模板系统
        templates: [],
        currentTemplate: 'data',

        // 数据展示开关
        showOptions: {
            taskName: true,
            pauseCount: true,
            backgroundCount: true,
            quality: true,
            date: true,
            userInfo: true  // 显示用户头像昵称
        },

        // 当前金句
        currentQuote: null,

        // 用户信息
        userInfo: null,
        avatarImage: null  // 头像图片对象
    },

    updateTranslations() {
        this.setData({
            translations: {
                selectStyle: i18n.t('share.actions.selectStyle'),
                showContent: i18n.t('share.actions.showContent'),
                taskName: i18n.t('share.options.taskName'),
                pauseCount: i18n.t('share.options.pauseCount'),
                backgroundCount: i18n.t('share.options.backgroundCount'),
                quality: i18n.t('share.options.quality'),
                date: i18n.t('share.options.date'),
                userInfo: i18n.t('share.options.userInfo'),
                changeQuote: i18n.t('share.actions.changeQuote'),
                saveToAlbum: i18n.t('share.actions.saveToAlbum')
            },
            templates: [
                { id: 'data', name: i18n.t('share.template.data'), icon: '/image/records.png', desc: i18n.t('share.template.dataDesc') },
                { id: 'checkin', name: i18n.t('share.template.checkin'), icon: '/image/check.png', desc: i18n.t('share.template.checkinDesc') },
                { id: 'quote', name: i18n.t('share.template.quote'), icon: '/image/wn_ambient.png', desc: i18n.t('share.template.quoteDesc') },
                { id: 'brag', name: i18n.t('share.template.brag'), icon: '/image/medal_master.png', desc: i18n.t('share.template.bragDesc') }
            ]
        });
    },

    onLoad(options) {
        const userInfo = app.globalData.userInfo || { nickName: '专注达人', avatarUrl: '', isDefault: true };
        this.updateTranslations();
        this.setData({
            themeColor: app.globalData.primaryColor || '#13EC5B',
            currentQuote: QUOTES[Math.floor(Math.random() * QUOTES.length)],
            userInfo: userInfo
        });

        // 预加载头像图片
        if (userInfo.avatarUrl && !userInfo.isDefault) {
            this.loadAvatarImage(userInfo.avatarUrl);
        }

        this.fetchUserStats(); // Issue 11
        this.fetchRecord(options.id);
    },

    // 头像强制缓存：先查本地，没有再下载并保存
    loadAvatarImage(url) {
        const AVATAR_CACHE_KEY = 'cached_avatar_path';
        const AVATAR_URL_KEY = 'cached_avatar_url';

        const loadToCanvas = (localPath) => {
            const query = wx.createSelectorQuery();
            query.select('#shareCanvas').fields({ node: true }).exec((res) => {
                if (!res[0]) return;
                const canvas = res[0].node;
                const img = canvas.createImage();
                img.onload = () => {
                    this.avatarImage = img;
                    if (this.data.record) this.drawCurrentTemplate();
                };
                img.src = localPath;
            });
        };

        try {
            const cachedUrl = wx.getStorageSync(AVATAR_URL_KEY);
            const cachedPath = wx.getStorageSync(AVATAR_CACHE_KEY);
            if (cachedPath && cachedUrl === url) {
                // 确认文件仍存在
                const fs = wx.getFileSystemManager();
                try {
                    fs.accessSync(cachedPath);
                    loadToCanvas(cachedPath);
                    return;
                } catch (e) {
                    // 文件已删除，重新下载
                }
            }
        } catch (e) { }

        // 下载并缓存
        wx.downloadFile({
            url,
            success: (res) => {
                if (res.statusCode === 200) {
                    const fs = wx.getFileSystemManager();
                    const savePath = `${wx.env.USER_DATA_PATH}/avatar_cache.jpg`;
                    try {
                        fs.saveFileSync(res.tempFilePath, savePath);
                        wx.setStorageSync(AVATAR_CACHE_KEY, savePath);
                        wx.setStorageSync(AVATAR_URL_KEY, url);
                        loadToCanvas(savePath);
                    } catch (e) {
                        loadToCanvas(res.tempFilePath);
                    }
                }
            },
            fail: () => {
                console.warn('[avatar] download failed, skip');
            }
        });
    },


    fetchRecord(id) {
        if (!id) return;
        const db = wx.cloud.database();
        db.collection('FocusRecords').doc(id).get()
            .then(res => {
                this.setData({ record: res.data });
                // 延迟绘制确保 canvas 已渲染
                setTimeout(() => this.drawCurrentTemplate(), 100);
            })
            .catch(err => {
                wx.showToast({ title: '加载失败', icon: 'none' });
            });
    },

    // 切换模板
    selectTemplate(e) {
        const templateId = e.currentTarget.dataset.id;
        this.setData({ currentTemplate: templateId });
        this.drawCurrentTemplate();
    },

    // 切换数据显示
    toggleOption(e) {
        const key = e.currentTarget.dataset.key;
        const newValue = !this.data.showOptions[key];
        this.setData({
            [`showOptions.${key}`]: newValue
        });
        this.drawCurrentTemplate();
    },

    // 刷新金句
    refreshQuote() {
        this.setData({
            currentQuote: QUOTES[Math.floor(Math.random() * QUOTES.length)]
        });
        if (this.data.currentTemplate === 'quote') {
            this.drawCurrentTemplate();
        }
    },

    // 根据当前模板绘制
    drawCurrentTemplate() {
        const { currentTemplate, record } = this.data;
        if (!record) return;

        switch (currentTemplate) {
            case 'data':
                this.drawDataTemplate(record);
                break;
            case 'checkin':
                this.drawCheckinTemplate(record);
                break;
            case 'quote':
                this.drawQuoteTemplate(record);
                break;
            case 'brag':
                this.drawBragTemplate(record);
                break;
        }
    },

    // 获取 Canvas 上下文
    getCanvasContext(callback) {
        const query = wx.createSelectorQuery();
        query.select('#shareCanvas').fields({ node: true, size: true }).exec((res) => {
            if (!res[0]) return;
            const canvas = res[0].node;
            const ctx = canvas.getContext('2d');

            // [防御性修复] 防止 getWindowInfo 返回 null
            let dpr = 1;
            try {
                const win = wx.getWindowInfo ? wx.getWindowInfo() : null;
                dpr = (win && win.pixelRatio) ? win.pixelRatio : (wx.getSystemInfoSync().pixelRatio || 1);
            } catch (e) { dpr = 1; }

            canvas.width = res[0].width * dpr;
            canvas.height = res[0].height * dpr;
            ctx.scale(dpr, dpr);

            callback(ctx, res[0].width, res[0].height, canvas);
        });
    },

    // 加载图片辅助函数
    loadImage(canvas, src) {
        return new Promise((resolve, reject) => {
            const img = canvas.createImage();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    },

    // 模板1: 数据卡 (3:4 精致版)
    drawDataTemplate(record) {
        this.getCanvasContext((ctx, w, h) => {
            const c = this.data.themeColor;
            const opts = this.data.showOptions;
            const isEn = i18n.getCurrentLanguage() === 'en';

            // ── 背景：纯白 ────────────────────────────────────────
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, w, h);

            // 顶部品牌色细条
            ctx.fillStyle = c;
            ctx.fillRect(0, 0, w, 4);

            // 右上角极淡装饰圆
            ctx.fillStyle = c + '0A';
            ctx.beginPath();
            ctx.arc(w * 0.88, h * 0.18, w * 0.58, 0, Math.PI * 2);
            ctx.fill();

            // ── App 标签（左上） ───────────────────────────────────
            ctx.textAlign = 'left';
            ctx.fillStyle = '#475569';
            ctx.font = `${Math.round(w * 0.037)}px sans-serif`;
            ctx.fillText('Ease Focus', w * 0.07, h * 0.068);

            // ── Hero：专注时长数字 ─────────────────────────────────
            ctx.textAlign = 'center';
            ctx.fillStyle = c;
            ctx.font = `bold ${Math.round(h * 0.185)}px sans-serif`;
            ctx.fillText(record.duration.toString(), w * 0.5, h * 0.3);

            // 单位标签（字间留空营造设计感）
            ctx.fillStyle = '#64748B';
            ctx.font = `${Math.round(h * 0.038)}px sans-serif`;
            ctx.fillText(isEn ? 'MIN  FOCUSED' : '分 钟  专 注', w * 0.5, h * 0.36);

            // ── 任务名 ─────────────────────────────────────────────
            if (opts.taskName) {
                ctx.fillStyle = '#1E293B';
                ctx.font = `bold ${Math.round(h * 0.052)}px sans-serif`;
                const raw = record.taskName || (isEn ? 'Untitled Focus' : '无标题专注');
                const name = raw.length > 14 ? raw.slice(0, 14) + '…' : raw;
                ctx.fillText(name, w * 0.5, h * 0.44);
            }

            // ── 分隔线 ─────────────────────────────────────────────
            ctx.beginPath();
            ctx.moveTo(w * 0.07, h * 0.505);
            ctx.lineTo(w * 0.93, h * 0.505);
            ctx.strokeStyle = '#F1F5F9';
            ctx.lineWidth = 1;
            ctx.stroke();

            // ── 统计数据 ───────────────────────────────────────────
            const items = [];
            if (opts.pauseCount) {
                items.push({ val: String(record.totalPauseCount || 0), label: isEn ? 'PAUSES' : '暂 停' });
            }
            if (opts.backgroundCount) {
                items.push({ val: String(record.totalBackgroundCount || 0), label: isEn ? 'AWAY' : '离 开' });
            }
            if (opts.quality) {
                const p = record.totalPauseCount || 0;
                const bg = record.totalBackgroundCount || 0;
                const ql = (p === 0 && bg === 0)
                    ? (isEn ? 'PERFECT' : '完 美')
                    : (bg === 0 ? (isEn ? 'FOCUSED' : '专 注') : (isEn ? 'EFFORT' : '努 力'));
                items.push({ val: '●', label: ql, accent: true });
            }
            if (items.length > 0) {
                const colW = (w * 0.86) / items.length;
                const startX = w * 0.07;
                items.forEach((item, i) => {
                    const cx = startX + colW * (i + 0.5);
                    ctx.textAlign = 'center';
                    ctx.fillStyle = item.accent ? c : '#1E293B';
                    ctx.font = `bold ${Math.round(h * 0.072)}px sans-serif`;
                    ctx.fillText(item.val, cx, h * 0.607);
                    ctx.fillStyle = '#64748B';
                    ctx.font = `${Math.round(h * 0.034)}px sans-serif`;
                    ctx.fillText(item.label, cx, h * 0.655);
                });
            }

            // ── 用户信息 ───────────────────────────────────────────
            const infoY = h * 0.825;
            if (opts.userInfo && this.data.userInfo) {
                const userInfo = this.data.userInfo;
                const r = w * 0.05;
                const cx = w * 0.125;

                if (this.avatarImage) {
                    ctx.save();
                    ctx.beginPath();
                    ctx.arc(cx, infoY, r, 0, Math.PI * 2);
                    ctx.clip();
                    ctx.drawImage(this.avatarImage, cx - r, infoY - r, r * 2, r * 2);
                    ctx.restore();
                } else {
                    // 品牌色首字母占位（去掉灰色轮廓人）
                    ctx.fillStyle = c + '1A';
                    ctx.beginPath();
                    ctx.arc(cx, infoY, r, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = c;
                    ctx.font = `bold ${Math.round(r * 1.05)}px sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText((userInfo.nickName || '专')[0], cx, infoY);
                    ctx.textBaseline = 'alphabetic';
                }

                ctx.textAlign = 'left';
                ctx.fillStyle = '#64748B';
                ctx.font = `${Math.round(h * 0.036)}px sans-serif`;
                ctx.fillText((userInfo.nickName || (isEn ? 'Focus Master' : '专注达人')).slice(0, 10),
                    w * 0.205, infoY + h * 0.013);
            }

            // ── 日期 ───────────────────────────────────────────────
            if (opts.date) {
                const d = new Date(record.startTime);
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                const ds = isEn ? `${months[d.getMonth()]} ${d.getDate()}` : `${d.getMonth() + 1}月${d.getDate()}日`;
                ctx.textAlign = 'right';
                ctx.fillStyle = '#94A3B8';
                ctx.font = `${Math.round(h * 0.034)}px sans-serif`;
                ctx.fillText(ds, w * 0.93, infoY + h * 0.013);
            }

            // ── 底部品牌 ───────────────────────────────────────────
            ctx.textAlign = 'center';
            ctx.fillStyle = '#64748B';
            ctx.font = `${Math.round(h * 0.031)}px sans-serif`;
            this.drawFooter(ctx, w, h);
        });
    },

    drawFooter(ctx, w, h) {
        let footerText = 'Ease Focus · 微专注';
        if (this.data.userStats) {
            const s = this.data.userStats;
            if (s.totalHours > 0) footerText += `  ·  ${s.totalHours}h`;
            if (s.totalDays > 0) footerText += `  ·  ${s.totalDays}d`;
        }
        ctx.fillText(footerText, w * 0.5, h * 0.972);
    },

    // 模板2: 打卡 (3:4 精致版)
    drawCheckinTemplate(record) {
        this.getCanvasContext(async (ctx, w, h, canvas) => {
            const c = this.data.themeColor;
            const isEn = i18n.getCurrentLanguage() === 'en';

            // 品牌色纯色背景
            ctx.fillStyle = c;
            ctx.fillRect(0, 0, w, h);

            // 右下角装饰圆（白色极淡）
            ctx.fillStyle = 'rgba(255,255,255,0.07)';
            ctx.beginPath();
            ctx.arc(w * 0.9, h * 0.88, w * 0.6, 0, Math.PI * 2);
            ctx.fill();
            // 左上角小圆
            ctx.beginPath();
            ctx.arc(w * 0.05, h * 0.08, w * 0.28, 0, Math.PI * 2);
            ctx.fill();

            ctx.textAlign = 'center';

            // 勾号图片（居中靠上）
            const imgSize = w * 0.38;
            try {
                const img = await this.loadImage(canvas, '/image/focus_complete.png');
                ctx.drawImage(img, (w - imgSize) / 2, h * 0.1, imgSize, imgSize);
            } catch (e) {
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = Math.round(w * 0.04);
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                ctx.moveTo(w * 0.28, h * 0.33);
                ctx.lineTo(w * 0.44, h * 0.48);
                ctx.lineTo(w * 0.72, h * 0.26);
                ctx.stroke();
            }

            // "打卡成功"
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `bold ${Math.round(h * 0.1)}px sans-serif`;
            ctx.fillText(isEn ? 'Checked In!' : '打卡成功', w * 0.5, h * 0.6);

            // 时长（超大，带深色投影增加层次）
            ctx.fillStyle = 'rgba(0,0,0,0.18)';
            ctx.font = `bold ${Math.round(h * 0.185)}px sans-serif`;
            ctx.fillText(record.duration.toString(), w * 0.5 + 2, h * 0.756 + 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(record.duration.toString(), w * 0.5, h * 0.756);

            ctx.fillStyle = 'rgba(255,255,255,0.7)';
            ctx.font = `${Math.round(h * 0.04)}px sans-serif`;
            ctx.fillText(isEn ? 'MIN  FOCUSED' : '分 钟  专 注', w * 0.5, h * 0.81);

            // 任务名
            if (this.data.showOptions.taskName && record.taskName) {
                const name = record.taskName.length > 14 ? record.taskName.slice(0, 14) + '…' : record.taskName;
                ctx.font = `${Math.round(h * 0.038)}px sans-serif`;
                ctx.fillStyle = 'rgba(255,255,255,0.55)';
                ctx.fillText(name, w * 0.5, h * 0.862);
            }

            // 日期 + 品牌
            const d = new Date(record.startTime);
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const ds = isEn ? `${months[d.getMonth()]} ${d.getDate()}` : `${d.getMonth() + 1}月${d.getDate()}日`;
            ctx.font = `${Math.round(h * 0.033)}px sans-serif`;
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.fillText(`${ds}  ·  Ease Focus`, w * 0.5, h * 0.954);
        });
    },

    // 模板3: 金句 (3:4 精致版)
    drawQuoteTemplate(record) {
        this.getCanvasContext(async (ctx, w, h) => {
            const c = this.data.themeColor;
            const isEn = i18n.getCurrentLanguage() === 'en';
            const quote = this.data.currentQuote;

            // 近黑色背景
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(0, 0, w, h);

            // 左侧品牌色竖条（取代廉价渐变，增加设计感）
            ctx.fillStyle = c;
            ctx.fillRect(0, 0, 4, h);

            // 大装饰引号（左上，极低透明度）
            ctx.fillStyle = c + '18';
            ctx.font = `bold ${Math.round(w * 0.8)}px serif`;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText('\u201C', -w * 0.04, -w * 0.05);
            ctx.textBaseline = 'alphabetic';

            // 品牌标签（右上）
            ctx.textAlign = 'right';
            ctx.fillStyle = c + '70';
            ctx.font = `${Math.round(w * 0.036)}px sans-serif`;
            ctx.fillText('Ease Focus', w * 0.93, h * 0.065);

            // 金句文字
            ctx.textAlign = 'center';
            ctx.fillStyle = '#F1F5F9';
            ctx.font = `${Math.round(h * 0.058)}px sans-serif`;
            const quoteText = quote ? quote.text : '专注是成功的秘诀';
            this.wrapText(ctx, quoteText, w * 0.5, h * 0.38, w * 0.8, h * 0.076);

            // 作者
            const author = quote ? quote.author : '爱迪生';
            ctx.fillStyle = c;
            ctx.font = `${Math.round(h * 0.038)}px sans-serif`;
            ctx.fillText(`\u2014 ${author}`, w * 0.5, h * 0.54);

            // 短横线装饰
            ctx.beginPath();
            ctx.moveTo(w * 0.38, h * 0.605);
            ctx.lineTo(w * 0.62, h * 0.605);
            ctx.strokeStyle = c + '55';
            ctx.lineWidth = Math.max(1, w * 0.005);
            ctx.stroke();

            // 时长 badge
            const bw = w * 0.48, bh = h * 0.088;
            const bx = (w - bw) / 2, by = h * 0.645;
            ctx.fillStyle = c + '15';
            this.roundRect(ctx, bx, by, bw, bh, bh / 2);
            ctx.fill();
            ctx.strokeStyle = c + '45';
            ctx.lineWidth = 1;
            this.roundRect(ctx, bx, by, bw, bh, bh / 2);
            ctx.stroke();

            ctx.fillStyle = c;
            ctx.font = `bold ${Math.round(bh * 0.62)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(record.duration.toString(), w * 0.5 - w * 0.06, by + bh * 0.68);
            ctx.fillStyle = c + 'AA';
            ctx.font = `${Math.round(bh * 0.38)}px sans-serif`;
            ctx.fillText(isEn ? 'min' : '分钟', w * 0.5 + w * 0.1, by + bh * 0.68);

            // 任务名（如果有）
            if (record.taskName) {
                const name = record.taskName.length > 16 ? record.taskName.slice(0, 16) + '…' : record.taskName;
                ctx.fillStyle = '#475569';
                ctx.font = `${Math.round(h * 0.034)}px sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillText(name, w * 0.5, h * 0.82);
            }

            // 底部品牌
            ctx.fillStyle = '#2D3748';
            ctx.font = `${Math.round(h * 0.031)}px sans-serif`;
            this.drawFooter(ctx, w, h);
        });
    },

    // 模板4: 成就炫耀 (3:4 精致暗金版)
    drawBragTemplate(record) {
        this.getCanvasContext(async (ctx, w, h, canvas) => {
            const c = this.data.themeColor;
            const isEn = i18n.getCurrentLanguage() === 'en';

            // 深色背景（告别廉价金黄渐变）
            ctx.fillStyle = '#111827';
            ctx.fillRect(0, 0, w, h);

            // 品牌色光晕（居中偏上，衬托勋章）
            const grd = ctx.createRadialGradient(w * 0.5, h * 0.28, 0, w * 0.5, h * 0.28, w * 0.5);
            grd.addColorStop(0, c + '22');
            grd.addColorStop(1, 'transparent');
            ctx.fillStyle = grd;
            ctx.fillRect(0, 0, w, h);

            // 顶部品牌色细条
            ctx.fillStyle = c;
            ctx.fillRect(0, 0, w, 4);

            ctx.textAlign = 'center';

            // 勋章图片
            const imgSize = w * 0.34;
            try {
                const img = await this.loadImage(canvas, '/image/medal_master.png');
                ctx.drawImage(img, (w - imgSize) / 2, h * 0.08, imgSize, imgSize);
            } catch (e) {
                ctx.fillStyle = c + '30';
                ctx.beginPath();
                ctx.arc(w * 0.5, h * 0.22, imgSize * 0.45, 0, Math.PI * 2);
                ctx.fill();
            }

            // 成就标签（小字，间隔感）
            ctx.fillStyle = '#64748B';
            ctx.font = `${Math.round(w * 0.038)}px sans-serif`;
            ctx.fillText(isEn ? 'ACHIEVEMENT' : '专 注  达 人', w * 0.5, h * 0.49);

            // Hero：时长数字（品牌色，主角）
            ctx.fillStyle = c;
            ctx.font = `bold ${Math.round(h * 0.2)}px sans-serif`;
            ctx.fillText(record.duration.toString(), w * 0.5, h * 0.69);

            // 单位
            ctx.fillStyle = '#94A3B8';
            ctx.font = `${Math.round(h * 0.04)}px sans-serif`;
            ctx.fillText(isEn ? 'MIN  DEEP FOCUS' : '分 钟  深 度 专 注', w * 0.5, h * 0.745);

            // 质量 badge
            const p = record.totalPauseCount || 0;
            const bg = record.totalBackgroundCount || 0;
            const qlabel = (p === 0 && bg === 0)
                ? (isEn ? '✦  PERFECT SESSION' : '✦  完 美 专 注')
                : (bg === 0 ? (isEn ? '✦  FULLY FOCUSED' : '✦  全 程 专 注') : (isEn ? '✦  NEVER GIVE UP' : '✦  坚 持 完 成'));
            const bw = w * 0.68, bh = h * 0.068;
            const bx = (w - bw) / 2, by = h * 0.785;
            ctx.fillStyle = c + '12';
            this.roundRect(ctx, bx, by, bw, bh, bh / 2);
            ctx.fill();
            ctx.strokeStyle = c + '38';
            ctx.lineWidth = 1;
            this.roundRect(ctx, bx, by, bw, bh, bh / 2);
            ctx.stroke();
            ctx.fillStyle = c;
            ctx.font = `${Math.round(bh * 0.46)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(qlabel, w * 0.5, by + bh * 0.66);

            // 任务名
            if (record.taskName) {
                const name = record.taskName.length > 16 ? record.taskName.slice(0, 16) + '…' : record.taskName;
                ctx.fillStyle = '#374151';
                ctx.font = `${Math.round(h * 0.034)}px sans-serif`;
                ctx.fillText(name, w * 0.5, h * 0.893);
            }

            // 底部品牌
            ctx.fillStyle = '#374151';
            ctx.font = `${Math.round(h * 0.031)}px sans-serif`;
            this.drawFooter(ctx, w, h);
        });
    },

    // 辅助函数：获取质量文字（已移除 Emoji）
    getQualityText(record) {
        const pause = record.totalPauseCount || 0;
        const bg = record.totalBackgroundCount || 0;
        if (pause === 0 && bg === 0) return 'star 完美';
        if (bg === 0) return 'target 专注';
        return 'fire 努力';
    },

    // 辅助函数：调整颜色明暗
    adjustColor(hex, amount) {
        const num = parseInt(hex.replace('#', ''), 16);
        const r = Math.min(255, Math.max(0, (num >> 16) + amount));
        const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
        const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
        return '#' + (0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1);
    },

    // 辅助函数：文字换行
    wrapText(ctx, text, x, y, maxWidth, lineHeight) {
        const chars = text.split('');
        let line = '';
        let currentY = y;

        for (let i = 0; i < chars.length; i++) {
            const testLine = line + chars[i];
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && i > 0) {
                ctx.fillText(line, x, currentY);
                line = chars[i];
                currentY += lineHeight;
            } else {
                line = testLine;
            }
        }
        ctx.fillText(line, x, currentY);
    },

    // 辅助函数：圆角矩形
    roundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    },

    // 获取用户累计数据 (Issue 9 & Issue 11)
    // [FIX] 前端 wx.cloud.database() 不支持 aggregate()，改用普通 .get() + 前端聚合
    fetchUserStats() {
        // [优化] 使用缓存减少云端查询
        const CACHE_KEY = 'userStats';
        const CACHE_TIME_KEY = 'userStatsTime';
        const TTL = 5 * 60 * 1000;

        const cachedStats = wx.getStorageSync(CACHE_KEY);
        const cachedTime = wx.getStorageSync(CACHE_TIME_KEY);
        const now = Date.now();

        if (cachedStats && cachedTime && (now - cachedTime < TTL)) {
            this.setData({
                userStats: {
                    totalHours: cachedStats.totalHours,
                    totalDays: cachedStats.totalSessions,
                    continuousDays: cachedStats.currentStreak
                }
            });
            if (this.data.record) this.drawCurrentTemplate();
            return;
        }

        const db = wx.cloud.database();

        // 获取所有记录（限制数量防止性能问题）
        db.collection('FocusRecords')
            .orderBy('startTime', 'desc')
            .limit(500)
            .get()
            .then(res => {
                const records = res.data || [];
                let totalDuration = 0;
                const dates = new Set();

                const pad = (n) => String(n).padStart(2, '0');
                records.forEach(r => {
                    totalDuration += (r.duration || 0);
                    if (r.startTime) {
                        const d = new Date(r.startTime);
                        // 统一用补零格式，避免跨月时日期匹配断链
                        dates.add(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
                    }
                });

                const totalHours = Math.floor(totalDuration / 60);
                const totalDays = dates.size;
                const continuousDays = this.calculateContinuousDays(dates);

                this.setData({
                    userStats: {
                        totalHours,
                        totalDays,
                        continuousDays
                    }
                });
                // Redraw
                if (this.data.record) this.drawCurrentTemplate();
            })
            .catch(err => {
                console.warn('[share] fetchUserStats failed:', err);
            });
    },



    calculateContinuousDays(dateSet) {
        const pad = (n) => String(n).padStart(2, '0');
        const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

        let count = 0;
        let current = new Date();
        current.setHours(0, 0, 0, 0);

        // 今天或昨天有记录才开始计算
        if (!dateSet.has(toKey(current))) {
            current.setDate(current.getDate() - 1);
            if (!dateSet.has(toKey(current))) return 0;
        }

        while (dateSet.has(toKey(current))) {
            count++;
            current.setDate(current.getDate() - 1);
        }
        return count;
    },

    saveImage() {
        // 先检查设置
        wx.getSetting({
            success: (res) => {
                if (res.authSetting['scope.writePhotosAlbum'] === false) {
                    // 已拒绝，引导开启
                    wx.showModal({
                        title: '即使是专注达人也需要权限',
                        content: '请允许保存图片到相册，以便分享您的成就',
                        confirmText: '去授权',
                        success: (modalRes) => {
                            if (modalRes.confirm) {
                                wx.openSetting({
                                    success: (settingRes) => {
                                        if (settingRes.authSetting['scope.writePhotosAlbum']) {
                                            this.performSave();
                                        }
                                    }
                                });
                            }
                        }
                    });
                } else if (res.authSetting['scope.writePhotosAlbum'] === undefined) {
                    // 未申请，直接调用（系统会弹窗）
                    wx.authorize({
                        scope: 'scope.writePhotosAlbum',
                        success: () => {
                            this.performSave();
                        },
                        fail: () => {
                            // 拒绝授权
                            this.playErrorSound();
                            wx.showToast({ title: '授权失败', icon: 'none' });
                        }
                    });
                } else {
                    // 已授权
                    this.performSave();
                }
            },
            fail: () => {
                this.performSave(); // 尝试直接保存
            }
        });
    },

    performSave() {
        wx.showLoading({ title: '生成中...' });

        // [防御性修复] 防止 getWindowInfo 返回 null
        let dpr = 1;
        try {
            const win = wx.getWindowInfo ? wx.getWindowInfo() : null;
            dpr = (win && win.pixelRatio) ? win.pixelRatio : (wx.getSystemInfoSync().pixelRatio || 1);
        } catch (e) { dpr = 1; }

        wx.createSelectorQuery().select('#shareCanvas').fields({ node: true, size: true }).exec(res => {
            if (!res[0]) {
                wx.hideLoading();
                return;
            }
            const canvas = res[0].node;
            const width = res[0].width;
            const height = res[0].height;

            // Issue 3: 安卓平板保存失败修复
            // 必须指定 destWidth 和 destHeight，且不能过大
            // 使用 Math.floor 确保是整数
            const destW = Math.floor(width * dpr);
            const destH = Math.floor(height * dpr);

            wx.canvasToTempFilePath({
                canvas,
                x: 0,
                y: 0,
                width: width,
                height: height,
                destWidth: destW,
                destHeight: destH,
                fileType: 'png',
                quality: 1,
                success: (res) => {
                    // 规范文件名: [昵称]-[日时]-[模板]-微专注.png
                    const now = new Date();
                    const pad = (n) => String(n).padStart(2, '0');
                    const dateStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}`;
                    const nickName = (this.data.userInfo && this.data.userInfo.nickName) ?
                        this.data.userInfo.nickName.replace(/[^\w\u4e00-\u9fa5]/g, '').slice(0, 8) : 'User';
                    const templateMap = { data: 'FocusData', checkin: 'CheckIn', quote: 'Quote', brag: 'Achievement' };
                    const tmplName = templateMap[this.data.currentTemplate] || 'Focus';
                    const fileName = `${nickName}-${dateStr}-${tmplName}-微专注.png`;

                    const tempPath = res.tempFilePath;
                    // 将文件复制为规范命名
                    const savePath = `${wx.env.USER_DATA_PATH}/${fileName}`;
                    try {
                        const fs = wx.getFileSystemManager();
                        fs.copyFileSync(tempPath, savePath);
                    } catch (e) {
                        // copyFile 失败没关系，继续用原路径
                    }

                    const filePath = savePath.startsWith(wx.env.USER_DATA_PATH) ? savePath : tempPath;
                    wx.saveImageToPhotosAlbum({
                        filePath: tempPath, // saveImageToPhotosAlbum 必须用 tempPath

                        success: () => {
                            wx.hideLoading();
                            wx.showToast({ title: '已保存到相册', icon: 'success' });
                        },
                        fail: (err) => {
                            wx.hideLoading();
                            console.error('保存失败:', err);

                            // 隐私协议错误
                            if (err.errno === 112 || err.errMsg.includes('privacy')) {
                                wx.showModal({
                                    title: '隐私协议未配置',
                                    content: '请在微信小程序后台“设置-用户隐私保护指引”中增加“保存图片到相册”的权限说明，并重新提交审核。',
                                    showCancel: false,
                                    confirmText: '知道了'
                                });
                                return;
                            }

                            // 权限错误引导
                            if (err.errMsg && (err.errMsg.includes('auth') || err.errMsg.includes('deny'))) {
                                this.showAuthModal();
                            } else {
                                this.playErrorSound();
                                wx.showToast({ title: '保存失败', icon: 'none' });
                            }
                        }
                    });
                },
                fail: (err) => {
                    wx.hideLoading();
                    console.error('生成图片失败:', err);
                    this.playErrorSound();
                    wx.showToast({ title: '生成图片失败', icon: 'none' });
                }
            });
        });
    },

    showAuthModal() {
        wx.showModal({
            title: '需要保存权限',
            content: '请在设置中允许Ease Focus保存图片到相册',
            confirmText: '去设置',
            success: (res) => {
                if (res.confirm) wx.openSetting();
            }
        });
    },

    onShow() {
        this.updateTranslations();
    },

    playErrorSound() {
        const audio = wx.createInnerAudioContext();
        audio.src = '/audio/error.mp3';
        audio.onEnded(() => audio.destroy());
        audio.onError(() => audio.destroy());
        audio.play();
    }
});
