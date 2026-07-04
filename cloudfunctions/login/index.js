// 云函数入口文件 login/index.js
const cloud = require('wx-server-sdk');

cloud.init({
    env: cloud.DYNAMIC_CURRENT_ENV
});

// 云函数入口函数
exports.main = async (event, context) => {
    const wxContext = cloud.getWXContext();
    const db = cloud.database();

    const openid = wxContext.OPENID;
    const unionid = wxContext.UNIONID || null;

    try {
        // 检查用户是否已存在
        const userResult = await db.collection('Users').where({
            _openid: openid
        }).get();

        if (userResult.data.length > 0) {
            // 用户已存在，返回用户信息
            return {
                code: 0,
                message: '登录成功',
                data: {
                    openid: openid,
                    userInfo: userResult.data[0],
                    isNewUser: false
                }
            };
        } else {
            // 新用户，创建用户记录
            const newUser = {
                _openid: openid,
                unionid: unionid,
                nickName: event.nickName || '专注达人',
                avatarUrl: event.avatarUrl || '',
                createdAt: db.serverDate(),
                lastLoginAt: db.serverDate(),
                settings: {
                    primaryColor: '#13EC5B',
                    notificationEnabled: true
                },
                stats: {
                    totalFocusMinutes: 0,
                    totalSessions: 0,
                    currentStreak: 0,
                    longestStreak: 0
                }
            };

            const addResult = await db.collection('Users').add({
                data: newUser
            });

            return {
                code: 0,
                message: '注册成功',
                data: {
                    openid: openid,
                    userInfo: { ...newUser, _id: addResult._id },
                    isNewUser: true
                }
            };
        }
    } catch (err) {
        console.error('登录失败:', err);
        return {
            code: -1,
            message: '登录失败',
            error: err.message
        };
    }
};
