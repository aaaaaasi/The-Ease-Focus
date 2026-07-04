// miniprogram/app.js
App({
  onLaunch: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'your-cloud-env-id',
        traceUser: true,
      });
    }

    this.globalData = {
      primaryColor: '#13EC5B',
      isFocusing: false,
      isCloudAvailable: true,
      isLanguageSwitching: false,
      userInfo: null,
      settings: null,
      preFetchData: null,
      globalEventBus: {
        listeners: {},

        on(event, callback) {
          if (!this.listeners[event]) {
            this.listeners[event] = [];
          }
          this.listeners[event].push(callback);
        },

        off(event, callback) {
          if (!this.listeners[event]) return;
          this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
        },

        emit(event, data) {
          if (!this.listeners[event]) return;
          this.listeners[event].forEach(callback => {
            try {
              callback(data);
            } catch (e) {
              console.error('Event listener error:', e);
            }
          });
        }
      }
    };

    // 取消控制台数据预拉取 (背景拉取)，避免打开小程序时触发
    // this.initBackgroundFetch();
    this.monitorNetwork();
    this.initDataAsync();
    // 字体加载由 app.wxss -> common/fonts/fonts-optimal.wxss 自动处理，无需 JS 介入
  },

  initDataAsync() {
    wx.getStorage({
      key: 'userInfo',
      success: (res) => {
        this.globalData.userInfo = res.data;
        if (res.data && res.data.openid) {
          this.silentLogin();
        }
      },
      fail: () => {
        this.globalData.userInfo = {
          nickName: '专注达人',
          avatarUrl: '',
          isDefault: true
        };
      }
    });

    wx.getStorage({
      key: 'settings',
      success: (res) => {
        this.globalData.settings = res.data;
      },
      fail: () => {
        this.globalData.settings = [];
      }
    });

    this.checkCloudAvailability();
  },

  // ─── 缓存键命名空间工具 ───────────────────────────────────────────
  // 所有用户相关的缓存都通过此方法生成 key，避免多用户串数据
  getUserCacheKey(key) {
    const openid =
      (this.globalData.userInfo && this.globalData.userInfo.openid) ||
      ((wx.getStorageSync('userInfo') || {}).openid) ||
      'local';
    return `${key}_u_${openid}`;
  },

  // 清除指定 openid 下的所有用户敏感缓存
  clearUserCaches(openid) {
    const suffix = `_u_${openid}`;
    const userKeys = [
      'offline_records', 'stats_all_records', 'stats_all_records_time',
      'user_stats', 'earnedMedals', 'cached_stats',
      'records_cache', 'weekly_report_cache_v2', 'cloud_db_cache'
    ];
    userKeys.forEach(k => {
      try { 
        wx.removeStorageSync(k + suffix);
      } catch (e) { 
      }
    });
    console.warn('[Cache] 已清除用户缓存, openid:', openid.slice(-6));
  },

  // 静默登录/校验 (防止本地缓存丢失或过期)
  silentLogin() {
    wx.cloud.callFunction({
      name: 'login'
    }).then(res => {
      if (res.result.code === 0) {
        const data = res.result.data;
        const cloudUserInfo = {
          nickName: data.userInfo.nickName,
          avatarUrl: data.userInfo.avatarUrl,
          openid: data.openid
        };

        // ── 用户切换检测：同设备换号时清除上一个用户的缓存 ──
        const prevOpenid = wx.getStorageSync('last_known_openid');
        if (prevOpenid && prevOpenid !== data.openid) {
          console.warn('[Cache] 检测到用户切换，清除旧用户缓存');
          this.clearUserCaches(prevOpenid);
        }
        wx.setStorageSync('last_known_openid', data.openid);

        // 只有当云端有实际数据时才更新，避免覆盖本地未同步的数据
        if (cloudUserInfo.nickName && cloudUserInfo.nickName !== '专注达人') {
          wx.setStorageSync('userInfo', cloudUserInfo);
          this.globalData.userInfo = cloudUserInfo;
          console.log('用户信息静默更新成功');
        }
      }
    }).catch(err => {
      console.error('静默登录失败:', err);
    });
  },

  onHide: function () {
    if (this.globalData.isFocusing) {
      console.warn('正在专注中切后台了！');
    }
  },

  // 检查云服务可用性 (Issue 5: 启动同步提示)
  checkCloudAvailability() {
    if (!wx.cloud) {
      this.globalData.isCloudAvailable = false;
      return;
    }

    const db = wx.cloud.database();
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000));

    Promise.race([db.collection('Users').limit(1).get(), timeout])
      .then(() => {
        console.log('云服务连接正常');
        this.globalData.isCloudAvailable = true;
      })
      .catch(err => {
        console.error('云服务连接失败', err);
        this.globalData.isCloudAvailable = false;

        // Issue 5: 仅在明确超时或网络错误时提示
        if (err.message === 'timeout' || err.errMsg.includes('timeout') || err.errMsg.includes('network')) {
          wx.showToast({
            title: '云同步失败，将使用本地模式',
            icon: 'none',
            duration: 3000
          });

          // 播放错误音效（播完后自动回收上下文）
          const audio = wx.createInnerAudioContext();
          audio.src = '/audio/error.mp3';
          audio.onEnded(() => audio.destroy());
          audio.onError(() => audio.destroy());
          audio.play();
        }
      });
  },

  // 监听网络状态 (Issue: 网络切换提示)
  monitorNetwork() {
    wx.onNetworkStatusChange((res) => {
      if (!res.isConnected) {
        wx.showToast({ title: '网络已断开，转为离线模式', icon: 'none' });
        this.globalData.isCloudAvailable = false;
      } else {
        const type = res.networkType;
        wx.showToast({ title: `网络已恢复 (${type})`, icon: 'none' });
        // 尝试重新连接云
        this.checkCloudAvailability();
      }
    });
  },

  // 初始化数据预拉取和周期性更新
  initBackgroundFetch() {
    // 检查并获取预拉取的数据
    if (wx.getBackgroundFetchData) {
      wx.getBackgroundFetchData({
        fetchType: 'pre',
        success: (res) => {
          console.log('获取到预拉取数据:', res);
          if (res.fetchedData) {
            try {
              const fetchedData = JSON.parse(res.fetchedData);
              // 处理云函数返回的格式 { code: 0, data: {...} }
              if (fetchedData.code === 0 && fetchedData.data) {
                this.globalData.preFetchData = fetchedData.data;
              } else {
                this.globalData.preFetchData = fetchedData;
              }
              console.log('预拉取数据已解析:', this.globalData.preFetchData);
            } catch (e) {
              console.error('解析预拉取数据失败:', e);
            }
          }
        },
        fail: (err) => {
          console.log('未获取到预拉取数据:', err);
        }
      });
    }

    // 监听预拉取数据事件
    if (wx.onBackgroundFetchData) {
      wx.onBackgroundFetchData((res) => {
        console.log('收到预拉取数据事件:', res);
        if (res.fetchedData) {
          try {
            const fetchedData = JSON.parse(res.fetchedData);
            // 处理云函数返回的格式 { code: 0, data: {...} }
            if (fetchedData.code === 0 && fetchedData.data) {
              this.globalData.preFetchData = fetchedData.data;
            } else {
              this.globalData.preFetchData = fetchedData;
            }
            console.log('预拉取数据已更新:', this.globalData.preFetchData);
          } catch (e) {
            console.error('解析预拉取数据失败:', e);
          }
        }
      });
    }

    // 获取周期性更新的数据
    if (wx.getBackgroundFetchData) {
      wx.getBackgroundFetchData({
        fetchType: 'periodic',
        success: (res) => {
          console.log('获取到周期性更新数据:', res);
          if (res.fetchedData) {
            try {
              const fetchedData = JSON.parse(res.fetchedData);
              // 处理云函数返回的格式 { code: 0, data: {...} }
              let periodicData;
              if (fetchedData.code === 0 && fetchedData.data) {
                periodicData = fetchedData.data;
              } else {
                periodicData = fetchedData;
              }
              this.savePeriodicDataToStorage(periodicData);
            } catch (e) {
              console.error('解析周期性更新数据失败:', e);
            }
          }
        },
        fail: (err) => {
          console.log('未获取到周期性更新数据:', err);
        }
      });
    }
  },

  // 保存周期性更新数据到本地存储
  savePeriodicDataToStorage(data) {
    if (data && data.stats) {
      wx.setStorage({
        key: 'cached_stats',
        data: data.stats,
        success: () => {
          console.log('周期性更新数据已保存到本地');
        }
      });
    }
  },

  // 获取预拉取的数据
  getPreFetchData() {
    return this.globalData.preFetchData;
  }
});
