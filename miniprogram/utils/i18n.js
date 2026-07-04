// miniprogram/utils/i18n.js

// 全局语言包定义
const translations = {
  zh: {
    // 通用
    common: {
      confirm: '确认',
      cancel: '取消',
      save: '保存',
      delete: '删除',
      edit: '编辑',
      close: '关闭',
      loading: '加载中...',
      uploading: '上传中...',
      success: '成功',
      error: '错误',
      warning: '警告',
      tip: '提示',
      yes: '是',
      no: '否',
      back: '返回',
      next: '下一步',
      prev: '上一步',
      done: '完成',
      retry: '重试',
      skip: '跳过',
      items: '条',
      uploadSuccess: '上传成功',
      uploadFailed: '上传失败',
      pageOpenFailed: '无法打开详情页'
    },

    // 底部导航
    tabBar: {
      focus: '专注',
      records: '成就',
      stats: '统计',
      profile: '我的'
    },

    // 首页
    index: {
      title: '微专注',
      countdown: '倒计时',
      pomodoro: '番茄钟',
      stopwatch: '正计时',
      quickStart: '快速开始',
      continueSession: '继续完成「{task}」的专注',
      resumeFocus: '继续专注',
      taskNamePlaceholder: '输入任务名称',
      minute: '分钟',
      hours: '小时',
      recentTasks: '最近任务',
      noRecentTasks: '暂无最近任务',
      startFocus: '开始专注',
      discoverFeatures: '发现功能',
      syncSuccess: '同步成功',
      syncAccountHint: '记录自动归属你的微信账号 · 仅你可访问',
      syncNoticeTitle: '关于你的专注记录',
      syncNoticeContent: '每次专注完成，记录会自动同步到你的微信账号，无需额外登录，也无需担心数据丢失。\n\n这些数据仅你本人可访问。',
      syncNoticeConfirm: '知道了',
      quote: '我现在没空，忙着优秀！'
    },

    // 专注页
    focus: {
      running: '专注中',
      paused: '已暂停',
      pause: '暂停',
      resume: '继续',
      longPressToStop: '长按结束',
      giveUp: '放弃',
      cancel: '取消',
      lap: '记录',
      minutes: '分钟',
      seconds: '秒',
      reallyGiveUp: '放弃这次专注？',
      giveUpDesc: '放弃后这段时间将不会被记录。',
      giveUpElapsedLabel: '你已坚持了',
      persist: '再坚持一会儿',
      cruelGiveUp: '放弃',
      keepGoingHint: '下次一定能坚持更久！',
      pauseDuration: '暂停时长',
      totalPauseDuration: '总暂停时长',
      focusComplete: '专注完成',
      sessionComplete: '第 {session} 个番茄完成！',
      breakEnd: '休息结束',
      readyNextSession: '准备好开始第 {session} 个番茄了吗？',
      focusTimeTooShort: '专注不足1分钟，不计入统计',
      focusSuccess: '专注成功',
      backgroundAway: '您离开了',
      continueFocus: '继续专注',
      startBreak: '开始休息',
      pauseReminderTitle: '暂停提醒',
      pauseReminderDesc: '您已经暂停超过5分钟了',
      backToFocus: '返回专注',
      extremeModeHint: '双击空白处可记录时间',
      sessionTitle: '专注会话',
      breakTime: '休息时间',
      onBreak: '休息中...',
      focusing: '正在专注...',
      addNote: '添加记录备注',
      notePlaceholder: '输入你想记录的事项...',
      takeBreak: '休息一下，马上回来',
      leftFor: '您离开了 {seconds} 秒，专注已自动暂停',
      whiteNoise: '白噪音选择',
      clickToStop: '点击正在播放的音频可停止',
      playing: '播放中',
      session: '第 {session} 轮',
      lapShown: '打点记录已显示',
      lapHidden: '打点记录已隐藏',
      savedLocally: '记录已保存到本地',
      end: '结束',
      unsafeTitle: '内容包含敏感词，请修改后再保存',
      phaseComplete: '专注完成',
      workDoneStartRest: '工作阶段结束，开始休息一下吧？',
      startRest: '开始休息',
      restComplete: '休息结束',
      restDoneStartWork: '休息时间到，准备好开始下一段专注了吗？',
      redeem: '补救此次时长',
      redeemDesc: '将其计入专注时长',
      swipeBackAlert: '专注中退出将中断计时，确定要离开吗？',
      // 防挫败：专注时长为 0 时的鼓励语
      encourageZero: [
        '开始专注，哪怕一分钟，也是迈出的第一步。',
        '每次尝试都有意义，下次试试从5分钟开始？',
        '万事开头难，再来一次，你一定可以的。',
        '专注是一种技能，慢慢练习就会越来越好。'
      ],
      dismissSheet: '好的，我知道了',
      // 倒计时结束 → 无缝转正计时
      overtimeTransition: '倒计时结束 · 超时专注进行中'
    },

    // 结果页
    result: {
      congrats: '太棒了！',
      youDidIt: '你完成了一次深度专注',
      focusMinutes: '专注分钟',
      expPoints: '经验值',
      task: '任务',
      generateShare: '生成分享图',
      backHome: '返回首页',
      shareTitle: '分享我的专注成果',
      needPermission: '需要相册权限',
      allowPhotoAccess: '请允许保存图片到相册',
      goToSettings: '去设置',
      generating: '生成中...',
      generateFailed: '生成失败',
      savedToAlbum: '已保存到相册',
      needAlbumPermission: '需要相册权限',
      saveFailed: '保存失败'
    },

    // 统计页
    stats: {
      title: '数据统计',
      todayFocus: '今日专注',
      weekFocus: '本周专注',
      monthFocus: '本月专注',
      totalFocus: '累计专注',
      focusTrend: '专注趋势',
      weekTrend: '近7天趋势',
      focusDistribution: '专注时段分布',
      focusTime: '专注时长',
      noData: '暂无数据',
      minutes: '分钟',
      hours: '小时',
      day: '天',
      weekdays: ['日', '一', '二', '三', '四', '五', '六'],
      defaultTask: '专注',
      loadFailed: '数据加载失败',
      untitledTask: '无标题任务',
      today: '今天',
      yesterday: '昨天',
      weekReport: '专注周报',
      weekReportDesc: '查看本周深度分析与成长趋势',
      focusRecords: '专注记录',
      viewAll: '查看全部',
      noMore: '没有更多记录了',
      noChartDataHints: [
        '近 7 天暂无记录，去开启第一次专注吧！',
        '近 7 天还没有数据，今天就来创造一个？',
        '近 7 天空空如也，专注一次，图表就亮了。'
      ],
      statsRecordsEnd: '以上为最近 20 条记录',
      listEndHints: [
        '已经到底了，你的每一次专注都被好好记录着。',
        '滑到底了，去开启下一次专注吧！',
        '没有更多了。不过……你今天真的很努力。',
        '到底了。（下面是地板）',
        '全部记录已加载完毕。',
        '你已阅完所有记录，表现不错！'
      ]
    },

    // 记录页
    records: {
      title: '专注记录',
      noRecords: '暂无专注记录',
      deleteConfirm: '确定删除这条记录吗？',
      viewDetails: '查看详情',
      delete: '删除',
      weekReport: '点击查看专注周报',
      weeklyReport: '点击查看专注周报',
      weeklyReportDesc: '总结本周心流时刻，分享你的成就',
      generateReport: '生成周报',
      weekFocus: '本周专注',
      avgDuration: '平均时长',
      totalHours: '总时长',
      weekProgress: '本周进展',
      completedSessions: '完成次数',
      achieved: '获得成就',
      loading: '加载中...',
      today: '今天',
      yesterday: '昨天',
      notSynced: '⚠️ 未同步',
      completed: '完成',
      incomplete: '未完成',
      retryUpload: '点击重试上传',
      minutes: '分钟'
    },

    // 个人中心
    profile: {
      title: '个人中心',
      profile: '个人中心',
      loginHint: '登录以同步数据',
      oneClickLogin: '一键登录/注册',
      placeholderNickname: '点击同步微信昵称',
      loginSuccess: '登录成功',
      welcome: '欢迎加入！',
      totalHours: '累计专注',
      hours: '小时',
      totalSessions: '专注次数',
      currentStreak: '连续天数',
      level: '等级',
      exp: '经验值',
      logout: '退出登录',
      logoutTitle: '退出登录',
      logoutContent: '确定要退出登录吗？',
      loggedOut: '已退出',
      deleteAccount: '注销账户',
      deleteAccountTitle: '注销账户',
      deleteAccountContent: '注销后将删除你的所有专注记录和个人数据，此操作不可撤销。确定要继续吗？',
      confirmDelete: '确认注销',
      deleteCompleteTitle: '注销完成',
      deleteCompleteContent: '你的所有数据已删除。',
      deleting: '注销中...',
      deleteFailed: '注销失败',
      deleteFailedRetry: '注销失败，请重试',
      logoutConfirm: '确定要退出登录吗？',
      deleteConfirm: '注销后将删除你的所有专注记录和个人数据，此操作不可撤销。确定要继续吗？',
      deleted: '已退出',
      accountDeleted: '你的所有数据已删除。',
      settings: '设置',
      settingsTitle: '设置',
      features: '功能',
      featuresTitle: '功能',
      experienceMode: '体验模式',
      oneClickFocus: '一键专注',
      vibration: '震动反馈',
      keepScreenOn: '屏幕常亮',
      soundEnabled: '点击音效',
      pauseReminder: '暂停提醒',
      myRecords: '专注记录',
      myMedals: '我的勋章',
      feedback: '反馈建议',
      contactSupport: '联系客服',
      about: '关于我们',
      changelog: '更新日志',
      aboutTitle: '关于 微专注',
      aboutContent: '版本 2.2.0\n\n一款结合极简美学与深度量化功能的个人专注时间管理工具。帮助你保持专注，提高效率。',
      language: '语言',
      languageSetting: 'Language / 语言',
      currentLanguage: '当前语言',
      version: '版本',
      privacyPolicy: '隐私政策',
      gotIt: '我知道了',
      versionInfo: '微专注 v2.2.0',
      coCrafted: 'Co-crafted by',
      uwne: 'UWNE',
      antigravity: 'Antigravity AI',
      date: '2026.02.22',
      // 新增翻译
      defaultNickname: '专注达人',
      needAgreePrivacy: '需要同意协议才能同步资料',
      uploadFailed: '上传失败',
      nameInvalid: '名称不合规',
      loggingIn: '登录中...',
      loginFailed: '登录失败',
      cloudFuncError: '云函数调用失败',
      networkError: '网络错误',
      pageJumpFailed: '页面跳转失败',
      loadStatsError: '加载统计失败',
      levelApprentice: '专注学徒',
      levelTraveler: '进阶行者',
      levelExpert: '专注专家',
      levelMaster: '时间大师',
      levelSupreme: '心流至尊',
      privacyAgree: '用户同意隐私协议',
      privacyReject: '用户拒绝隐私协议',
      langSwitchedEN: 'Language switched to English',
      langSwitchedZH: '语言已切换至中文',
      privacyContent: '本小程序收集您的微信昵称和头像用于展示在分享的专注图片上。专注记录数据存储在微信云，您可以随时在设置中注销账户删除所有数据。'
    },

    // 诊断页
    diagnostics: {
      modalTitle: '需要帮助？',
      modalContent: '如遇记录异常、无法加载或同步问题，请点击去诊断进行修复。',
      yes: '去诊断',
      commonCancel: '取消',
      commonConfirm: '确认',
      title: '诊断与反馈',
      desc: '如果您在使用中遇到问题，可以在此检查应用状态并尝试修复。',
      statusCheck: '系统状态检查',
      networkStatus: '网络连接',
      cloudStatus: '云端同步服务',
      storageStatus: '本地缓存占用',
      unsyncedData: '待同步记录',
      quickActions: '快捷操作',
      oneClickFix: '一键修复数据',
      oneClickFixDesc: '当遇到专注记录显示异常、无法加载数据或同步失败等疑难杂症时，请尝试此操作。它将重置本地缓存并重新从云端加载。',
      forceSync: '强制同步数据',
      forceSyncDesc: '合并云端与本地记录，确保双向数据一致。如果有记录丢失或不同步，请尝试此操作。',
      clearCacheHint: '手动清理缓存引导',
      clearCacheSteps: '如需彻底清理缓存，请前往：微信 -> 我 -> 设置 -> 通用 -> 存储空间 -> 清理缓存',
      submitFeedback: '提交体验反馈',
      feedbackHint: '通过微信官方页面反馈并自动附带日志，帮助我们改进。',
      contactSupport: '联系人工客服',
      supportHint: '请注意：客服团队仅有 1 人，消息回复可能不够及时，感谢您的理解与耐心等待。',
      fixConfirmTitle: '确认一键修复？',
      fixConfirmContent: '这将会清除应用本地的数据缓存（您的实际专注记录已保存在云端不会丢失），并重启应用以尝试恢复正常状态。',
      supportWarningTitle: '提示',
      supportWarningContent: '客服团队目前仅有开发者 1 人，消息回复可能不够及时，请见谅。',
      continue: '继续',
      fixSuccess: '修复成功',
      syncSuccess: '同步成功',
      startDiagnostics: '开始系统诊断',
      diagnosing: '诊断中...',
      syncPartialFail: '同步操作部分失败',
      fixInstruction: '本地缓存已被重置，为了彻底生效，点击确定将退出小程序。请手动重新打开以加载最新数据。',
      checking: '同步中...'
    },

    // 勋章
    medals: {
      title: '我的勋章',
      pageTitle: '成就',
      overviewLabel: '达成进度',
      wallButton: '勋章墙',
      recentActivity: '最近活动',
      earnedSection: '已获得勋章',
      lockedSection: '未获得勋章',
      unlockCondition: '解锁条件',
      firstFocus: '初次专注',
      firstFocusDesc: '完成第一次专注',
      deepFocus: '深度专注',
      deepFocusDesc: '单次专注超过45分钟',
      consistent: '持之以恒',
      consistentDesc: '专注14天每天至少完成一次专注',
      streak7: '连续7天',
      streak7Desc: '连续7天每天至少完成一次专注',
      flow: '心流状态',
      flowDesc: '单次专注时长超过2小时且无暂停',
      nightOwl: '夜猫子',
      nightOwlDesc: '深夜专注（22:00-2:00）',
      earlyBird: '早起鸟',
      earlyBirdDesc: '清晨专注（6:00-9:00）',
      master: '专注大师',
      masterDesc: '累计专注100小时',
      zen: '禅定',
      zenDesc: '使用时间隐藏模式10次',
      social: '分享达人',
      socialDesc: '分享专注成果3次',
      hundred: '百次专注',
      hundredDesc: '完成100次专注',
      focusMaster: '无干扰大师',
      focusMasterDesc: '连续3次专注会话无后台切换',
      locked: '未解锁',
      earned: '已获得',
      notUnlocked: '未解锁',
      unlocked: '已解锁',
      unknownCondition: '未知条件'
    },

    // 体验模式
    experienceMode: {
      title: '体验模式',
      extreme: '极致体验',
      balanced: '平衡模式',
      free: '自由定制',
      extremeDesc: '深色拟玻化 UI、文字呼吸发光、环境光漂移、双击切换打点 (Montserrat)',
      balancedDesc: '浅色拟玻化设计、Roboto 字库、原生低功耗进度',
      freeDesc: '组件显示开关、3种页面布局模板、实验性英文字体切换',
      selectMode: '实验性体验模式 (测试版)',
      changesTakeEffect: '更改将在下次专注时生效',
      uiOptions: '界面选项',
      showRing: '显示环形进度',
      showTime: '显示时间',
      showStatus: '显示状态',
      showLap: '显示Lap记录',
      showAudio: '显示音频控制',
      showHeader: '显示顶部标题',
      colorCustomization: '颜色自定义',
      layoutTemplate: '布局模板',
      switchedTo: '已切换到',
      colorUpdated: '颜色已更新',
      layoutUpdated: '布局已更新',
      fontUpdated: '字体已更新',
      systemFont: '默认字体',
      layoutCenter: '居中',
      layoutTop: '偏上',
      layoutMinimal: '极简',
      selectColor: '选择颜色',
      fontSelection: '字体选择 (仅支持英文字体)',
      modeExplanationTitle: '了解我们的体验哲学',
      extremePhil: '应用极深色系背景与高对比度文字样式。专注界面背景具备“环境光漂移”特效，支持通过双击空白区域快速切换打点记录的显示或隐藏状态。首页粒子算法已移除以优化性能。',
      balancedPhil: '系统预置平衡设计。采用静态环形进度方案，以实现极致的续航表现。默认集成 DejaVu Sans 库以优化英数字字符的展示质感，兼具通用性与流畅度。',
      freePhil: '开放 UI 组件可见性及 3 种页面布局模板。支持针对英文字符切换多种字库样式，【中文文本将保持系统原字体不变】以确保可读性。自定义色彩功能因架构兼容性暂时隐藏。'
    },

    // 错误与提示
    errors: {
      networkError: '网络错误',
      cloudSyncFailed: '云同步失败，将使用本地模式',
      offlineMode: '网络已断开，转为离线模式',
      networkRestored: '网络已恢复',
      uploadFailed: '上传失败',
      loadFailed: '加载失败',
      saveFailed: '保存失败',
      deleteFailed: '删除失败',
      operationFailed: '操作失败，请重试',
      authFailed: '授权失败',
      contentCheckFailed: '内容检测失败',
      playbackError: '音频播放出错'
    },

    // 分享页
    share: {
      template: {
        data: '数据卡',
        dataDesc: '详细统计',
        checkin: '打卡',
        checkinDesc: '成就感',
        quote: '金句',
        quoteDesc: '励志文案',
        brag: '炫耀',
        bragDesc: '荣誉展示'
      },
      options: {
        taskName: '任务名',
        pauseCount: '暂停次数',
        backgroundCount: '离开次数',
        quality: '专注质量',
        date: '日期',
        userInfo: '头像昵称'
      },
      actions: {
        saveToAlbum: '保存到相册',
        changeQuote: '换一句',
        selectStyle: '选择样式',
        showContent: '显示内容'
      },
      canvas: {
        minutesFocus: '分钟专注',
        paused: '暂停',
        left: '离开',
        checkinSuccess: '打卡成功',
        focusedFor: '专注了',
        minutes: '分钟',
        perfect: '完美',
        focused: '专注',
        effort: '努力',
        focusMaster: '专注达人',
        deepFocus: '分钟深度专注'
      }
    },

    // 暂停设置页
    pauseConfig: {
      title: '暂停提醒设置',
      enable: '启用暂停提醒',
      enableDesc: '暂停时定期提醒您回到专注',
      interval: '提醒间隔',
      intervalDesc: '每隔多久提醒一次',
      vibration: '震动反馈',
      vibrationDesc: '提醒时手机震动',
      tip: '保持专注是高效的关键，但也别忘了适度休息。'
    },

    // 配置页
    config: {
      taskSection: '专注内容',
      taskPlaceholder: '专注做点什么...',
      randomTask: '随机',
      timerModeSection: '计时模式',
      durationSection: '专注时长',
      customDuration: '自定义时长',
      startFocus: '开始专注',
      standardMode: '倒计时',
      hiddenMode: '不显示时间',
      pomodoroMode: '番茄钟',
      stopwatchMode: '正计时',
      hours: '小时',
      minutes: '分钟',
      presetTask: {
        reading: '阅读',
        writing: '写作',
        programming: '编程',
        thinking: '思考',
        exercise: '运动',
        meditation: '冥想',
        vocabulary: '背单词',
        drawing: '画画'
      }
    },

    // 周报页
    weeklyReport: {
      title: '我的周报',
      weeklyReport: '专注周报',
      focusMaster: '专注达人',
      efficientWeek: '高效专注的一周',
      thisWeekYouFocused: '本周你专注了',
      hours: '小时',
      increased: '增长',
      decreased: '减少',
      by: '了',
      dailyFocusDuration: '每日专注时长',
      dailyCheckIn: '每日打卡',
      achievementsThisWeek: '本周成就',
      noNewAchievements: '本周暂无新成就，继续加油！',
      selectPosterStyle: '选择海报样式',
      showAchievementBadge: '显示成就徽章',
      generatePoster: '生成海报',
      generating: '生成中...',
      generateFailed: '生成失败',
      savedToAlbum: '已保存到相册',
      saveFailed: '保存失败',
      flowMaster: '心流大师',
      focusPioneer: '专注先锋',
      persistent: '持之以恒',
      thisWeekOver20Hours: '本周专注超过20小时',
      thisWeekOver10Hours: '本周专注超过10小时',
      checkedInOver5Days: '本周打卡超过5天',
      minimal: '极简',
      gradient: '渐变',
      dark: '深色',
      warm: '暖色'
    },

    // 记录详情页
    recordDetail: {
      title: '专注详情',
      focusDuration: '专注时长 (分钟)',
      untitledFocus: '无标题专注',
      startTime: '开始时间',
      endTime: '结束时间',
      backgroundLeft: '切后台',
      times: '次',
      totalDuration: '总时长',
      pause: '暂停',
      pauseRecords: '暂停记录',
      total: '共',
      backgroundRecords: '切后台记录',
      lapRecords: '打点记录',
      noNote: '无备注',
      focus: '专注',
      rest: '休息',
      delete: '删除',
      longPressToDelete: '长按确认删除',
      shareRecord: '分享记录',
      confirmDelete: '删除这条记录？',
      deleteConfirmMsg: '这 {duration} 分钟的专注将被永久移除，无法恢复。',
      deleted: '已删除',
      renameFocus: '重命名专注',
      enterNewName: '输入新名称',
      nameCannotBeEmpty: '名称不能为空',
      safetyCheck: '安全检测中...',
      updated: '已更新',
      updateFailed: '更新失败',
      encourageNoBackground: ['全程无切后台，心流状态！', '太专注了，一次都没切出去', '深度专注，零干扰', '完美专注！屏幕没有离开过'],
      encourageNoPause: ['一气呵成，零暂停！', '全程无暂停，状态超棒', '心无旁骛，没有暂停', '不间断专注，厉害了！']
    },

    // 勋章墙页
    medalWall: {
      brandName: '微专注',
      title: '勋章墙',
      titleBadge: '专注探索者',
      wallTitle: '勋章墙',
      wallCount: '已获得 {count} 枚勋章',
      slogan: '持之以恒，专注致远',
      share: '分享',
      saveImage: '保存图片',
      shareToFriend: '分享给好友',
      useTopRightShare: '请使用右上角分享',
      generating: '生成中...',
      saving: '保存中...',
      saved: '已保存',
      needSavePermission: '需要保存权限',
      pleaseAllowSave: '请允许保存图片到相册',
      goAuthorize: '去授权',
      authorizeFailed: '授权失败',
      focusMaster: '专注达人',
      earnedMedalsCount: '已获得 {count} 枚勋章',
      microFocusSlogan: '微专注 · 专注每一刻',
      saveFailed: '保存失败',
      generateFailed: '生成图片失败',
      privacyNotConfigured: '隐私协议未配置',
      privacyDescription: '请在微信小程序后台"设置-用户隐私保护指引"中增加"保存图片到相册"的权限说明，并重新提交审核。',
      gotIt: '知道了',
      pleaseAllowSaveApp: '请允许应用保存图片到您的相册',
      medals: {
        first_focus: { name: '首次专注', condition: '完成首次专注' },
        deep_focus: { name: '深度专注', condition: '单次专注超过45分钟' },
        early_bird: { name: '早起鸟', condition: '早上6-9点专注' },
        focus_master: { name: '全神贯注', condition: '专注时零次切后台' },
        consistent: { name: '持之以恒', condition: '连续7天专注' },
        flow: { name: '心流状态', condition: '单次专注超过2小时' },
        master: { name: '专注大师', condition: '累计专注100小时' },
        streak7: { name: '7日连胜', condition: '连续7天每日专注' },
        hundred: { name: '专注百时', condition: '累计专注100小时' },
        night_owl: { name: '夜猫子', condition: '深夜22-2点专注' },
        zen: { name: '禅定模式', condition: '使用隐藏模式10次' },
        social: { name: '社交专注', condition: '分享记录3次' }
      }
    },

    // 颜色选择器页
    colorPicker: {
      title: '颜色选择',
      previewLabel: '预览效果',
      hue: '色相',
      saturation: '饱和度',
      lightness: '亮度',
      classicColors: '经典配色',
      applyColor: '应用颜色',
      applied: '已应用'
    },

    // 报告页
    report: {
      title: '报告',
      headerLabel: '专注周报',
      weekTitle: {
        keepGoing: '继续加油',
        superEfficient: '超级高效的一周',
        efficient: '高效专注的一周',
        steady: '稳步前进的一周'
      },
      summary: '本周你专注了',
      hours: '小时',
      improved: '比上周有所进步',
      dailyFocusDuration: '每日专注时长',
      goalAchievement: '目标达成情况',
      achievements: '获得的成就',
      shareReport: '分享周报',
      saveToAlbum: '保存图片到相册',
      shareToFriend: '分享给好友',
      pleaseUseTopRightShare: '请点击右上角菜单分享',
      generatingReport: '生成周报中...',
      savedToAlbum: '已保存到相册',
      needAlbumPermission: '需要相册权限',
      saveFailed: '保存失败',
      generateFailed: '生成图片失败',
      weeklyReportTitle: '我本周专注了 {count} 小时！',
      microFocusSlogan: '微专注 · {nickname}的专注周报',
      weekSummary: '本周专注时长'
    },
    onboarding: {
      act1Title: '外界的讯息太吵，',
      act1Sub: '我们需要片刻的宁静，专注我们要做的事儿',
      act2Title: '微专注（Ease Focus）',
      act2Sub: '微小，却专注',
      act3Title: '深呼吸……',
      act3Sub: '让我们进一步，设置',
      skip: '跳过',
      next: '下一步',
      prev: '上一步',
      start: '直接开始',
      continue: '继续',
      exitHint: '当然你有权利退出'
    }
  },

  en: {
    // Common
    common: {
      confirm: 'Confirm',
      cancel: 'Cancel',
      save: 'Save',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      loading: 'Loading...',
      uploading: 'Uploading...',
      success: 'Success',
      error: 'Error',
      warning: 'Warning',
      tip: 'Tip',
      yes: 'Yes',
      no: 'No',
      back: 'Back',
      next: 'Next',
      prev: 'Prev',
      done: 'Done',
      retry: 'Retry',
      skip: 'Skip',
      items: 'items',
      uploadSuccess: 'Upload Successful',
      uploadFailed: 'Upload Failed',
      pageOpenFailed: 'Cannot open detail page'
    },

    // Tab Bar
    tabBar: {
      focus: 'Focus',
      records: 'Achievements',
      stats: 'Stats',
      profile: 'Profile'
    },

    // Index
    index: {
      title: 'Ease Focus',
      countdown: 'Countdown',
      pomodoro: 'Pomodoro',
      stopwatch: 'Stopwatch',
      quickStart: 'Quick Start',
      continueSession: 'Continue focus on "{task}"',
      resumeFocus: 'Resume Focus',
      taskNamePlaceholder: 'Enter task name',
      minute: 'minute',
      hours: 'hours',
      recentTasks: 'Recent Tasks',
      noRecentTasks: 'No recent tasks',
      startFocus: 'Start Focus',
      discoverFeatures: 'Discover Features',
      syncSuccess: 'Sync Successful',
      syncAccountHint: 'Records linked to your WeChat · Private to you',
      syncNoticeTitle: 'About your focus records',
      syncNoticeContent: 'Every focus session is automatically saved to your WeChat account — no login required, no data lost.\n\nOnly you can access your records.',
      syncNoticeConfirm: 'Got it',
      quote: 'Too busy being awesome!'
    },

    // Focus
    focus: {
      running: 'Focusing',
      paused: 'Paused',
      pause: 'Pause',
      resume: 'Resume',
      longPressToStop: 'Long Press to Stop',
      giveUp: 'Give Up',
      cancel: 'Cancel',
      lap: 'Lap',
      minutes: 'minutes',
      seconds: 'seconds',
      reallyGiveUp: 'Abandon This Session?',
      giveUpDesc: 'This session will not be recorded if you leave.',
      giveUpElapsedLabel: "You've focused for",
      persist: 'Keep Going',
      cruelGiveUp: 'Abandon',
      keepGoingHint: "You'll go even further next time!",
      pauseDuration: 'Pause Duration',
      totalPauseDuration: 'Total Pause',
      focusComplete: 'Focus Complete',
      sessionComplete: 'Pomodoro #{session} done!',
      breakEnd: 'Break Over',
      readyNextSession: 'Ready for Pomodoro #{session}?',
      focusTimeTooShort: 'Focus less than 1 minute, not counted',
      focusSuccess: 'Focus Success',
      backgroundAway: 'You Left',
      continueFocus: 'Continue Focus',
      startBreak: 'Start Break',
      pauseReminderTitle: 'Pause Reminder',
      pauseReminderDesc: 'You have been paused for more than 5 minutes',
      backToFocus: 'Back to Focus',
      extremeModeHint: 'Double-tap blank space to record time',
      lapShown: 'Lap records shown',
      lapHidden: 'Lap records hidden',
      playing: 'Now playing',
      end: 'End',
      sessionTitle: 'Focus Session',
      unsafeTitle: 'Content contains sensitive words, please modify before saving',
      phaseComplete: 'Focus Complete',
      workDoneStartRest: 'Session finished, take a break?',
      startRest: 'Start Break',
      restComplete: 'Rest Complete',
      restDoneStartWork: 'Time to focus, ready for the next session?',
      redeem: 'Redeem this time',
      redeemDesc: 'Count as focus duration',
      breakTime: 'Break Time',
      onBreak: 'On Break...',
      focusing: 'Focusing...',
      addNote: 'Add Note',
      notePlaceholder: 'Enter what you want to record...',
      takeBreak: 'Take a break, come back soon',
      leftFor: 'You left for {seconds} seconds, focus has been paused',
      whiteNoise: 'White Noise',
      clickToStop: 'Click playing audio to stop',
      session: 'Session {session}',
      swipeBackAlert: 'Leaving will interrupt your focus timer. Are you sure?',
      // Anti-frustration: encouragement when focus duration is 0
      encourageZero: [
        'Even one minute of focus is a great start — try again.',
        'Every attempt counts. Next time, set a small goal first.',
        'Focus is a skill. Start with 5 minutes and build up.',
        "The hardest part is starting. You've got this — try again."
      ],
      dismissSheet: 'Got it',
      savedLocally: 'Record saved locally',
      // Countdown ends → seamless overtime transition
      overtimeTransition: 'Countdown done · Overtime mode active'
    },

    // Result
    result: {
      congrats: 'Awesome!',
      youDidIt: 'You completed a deep focus session',
      focusMinutes: 'Focus Minutes',
      expPoints: 'Exp Points',
      task: 'Task',
      generateShare: 'Generate Share Image',
      backHome: 'Back to Home',
      shareTitle: 'Share My Focus Achievement',
      needPermission: 'Need Album Permission',
      allowPhotoAccess: 'Please allow saving photos to album',
      goToSettings: 'Go to Settings',
      generating: 'Generating...',
      generateFailed: 'Generation failed',
      savedToAlbum: 'Saved to Album',
      needAlbumPermission: 'Need album permission',
      saveFailed: 'Save failed'
    },

    // Stats
    stats: {
      title: 'Statistics',
      todayFocus: 'Today Focus',
      weekFocus: 'Week Focus',
      monthFocus: 'Month Focus',
      totalFocus: 'Total Focus',
      focusTrend: 'Focus Trend',
      weekTrend: '7-Day Trend',
      focusDistribution: 'Focus Time Distribution',
      focusTime: 'Focus Time',
      noData: 'No Data',
      minutes: 'minutes',
      hours: 'hours',
      day: 'days',
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      defaultTask: 'Focus',
      loadFailed: 'Failed to load data',
      untitledTask: 'Untitled Task',
      today: 'Today',
      yesterday: 'Yesterday',
      weekReport: 'Weekly Report',
      weekReportDesc: 'View weekly deep analysis and growth trends',
      focusRecords: 'Focus Records',
      viewAll: 'View All',
      noMore: 'No more records',
      noChartDataHints: [
        'No sessions in the last 7 days. Go start one!',
        'Last 7 days are empty — focus once and watch this come alive.',
        'Nothing here yet for this week. Time to change that.'
      ],
      statsRecordsEnd: 'Showing latest 20 records',
      listEndHints: [
        'You\'ve reached the end. Every session here is a win.',
        'Bottom of the list — go start your next focus!',
        'That\'s all. (The floor is below this.)',
        'All caught up. You\'re doing great.',
        'All records loaded. Not bad at all.',
        'End of the list. You read fast.'
      ]
    },

    // Records
    records: {
      title: 'Focus Records',
      noRecords: 'No focus records',
      deleteConfirm: 'Delete this record?',
      viewDetails: 'View Details',
      delete: 'Delete',
      weekReport: 'Weekly Report',
      weeklyReport: 'View Weekly Report',
      weeklyReportDesc: 'Summarize your flow moments this week, share your achievements',
      generateReport: 'Generate Report',
      weekFocus: 'Week Focus',
      avgDuration: 'Avg Duration',
      totalHours: 'Total Hours',
      weekProgress: 'Week Progress',
      completedSessions: 'Completed',
      achieved: 'Achievements',
      loading: 'Loading...',
      today: 'Today',
      yesterday: 'Yesterday',
      notSynced: '⚠️ Not Synced',
      completed: 'Completed',
      incomplete: 'Incomplete',
      retryUpload: 'Tap to retry upload',
      minutes: 'min'
    },

    // Profile
    profile: {
      title: 'Profile',
      profile: 'Profile',
      loginHint: 'Login to sync data',
      oneClickLogin: 'One-Click Login',
      placeholderNickname: 'Tap to sync WeChat nickname',
      loginSuccess: 'Login Success',
      welcome: 'Welcome!',
      totalHours: 'Total Hours',
      hours: 'hours',
      totalSessions: 'Total Sessions',
      currentStreak: 'Current Streak',
      level: 'Level',
      exp: 'Exp',
      logout: 'Logout',
      logoutTitle: 'Logout',
      logoutContent: 'Are you sure you want to logout?',
      loggedOut: 'Logged Out',
      deleteAccount: 'Delete Account',
      deleteAccountTitle: 'Delete Account',
      deleteAccountContent: 'This will permanently delete all your focus records and personal data. This cannot be undone. Continue?',
      confirmDelete: 'Confirm Delete',
      deleteCompleteTitle: 'Account Deleted',
      deleteCompleteContent: 'All your data has been deleted.',
      deleting: 'Deleting...',
      deleteFailed: 'Delete Failed',
      deleteFailedRetry: 'Delete failed, please try again',
      logoutConfirm: 'Logout?',
      deleteConfirm: 'All data will be deleted permanently. Continue?',
      deleted: 'Logged Out',
      accountDeleted: 'All data deleted.',
      settings: 'Settings',
      settingsTitle: 'Settings',
      features: 'Features',
      featuresTitle: 'Features',
      experienceMode: 'Experience Mode',
      oneClickFocus: 'One-Click Focus',
      vibration: 'Vibration',
      keepScreenOn: 'Keep Screen On',
      soundEnabled: 'Sound Effects',
      pauseReminder: 'Pause Reminder',
      myRecords: 'My Records',
      myMedals: 'My Medals',
      feedback: 'Feedback',
      contactSupport: 'Contact Support',
      about: 'About',
      changelog: 'Changelog',
      aboutTitle: 'About Ease Focus',
      aboutContent: 'Version 2.2.0\n\nA minimalist focus timer with deep quantification features. Helps you stay focused and improve productivity.',
      language: 'Language',
      languageSetting: 'Language / 语言',
      currentLanguage: 'Current Language',
      version: 'Version',
      privacyPolicy: 'Privacy Policy',
      gotIt: 'Got It',
      versionInfo: 'Ease Focus v2.2.0',
      coCrafted: 'Co-crafted by',
      uwne: 'UWNE',
      antigravity: 'Antigravity AI',
      date: '2026.02.22',
      // New translations
      defaultNickname: 'Focus Master',
      needAgreePrivacy: 'Privacy agreement required to sync data',
      uploadFailed: 'Upload failed',
      nameInvalid: 'Name violates guidelines',
      loggingIn: 'Logging in...',
      loginFailed: 'Login failed',
      cloudFuncError: 'Cloud function call failed',
      networkError: 'Network error',
      pageJumpFailed: 'Page navigation failed',
      loadStatsError: 'Failed to load stats',
      levelApprentice: 'Focus Apprentice',
      levelTraveler: 'Advanced Traveler',
      levelExpert: 'Focus Expert',
      levelMaster: 'Time Master',
      levelSupreme: 'Flow Supreme',
      privacyAgree: 'User agreed to privacy policy',
      privacyReject: 'User rejected privacy policy',
      langSwitchedEN: 'Language switched to English',
      langSwitchedZH: 'Language switched to Chinese',
      privacyContent: 'This Mini Program collects your WeChat nickname and avatar for displaying on shared focus images. Focus records are stored in WeChat Cloud, and you can delete all data at any time in Settings.',
      // Medals translations
      notUnlocked: '未解锁',
      unlocked: '已解锁',
      firstFocus: 'First Focus',
      firstFocusDesc: 'Complete first focus session',
      deepFocus: 'Deep Focus',
      deepFocusDesc: 'Focus over 45 minutes',
      earlyBird: 'Early Bird',
      earlyBirdDesc: 'Focus between 6-9 AM',
      focusMaster: 'Focus Master',
      focusMasterDesc: 'Zero background switching during focus',
      consistent: 'Consistent',
      consistentDesc: 'Focus for 7 consecutive days',
      flow: 'Flow State',
      flowDesc: 'Focus over 2 hours',
      master: 'Time Master',
      masterDesc: 'Total 100 hours focused',
      streak7: '7-Day Streak',
      streak7Desc: 'Focus daily for 7 days in a row',
      hundred: '100 Hours',
      hundredDesc: 'Total 100 hours focused',
      nightOwl: 'Night Owl',
      nightOwlDesc: 'Focus between 10 PM - 2 AM',
      zen: 'Zen Mode',
      zenDesc: 'Use time-hiding mode 10 times',
      social: 'Social Sharer',
      socialDesc: 'Share focus records 3 times'
    },

    // Diagnostics
    diagnostics: {
      modalTitle: 'Need Help?',
      modalContent: 'Go to diagnostics if records are missing, failing to load, or not syncing.',
      yes: 'Go to Diagnostics',
      commonCancel: 'Cancel',
      commonConfirm: 'Confirm',
      title: 'Diagnosis & Feedback',
      desc: 'If you encounter issues, check the app status and attempt manual fixes here.',
      statusCheck: 'System Status Check',
      networkStatus: 'Network Connection',
      cloudStatus: 'Cloud Sync Service',
      storageStatus: 'Local Cache Usage',
      unsyncedData: 'Unsynced Data',
      quickActions: 'Quick Actions',
      oneClickFix: 'One-click Data Fix',
      oneClickFixDesc: 'Try this if you encounter missing records, loading failures, or sync errors. It resets the local cache and re-fetches data from the cloud.',
      forceSync: 'Force Sync Data',
      forceSyncDesc: 'Merge cloud and local records to ensure bidirectional consistency. Try this if data is missing.',
      clearCacheHint: 'Manual Cache Clearing Guide',
      clearCacheSteps: 'To clear cache: WeChat -> Me -> Settings -> General -> Storage -> Clear Cache',
      submitFeedback: 'Submit Feedback',
      feedbackHint: 'Submit feedback via WeChat with logs attached to help us improve.',
      contactSupport: 'Contact Support',
      supportHint: 'Note: Our support team is just 1 person. Responses may be delayed. Thank you for your patience.',
      fixConfirmTitle: 'Confirm One-click Fix?',
      fixConfirmContent: 'This will clear local cache (cloud data is safe) and restart the app to attempt recovery.',
      supportWarningTitle: 'Notice',
      supportWarningContent: 'Support is currently handled by only 1 developer. Responses may be delayed.',
      continue: 'Continue',
      checking: 'Checking...',
      fixSuccess: 'Fix Successful',
      syncSuccess: 'Sync Successful',
      startDiagnostics: 'Start System Diagnostics',
      diagnosing: 'Diagnosing...',
      syncPartialFail: 'Partial sync failure',
      fixInstruction: 'Local cache reset. The app will now exit to apply changes. Please reopen manually to load fresh data.'
    },

    // Medals
    medals: {
      title: 'My Medals',
      pageTitle: 'Achievements',
      overviewLabel: 'Progress',
      wallButton: 'Medal Wall',
      recentActivity: 'Recent Activity',
      earnedSection: 'Earned Medals',
      lockedSection: 'Locked Medals',
      unlockCondition: 'Unlock Condition',
      firstFocus: 'First Focus',
      firstFocusDesc: 'Complete first focus session',
      deepFocus: 'Deep Focus',
      deepFocusDesc: 'Focus over 45 minutes',
      consistent: 'Consistent',
      consistentDesc: 'Focus for 14 consecutive days, at least once per day',
      streak7: '7-Day Streak',
      streak7Desc: 'Focus daily for 7 days in a row',
      flow: 'Flow State',
      flowDesc: 'Focus over 2 hours without pause',
      master: 'Time Master',
      masterDesc: 'Total 100 hours focused',
      hundred: '100 Hours',
      hundredDesc: 'Complete 100 focus sessions',
      nightOwl: 'Night Owl',
      nightOwlDesc: 'Focus between 10 PM - 2 AM',
      earlyBird: 'Early Bird',
      earlyBirdDesc: 'Focus between 6-9 AM',
      zen: 'Zen Mode',
      zenDesc: 'Use time-hiding mode 10 times',
      social: 'Social Sharer',
      socialDesc: 'Share focus records 3 times',
      focusMaster: 'Focus Master',
      focusMasterDesc: 'Zero background switching during 3 consecutive focus sessions',
      notUnlocked: 'Not Unlocked',
      unlocked: 'Unlocked',
      unknownCondition: 'Unknown condition'
    },

    // Experience Mode
    experienceMode: {
      title: 'Experience Mode',
      extreme: 'Extreme Experience',
      balanced: 'Balanced Mode',
      free: 'Free Customization',
      extremeDesc: 'Dark glassmorphism, glowing text, ambient glow, double-tap for lap (Montserrat)',
      balancedDesc: 'Light glassmorphism, Roboto font, low-power static ring',
      freeDesc: 'UI component toggles, 3 layout templates, custom EN fonts',
      selectMode: 'Experimental Modes (Beta)',
      changesTakeEffect: 'Changes will take effect next focus',
      uiOptions: 'UI Options',
      showRing: 'Show Progress Ring',
      showTime: 'Show Time',
      showStatus: 'Show Status',
      showLap: 'Show Lap Records',
      showAudio: 'Show Audio Controls',
      showHeader: 'Show Task Title',
      colorCustomization: 'Color Customization',
      layoutTemplate: 'Layout Template',
      layoutCenter: 'Center',
      layoutTop: 'Top',
      layoutMinimal: 'Minimal',
      systemFont: 'System Font',
      colorUpdated: 'Color updated',
      layoutUpdated: 'Layout updated',
      fontUpdated: 'Font updated',
      switchedTo: 'Switched to ',
      selectColor: 'Select Color',
      fontSelection: 'Font Selection (English letters/numbers only)',
      modeExplanationTitle: 'Understand Our Experience Philosophy',
      extremePhil: 'Deep dark background with high-contrast styles. Features "Ambient Light Drift" and double-tap toggle for lap records. Homepage particle algorithm removed for performance.',
      balancedPhil: 'Built-in balanced design. Uses static circular progress for maximum battery efficiency. Bundled with DejaVu Sans for premium English character rendering.',
      freePhil: 'Toggle UI components and 3 layout templates. Supports switching multiple English fonts. 【Chinese text remains system default】 for readability. Custom color is hidden for compatibility.'
    },

    // Errors
    errors: {
      networkError: 'Network Error',
      cloudSyncFailed: 'Cloud sync failed, using local mode',
      offlineMode: 'Network disconnected, switched to offline mode',
      networkRestored: 'Network restored',
      uploadFailed: 'Upload Failed',
      loadFailed: 'Load Failed',
      saveFailed: 'Save Failed',
      deleteFailed: 'Delete Failed',
      operationFailed: 'Operation failed, please retry',
      authFailed: 'Authorization Failed',
      contentCheckFailed: 'Content check failed',
      playbackError: 'Audio playback error'
    },

    // Share
    share: {
      template: {
        data: 'Data Card',
        dataDesc: 'Detailed Stats',
        checkin: 'Check-in',
        checkinDesc: 'Sense of Achievement',
        quote: 'Quote',
        quoteDesc: 'Inspirational',
        brag: 'Brag',
        bragDesc: 'Honor Display'
      },
      options: {
        taskName: 'Task Name',
        pauseCount: 'Pause Count',
        backgroundCount: 'Background Count',
        quality: 'Focus Quality',
        date: 'Date',
        userInfo: 'Avatar & Name'
      },
      actions: {
        saveToAlbum: 'Save to Album',
        changeQuote: 'Change Quote',
        selectStyle: 'Select Style',
        showContent: 'Show Content'
      },
      canvas: {
        minutesFocus: 'minutes focused',
        paused: 'Paused',
        left: 'Left',
        checkinSuccess: 'Check-in Success',
        focusedFor: 'Focused for',
        minutes: 'minutes',
        perfect: 'Perfect',
        focused: 'Focused',
        effort: 'Effort',
        focusMaster: 'Focus Master',
        deepFocus: 'minutes deep focus'
      }
    },

    // Pause Config
    pauseConfig: {
      title: 'Pause Reminder Settings',
      enable: 'Enable Pause Reminder',
      enableDesc: 'Remind you to return to focus when paused',
      interval: 'Reminder Interval',
      intervalDesc: 'How often to remind',
      vibration: 'Vibration Feedback',
      vibrationDesc: 'Phone vibrates when reminding',
      tip: 'Staying focused is key to efficiency, but don\'t forget to take breaks.'
    },

    // Config
    config: {
      taskSection: 'Focus Content',
      taskPlaceholder: 'What are you focusing on...',
      randomTask: 'Random',
      timerModeSection: 'Timer Mode',
      durationSection: 'Focus Duration',
      customDuration: 'Custom Duration',
      startFocus: 'Start Focus',
      standardMode: 'Countdown',
      hiddenMode: 'Hidden Time',
      pomodoroMode: 'Pomodoro',
      stopwatchMode: 'Stopwatch',
      hours: 'hours',
      minutes: 'minutes',
      presetTask: {
        reading: 'Reading',
        writing: 'Writing',
        programming: 'Programming',
        thinking: 'Thinking',
        exercise: 'Exercise',
        meditation: 'Meditation',
        vocabulary: 'Vocabulary',
        drawing: 'Drawing'
      }
    },

    // Weekly Report
    weeklyReport: {
      title: 'Weekly Report',
      weeklyReport: 'Weekly Report',
      focusMaster: 'Focus Master',
      efficientWeek: 'Efficient Focus Week',
      thisWeekYouFocused: 'This week you focused',
      hours: 'hours',
      increased: 'increased',
      decreased: 'decreased',
      by: 'by',
      dailyFocusDuration: 'Daily Focus Duration',
      dailyCheckIn: 'Daily Check-in',
      achievementsThisWeek: 'Achievements This Week',
      noNewAchievements: 'No new achievements this week, keep going!',
      selectPosterStyle: 'Select Poster Style',
      showAchievementBadge: 'Show Achievement Badge',
      generatePoster: 'Generate Poster',
      generating: 'Generating...',
      generateFailed: 'Generation failed',
      savedToAlbum: 'Saved to Album',
      saveFailed: 'Save failed',
      flowMaster: 'Flow Master',
      focusPioneer: 'Focus Pioneer',
      persistent: 'Persistent',
      thisWeekOver20Hours: 'Focused over 20 hours this week',
      thisWeekOver10Hours: 'Focused over 10 hours this week',
      checkedInOver5Days: 'Checked in over 5 days this week',
      minimal: 'Minimal',
      gradient: 'Gradient',
      dark: 'Dark',
      warm: 'Warm'
    },

    // Record Detail
    recordDetail: {
      title: 'Focus Detail',
      focusDuration: 'Focus Duration (min)',
      untitledFocus: 'Untitled Focus',
      startTime: 'Start Time',
      endTime: 'End Time',
      backgroundLeft: 'Background',
      times: 'times',
      totalDuration: 'Total Duration',
      pause: 'Pause',
      pauseRecords: 'Pause Records',
      total: 'Total',
      backgroundRecords: 'Background Records',
      lapRecords: 'Lap Records',
      noNote: 'No note',
      focus: 'Focus',
      rest: 'Rest',
      delete: 'Delete',
      longPressToDelete: 'Hold to Delete',
      shareRecord: 'Share Record',
      confirmDelete: 'Delete this record?',
      deleteConfirmMsg: 'This {duration}-minute session will be permanently removed and cannot be recovered.',
      deleted: 'Deleted',
      renameFocus: 'Rename Focus',
      enterNewName: 'Enter new name',
      nameCannotBeEmpty: 'Name cannot be empty',
      safetyCheck: 'Checking safety...',
      updated: 'Updated',
      updateFailed: 'Update failed',
      encourageNoBackground: ['No app-switching — pure flow state!', 'Stayed fully in the app the whole time', 'Zero distractions, deep focus', 'Perfect session — screen never left!'],
      encourageNoPause: ['No pauses — nailed it!', 'Uninterrupted from start to finish', 'Zero pauses, maximum focus', 'Straight through — impressive!']
    },

    // Medal Wall
    medalWall: {
      brandName: 'EASE FOCUS',
      title: 'Medal Wall',
      titleBadge: 'Focus Explorer',
      wallTitle: 'Medal Wall',
      wallCount: 'Earned {count} medals',
      slogan: 'Persistent, Focus Far',
      share: 'Share',
      saveImage: 'Save Image',
      shareToFriend: 'Share to Friend',
      useTopRightShare: 'Please use top right share',
      generating: 'Generating...',
      saving: 'Saving...',
      saved: 'Saved',
      needSavePermission: 'Need save permission',
      pleaseAllowSave: 'Please allow saving to album',
      goAuthorize: 'Authorize',
      authorizeFailed: 'Authorization failed',
      focusMaster: 'Focus Master',
      earnedMedalsCount: 'Earned {count} medals',
      microFocusSlogan: 'Ease Focus · Focus Every Moment',
      saveFailed: 'Save failed',
      generateFailed: 'Generate failed',
      privacyNotConfigured: 'Privacy not configured',
      privacyDescription: 'Please add "Save to Album" permission in Mini Program backend settings and resubmit for review.',
      gotIt: 'Got it',
      pleaseAllowSaveApp: 'Please allow the app to save images to your album',
      medals: {
        first_focus: { name: 'First Focus', condition: 'Complete first focus' },
        deep_focus: { name: 'Deep Focus', condition: 'Focus over 45 minutes' },
        early_bird: { name: 'Early Bird', condition: 'Focus between 6-9 AM' },
        focus_master: { name: 'Focus Master', condition: 'Zero background switching' },
        consistent: { name: 'Consistent', condition: '7 consecutive days' },
        flow: { name: 'Flow State', condition: 'Focus over 2 hours' },
        master: { name: 'Time Master', condition: '100 hours total' },
        streak7: { name: '7-Day Streak', condition: '7 days daily focus' },
        hundred: { name: '100 Hours', condition: '100 hours total' },
        night_owl: { name: 'Night Owl', condition: 'Focus between 10 PM - 2 AM' },
        zen: { name: 'Zen Mode', condition: 'Use hidden mode 10 times' },
        social: { name: 'Social Focus', condition: 'Share records 3 times' }
      }
    },

    // Color Picker
    colorPicker: {
      title: 'Color Picker',
      previewLabel: 'Preview',
      hue: 'Hue',
      saturation: 'Saturation',
      lightness: 'Lightness',
      classicColors: 'Classic Colors',
      applyColor: 'Apply Color',
      applied: 'Applied'
    },

    // Report
    report: {
      title: 'Report',
      headerLabel: 'Weekly Report',
      weekTitle: {
        keepGoing: 'Keep Going',
        superEfficient: 'Super Efficient Week',
        efficient: 'Efficient Focus Week',
        steady: 'Steady Progress Week'
      },
      summary: 'This week you focused for',
      hours: 'hours',
      improved: 'improved from last week',
      dailyFocusDuration: 'Daily Focus Duration',
      goalAchievement: 'Goal Achievement',
      achievements: 'Achievements Earned',
      shareReport: 'Share Report',
      saveToAlbum: 'Save to Album',
      shareToFriend: 'Share to Friend',
      pleaseUseTopRightShare: 'Please use top right menu to share',
      generatingReport: 'Generating report...',
      savedToAlbum: 'Saved to Album',
      needAlbumPermission: 'Need album permission',
      saveFailed: 'Save failed',
      generateFailed: 'Generate failed',
      weeklyReportTitle: 'I focused {count} hours this week!',
      microFocusSlogan: 'Ease Focus · {nickname}\'s Weekly Report',
      weekSummary: 'Weekly focus duration'
    },
    onboarding: {
      act1Title: 'The world outside is too loud,',
      act1Sub: 'we need a moment of silence to focus on what truly matters',
      act2Title: 'Ease Focus',
      act2Sub: 'Small steps, deep focus.',
      act3Title: 'Take a deep breath…',
      act3Sub: "Let's set things up",
      skip: 'Skip',
      next: 'Next',
      prev: 'Back',
      start: 'Start Now',
      continue: 'Continue',
      exitHint: "You're free to leave"
    }
  }
};

class I18n {
  constructor() {
    this.currentLang = wx.getStorageSync('language') || 'zh';
    this.translations = translations;
  }

  // 设置语言
  setLanguage(lang) {
    if (lang !== 'zh' && lang !== 'en') {
      console.warn(`Unsupported language: ${lang}, falling back to zh`);
      lang = 'zh';
    }
    const oldLang = this.currentLang;
    this.currentLang = lang;
    wx.setStorageSync('language', lang);

    // 发布语言变更事件
    const app = getApp();
    if (app && app.globalData && app.globalData.globalEventBus) {
      app.globalData.globalEventBus.emit('languageChanged', { oldLang, newLang: lang });
    }

    return this;
  }

  // 获取当前语言
  getCurrentLanguage() {
    return this.currentLang;
  }

  // 翻译函数
  t(key, replacements = {}) {
    const keys = key.split('.');
    let value = this.translations[this.currentLang];

    for (let k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // 如果找不到翻译，回退到中文
        value = this.translations.zh;
        for (let fallbackKey of keys) {
          if (value && typeof value === 'object' && fallbackKey in value) {
            value = value[fallbackKey];
          } else {
            console.warn(`Translation key not found: ${key}`);
            return key; // 返回key本身作为最后手段
          }
        }
        break;
      }
    }

    // 如果是字符串，处理占位符替换
    if (typeof value === 'string') {
      return this._replacePlaceholders(value, replacements);
    }

    return value;
  }

  // 处理占位符替换，例如：{name} -> 实际值
  _replacePlaceholders(text, replacements) {
    return text.replace(/\{([^}]+)\}/g, (match, key) => {
      return replacements[key] !== undefined ? replacements[key] : match;
    });
  }

  // 批量翻译对象中的所有值
  translateObject(obj, prefix = '') {
    const translated = {};
    for (let key in obj) {
      const translationKey = prefix ? `${prefix}.${key}` : key;
      const translation = this.t(translationKey);
      if (translation !== translationKey) { // 如果找到了翻译
        translated[key] = translation;
      } else {
        translated[key] = obj[key]; // 保持原值
      }
    }
    return translated;
  }
}

// 创建全局单例
const i18n = new I18n();

// 导出
module.exports = {
  i18n,
  translations
};