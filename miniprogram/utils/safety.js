/**
 * 内容安全检测工具
 * 仅保留云端深度检测（msgSecCheck v2.0），删除不靠谱的本地检测
 */

/**
 * 综合内容检测 (仅云端)
 * @param {string} text - 待检测文本
 * @returns {Promise<object>} { safe: boolean, reason?: string }
 */
async function checkContent(text) {
    if (!text || text.trim() === '') {
        return { safe: true };
    }

    try {
        const res = await wx.cloud.callFunction({
            name: 'msgSecCheck',
            data: { content: text }
        });

        // 严格遵循 v2.0 结果结构: res.result.result.suggest
        if (res.result && res.result.result && res.result.result.suggest === 'pass') {
            return { safe: true };
        } else if (res.result && res.result.result && (res.result.result.suggest === 'risky' || res.result.result.suggest === 'review')) {
            return {
                safe: false,
                reason: '内容可能包含敏感信息，请尝试其他词汇'
            };
        } else {
            // 系统级别报错 (如未授权、限额等)，不应判定用户违规，放行并打印日志
            console.warn('云端检测系统返回非预期结果:', res.result);
            return { safe: true };
        }
    } catch (err) {
        console.error('云端内容检测故障:', err);
        // 网络故障或云函数未部署时，默认放行以保证基础可用性
        return { safe: true };
    }
}

/**
 * 文本截断
 */
function truncateText(text, length = 20) {
    if (!text) return '';
    return text.length > length ? text.substring(0, length) + '...' : text;
}

/**
 * 清理文本（移除特殊字符）
 */
function sanitizeText(text) {
    if (!text) return '';
    // 只保留中文、字母、数字和基本标点
    return text.replace(/[^\u4e00-\u9fa5a-zA-Z0-9\s\-_.,!?，。！？]/g, '');
}

module.exports = {
    checkContent,
    truncateText,
    sanitizeText
};
