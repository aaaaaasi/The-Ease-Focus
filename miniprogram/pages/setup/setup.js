// miniprogram/pages/setup/setup.js
// 个性化设置页占位 - 待实现完整功能
// 路径: pages/setup/setup（由 Onboarding 第三幕「继续」按钮跳转）
Page({
    onLoad() {
        // TODO: 实现个性化设置流程
        // 目前作为占位，3.5 秒后自动跳转首页以便用户看清公测提示
        setTimeout(() => {
            wx.reLaunch({ url: '/pages/index/index' });
        }, 3500);
    }
});
