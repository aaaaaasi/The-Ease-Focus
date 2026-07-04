// miniprogram/pages/changelog/changelog.js
const themeBehavior = require('../../behaviors/themeBehavior');
const experienceModeBehavior = require('../../behaviors/experienceModeBehavior');
const { i18n } = require('../../utils/i18n.js');

Page({
    behaviors: [themeBehavior, experienceModeBehavior],
    data: {
        themeColor: '#13EC5B',
        versions: []
    },

    onLoad() {
        wx.setNavigationBarTitle({
            title: i18n.getCurrentLanguage() === 'en' ? 'Changelog' : '更新日志'
        });
        this.loadVersions();
    },

    loadVersions() {
        const lang = i18n.getCurrentLanguage();
        const isEn = lang === 'en';

        const versions = [
            {
                version: 'v2.2.0',
                date: isEn ? '2026-03' : '2026 年 3 月',
                label: isEn ? 'Stable Public Beta' : '稳定公测版',
                labelColor: '#13EC5B',
                isCurrent: true,
                changes: isEn ? [
                    { type: 'new', text: 'Anti-frustration sheet: accidentally ending a 0-second focus shows an encouraging prompt with a "Keep Going" option instead of logging a failed record' },
                    { type: 'new', text: 'Overtime mode: when countdown ends, seamlessly transitions to a stopwatch with a subtle notification bar — keep going as long as you like' },
                    { type: 'new', text: 'Background grace period: switching apps briefly (≤3s) no longer pauses your timer — perfect for checking a quick message' },
                    { type: 'improve', text: 'Pause overlay now shows total accumulated pause time' },
                    { type: 'improve', text: 'Stats page: trend chart always visible; shows an accurate placeholder when no data in the last 7 days' },
                    { type: 'improve', text: 'Stats page records preview capped at 20 most recent; tap "View All" for the full list' },
                    { type: 'improve', text: 'Records page and Stats page now show a friendly end-of-list hint' },
                    { type: 'fix', text: 'Canvas ring text no longer always renders in light colour in dark mode' },
                    { type: 'fix', text: 'Profile page background now correctly adapts to dark mode in Balanced layout' }
                ] : [
                    { type: 'new', text: '防沮丧底部卡片：专注时长为 0 时不记录失败，改为鼓励卡片，支持"继续专注"一键恢复' },
                    { type: 'new', text: '加时模式：倒计时结束后无缝切换为正计时，顶部轻提示，可继续专注任意时长' },
                    { type: 'new', text: '后台宽容期：切出 App 3 秒内返回不会打断计时，查完消息回来接着专注' },
                    { type: 'improve', text: '暂停遮罩改为显示"总暂停时长"，多次暂停累计一目了然' },
                    { type: 'improve', text: '统计页趋势图始终显示；近 7 天无记录时展示准确占位提示而非空白' },
                    { type: 'improve', text: '统计页记录预览最多展示 20 条，点击"查看全部"进入完整记录页' },
                    { type: 'improve', text: '记录页与统计页底部新增鼓励性到底提示语' },
                    { type: 'fix', text: '修复深色模式下 Canvas 环形文字始终显示为浅色的问题' },
                    { type: 'fix', text: '修复均衡模式下个人页面背景深色模式适配异常' }
                ]
            },
            {
                version: 'v2.1.0',
                date: isEn ? '2026-03' : '2026 年 3 月',
                label: isEn ? 'Experience Update' : '体验版',
                labelColor: '#64748B',
                isCurrent: false,
                changes: isEn ? [
                    { type: 'new', text: 'Onboarding walkthrough for first-time users' },
                    { type: 'new', text: 'Auto-sync notification: your records are linked to your WeChat account' },
                    { type: 'new', text: 'Medal images lazy-load for faster page performance' },
                    { type: 'improve', text: 'Give-up modal now shows your elapsed focus time with warmer copy' },
                    { type: 'improve', text: 'Delete protection: tap once to warn, long-press to confirm irreversible deletion' },
                    { type: 'improve', text: 'Cloud save with automatic retry (up to 2 attempts) + local backup before upload' },
                    { type: 'fix', text: 'Cache keys now scoped per WeChat account — no more cross-user data contamination' },
                    { type: 'fix', text: 'Pause timer no longer double-starts when give-up modal opens quickly' },
                    { type: 'fix', text: 'Record detail hero block realigned to left for better readability' }
                ] : [
                    { type: 'new', text: '新增引导页，帮助新用户快速了解专注功能' },
                    { type: 'new', text: '新增云同步提示：首次专注完成后告知记录自动同步至微信账号' },
                    { type: 'new', text: '勋章图片懒加载，页面打开更快' },
                    { type: 'improve', text: '放弃专注弹窗新增已坚持时长显示，措辞更有温度' },
                    { type: 'improve', text: '删除保护：单击进入警告态，长按才触发确认，防止误删' },
                    { type: 'improve', text: '云端保存支持最多 2 次自动重试，且本地备份先于上传' },
                    { type: 'fix', text: '缓存键按微信账号隔离，彻底杜绝多账号数据串号' },
                    { type: 'fix', text: '修复暂停计时器在放弃弹窗打开时重复启动的问题' },
                    { type: 'fix', text: '专注记录详情页左对齐布局修复' }
                ]
            },
            {
                version: 'v2.0.6',
                date: isEn ? '2026-02' : '2026 年 2 月',
                label: isEn ? 'Stable' : '测试稳定版',
                labelColor: '#64748B',
                isCurrent: false,
                changes: isEn ? [
                    { type: 'new', text: 'Experience Mode: choose Minimal, Balanced, or Free layout' },
                    { type: 'new', text: 'Medal Wall shareable image export' },
                    { type: 'new', text: 'Weekly focus report with trend charts' },
                    { type: 'improve', text: 'White noise redesigned with inline player' },
                    { type: 'improve', text: 'Stats page monthly / weekly / all-time tabs' },
                    { type: 'fix', text: 'Background-left timer accuracy improved' },
                    { type: 'fix', text: 'Dark mode colours corrected across all pages' }
                ] : [
                    { type: 'new', text: '体验模式：极简 / 均衡 / 自由三套界面可切换' },
                    { type: 'new', text: '勋章墙支持导出分享图' },
                    { type: 'new', text: '每周专注报告，含趋势图表' },
                    { type: 'improve', text: '白噪音改版为内联播放器，操作更顺畅' },
                    { type: 'improve', text: '统计页新增月度 / 周度 / 全部 Tab 切换' },
                    { type: 'fix', text: '切后台计时精度提升' },
                    { type: 'fix', text: '修复各页面暗黑模式颜色错误' }
                ]
            }
        ];

        this.setData({ 
            versions,
            aiWarning: isEn 
                ? '⚠️ Notice: Changelog content is AI-generated and does not represent real situations!' 
                : '⚠️ 醒目提示：日志内容为 AI 生成，不代表真实情况！'
        });
    },

    onShow() {
        wx.setNavigationBarTitle({
            title: i18n.getCurrentLanguage() === 'en' ? 'Changelog' : '更新日志'
        });
    }
});
