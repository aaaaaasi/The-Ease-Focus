// cloudfunctions/msgSecCheck/index.js
const cloud = require('wx-server-sdk');

cloud.init({
    env: cloud.DYNAMIC_CURRENT_ENV
});

/**
 * 内容安全检测 v2.0
 * 适配最新微信审核要求
 */
exports.main = async (event, context) => {
    const { content, openid } = event;
    const { OPENID } = cloud.getWXContext();

    try {
        // 调用 v2.0 接口
        const res = await cloud.openapi.security.msgSecCheck({
            version: 2,
            openid: openid || OPENID,
            scene: 2, // 2: 用户资料 (昵称/头像/任务名)
            content: content
        });

        // v2.0 返回 result 结构，含有 suggest: 'pass' | 'risky' | 'review'
        return {
            errCode: res.errCode,
            result: res.result,
            errMsg: res.errMsg
        };
    } catch (err) {
        console.error('msgSecCheck v2.0 Error:', err);
        return {
            errCode: err.errCode || -1,
            errMsg: err.errMsg,
            error: err
        };
    }
};
