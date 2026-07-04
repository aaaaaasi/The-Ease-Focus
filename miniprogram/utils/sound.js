// utils/sound.js — 点击音效 & 静音模式检测

// 音效 ID 常量
const SOUNDS = {
    TAP: 'tap',        // 通用按钮点击
    START: 'start',    // 开始专注
    PAUSE: 'pause',    // 暂停
    RESUME: 'resume',  // 继续
    COMPLETE: 'complete', // 完成
    ERROR: 'error'     // 错误/失败
};

// 音效开关（读取本地缓存）
let _soundEnabled = null;
// 震动开关（读取本地缓存）
let _vibrationEnabled = null;

function isSoundEnabled() {
    if (_soundEnabled === null) {
        const settings = wx.getStorageSync('settings') || [];
        const s = settings.find(item => item.id === 'soundEnabled');
        _soundEnabled = s ? s.enabled !== false : true; // 默认开启
    }
    return _soundEnabled;
}

function setSoundEnabled(enabled) {
    _soundEnabled = enabled;
    wx.setStorageSync('soundEnabled', enabled);
}

function isVibrationEnabled() {
    if (_vibrationEnabled === null) {
        const settings = wx.getStorageSync('settings') || [];
        const s = settings.find(item => item.id === 'vibration');
        _vibrationEnabled = s ? s.enabled !== false : true; // 默认开启
    }
    return _vibrationEnabled;
}

function setVibrationEnabled(enabled) {
    _vibrationEnabled = enabled;
}

/**
 * 播放系统触觉反馈（受震动设置控制）
 */
function vibrateLight() {
    if (!isVibrationEnabled()) return;
    try {
        wx.vibrateShort({ type: 'light' });
    } catch (e) {
        // 忽略
    }
}

/**
 * 播放点击音效
 * 使用微信 wx.createInnerAudioContext 播放短音效
 * 音效文件需放在 miniprogram/audio/ 目录下
 */
function playSound(soundId) {
    if (!isSoundEnabled()) return;

    // 同时触发触觉反馈
    vibrateLight();

    const soundMap = {
        [SOUNDS.TAP]: '/audio/tap.mp3',
        [SOUNDS.START]: '/audio/start.mp3',
        [SOUNDS.PAUSE]: '/audio/tap.mp3', // Use tap instead of large pause meta
        [SOUNDS.RESUME]: '/audio/start.mp3', // Use start instead of large resume meta
        [SOUNDS.COMPLETE]: '/audio/complete.mp3',
        [SOUNDS.ERROR]: '/audio/error.mp3'
    };

    const src = soundMap[soundId];
    if (!src) return;

    try {
        const audio = wx.createInnerAudioContext();
        audio.src = src;
        audio.volume = 0.5;
        audio.play();
        // 播放完毕后自动销毁
        audio.onEnded(() => {
            audio.destroy();
        });
        audio.onError(() => {
            audio.destroy();
        });
    } catch (e) {
        // 音效文件缺失时静默降级
    }
}

/**
 * 检测静音模式并提醒
 * 原理：创建一个极短的音频播放，如果 onPlay 触发但音量为0，则可能是静音
 * 注意：微信小程序无法直接检测系统静音，使用提示方式
 */
function checkSilentModeForWhiteNoise(callback) {
    wx.showModal({
        title: '提示',
        content: '如果您的设备处于静音模式，白噪音将无法播放。请确保已关闭静音开关或调高媒体音量。',
        confirmText: '我知道了',
        showCancel: false,
        success: () => {
            if (callback) callback();
        }
    });
}

module.exports = {
    SOUNDS,
    playSound,
    vibrateLight,
    isSoundEnabled,
    setSoundEnabled,
    isVibrationEnabled,
    setVibrationEnabled,
    checkSilentModeForWhiteNoise
};
