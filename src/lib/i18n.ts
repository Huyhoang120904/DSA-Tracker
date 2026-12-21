import {
  DeepReadingKind,
  Difficulty,
  Language,
  ResourceCategory,
  StudyExerciseType,
  TrackId,
} from '@/data/types';

export interface UICopy {
  nav: {
    today: string;
    dashboard: string;
    schedule: string;
    reviews: string;
    course: string;
    resources: string;
    settings: string;
    mastery: string;
    theoryShort: string;
    practiceShort: string;
    openMenu: string;
    closeMenu: string;
    weekLabel: (w: number, total?: number) => string;
    startLabel: string;
    changeStartTitle: string;
    skipToday: string;
    todaySkipped: string;
    skipTodayTitle: (iso: string) => string;
    attemptedTitle: string;
    switchToLight: string;
    switchToDark: string;
    switchLangAria: string;
    primaryNavAria: string;
    mobileNavAria: string;
    quickNavAria: string;
    mobileDrawerDesc: string;
    shortDashboard: string;
    shortRoadmap: string;
    shortCourse: string;
    shortSchedule: string;
    shortReviews: string;
    shortResources: string;
    shortSettings: string;
  };
  badges: {
    difficulty: Record<Difficulty, string>;
    mastered: string;
    review3d: string;
    redo37d: string;
    unrated: string;
    mock: string;
  };
  timetable: {
    ariaLabel: string;
    title: string;
    shifted: (n: number) => string;
    legendMastered: string;
    legendPlus3: string;
    legendRedo: string;
    legendWeekend: string;
    weekPrefix: string;
    prevWeekAria: string;
    nextWeekAria: string;
    expand12Weeks: string;
    collapse12Weeks: string;
    expandAllWeeks: (n: number) => string;
    collapseAllWeeks: (n: number) => string;
    theoryDoneTag: string;
    theoryUnreadTag: string;
    weekProgress: (done: number, total: number) => string;
    weekendTagSat: string;
    weekendTagSun: string;
  };
  stepper: {
    ariaLabel: string;
    step1Title: (w: number) => string;
    step1Meta: (m: number) => string;
    step1DoneMeta: string;
    step2Title: string;
    step2Meta: (done: number, total: number) => string;
    reviewTheoryPrompt: (w: number) => string;
    reviewTheoryBtn: string;
  };
  theory: {
    readMinutes: (m: number) => string;
    markRead: string;
    markedRead: string;
    openMindmap: string;
    mentalModelTitle: string;
    analogyLabel: string;
    diagramTitle: string;
    signalsTitle: string;
    colSignal: string;
    colPattern: string;
    colComplexity: string;
    templateTitle: string;
    dryRunTitle: string;
    dryRunInput: string;
    dryRunOutput: string;
    pitfallsTitle: string;
    proceedCta: (n: number) => string;
    proceedCtaWeek: (w: number) => string;
    alreadyReadHint: string;
    prevWeek: string;
    nextWeek: string;
    prerequisitesLabel: string;
    navMentalModel: string;
    navDeepDive: string;
    navQuotes: string;
    navPatterns: string;
    navQuiz: string;
    navResources: string;
    deepDiveTitle: string;
    keyInsightLabel: string;
    colOperation: string;
    colAverage: string;
    colWorst: string;
    colNote: string;
    quotesTitle: string;
    quotesSubtitle: string;
    quoteApplyLabel: string;
    readOriginalArticle: string;
    quizTitle: string;
    quizSubtitle: string;
    revealAnswer: string;
    hideAnswer: string;
    resourcesTitle: string;
    resourcesSubtitle: string;
    openAllResources: (n: number) => string;
  };
  mindmap: {
    viewDiagram: string;
    viewList: string;
    viewListPhases: (n: number) => string;
    legendTheoryDone: string;
    legendInProgress: string;
    legendMastered: string;
    legendPrereq: string;
    inspectorPrereqs: string;
    inspectorNoPrereqs: string;
    inspectorUnlocks: string;
    inspectorFinalNode: string;
    inspectorFocusPatterns: string;
    inspectorTheoryStatus: string;
    inspectorPracticeStatus: string;
    inspectorReadTheory: (w: number) => string;
    inspectorStartPractice: (w: number) => string;
    diagramHint: string;
    diagramAria: string;
  diagramAriaFor: (brand: string, weeks: number) => string;
    phaseLabel: (id: number) => string;
  };
  timer: {
    ariaLabel: string;
    title: (m: number) => string;
    focusing: string;
    paused: string;
    timeUp: string;
    ready: string;
    desc20: string;
    desc35: string;
    start: string;
    pause: string;
    resume: string;
    resetAria: string;
    logged: (m: number) => string;
    reachedBanner: (m: number) => string;
    openHint: string;
  };
  workbench: {
    openLeetCode: string;
    pythonTools: string;
    tabHint: string;
    tabEdges: (checked: number, total: number) => string;
    tabTemplate: string;
    tabDocs: (n: number) => string;
    hintPrompt: string;
    revealHint: string;
    hideHint: string;
    edgesPrompt: string;
    copy: string;
    copied: string;
    rateHeading: string;
    nextReview: (d: string) => string;
    clearedQueue: string;
    greenTitle: string;
    greenSub: string;
    yellowTitle: string;
    yellowSub: string;
    redTitle: string;
    redSub: string;
    triggerLabel: string;
    triggerPlaceholder: string;
    savedLocally: string;
    notesLabel: string;
    notesPlaceholder: string;
    timePrefix: string;
    spacePrefix: string;
  };
  today: {
    todayBadge: string;
    dayOf: (d: number, total?: number) => string;
    weekPrefix: (w: number) => string;
    jumpToToday: string;
    prevDayAria: string;
    nextDayAria: string;
    dueBanner: (n: number) => string;
    openReviewQueue: string;
    satQueueBtn: (n: number) => string;
    coreCsHeading: (cat: string) => string;
    done: string;
    markDone: string;
    practicePrompt: string;
    talkAloudTitle: string;
    talkAloudSteps: string[];
  };
  dashboard: {
    title: string;
    subtitle: string;
    nextActionTitle: string;
    nextReviewTitle: (n: number) => string;
    nextReviewDesc: string;
    nextReviewBtn: string;
    nextTheoryTitle: (w: number, name: string) => string;
    nextTheoryDesc: string;
    nextTheoryBtn: string;
    nextPracticeTitle: (d: number, rem: number, total?: number) => string;
    nextPracticeDesc: string;
    nextPracticeBtn: string;
    nextDoneTitle: string;
    nextDoneDesc: string;
    nextDoneBtn: string;
    paceCourseDay: (d: number, total: number) => string;
    paceProjectedEnd: (date: string) => string;
    paceShifted: (n: number) => string;
    metricPractice: string;
    metricTheory: string;
    metricCoreCs: string;
    metricStudyTime: string;
    minutesUnit: (m: number) => string;
    phasesTitle: string;
    phasesSubtitle: string;
    openMindmapBtn: string;
    openTheoryAria: (w: number) => string;
    openPracticeAria: (w: number) => string;
    masteryMixTitle: string;
    legendMastered: string;
    legendYellow: string;
    legendRed: string;
    legendUnstarted: string;
    difficultyHeading: string;
    attentionTitle: string;
    attentionEmptyTitle: string;
    attentionEmptyDesc: string;
    attentionActionBtn: string;
    viewAllReviewsBtn: string;
    activityTitle: string;
    streakLabel: (d: number) => string;
    activeDaysLabel: (d: number) => string;
    activityEmptyHint: string;
    activityCountAria: (date: string, n: number) => string;
    charts: {
      paceTitle: string;
      tabBurnUp: string;
      tabColumns: string;
      legendPlanned: string;
      legendAttempted: string;
      legendMastered: string;
      burnUpHint: string;
      columnsHint: string;
      radarTitle: string;
      radarSubtitle: string;
      radarReadiness: string;
      radarMastery: string;
      radarAxisDetail: (mastered: number, total: number, tDone: number, tTotal: number) => string;
      donutCenterLabel: string;
      weekTooltip: (w: number, planned: number, attempted: number, mastered: number) => string;
      activityAxisUnit: string;
    };
  };
  schedule: {
    title: string;
    shiftedSuffix: (n: number) => string;
    timelineBtn: string;
    calendarBtn: string;
    searchPlaceholder: string;
    searchAria: string;
    allWeeks: string;
    weekOption: (w: number, title: string) => string;
    allDiff: string;
    allRatings: string;
    ratingNone: string;
    ratingGreen: string;
    ratingYellow: string;
    ratingRed: string;
    emptyTitle: string;
    emptyDesc: string;
    clearFilters: string;
    masteredCount: (done: number, total: number) => string;
    colDate: string;
    colSlot: string;
    colProblem: string;
    colDiff: string;
    colPattern: string;
    colStatus: string;
    colAction: string;
    slotSat: string;
    slotSun: string;
    triggerPrefix: string;
    openBtn: string;
    prevMonthAria: string;
    nextMonthAria: string;
    startMonthBtn: string;
    dayOff: string;
    dueSuffix: (n: number) => string;
    markedOffDesc: string;
    weekSlotDesc: (w: number, slot: string) => string;
    outsideDesc: string;
    unskipDay: string;
    markDayOff: string;
    studyNow: string;
    shiftedHelp: string;
    outsideHelp: string;
  };
  reviews: {
    title: string;
    subtitle: string;
    statDue: string;
    statSat: string;
    statUpcoming: string;
    statMastered: string;
    tabDue: (n: number) => string;
    tabSat: (n: number) => string;
    tabUpcoming: (n: number) => string;
    tabMastered: (n: number) => string;
    dueLabel: (d: string, days: number | null) => string;
    reviewCount: (n: number) => string;
    peekTrigger: string;
    hideTriggerAria: string;
    btnGreen: string;
    btnPlus3: string;
    btnRedo: string;
    btnPractice: string;
    emptyDueTitle: string;
    emptyDueDesc: string;
    emptySatTitle: string;
    emptySatDesc: string;
    emptyUpTitle: string;
    emptyUpDesc: string;
    emptyMastTitle: string;
    emptyMastDesc: string;
  };
  course: {
    title: string;
    subtitle: string;
    tabMindmap: string;
    tabTheory: string;
    tabWeeks: string;
    tabPython: string;
    tried: (n: number) => string;
    openBtn: string;
    bigOTitle: string;
    colConstraint: string;
    colComplexity: string;
    colPatterns: string;
  };
  resources: {
    title: string;
    subtitle: (n: number) => string;
    searchPlaceholder: string;
    searchAria: string;
    allTopics: string;
    topicAria: string;
    savedBtn: (n: number) => string;
    categoryLabels: Record<'All' | ResourceCategory, string>;
    emptyTitle: string;
    emptyDesc: string;
    resetFilters: string;
    openLink: string;
    saveAria: (t: string) => string;
    unsaveAria: (t: string) => string;
  };
  settings: {
    title: string;
    subtitle: string;
    dateSectionTitle: string;
    startDateLabel: string;
    projectedEnd: string;
    courseDaysNote: string;
    weekdayTimeLabel: string;
    weekendTimeLabel: string;
    skippedHeading: string;
    customSkipAria: string;
    skipDateBtn: string;
    noSkipped: string;
    removeSkipAria: (d: string) => string;
    exportSectionTitle: string;
    exportDesc: (start: string) => string;
    expMdTitle: string;
    expMdSub: string;
    expIcsTitle: string;
    expIcsSub: string;
    expCsvTitle: string;
    expCsvSub: string;
    expJsonTitle: string;
    expJsonSub: string;
    restoreBtn: string;
    previewMd: string;
    hideMd: string;
    dangerTitle: string;
    dangerDesc: string;
    resetBtn: string;
    dialogTitle: string;
    dialogDesc: string;
    cancel: string;
    confirmReset: string;
  };
  toasts: {
    skippedToday: (iso: string) => string;
    alreadySkipped: (iso: string) => string;
    ratedGreen: string;
    ratedYellow: string;
    ratedRed: string;
    theoryMarkedDone: (w: number) => string;
    reviewUpdated: (label: string) => string;
    restoredDate: (iso: string) => string;
    markedOffDate: (iso: string) => string;
    startChanged: (iso: string) => string;
    presetApplied: (label: string) => string;
    presetRemoved: (label: string) => string;
    customSkipped: (iso: string) => string;
    expMd: string;
    expIcs: string;
    expCsv: string;
    expJson: string;
    restoredBackup: string;
    restoredBackupFile: (name: string) => string;
    resetDone: string;
  };
  foundations: {
    tabLabel: string;
    bannerTitle: string;
    bannerDesc: (done: number, total: number) => string;
    bannerCta: string;
    progressLabel: (done: number, total: number) => string;
    readMinutes: (m: number) => string;
    whyItMatters: string;
    coreConcepts: string;
    rulesOfThumb: string;
    comparisonTitle: string;
    codeExamplesTitle: string;
    pitfallsTitle: string;
    quickCheckTitle: string;
    quickCheckSubtitle: string;
    relatedResources: string;
    markUnderstood: string;
    understood: string;
    markAllDone: string;
    allDoneBadge: string;
    readyWeek1Cta: string;
    prevTopic: string;
    nextTopic: string;
    emptyTitle: string;
    totalTimeLabel: (count: number, totalMin: number) => string;
    deepReadingsTitle: string;
    deepReadingsSubtitle: string;
    deepReadingKinds: Record<DeepReadingKind, string>;
    deepReadingLevels: Record<'core' | 'deep' | 'reference', string>;
    deepReadingSectionLabel: string;
    openExternal: string;
    tocTitle: string;
    backToTop: string;
    jumpNavAria: string;
    jump: {
      concepts: string;
      comparison: string;
      examples: string;
      pitfalls: string;
      quickCheck: string;
      deepReadings: string;
      resources: string;
    };
  };
  auth: {
    title: string;
    subtitle: string;
    keyLabel: string;
    keyPlaceholder: string;
    submit: string;
    verifying: string;
    showKeyAria: string;
    hideKeyAria: string;
    invalidError: string;
    emptyError: string;
    notConfiguredError: string;
    networkError: string;
    checkingSession: string;
    lockButton: string;
    lockButtonTitle: string;
    lockedToast: string;
    sessionHint: string;
  };
  roadmapBoard: {
    navLabel: string;
    pageTitle: string;
    pageSubtitle: string;
    canvas: {
      ariaLabel: (brand: string) => string;
      zoomIn: string;
      zoomOut: string;
      fitToScreen: string;
      resetView: string;
      zoomPercent: (pct: number) => string;
      panHint: string;
      controlsAriaLabel: string;
      prereqLabel: string;
      unlocksLabel: string;
      nodeAriaLabel: (
        week: number,
        title: string,
        mastered: number,
        total: number,
        statusLabel: string,
      ) => string;
    };
    status: {
      mastered: string;
      inProgress: string;
      needsReview: string;
      untouched: string;
      theoryDone: string;
      theoryUnread: string;
    };
    drawer: {
      close: string;
      itemsCount: (shown: number, total: number) => string;
      masteryMixLabel: string;
      ratingLabel: string;
      typeOrDifficultyLabel: string;
      openInToday: string;
      startWeekPractice: (week: number) => string;
      openWeekTheory: (week: number) => string;
      prerequisitesHeading: string;
      noPrerequisites: string;
      unlocksHeading: string;
      finalNode: string;
      emptyFilterTitle: string;
      emptyFilterDesc: string;
      resetFilters: string;
      activeFilterBadge: (label: string) => string;
      itemsHeading: string;
    };
    stats: {
      title: string;
      ringAriaLabel: (label: string, value: number, total: number, pct: number) => string;
      ringMasteredLabel: string;
      ringMasteredDef: string;
      ringAttemptedLabel: string;
      ringAttemptedDef: string;
      breakdownTitle: string;
      breakdownFilterHint: string;
      breakdownActiveAria: (label: string) => string;
      breakdownLabels: {
        difficulty: Record<Difficulty, string>;
        exerciseType: Record<StudyExerciseType, string>;
        fallbackOther: string;
      };
      breakdownDimensions: {
        difficulty: string;
        exerciseType: string;
        kind: string;
      };
      trackSelectorLabel: string;
      trackSelectorAria: string;
    };
    actions: {
      pickRandom: string;
      allSolvedToast: string;
      resetFilters: string;
      help: string;
      settings: string;
    };
    calendar: {
      title: string;
      prevMonth: string;
      nextMonth: string;
      jumpToToday: string;
      todayBadge: string;
      activeDayAria: (dateISO: string, count: number, isToday: boolean) => string;
      inactiveDayAria: (dateISO: string, isToday: boolean) => string;
      skippedDayLabel: string;
      legendLess: string;
      legendMore: string;
      legendActive: string;
      legendToday: string;
      eodCountdownLabel: string;
      eodCountdownAria: (formatted: string) => string;
    };
    streaks: {
      currentStreakLabel: string;
      bestStreakLabel: string;
      daysUnit: (n: number) => string;
      keepStreakPrompt: string;
      preservedBySkipNote: string;
      policyPreserveNote: string;
      policyStrictNote: string;
    };
    helpModal: {
      title: string;
      description: string;
      masteryHeading: string;
      masteryGreenDesc: string;
      masteryYellowDesc: string;
      masteryRedDesc: string;
      masteryNoneDesc: string;
      edgesHeading: string;
      edgesDesc: string;
      ringHeading: string;
      ringDesc: string;
      shortcutsHeading: string;
      shortcutMove: string;
      shortcutOpen: string;
      shortcutZoom: string;
      shortcutFit: string;
      shortcutClose: string;
      streaksHeading: string;
      streaksDesc: string;
      close: string;
    };
    settingsModal: {
      title: string;
      description: string;
      ringModeLabel: string;
      ringModeMastered: string;
      ringModeAttempted: string;
      skipPolicyLabel: string;
      skipPolicyPreserve: string;
      skipPolicyPreserveDesc: string;
      skipPolicyStrict: string;
      skipPolicyStrictDesc: string;
      showLabelsLabel: string;
      showLabelsDesc: string;
      resetFiltersBtn: string;
      close: string;
    };
    mobile: {
      listIntro: string;
      prereqShort: (weeks: string) => string;
    };
  };
  profileCard: {
    triggerAria: (green: number, total: number, streak: number) => string;
    dialogLabel: string;
    learnerName: string;
    activeToday: string;
    mastered: string;
    attempted: string;
    currentStreak: string;
    bestStreak: string;
    masteryMix: string;
    green: string;
    yellow: string;
    red: string;
    theory: string;
    dueReview: string;
    daysUnit: (n: number) => string;
    openDashboard: string;
    openRoadmap: string;
    scopeActive: string;
    scopeAll: string;
    weeklyGoalLabel: string;
    weeklyGoalProgress: (done: number, target: number) => string;
    weeklyGoalReached: string;
    weeklyGoalPresetsAria: string;
    tracksTracked: (n: number) => string;
    backupNudgeTitle: string;
    backupNudgeDesc: (days: number) => string;
    backupNudgeNever: string;
    backupNudgeCta: string;
    backupNudgeDismiss: string;
  };
  backup: {
    lastBackupLabel: (dateISO: string, daysAgo: number) => string;
    neverBackedUp: string;
    previewTitle: string;
    previewDesc: (filename: string) => string;
    statAdded: string;
    statUpdated: string;
    statUnchanged: string;
    statRemoved: string;
    statMastered: string;
    statTheory: string;
    statFoundations: string;
    statActivity: string;
    statNotes: string;
    statStartDate: string;
    statSkippedDelta: string;
    changedYes: string;
    changedNo: string;
    unchangedNotice: string;
    confirmImport: string;
    cancel: string;
    invalidJsonError: string;
  };
}

export const UI_COPY: Record<Language, UICopy> = {
  vi: {
    nav: {
      today: 'Hôm nay',
      dashboard: 'Tổng quan',
      schedule: 'Lịch & Ngày học',
      reviews: 'Ôn tập',
      course: 'Mindmap & Lý thuyết',
      resources: 'Tài liệu & Blog',
      settings: 'Xuất file & Cài đặt',
      mastery: 'Thành thạo',
      theoryShort: 'Lý thuyết',
      practiceShort: 'Thực hành',
      openMenu: 'Mở menu điều hướng',
      closeMenu: 'Đóng menu điều hướng',
      weekLabel: (w, total) => (total ? `Tuần ${w} / ${total}` : `Tuần ${w}`),
      startLabel: 'Bắt đầu:',
      changeStartTitle: 'Đổi ngày bắt đầu trong Cài đặt',
      skipToday: 'Nghỉ hôm nay (+1d)',
      todaySkipped: 'Đã nghỉ hôm nay',
      skipTodayTitle: (iso) => `Đánh dấu nghỉ ngày ${iso} và dời các buổi sau +1 ngày`,
      attemptedTitle: 'Số bài đã làm / Tổng số bài',
      switchToLight: 'Chuyển sang giao diện sáng',
      switchToDark: 'Chuyển sang giao diện tối',
      switchLangAria: 'Switch language to English',
      primaryNavAria: 'Điều hướng chính',
      mobileNavAria: 'Menu di động',
      quickNavAria: 'Điều hướng nhanh',
      mobileDrawerDesc: 'Menu điều hướng chính và tiến độ học tập',
      shortDashboard: 'Tiến độ',
      shortRoadmap: 'Lộ trình',
      shortCourse: 'Lý thuyết',
      shortSchedule: 'Lịch học',
      shortReviews: 'Ôn tập',
      shortResources: 'Tài liệu',
      shortSettings: 'Cài đặt',
    },
    badges: {
      difficulty: { Easy: 'Dễ', Medium: 'Trung bình', Hard: 'Khó' },
      mastered: 'Thành thạo',
      review3d: 'Ôn +3 ngày',
      redo37d: 'Làm lại +3/+7d',
      unrated: 'Chưa chấm',
      mock: 'Thi thử',
    },
    timetable: {
      ariaLabel: 'Thanh tiến độ tuần hiện tại',
      title: 'Nhịp học Tuần',
      shifted: (n) => `dời ${n} ngày`,
      legendMastered: 'Thành thạo',
      legendPlus3: '+3 ngày',
      legendRedo: 'Làm lại',
      legendWeekend: 'T7/CN',
      weekPrefix: 'T',
      prevWeekAria: 'Chuyển sang tuần trước',
      nextWeekAria: 'Chuyển sang tuần sau',
      expand12Weeks: 'Xem tất cả các tuần',
      collapse12Weeks: 'Thu gọn các tuần',
      expandAllWeeks: (n) => `Xem cả ${n} tuần`,
      collapseAllWeeks: (n) => `Thu gọn ${n} tuần`,
      theoryDoneTag: 'Lý thuyết xong',
      theoryUnreadTag: 'Chưa đọc lý thuyết',
      weekProgress: (done, total) => `${done}/${total} bài`,
      weekendTagSat: 'T7',
      weekendTagSun: 'CN',
    },
    stepper: {
      ariaLabel: 'Luồng học 2 bước: Lý thuyết trước, Thực hành sau',
      step1Title: (w) => `Bước 1 · Lý thuyết Tuần ${w}`,
      step1Meta: (m) => `~${m} phút · Sơ đồ & Pattern`,
      step1DoneMeta: 'Đã đọc xong · Xem lại bất cứ lúc nào',
      step2Title: 'Bước 2 · Thực hành LeetCode',
      step2Meta: (done, total) => `${done}/${total} bài hôm nay đã xanh`,
      reviewTheoryPrompt: (w) => `Quên trực giác hoặc khung code Tuần ${w}?`,
      reviewTheoryBtn: 'Xem Lý thuyết',
    },
    theory: {
      readMinutes: (m) => `~${m} phút đọc`,
      markRead: 'Đánh dấu đã hiểu',
      markedRead: 'Đã hiểu lý thuyết',
      openMindmap: 'Xem Mindmap',
      mentalModelTitle: 'Hình dung trực giác',
      analogyLabel: 'Ví dụ đời thực:',
      diagramTitle: 'Sơ đồ minh họa',
      signalsTitle: 'Nhận diện tín hiệu đề bài → Chọn Pattern',
      colSignal: 'Tín hiệu trong đề',
      colPattern: 'Pattern & Công cụ',
      colComplexity: 'Time / Space',
      templateTitle: 'Khung code Python chuẩn',
      dryRunTitle: 'Chạy tay từng bước (Dry-Run)',
      dryRunInput: 'Đầu vào:',
      dryRunOutput: 'Kết quả:',
      pitfallsTitle: 'Bẫy hay mắc khi phỏng vấn',
      proceedCta: (n) => `Đã hiểu lý thuyết → Vào Thực hành LeetCode (${n} bài)`,
      proceedCtaWeek: (w) => `Vào Thực hành LeetCode Tuần ${w}`,
      alreadyReadHint: 'Bạn có thể quay lại xem sơ đồ & khung code bất cứ lúc nào khi đang luyện bài.',
      prevWeek: 'Tuần trước',
      nextWeek: 'Tuần sau',
      prerequisitesLabel: 'Nền tảng trước:',
      navMentalModel: 'Trực giác',
      navDeepDive: 'Kiến thức sâu',
      navQuotes: 'Trích dẫn Blog',
      navPatterns: 'Pattern & Code',
      navQuiz: 'Tự kiểm tra',
      navResources: 'Tài liệu',
      deepDiveTitle: 'Giải thích chi tiết từng khái niệm',
      keyInsightLabel: 'Điểm mấu chốt:',
      colOperation: 'Thao tác',
      colAverage: 'Trung bình',
      colWorst: 'Xấu nhất',
      colNote: 'Lưu ý',
      quotesTitle: 'Trích dẫn & Góc nhìn từ Blog kỹ thuật uy tín',
      quotesSubtitle: 'Các nguyên lý cốt lõi trích chọn từ tài liệu chính thức & blog phỏng vấn hàng đầu giúp bạn hiểu sâu bản chất.',
      quoteApplyLabel: 'Áp dụng phỏng vấn:',
      readOriginalArticle: 'Đọc bài gốc',
      quizTitle: 'Tự kiểm tra nhanh trước khi vào LeetCode',
      quizSubtitle: 'Tự trả lời trong đầu rồi mới mở đáp án — nắm chắc phần này là bạn đã sẵn sàng code!',
      revealAnswer: 'Xem đáp án',
      hideAnswer: 'Ẩn đáp án',
      resourcesTitle: 'Blog, Tài liệu & Trực quan hóa cho tuần này',
      resourcesSubtitle: 'Đọc thêm hoặc mở công cụ mô phỏng trực quan nếu bạn muốn đào sâu trước khi thực hành.',
      openAllResources: (n) => `Xem kho ${n} tài liệu`,
    },
    mindmap: {
      viewDiagram: 'Sơ đồ Phụ thuộc',
      viewList: 'Danh sách theo giai đoạn',
      viewListPhases: (n) => `Danh sách ${n} Giai đoạn`,
      legendTheoryDone: 'Lý thuyết xong',
      legendInProgress: 'Đang học',
      legendMastered: 'Thành thạo',
      legendPrereq: 'Chuỗi tiên quyết',
      inspectorPrereqs: 'Cần biết trước',
      inspectorNoPrereqs: 'Điểm xuất phát — không cần kiến thức tiên quyết.',
      inspectorUnlocks: 'Mở khóa tiếp theo',
      inspectorFinalNode: 'Đích cuối lộ trình.',
      inspectorFocusPatterns: 'Pattern trọng tâm',
      inspectorTheoryStatus: 'Lý thuyết',
      inspectorPracticeStatus: 'Thực hành',
      inspectorReadTheory: (w) => `Đọc Lý thuyết Tuần ${w}`,
      inspectorStartPractice: (w) => `Vào Thực hành Tuần ${w}`,
      diagramHint: 'Chọn hoặc rê chuột lên một tuần để làm sáng chuỗi điều kiện tiên quyết.',
      diagramAria: 'Mindmap phụ thuộc lộ trình Cadence DSA',
      diagramAriaFor: (brand, n) => `Mindmap phụ thuộc ${n} tuần ${brand}`,
      phaseLabel: (id) => `Giai đoạn ${id}`,
    },
    timer: {
      ariaLabel: 'Đồng hồ quy tắc 20 phút',
      title: (m) => `Đồng hồ quy tắc ${m} phút`,
      focusing: 'đang tập trung',
      paused: 'tạm dừng',
      timeUp: 'hết giờ',
      ready: 'sẵn sàng',
      desc20: 'Tự nghĩ trong 20 phút. Nếu kẹt, mở gợi ý để hiểu pattern thay vì ngồi nhìn màn hình.',
      desc35: 'Mô phỏng phỏng vấn: hỏi rõ điều kiện, brute force, tối ưu, code và chạy tay edge cases.',
      start: 'Bắt đầu',
      pause: 'Tạm dừng',
      resume: 'Tiếp tục',
      resetAria: 'Đặt lại đồng hồ',
      logged: (m) => `Đã ghi nhận: ${m} phút`,
      reachedBanner: (m) => `Đã đủ ${m} phút — mở Gợi ý #1 & ghi lại dấu hiệu pattern.`,
      openHint: 'Mở gợi ý',
    },
    workbench: {
      openLeetCode: 'Mở LeetCode',
      pythonTools: 'Công cụ Python:',
      tabHint: 'Gợi ý & Hướng đi',
      tabEdges: (c, t) => `Edge Cases (${c}/${t})`,
      tabTemplate: 'Mẫu code Python',
      tabDocs: (n) => `Tài liệu (${n})`,
      hintPrompt: 'Hãy thử nghĩ hướng brute force và nhận diện pattern trước (quy tắc 20 phút).',
      revealHint: 'Xem Gợi ý #1',
      hideHint: 'Ẩn gợi ý',
      edgesPrompt: 'Nói to và kiểm tra từng trường hợp biên trước khi kết luận xong bài:',
      copy: 'Sao chép',
      copied: 'Đã chép',
      rateHeading: 'Chấm mức độ nhớ (tự động lên lịch ôn)',
      nextReview: (d) => `Ôn tiếp theo: ${d}`,
      clearedQueue: 'Đã xóa khỏi hàng đợi ôn tập',
      greenTitle: 'Xanh · Thành thạo',
      greenSub: 'Tự giải trôi chảy',
      yellowTitle: 'Vàng · Ôn lại',
      yellowSub: 'Làm lại sau +3 ngày',
      redTitle: 'Đỏ · Làm lại',
      redSub: 'Làm lại +3d & +7d',
      triggerLabel: '1 dòng dấu hiệu Pattern (để tự kiểm tra trí nhớ)',
      triggerPlaceholder: 'vd: "Mảng con có điều kiện -> Sliding Window với l và r"',
      savedLocally: 'Đã lưu trên máy',
      notesLabel: 'Ghi chú cá nhân / lỗi hay mắc',
      notesPlaceholder: 'Ghi lại chỗ bị vướng, độ phức tạp thời gian, hoặc câu hỏi mở rộng...',
      timePrefix: 'Time',
      spacePrefix: 'Space',
    },
    today: {
      todayBadge: 'Hôm nay',
      dayOf: (d, total) => (total ? `Ngày ${d} / ${total}` : `Ngày ${d}`),
      weekPrefix: (w) => `Tuần ${w}`,
      jumpToToday: 'Về hôm nay',
      prevDayAria: 'Ngày học trước',
      nextDayAria: 'Ngày học tiếp theo',
      dueBanner: (n) => `Có ${n} bài ôn tập đến hạn cần gợi nhớ lại.`,
      openReviewQueue: 'Mở hàng đợi ôn tập',
      satQueueBtn: (n) => `Hàng đợi ôn T7 (${n})`,
      coreCsHeading: (cat) => `Kiến thức CS CN (${cat})`,
      done: 'Đã xong',
      markDone: 'Đánh dấu xong',
      practicePrompt: 'Câu hỏi luyện nói: ',
      talkAloudTitle: 'Quy trình 5 bước nói khi phỏng vấn',
      talkAloudSteps: [
        'Hỏi rõ ràng buộc, kiểu dữ liệu, trùng lặp và input rỗng.',
        'Trình bày hướng brute force và Big-O trước.',
        'Nêu dấu hiệu tối ưu (HashMap, Window, BS, Heap).',
        'Code Python sạch, đặt tên biến dễ hiểu.',
        'Chạy tay các edge cases trước khi nói xong.',
      ],
    },
    dashboard: {
      title: 'Tổng quan tiến độ',
      subtitle: 'Nhìn nhanh nhịp học toàn khóa, độ phủ lý thuyết, phân bố bài tập và các điểm cần ưu tiên.',
      nextActionTitle: 'Bước tiếp theo gợi ý',
      nextReviewTitle: (n) => `Dọn ${n} bài ôn tập đến hạn`,
      nextReviewDesc: 'Gợi nhớ lại các bài Vàng/Đỏ trước để giữ trí nhớ pattern bền vững.',
      nextReviewBtn: 'Mở hàng đợi ôn tập',
      nextTheoryTitle: (w, name) => `Đọc Lý thuyết Tuần ${w}: ${name}`,
      nextTheoryDesc: 'Xem sơ đồ trực quan, trích dẫn blog và tự kiểm tra nhanh trước khi vào LeetCode.',
      nextTheoryBtn: 'Vào Bước 1 · Lý thuyết',
      nextPracticeTitle: (d, rem, total) =>
        total ? `Ngày ${d}/${total} · Còn ${rem} bài hôm nay` : `Ngày ${d} · Còn ${rem} bài hôm nay`,
      nextPracticeDesc: 'Bật đồng hồ quy tắc 20 phút, nói to từng bước và ghi 1 dòng dấu hiệu pattern.',
      nextPracticeBtn: 'Vào Thực hành Hôm nay',
      nextDoneTitle: 'Hoàn thành xuất sắc toàn bộ lộ trình!',
      nextDoneDesc: 'Bạn đã phủ xanh toàn bộ bài trong lộ trình. Duy trì ôn tập bài Đỏ/Vàng và luyện nói mock.',
      nextDoneBtn: 'Xem lại Mindmap',
      paceCourseDay: (d, total) => `Ngày ${d}/${total}`,
      paceProjectedEnd: (date) => `Dự kiến xong ${date}`,
      paceShifted: (n) => `dời ${n} ngày`,
      metricPractice: 'Thực hành xanh',
      metricTheory: 'Lý thuyết',
      metricCoreCs: 'Core CS',
      metricStudyTime: 'Thời gian bấm giờ',
      minutesUnit: (m) => `${m} phút`,
      phasesTitle: 'Tiến độ các giai đoạn',
      phasesSubtitle: 'Bấm vào trạng thái Lý thuyết hoặc từng tuần để nhảy thẳng vào học.',
      openMindmapBtn: 'Mở Mindmap',
      openTheoryAria: (w) => `Đọc lý thuyết Tuần ${w}`,
      openPracticeAria: (w) => `Vào thực hành Tuần ${w}`,
      masteryMixTitle: 'Phân bố trạng thái & Độ khó',
      legendMastered: 'Thành thạo',
      legendYellow: 'Ôn +3d',
      legendRed: 'Làm lại',
      legendUnstarted: 'Chưa làm',
      difficultyHeading: 'Theo độ khó',
      attentionTitle: 'Cần ưu tiên ôn tập',
      attentionEmptyTitle: 'Chưa có bài Vàng/Đỏ nào',
      attentionEmptyDesc: 'Các bài cần ôn lại hoặc quá hạn sẽ tự hiện ở đây để bạn xử lý nhanh.',
      attentionActionBtn: 'Luyện',
      viewAllReviewsBtn: 'Tất cả ôn tập',
      activityTitle: 'Nhịp học 14 ngày gần nhất',
      streakLabel: (d) => `Chuỗi ${d} ngày`,
      activeDaysLabel: (d) => `${d}/14 ngày có học`,
      activityEmptyHint: 'Chấm bài đầu tiên trong mục Hôm nay để bắt đầu ghi nhận nhịp học.',
      activityCountAria: (date, n) => `${date}: ${n} bài đã chấm`,
      charts: {
        paceTitle: 'Biểu đồ tiến độ',
        tabBurnUp: 'Tích lũy (Burn-Up)',
        tabColumns: 'Cột chồng theo tuần',
        legendPlanned: 'Kế hoạch',
        legendAttempted: 'Đã làm',
        legendMastered: 'Thành thạo',
        burnUpHint: 'Rê chuột hoặc bấm vào từng tuần để xem đối chiếu kế hoạch.',
        columnsHint: 'Bấm vào cột bất kỳ để mở tuần đó; chấm xanh dưới trục là đã xong Lý thuyết.',
        radarTitle: 'Biểu đồ Năng lực theo Nhóm',
        radarSubtitle: 'So sánh độ phủ Lý thuyết + Đã làm với mức Thành thạo thực tế.',
        radarReadiness: 'Sẵn sàng (LT + Thử)',
        radarMastery: 'Thành thạo xanh',
        radarAxisDetail: (mastered, total, tDone, tTotal) => `Xanh ${mastered}/${total} · Lý thuyết ${tDone}/${tTotal}`,
        donutCenterLabel: 'thành thạo',
        weekTooltip: (w, planned, attempted, mastered) => `T${w}: Kế hoạch ${planned} · Đã làm ${attempted} · Xanh ${mastered}`,
        activityAxisUnit: 'bài',
      },
    },
    schedule: {
      title: 'Lịch học & Danh sách ngày',
      shiftedSuffix: (n) => ` · đã dời ${n} ngày`,
      timelineBtn: 'Danh sách theo tuần',
      calendarBtn: 'Lịch tháng',
      searchPlaceholder: 'Tìm tên bài, ngày, pattern hoặc dấu hiệu...',
      searchAria: 'Tìm kiếm lịch học',
      allWeeks: 'Tất cả các tuần',
      weekOption: (w, t) => `Tuần ${w}: ${t}`,
      allDiff: 'Mọi độ khó',
      allRatings: 'Mọi trạng thái',
      ratingNone: 'Chưa chấm',
      ratingGreen: 'Thành thạo (Xanh)',
      ratingYellow: 'Ôn +3 ngày (Vàng)',
      ratingRed: 'Làm lại (Đỏ)',
      emptyTitle: 'Không tìm thấy bài phù hợp',
      emptyDesc: 'Thử xóa từ khóa tìm kiếm hoặc nới lỏng bộ lọc tuần, độ khó, trạng thái.',
      clearFilters: 'Xóa bộ lọc',
      masteredCount: (d, t) => `${d}/${t} thành thạo`,
      colDate: 'Ngày',
      colSlot: 'Khung giờ',
      colProblem: 'Bài toán',
      colDiff: 'Độ khó',
      colPattern: 'Pattern',
      colStatus: 'Trạng thái',
      colAction: 'Thao tác',
      slotSat: 'T7 Ôn + Mới',
      slotSun: 'CN Mới + CS',
      triggerPrefix: 'Dấu hiệu:',
      openBtn: 'Học',
      prevMonthAria: 'Tháng trước',
      nextMonthAria: 'Tháng sau',
      startMonthBtn: 'Tháng bắt đầu',
      dayOff: 'Nghỉ',
      dueSuffix: (n) => `${n} cần ôn`,
      markedOffDesc: 'Đã đánh dấu nghỉ (lịch đã tự dời)',
      weekSlotDesc: (w, slot) => `Tuần ${w} · ${slot}`,
      outsideDesc: 'Ngoài phạm vi lịch học',
      unskipDay: 'Hủy nghỉ',
      markDayOff: 'Đánh dấu nghỉ',
      studyNow: 'Vào học',
      shiftedHelp: 'Tất cả bài của ngày này đã tự động dời sang ngày học tiếp theo.',
      outsideHelp: 'Chọn bất kỳ ngày nào trên lịch để xem bài học hoặc đánh dấu nghỉ khi bận việc.',
    },
    reviews: {
      title: 'Ôn tập lặp lại ngắt quãng',
      subtitle: 'Dọn dẹp hàng đợi Vàng (+3 ngày) và Đỏ (+3 & +7 ngày) mỗi sáng Thứ 7 để nhớ pattern bền lâu.',
      statDue: 'Đến hạn ngay',
      statSat: 'Hàng đợi T7',
      statUpcoming: 'Sắp tới',
      statMastered: 'Thành thạo',
      tabDue: (n) => `Đến hạn (${n})`,
      tabSat: (n) => `Hàng đợi T7 (${n})`,
      tabUpcoming: (n) => `Sắp tới (${n})`,
      tabMastered: (n) => `Thành thạo (${n})`,
      dueLabel: (d, days) => {
        if (days === null) return `Hạn ${d}`;
        if (days < 0) return `Hạn ${d} (quá hạn ${Math.abs(days)}d)`;
        if (days === 0) return `Hạn ${d} (hôm nay)`;
        return `Hạn ${d} (còn ${days}d)`;
      },
      reviewCount: (n) => `Đã ôn: ${n}`,
      peekTrigger: 'Xem lại dấu hiệu Pattern đã lưu',
      hideTriggerAria: 'Ẩn dấu hiệu pattern',
      btnGreen: 'Xanh',
      btnPlus3: '+3d',
      btnRedo: 'Đỏ',
      btnPractice: 'Luyện',
      emptyDueTitle: 'Không có bài quá hạn ôn tập',
      emptyDueDesc: 'Mọi bài bạn chấm Vàng (+3 ngày) hoặc Đỏ (+3 & +7 ngày) sẽ tự hiện ở đây khi đến hạn.',
      emptySatTitle: 'Hàng đợi Thứ 7 đang trống',
      emptySatDesc: 'Các bài đến hạn từ hôm nay đến Thứ 7 tới sẽ được gom vào đây cho khung 60 phút cuối tuần.',
      emptyUpTitle: 'Chưa có lịch ôn tập sắp tới',
      emptyUpDesc: 'Sau khi bạn đánh giá bài Vàng hoặc Đỏ, các mốc +3 ngày / +7 ngày sẽ xếp theo thứ tự thời gian.',
      emptyMastTitle: 'Chưa có bài Thành thạo',
      emptyMastDesc: 'Chấm Xanh sau khi tự giải trôi chảy không nhìn lời giải để lưu vào kho này.',
    },
    course: {
      title: 'Mindmap & Lý thuyết',
      subtitle: 'Nhìn toàn cảnh phụ thuộc lộ trình, nắm vững nền tảng cốt lõi và trực giác từng tuần trước khi thực hành.',
      tabMindmap: 'Mindmap Phụ thuộc',
      tabTheory: 'Lý thuyết theo tuần',
      tabWeeks: 'Chương trình',
      tabPython: 'Python & Big-O',
      tried: (n) => `${n} đã thử`,
      openBtn: 'Mở',
      bigOTitle: 'Kích thước input (n) → Độ phức tạp mong đợi',
      colConstraint: 'Giới hạn n',
      colComplexity: 'Độ phức tạp mục tiêu',
      colPatterns: 'Pattern phỏng vấn thường gặp',
    },
    resources: {
      title: 'Tài liệu, Blog & Nguồn học chọn lọc',
      subtitle: (n) => `${n} tài liệu Python chính thức, blog phân tích pattern, trình trực quan và nguồn Core CS.`,
      searchPlaceholder: 'Tìm docs Python, blog, đồ thị, SQL...',
      searchAria: 'Tìm kiếm tài liệu',
      allTopics: 'Mọi chủ đề',
      topicAria: 'Lọc theo chủ đề',
      savedBtn: (n) => `Đã lưu (${n})`,
      categoryLabels: {
        All: 'Tất cả',
        'Official Docs': 'Docs chính thức',
        'Pattern Blog': 'Blog Pattern',
        'Engineering Blog': 'Blog Kỹ thuật',
        'Roadmap & Sheet': 'Lộ trình & Sheet',
        Visualizer: 'Trực quan hóa',
        'Core CS': 'Core CS',
        'Interview Craft': 'Kỹ năng phỏng vấn',
      },
      emptyTitle: 'Không có tài liệu nào khớp bộ lọc',
      emptyDesc: 'Thử nới lỏng từ khóa, đổi danh mục hoặc tắt bộ lọc Đã lưu.',
      resetFilters: 'Đặt lại bộ lọc',
      openLink: 'Mở liên kết',
      saveAria: (t) => `Lưu ${t}`,
      unsaveAria: (t) => `Bỏ lưu ${t}`,
    },
    settings: {
      title: 'Xuất file & Cài đặt lịch học',
      subtitle: 'Chọn ngày bắt đầu, chỉnh khung giờ 9–6, đánh dấu ngày nghỉ lễ và xuất toàn bộ lịch theo ngày.',
      dateSectionTitle: 'Ngày bắt đầu & Khung giờ 9–6',
      startDateLabel: 'Ngày bắt đầu khóa học (Ngày 1)',
      projectedEnd: 'Ngày hoàn thành dự kiến:',
      courseDaysNote: '(toàn bộ các ngày học)',
      weekdayTimeLabel: 'Giờ học Thứ 2 – Thứ 6',
      weekendTimeLabel: 'Giờ học Thứ 7 – Chủ nhật',
      skippedHeading: 'Ngày nghỉ / Nghỉ lễ (tự động dời lịch về sau)',
      customSkipAria: 'Chọn thêm ngày muốn nghỉ',
      skipDateBtn: 'Thêm ngày nghỉ',
      noSkipped: 'Chưa đánh dấu ngày nghỉ nào — đang chạy liên tục.',
      removeSkipAria: (d) => `Bỏ ngày nghỉ ${d}`,
      exportSectionTitle: 'Xuất danh sách ngày học & Sao lưu',
      exportDesc: (s) => `Mọi file xuất đều cập nhật theo ngày bắt đầu (${s}), ngày nghỉ và khung giờ của bạn.`,
      expMdTitle: 'Markdown (.md)',
      expMdSub: 'Checklist lộ trình',
      expIcsTitle: 'Lịch (.ics)',
      expIcsSub: 'Google / Apple Calendar',
      expCsvTitle: 'Bảng tính (.csv)',
      expCsvSub: 'Excel / Google Sheets',
      expJsonTitle: 'Sao lưu (.json)',
      expJsonSub: 'Ghi chú, đánh giá & cài đặt',
      restoreBtn: 'Khôi phục từ JSON',
      previewMd: 'Xem trước file .md',
      hideMd: 'Ẩn xem trước .md',
      dangerTitle: 'Đặt lại tiến độ trên máy',
      dangerDesc: 'Xóa toàn bộ đánh giá, dấu hiệu Pattern, ghi chú, ngày nghỉ và thời gian bấm giờ. Nên tải bản sao lưu JSON trước.',
      resetBtn: 'Đặt lại tiến độ',
      dialogTitle: 'Đặt lại toàn bộ tiến độ?',
      dialogDesc: 'Hành động này sẽ xóa vĩnh viễn mọi đánh giá Xanh/Vàng/Đỏ, dấu hiệu Pattern, ghi chú và ngày nghỉ trong trình duyệt này.',
      cancel: 'Hủy',
      confirmReset: 'Xác nhận đặt lại',
    },
    toasts: {
      skippedToday: (iso) => `Đã nghỉ ngày ${iso} — toàn bộ buổi còn lại dời +1 ngày.`,
      alreadySkipped: (iso) => `Ngày ${iso} đã được đánh dấu nghỉ trước đó.`,
      ratedGreen: 'Đã chấm Xanh — xóa khỏi hàng đợi ôn tập.',
      ratedYellow: 'Đã chấm Vàng — tự xếp lịch ôn lại sau +3 ngày.',
      ratedRed: 'Đã chấm Đỏ — xếp lịch làm lại sau +3 ngày & +7 ngày.',
      theoryMarkedDone: (w) => `Đã hoàn thành Lý thuyết Tuần ${w} — chuyển sang Thực hành LeetCode.`,
      reviewUpdated: (l) => `Đã cập nhật trạng thái ôn tập: ${l}.`,
      restoredDate: (iso) => `Đã khôi phục ngày ${iso} — lịch học đã tính lại.`,
      markedOffDate: (iso) => `Đã đánh dấu nghỉ ${iso} — các buổi sau tự dời +1 ngày.`,
      startChanged: (iso) => `Đã tính lại toàn bộ lịch từ ngày ${iso}.`,
      presetApplied: (l) => `Đã áp dụng ${l}.`,
      presetRemoved: (l) => `Đã gỡ ${l}.`,
      customSkipped: (iso) => `Đã thêm ngày nghỉ ${iso} và dời lịch.`,
      expMd: 'Đã tải xuống lịch học Markdown (.md).',
      expIcs: 'Đã tải xuống file lịch iCalendar (.ics).',
      expCsv: 'Đã tải xuống bảng tính CSV (.csv).',
      expJson: 'Đã tải xuống bản sao lưu JSON.',
      restoredBackup: 'Đã khôi phục dữ liệu sao lưu thành công.',
      restoredBackupFile: (name) => `Đã khôi phục từ file "${name}".`,
      resetDone: 'Đã đặt lại tiến độ về mặc định.',
    },
    foundations: {
      tabLabel: 'Nền tảng cốt lõi',
      bannerTitle: 'Trước khi bắt đầu: Nền tảng cốt lõi',
      bannerDesc: (done, total) =>
        `Bạn đã nắm ${done}/${total} chủ đề nền tảng. Học phần này trước giúp đọc hiểu lý thuyết và bài tập nhanh hơn hẳn.`,
      bannerCta: 'Học Nền tảng cốt lõi',
      progressLabel: (done, total) => `${done} / ${total} đã hiểu`,
      readMinutes: (m) => `~${m} phút đọc`,
      whyItMatters: 'Vì sao phải nắm trước',
      coreConcepts: 'Kiến thức cốt lõi',
      rulesOfThumb: 'Quy tắc nhớ nhanh',
      comparisonTitle: 'Bảng so sánh',
      codeExamplesTitle: 'Ví dụ minh họa',
      pitfallsTitle: 'Bẫy thường gặp',
      quickCheckTitle: 'Tự kiểm tra nhanh',
      quickCheckSubtitle: 'Tự trả lời trong đầu rồi mới mở đáp án để chắc chắn đã nắm vững bản chất.',
      relatedResources: 'Tài liệu liên quan',
      markUnderstood: 'Đánh dấu đã hiểu',
      understood: 'Đã hiểu',
      markAllDone: 'Đánh dấu hoàn thành tất cả',
      allDoneBadge: 'Đã hoàn thành tất cả nền tảng',
      readyWeek1Cta: 'Sẵn sàng: Vào Lý thuyết Tuần 1',
      prevTopic: 'Chủ đề trước',
      nextTopic: 'Chủ đề tiếp',
      emptyTitle: 'Lộ trình này chưa có bài nền tảng riêng.',
      totalTimeLabel: (count, totalMin) => {
        if (totalMin < 60) return `${count} chủ đề · ~${totalMin} phút đọc`;
        const hrs = Math.round((totalMin / 60) * 10) / 10;
        return `${count} chủ đề · ~${hrs} giờ đọc`;
      },
      deepReadingsTitle: 'Đọc sâu hơn — Sách, Blog Kỹ thuật & Tài liệu gốc',
      deepReadingsSubtitle:
        'Đọc các chương sách, paper và blog kỹ thuật kinh điển này để nắm trọn bản chất, chứng minh và trade-off.',
      deepReadingKinds: {
        book: 'Sách',
        blog: 'Blog',
        paper: 'Paper',
        docs: 'Tài liệu',
        course: 'Khóa học',
        visualizer: 'Trực quan',
      },
      deepReadingLevels: {
        core: 'Cốt lõi',
        deep: 'Chuyên sâu',
        reference: 'Tham khảo',
      },
      deepReadingSectionLabel: 'Nên đọc:',
      openExternal: 'Mở nguồn',
      tocTitle: 'Mục lục',
      backToTop: 'Lên đầu trang',
      jumpNavAria: 'Điều hướng nhanh trong bài nền tảng',
      jump: {
        concepts: 'Khái niệm',
        comparison: 'So sánh',
        examples: 'Ví dụ',
        pitfalls: 'Bẫy',
        quickCheck: 'Kiểm tra',
        deepReadings: 'Đọc sâu',
        resources: 'Tài liệu',
      },
    },
    auth: {
      title: 'Mở khóa Cadence DSA',
      subtitle: 'Nhập mã truy cập cá nhân để vào không gian học tập.',
      keyLabel: 'Mã truy cập (Access Key)',
      keyPlaceholder: 'Nhập access key...',
      submit: 'Mở khóa',
      verifying: 'Đang xác thực...',
      showKeyAria: 'Hiện mã truy cập',
      hideKeyAria: 'Ẩn mã truy cập',
      invalidError: 'Mã truy cập không đúng. Vui lòng thử lại.',
      emptyError: 'Vui lòng nhập mã truy cập.',
      notConfiguredError: 'Chưa cấu hình APP_ACCESS_KEY trên máy chủ.',
      networkError: 'Không thể kết nối máy chủ xác thực.',
      checkingSession: 'Đang kiểm tra phiên đăng nhập...',
      lockButton: 'Khóa',
      lockButtonTitle: 'Khóa ứng dụng & đăng xuất',
      lockedToast: 'Đã khóa phiên làm việc.',
      sessionHint: 'Phiên đăng nhập được giữ 30 ngày bằng cookie bảo mật (HttpOnly).',
    },
    roadmapBoard: {
      navLabel: 'Bảng tiến độ',
      pageTitle: 'Bảng tiến độ lộ trình',
      pageSubtitle: 'Theo dõi sơ đồ phụ thuộc, tỉ lệ thành thạo từng chủ đề và chuỗi học mỗi ngày trên mọi lộ trình.',
      canvas: {
        ariaLabel: (brand) => `Sơ đồ bảng tiến độ ${brand}`,
        zoomIn: 'Phóng to',
        zoomOut: 'Thu nhỏ',
        fitToScreen: 'Vừa màn hình',
        resetView: 'Đặt lại góc nhìn',
        zoomPercent: (pct) => `${pct}%`,
        panHint: 'Kéo để di chuyển · Cuộn để phóng to/thu nhỏ',
        controlsAriaLabel: 'Điều khiển thu phóng bản đồ',
        prereqLabel: 'Tiên quyết',
        unlocksLabel: 'Mở khóa',
        nodeAriaLabel: (week, title, mastered, total, statusLabel) =>
          `Tuần ${week}: ${title} — ${mastered}/${total} thành thạo (${statusLabel})`,
      },
      status: {
        mastered: 'Thành thạo',
        inProgress: 'Đang học',
        needsReview: 'Cần ôn lại',
        untouched: 'Chưa làm',
        theoryDone: 'Đã đọc LT',
        theoryUnread: 'Chưa đọc LT',
      },
      drawer: {
        close: 'Đóng ngăn chi tiết',
        itemsCount: (shown, total) =>
          shown === total ? `${total} mục` : `Hiển thị ${shown}/${total} mục`,
        masteryMixLabel: 'Tỉ lệ thành thạo',
        ratingLabel: 'Đánh giá',
        typeOrDifficultyLabel: 'Mức độ / Loại',
        openInToday: 'Mở trong Hôm nay',
        startWeekPractice: (week) => `Thực hành Tuần ${week}`,
        openWeekTheory: (week) => `Xem Lý thuyết Tuần ${week}`,
        prerequisitesHeading: 'Kiến thức tiên quyết',
        noPrerequisites: 'Chủ đề khởi đầu — không yêu cầu tuần trước.',
        unlocksHeading: 'Mở khóa tiếp theo',
        finalNode: 'Chủ đề đích của lộ trình.',
        emptyFilterTitle: 'Không có mục nào khớp bộ lọc',
        emptyFilterDesc: 'Thử đặt lại bộ lọc trên thanh bên phải để xem toàn bộ danh sách của tuần này.',
        resetFilters: 'Đặt lại bộ lọc',
        activeFilterBadge: (label) => `Đang lọc: ${label}`,
        itemsHeading: 'Danh sách bài học',
      },
      stats: {
        title: 'Thống kê & Điều khiển',
        ringAriaLabel: (label, value, total, pct) => `${label}: ${value} trên ${total} (${pct}%)`,
        ringMasteredLabel: 'Thành thạo',
        ringMasteredDef: 'Bài chấm Xanh / Tổng số bài',
        ringAttemptedLabel: 'Đã làm',
        ringAttemptedDef: 'Bài đã chấm (Xanh/Vàng/Đỏ) / Tổng số bài',
        breakdownTitle: 'Phân loại',
        breakdownFilterHint: 'Bấm vào một dòng để lọc danh sách bài',
        breakdownActiveAria: (label) => `Đang lọc theo ${label} — bấm để bỏ lọc`,
        breakdownLabels: {
          difficulty: { Easy: 'Dễ', Medium: 'Trung bình', Hard: 'Khó' },
          exerciseType: {
            drill: 'Drill',
            design: 'Thiết kế',
            lab: 'Lab',
            incident: 'Sự cố',
            mock: 'Mock',
          },
          fallbackOther: 'Khác',
        },
        breakdownDimensions: {
          difficulty: 'Theo độ khó',
          exerciseType: 'Theo dạng bài',
          kind: 'Theo loại mục',
        },
        trackSelectorLabel: 'Lộ trình',
        trackSelectorAria: 'Chọn lộ trình hiển thị',
      },
      actions: {
        pickRandom: 'Chọn ngẫu nhiên bài chưa xong',
        allSolvedToast: 'Bạn đã thành thạo toàn bộ bài khớp bộ lọc hiện tại!',
        resetFilters: 'Đặt lại bộ lọc',
        help: 'Hướng dẫn & Chú giải',
        settings: 'Cài đặt bảng',
      },
      calendar: {
        title: 'Lịch học & Chuỗi ngày',
        prevMonth: 'Tháng trước',
        nextMonth: 'Tháng sau',
        jumpToToday: 'Về hôm nay',
        todayBadge: 'Hôm nay',
        activeDayAria: (dateISO, count, isToday) =>
          `${dateISO}${isToday ? ' (hôm nay)' : ''}: ${count} hoạt động`,
        inactiveDayAria: (dateISO, isToday) =>
          `${dateISO}${isToday ? ' (hôm nay)' : ''}: chưa có hoạt động`,
        skippedDayLabel: 'Ngày nghỉ theo lịch',
        legendLess: 'Ít',
        legendMore: 'Nhiều',
        legendActive: 'Có học',
        legendToday: 'Hôm nay',
        eodCountdownLabel: 'Còn lại trong ngày',
        eodCountdownAria: (formatted) => `Thời gian còn lại trong ngày: ${formatted}`,
      },
      streaks: {
        currentStreakLabel: 'Chuỗi hiện tại',
        bestStreakLabel: 'Chuỗi tốt nhất',
        daysUnit: (n) => `${n} ngày`,
        keepStreakPrompt: 'Giải một bài mỗi ngày để giữ chuỗi',
        preservedBySkipNote: 'Hôm nay là ngày nghỉ theo lịch — chuỗi đang được bảo toàn.',
        policyPreserveNote: 'Ngày nghỉ theo lịch giữ nguyên chuỗi (không cộng thêm).',
        policyStrictNote: 'Chế độ nghiêm ngặt: ngày nghỉ sẽ ngắt chuỗi.',
      },
      helpModal: {
        title: 'Hướng dẫn Bảng tiến độ',
        description: 'Cách đọc trạng thái Xanh/Vàng/Đỏ, mũi tên phụ thuộc, vòng tròn tiến độ và quy tắc chuỗi ngày.',
        masteryHeading: 'Mức độ thành thạo',
        masteryGreenDesc: 'Xanh — Thành thạo: đã hoàn thành vững vàng, rời khỏi hàng đợi ôn tập.',
        masteryYellowDesc: 'Vàng — Đang học: cần ôn lại theo chu kỳ để ghi nhớ sâu.',
        masteryRedDesc: 'Đỏ — Cần ôn lại: còn vướng, ưu tiên luyện lại sớm.',
        masteryNoneDesc: 'Chưa làm: chưa có đánh giá nào.',
        edgesHeading: 'Chuỗi phụ thuộc',
        edgesDesc: 'Mũi tên nối từ chủ đề tiên quyết sang chủ đề mở khóa tiếp theo. Chọn hoặc rê chuột vào một nút để làm sáng chuỗi liên quan.',
        ringHeading: 'Vòng tròn tiến độ',
        ringDesc: 'Có thể chuyển đổi giữa "Thành thạo / tổng" (chỉ tính bài Xanh) và "Đã làm / tổng" (tính mọi bài đã chấm Xanh/Vàng/Đỏ).',
        shortcutsHeading: 'Phím tắt bàn phím',
        shortcutMove: 'Di chuyển giữa các chủ đề',
        shortcutOpen: 'Mở chi tiết chủ đề',
        shortcutZoom: 'Phóng to hoặc thu nhỏ',
        shortcutFit: 'Căn vừa màn hình',
        shortcutClose: 'Đóng ngăn chi tiết hoặc bỏ chọn',
        streaksHeading: 'Quy tắc chuỗi ngày',
        streaksDesc: 'Mỗi ngày bạn chấm bài hoặc đánh dấu hoàn thành lý thuyết/nền tảng sẽ tính 1 ngày học. Mặc định, ngày nghỉ theo lịch sẽ bảo toàn chuỗi mà không cộng thêm ngày; bạn có thể chuyển sang chế độ nghiêm ngặt trong Cài đặt.',
        close: 'Đóng',
      },
      settingsModal: {
        title: 'Cài đặt bảng tiến độ',
        description: 'Tùy chỉnh cách tính vòng tròn tiến độ, quy tắc ngày nghỉ cho chuỗi học và hiển thị nhãn.',
        ringModeLabel: 'Chỉ số vòng tròn tiến độ',
        ringModeMastered: 'Thành thạo / Tổng số',
        ringModeAttempted: 'Đã làm / Tổng số',
        skipPolicyLabel: 'Quy tắc ngày nghỉ cho chuỗi học',
        skipPolicyPreserve: 'Bảo toàn chuỗi qua ngày nghỉ',
        skipPolicyPreserveDesc: 'Ngày nghỉ trong lịch không làm đứt chuỗi nhưng cũng không cộng thêm ngày.',
        skipPolicyStrict: 'Nghiêm ngặt (ngắt chuỗi)',
        skipPolicyStrictDesc: 'Mọi ngày không học, kể cả ngày nghỉ trong lịch, đều đặt lại chuỗi về 0.',
        showLabelsLabel: 'Hiện nhãn tiến độ chi tiết trên thẻ',
        showLabelsDesc: 'Hiển thị thêm nhãn chữ trạng thái cạnh thanh màu Xanh/Vàng/Đỏ để dễ quét nhanh.',
        resetFiltersBtn: 'Đặt lại toàn bộ bộ lọc',
        close: 'Xong',
      },
      mobile: {
        listIntro: 'Danh sách chủ đề theo thứ tự lộ trình — chạm để xem chi tiết bài học.',
        prereqShort: (weeks) => `Trước: ${weeks}`,
      },
    },
    profileCard: {
      triggerAria: (green, total, streak) =>
        `Thống kê học tập: ${green}/${total} thành thạo, chuỗi ${streak} ngày`,
      dialogLabel: 'Thẻ thống kê học viên',
      learnerName: 'Học viên Cadence',
      activeToday: 'Đã học hôm nay',
      mastered: 'Thành thạo',
      attempted: 'Đã làm',
      currentStreak: 'Chuỗi hiện tại',
      bestStreak: 'Kỷ lục chuỗi',
      masteryMix: 'Tỉ lệ thành thạo',
      green: 'Xanh',
      yellow: 'Vàng',
      red: 'Đỏ',
      theory: 'Lý thuyết',
      dueReview: 'Cần ôn tập',
      daysUnit: (_n) => 'ngày',
      openDashboard: 'Tiến độ',
      openRoadmap: 'Lộ trình',
      scopeActive: 'Lộ trình này',
      scopeAll: 'Tất cả',
      weeklyGoalLabel: 'Mục tiêu tuần',
      weeklyGoalProgress: (done, target) => `${done}/${target} lượt tuần này`,
      weeklyGoalReached: 'Đã đạt mục tiêu tuần!',
      weeklyGoalPresetsAria: 'Chọn mục tiêu học hàng tuần',
      tracksTracked: (n) => `${n} lộ trình`,
      backupNudgeTitle: 'Nhắc sao lưu dữ liệu',
      backupNudgeDesc: (days) => `Đã ${days} ngày kể từ lần sao lưu JSON gần nhất.`,
      backupNudgeNever: 'Bạn chưa xuất bản sao lưu JSON nào.',
      backupNudgeCta: 'Sao lưu ngay',
      backupNudgeDismiss: 'Nhắc sau',
    },
    backup: {
      lastBackupLabel: (dateISO, daysAgo) =>
        daysAgo === 0
          ? `Lần sao lưu gần nhất: ${dateISO} (hôm nay)`
          : `Lần sao lưu gần nhất: ${dateISO} (${daysAgo} ngày trước)`,
      neverBackedUp: 'Chưa có bản sao lưu JSON nào được ghi nhận.',
      previewTitle: 'Xem trước thay đổi khi khôi phục',
      previewDesc: (filename) => `So sánh dữ liệu hiện tại với file "${filename}" trước khi ghi đè.`,
      statAdded: 'Mục thêm mới',
      statUpdated: 'Mục cập nhật',
      statUnchanged: 'Giữ nguyên',
      statRemoved: 'Mục sẽ xóa',
      statMastered: 'Bài thành thạo',
      statTheory: 'Tuần lý thuyết',
      statFoundations: 'Bài nền tảng',
      statActivity: 'Ngày có học',
      statNotes: 'Ghi chú / Trigger đổi',
      statStartDate: 'Ngày bắt đầu',
      statSkippedDelta: 'Chênh lệch ngày nghỉ',
      changedYes: 'Có thay đổi',
      changedNo: 'Không đổi',
      unchangedNotice: 'File sao lưu trùng khớp hoàn toàn với tiến độ hiện tại.',
      confirmImport: 'Xác nhận khôi phục',
      cancel: 'Hủy',
      invalidJsonError: 'File JSON không hợp lệ hoặc bị hỏng.',
    },
  },
  en: {
    nav: {
      today: 'Today',
      dashboard: 'Dashboard',
      schedule: 'Schedule & Dates',
      reviews: 'Reviews',
      course: 'Mindmap & Theory',
      resources: 'Docs & Blogs',
      settings: 'Exports & Settings',
      mastery: 'Mastery',
      theoryShort: 'Theory',
      practiceShort: 'Practice',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      weekLabel: (w, total) => (total ? `Week ${w} / ${total}` : `Week ${w}`),
      startLabel: 'Start:',
      changeStartTitle: 'Change start date in Settings',
      skipToday: 'Skip today (+1d)',
      todaySkipped: 'Today skipped',
      skipTodayTitle: (iso) => `Mark ${iso} off and shift remaining dates +1 day`,
      attemptedTitle: 'Attempted / Total problems',
      switchToLight: 'Switch to light theme',
      switchToDark: 'Switch to dark theme',
      switchLangAria: 'Chuyển sang tiếng Việt',
      primaryNavAria: 'Primary navigation',
      mobileNavAria: 'Mobile navigation',
      quickNavAria: 'Quick navigation',
      mobileDrawerDesc: 'Primary navigation menu and study progress',
      shortDashboard: 'Progress',
      shortRoadmap: 'Roadmap',
      shortCourse: 'Theory',
      shortSchedule: 'Schedule',
      shortReviews: 'Reviews',
      shortResources: 'Docs',
      shortSettings: 'Settings',
    },
    badges: {
      difficulty: { Easy: 'Easy', Medium: 'Medium', Hard: 'Hard' },
      mastered: 'Mastered',
      review3d: 'Review +3d',
      redo37d: 'Redo +3d/+7d',
      unrated: 'Unrated',
      mock: 'Mock',
    },
    timetable: {
      ariaLabel: 'Current week cadence strip',
      title: 'Current Week',
      shifted: (n) => `${n} shifted`,
      legendMastered: 'Mastered',
      legendPlus3: '+3d',
      legendRedo: 'Redo',
      legendWeekend: 'Sat/Sun',
      weekPrefix: 'W',
      prevWeekAria: 'Go to previous week',
      nextWeekAria: 'Go to next week',
      expand12Weeks: 'View all weeks',
      collapse12Weeks: 'Hide all weeks',
      expandAllWeeks: (n) => `View all ${n} weeks`,
      collapseAllWeeks: (n) => `Hide ${n} weeks`,
      theoryDoneTag: 'Theory done',
      theoryUnreadTag: 'Theory unread',
      weekProgress: (done, total) => `${done}/${total} solved`,
      weekendTagSat: 'Sat',
      weekendTagSun: 'Sun',
    },
    stepper: {
      ariaLabel: 'Two-step flow: Theory first, Practice second',
      step1Title: (w) => `Step 1 · Week ${w} Theory`,
      step1Meta: (m) => `~${m} min · Diagram & Patterns`,
      step1DoneMeta: 'Completed · Revisit anytime',
      step2Title: 'Step 2 · LeetCode Practice',
      step2Meta: (done, total) => `${done}/${total} mastered today`,
      reviewTheoryPrompt: (w) => `Need a refresher on Week ${w} intuition or template?`,
      reviewTheoryBtn: 'View Theory',
    },
    theory: {
      readMinutes: (m) => `~${m} min read`,
      markRead: 'Mark theory understood',
      markedRead: 'Theory completed',
      openMindmap: 'Open Mindmap',
      mentalModelTitle: 'Mental Model',
      analogyLabel: 'Real-world analogy:',
      diagramTitle: 'Visual Schematic',
      signalsTitle: 'Problem Signals → Pattern Decision Table',
      colSignal: 'Prompt Signal',
      colPattern: 'Pattern & Tool',
      colComplexity: 'Time / Space',
      templateTitle: 'Canonical Python Template',
      dryRunTitle: 'Step-by-Step Dry-Run',
      dryRunInput: 'Input:',
      dryRunOutput: 'Output:',
      pitfallsTitle: 'Common Interview Pitfalls',
      proceedCta: (n) => `Got the theory → Start LeetCode Practice (${n} ${n === 1 ? 'problem' : 'problems'})`,
      proceedCtaWeek: (w) => `Start Week ${w} LeetCode Practice`,
      alreadyReadHint: 'You can always reopen this diagram and skeleton while solving problems.',
      prevWeek: 'Previous week',
      nextWeek: 'Next week',
      prerequisitesLabel: 'Builds on:',
      navMentalModel: 'Intuition',
      navDeepDive: 'Deep Dive',
      navQuotes: 'Blog Quotes',
      navPatterns: 'Patterns & Code',
      navQuiz: 'Self-Check',
      navResources: 'Resources',
      deepDiveTitle: 'In-Depth Concept Breakdown',
      keyInsightLabel: 'Key insight:',
      colOperation: 'Operation',
      colAverage: 'Average',
      colWorst: 'Worst',
      colNote: 'Notes',
      quotesTitle: 'Quotes & Insights from Authoritative Engineering Blogs',
      quotesSubtitle: 'Core principles curated from official docs and trusted interview guides to build lasting intuition.',
      quoteApplyLabel: 'Interview takeaway:',
      readOriginalArticle: 'Read original',
      quizTitle: 'Quick Comprehension Check Before LeetCode',
      quizSubtitle: 'Answer mentally before revealing — once these click, you are ready to code!',
      revealAnswer: 'Show answer',
      hideAnswer: 'Hide answer',
      resourcesTitle: 'Recommended Blogs, Docs & Visualizers',
      resourcesSubtitle: 'Curated reads and interactive visualizers to cement intuition before LeetCode.',
      openAllResources: (n) => `Browse all ${n} resources`,
    },
    mindmap: {
      viewDiagram: 'Dependency Graph',
      viewList: 'Phase List',
      viewListPhases: (n) => `${n}-Phase List`,
      legendTheoryDone: 'Theory read',
      legendInProgress: 'In progress',
      legendMastered: 'Mastered',
      legendPrereq: 'Prerequisite chain',
      inspectorPrereqs: 'Prerequisites',
      inspectorNoPrereqs: 'Starting point — no prior weeks required.',
      inspectorUnlocks: 'Unlocks next',
      inspectorFinalNode: 'Final week of the roadmap.',
      inspectorFocusPatterns: 'Focus Patterns',
      inspectorTheoryStatus: 'Theory',
      inspectorPracticeStatus: 'Practice',
      inspectorReadTheory: (w) => `Read Week ${w} Theory`,
      inspectorStartPractice: (w) => `Practice Week ${w}`,
      diagramHint: 'Click or hover any week node to highlight its full prerequisite chain.',
      diagramAria: 'Cadence DSA dependency mindmap',
      diagramAriaFor: (brand, n) => `${brand} ${n}-week dependency mindmap`,
      phaseLabel: (id) => `Phase ${id}`,
    },
    timer: {
      ariaLabel: '20-Minute Rule Study Timer',
      title: (m) => `${m}-Minute Rule Timer`,
      focusing: 'focusing',
      paused: 'paused',
      timeUp: 'time up',
      ready: 'ready',
      desc20: 'Struggle on your own for 20 min. If stuck, open the hint and study the pattern instead of staring.',
      desc35: 'Blind interview simulation: clarify constraints, brute force, optimize, code, and dry-run aloud.',
      start: 'Start',
      pause: 'Pause',
      resume: 'Resume',
      resetAria: 'Reset timer',
      logged: (m) => `Logged on problem: ${m} min`,
      reachedBanner: (m) => `${m}m reached — reveal Hint #1 & learn the trigger.`,
      openHint: 'Open Hint',
    },
    workbench: {
      openLeetCode: 'Open LeetCode',
      pythonTools: 'Python tools:',
      tabHint: 'Hint & Approach',
      tabEdges: (c, t) => `Edge Cases (${c}/${t})`,
      tabTemplate: 'Python Template',
      tabDocs: (n) => `Topic Docs (${n})`,
      hintPrompt: 'Try the brute force and pattern intuition first (20-minute rule).',
      revealHint: 'Reveal Hint #1',
      hideHint: 'Hide hint',
      edgesPrompt: 'State and dry-run these aloud before telling the interviewer you are done:',
      copy: 'Copy',
      copied: 'Copied',
      rateHeading: 'Rate mastery (auto-schedules review)',
      nextReview: (d) => `Next review: ${d}`,
      clearedQueue: 'Cleared from review queue',
      greenTitle: 'Green · Mastered',
      greenSub: 'Solved cleanly',
      yellowTitle: 'Yellow · Review',
      yellowSub: 'Re-solve in +3 days',
      redTitle: 'Red · Redo',
      redSub: 'Re-solve +3d & +7d',
      triggerLabel: '1-line Pattern Trigger (for active recall)',
      triggerPlaceholder: 'e.g. "Subarray with constraint -> Sliding window with l and r"',
      savedLocally: 'Saved locally',
      notesLabel: 'Personal notes / mistake log',
      notesPlaceholder: 'Note what tripped you up, time complexity nuance, or follow-up question...',
      timePrefix: 'Time',
      spacePrefix: 'Space',
    },
    today: {
      todayBadge: 'Today',
      dayOf: (d, total) => (total ? `Day ${d} / ${total}` : `Day ${d}`),
      weekPrefix: (w) => `Week ${w}`,
      jumpToToday: 'Jump to today',
      prevDayAria: 'Previous course day',
      nextDayAria: 'Next course day',
      dueBanner: (n) => `${n} spaced-repetition ${n === 1 ? 'problem is' : 'problems are'} due for recall review.`,
      openReviewQueue: 'Open Review Queue',
      satQueueBtn: (n) => `Saturday Review Queue (${n})`,
      coreCsHeading: (cat) => `Sunday Core CS (${cat})`,
      done: 'Done',
      markDone: 'Mark done',
      practicePrompt: 'Practice prompt: ',
      talkAloudTitle: 'Interview Talk-Aloud Loop',
      talkAloudSteps: [
        'Clarify constraints, types, duplicates, and empty input.',
        'State the brute force approach & Big-O first.',
        'Name the optimization trigger (HashMap, Window, BS, Heap).',
        'Write clean Python with clear variable names.',
        'Dry-run edge cases aloud before claiming done.',
      ],
    },
    dashboard: {
      title: 'Progress Dashboard',
      subtitle: 'Track your full roadmap pace, theory coverage, mastery mix, and immediate priorities at a glance.',
      nextActionTitle: 'Recommended next step',
      nextReviewTitle: (n) => `Clear ${n} due review ${n === 1 ? 'problem' : 'problems'}`,
      nextReviewDesc: 'Recall your due Yellow/Red items first to lock in pattern memory.',
      nextReviewBtn: 'Open Review Queue',
      nextTheoryTitle: (w, name) => `Read Week ${w} Theory: ${name}`,
      nextTheoryDesc: 'Study the visual schematic, blog quotes, and self-check before LeetCode.',
      nextTheoryBtn: 'Start Step 1 · Theory',
      nextPracticeTitle: (d, rem, total) =>
        total ? `Day ${d}/${total} · ${rem} left today` : `Day ${d} · ${rem} left today`,
      nextPracticeDesc: 'Run the 20-minute timer, talk aloud, and log a 1-line Pattern Trigger.',
      nextPracticeBtn: 'Practice Today',
      nextDoneTitle: 'Full roadmap mastered!',
      nextDoneDesc: 'You cleared every item in the roadmap. Stay sharp with timed mock sessions.',
      nextDoneBtn: 'Review Mindmap',
      paceCourseDay: (d, total) => `Day ${d}/${total}`,
      paceProjectedEnd: (date) => `Projected finish ${date}`,
      paceShifted: (n) => `${n}d shifted`,
      metricPractice: 'Mastered',
      metricTheory: 'Theory',
      metricCoreCs: 'Core CS',
      metricStudyTime: 'Logged time',
      minutesUnit: (m) => `${m} min`,
      phasesTitle: 'Phase & Week Progress',
      phasesSubtitle: 'Click any week or theory pill to jump straight into study.',
      openMindmapBtn: 'Open Mindmap',
      openTheoryAria: (w) => `Read Week ${w} theory`,
      openPracticeAria: (w) => `Practice Week ${w}`,
      masteryMixTitle: 'Mastery Mix & Difficulty',
      legendMastered: 'Mastered',
      legendYellow: 'Review +3d',
      legendRed: 'Redo',
      legendUnstarted: 'Not started',
      difficultyHeading: 'By difficulty',
      attentionTitle: 'Needs Attention',
      attentionEmptyTitle: 'No Yellow/Red items yet',
      attentionEmptyDesc: 'Overdue or Red/Yellow items appear here automatically for quick drills.',
      attentionActionBtn: 'Drill',
      viewAllReviewsBtn: 'All reviews',
      activityTitle: 'Last 14 Days Activity',
      streakLabel: (d) => `${d}-day streak`,
      activeDaysLabel: (d) => `${d}/14 active days`,
      activityEmptyHint: 'Rate your first problem in Today to start tracking daily rhythm.',
      activityCountAria: (date, n) => `${date}: ${n} rated`,
      charts: {
        paceTitle: 'Progress Charts',
        tabBurnUp: 'Cumulative Burn-Up',
        tabColumns: 'Weekly Stacked Bars',
        legendPlanned: 'Planned',
        legendAttempted: 'Attempted',
        legendMastered: 'Mastered',
        burnUpHint: 'Hover or select any week to compare actual vs planned pace.',
        columnsHint: 'Click any week column to open it; green dot marks completed theory.',
        radarTitle: 'Skill Radar by Domain',
        radarSubtitle: 'Compare Theory + Attempted readiness against true Mastery.',
        radarReadiness: 'Readiness (Theory + Tried)',
        radarMastery: 'Mastered',
        radarAxisDetail: (mastered, total, tDone, tTotal) => `Mastered ${mastered}/${total} · Theory ${tDone}/${tTotal}`,
        donutCenterLabel: 'mastered',
        weekTooltip: (w, planned, attempted, mastered) => `W${w}: Plan ${planned} · Tried ${attempted} · Mastered ${mastered}`,
        activityAxisUnit: 'probs',
      },
    },
    schedule: {
      title: 'Course Schedule & Dates',
      shiftedSuffix: (n) => ` · ${n} day(s) shifted`,
      timelineBtn: 'Timeline List',
      calendarBtn: 'Monthly Calendar',
      searchPlaceholder: 'Search problem, date, pattern, or trigger...',
      searchAria: 'Search schedule',
      allWeeks: 'All weeks',
      weekOption: (w, t) => `Week ${w}: ${t}`,
      allDiff: 'All difficulties',
      allRatings: 'All ratings',
      ratingNone: 'Unrated',
      ratingGreen: 'Mastered (Green)',
      ratingYellow: 'Review +3d (Yellow)',
      ratingRed: 'Redo (Red)',
      emptyTitle: 'No matching problems',
      emptyDesc: 'Try clearing your search or widening the week, difficulty, or rating filters.',
      clearFilters: 'Clear filters',
      masteredCount: (d, t) => `${d}/${t} mastered`,
      colDate: 'Date',
      colSlot: 'Slot',
      colProblem: 'Problem',
      colDiff: 'Diff',
      colPattern: 'Pattern',
      colStatus: 'Status',
      colAction: 'Action',
      slotSat: 'Sat Review+New',
      slotSun: 'Sun New+CS',
      triggerPrefix: 'Trigger:',
      openBtn: 'Open',
      prevMonthAria: 'Previous month',
      nextMonthAria: 'Next month',
      startMonthBtn: 'Start month',
      dayOff: 'Day off',
      dueSuffix: (n) => `${n} due`,
      markedOffDesc: 'Marked as day off (schedule shifted)',
      weekSlotDesc: (w, slot) => `Week ${w} · ${slot}`,
      outsideDesc: 'Outside scheduled course days',
      unskipDay: 'Unskip day',
      markDayOff: 'Mark day off',
      studyNow: 'Study now',
      shiftedHelp: 'All problems originally scheduled on this day moved forward to the next open day.',
      outsideHelp: 'Select any scheduled date in the calendar to inspect problems or mark a busy workday off.',
    },
    reviews: {
      title: 'Spaced Repetition Reviews',
      subtitle: 'Clear Yellow (+3d) and Red (+3d & +7d) problems every Saturday without memorizing solutions.',
      statDue: 'Due now',
      statSat: 'Saturday queue',
      statUpcoming: 'Upcoming',
      statMastered: 'Mastered',
      tabDue: (n) => `Due Now (${n})`,
      tabSat: (n) => `Saturday Queue (${n})`,
      tabUpcoming: (n) => `Upcoming (${n})`,
      tabMastered: (n) => `Mastered (${n})`,
      dueLabel: (d, days) => {
        if (days === null) return `Due ${d}`;
        if (days < 0) return `Due ${d} (${Math.abs(days)}d overdue)`;
        if (days === 0) return `Due ${d} (today)`;
        return `Due ${d} (in ${days}d)`;
      },
      reviewCount: (n) => `Reviews: ${n}`,
      peekTrigger: 'Peek saved Pattern Trigger',
      hideTriggerAria: 'Hide pattern trigger',
      btnGreen: 'Green',
      btnPlus3: '+3d',
      btnRedo: 'Redo',
      btnPractice: 'Practice',
      emptyDueTitle: 'All caught up on due reviews',
      emptyDueDesc: 'Any problem you rate Yellow (+3d) or Red (+3d & +7d) in the Today workbench will automatically appear here on its due date.',
      emptySatTitle: 'Saturday queue is clear',
      emptySatDesc: 'Problems scheduled for review between now and this coming Saturday are grouped here for your first 60-minute weekend block.',
      emptyUpTitle: 'No upcoming reviews scheduled',
      emptyUpDesc: 'Once you tag problems Yellow or Red, future +3d and +7d checkpoints will appear in chronological order.',
      emptyMastTitle: 'No mastered problems yet',
      emptyMastDesc: 'Rate a problem Green after solving it cleanly without peeking at the solution to archive it here.',
    },
    course: {
      title: 'Mindmap & Theory',
      subtitle: 'See the full dependency graph, master core foundations, and build visual intuition before practice.',
      tabMindmap: 'Dependency Mindmap',
      tabTheory: 'Weekly Theory',
      tabWeeks: 'Curriculum',
      tabPython: 'Python & Big-O',
      tried: (n) => `${n} tried`,
      openBtn: 'Open',
      bigOTitle: 'Input Size (n) → Expected Time Complexity',
      colConstraint: 'Constraint',
      colComplexity: 'Target Complexity',
      colPatterns: 'Typical Interview Patterns',
    },
    resources: {
      title: 'Docs, Blogs & Technical Sources',
      subtitle: (n) => `${n} curated official Python docs, pattern deep dives, interactive visualizers, and Core CS guides.`,
      searchPlaceholder: 'Search Python docs, blogs, graphs, SQL...',
      searchAria: 'Search resources',
      allTopics: 'All topics',
      topicAria: 'Filter resources by topic',
      savedBtn: (n) => `Saved (${n})`,
      categoryLabels: {
        All: 'All',
        'Official Docs': 'Official Docs',
        'Pattern Blog': 'Pattern Blog',
        'Engineering Blog': 'Engineering Blog',
        'Roadmap & Sheet': 'Roadmap & Sheet',
        Visualizer: 'Visualizer',
        'Core CS': 'Core CS',
        'Interview Craft': 'Interview Craft',
      },
      emptyTitle: 'No resources match your filters',
      emptyDesc: 'Try broadening your search, switching categories, or turning off the Saved filter.',
      resetFilters: 'Reset filters',
      openLink: 'Open link',
      saveAria: (t) => `Save ${t}`,
      unsaveAria: (t) => `Remove ${t} from saved`,
    },
    settings: {
      title: 'Exports & Schedule Settings',
      subtitle: 'Pick your start date, customize your 9–6 study windows, skip holidays, and export your full dated course listing.',
      dateSectionTitle: 'Start Date & 9–6 Study Slots',
      startDateLabel: 'Course Start Date (Day 1)',
      projectedEnd: 'Projected finish date:',
      courseDaysNote: '(all course days)',
      weekdayTimeLabel: 'Mon–Fri Start Time',
      weekendTimeLabel: 'Sat–Sun Start Time',
      skippedHeading: 'Skipped / Holiday Dates (auto-shifts schedule forward)',
      customSkipAria: 'Add a custom date to skip',
      skipDateBtn: 'Skip date',
      noSkipped: 'No dates skipped yet — running continuously.',
      removeSkipAria: (d) => `Remove skipped date ${d}`,
      exportSectionTitle: 'Export Date Listing & Backup',
      exportDesc: (s) => `Every export uses your current Start Date (${s}), skipped holidays, and study times.`,
      expMdTitle: 'Markdown (.md)',
      expMdSub: 'Roadmap checklist',
      expIcsTitle: 'Calendar (.ics)',
      expIcsSub: 'Google / Apple Calendar',
      expCsvTitle: 'Spreadsheet (.csv)',
      expCsvSub: 'Excel / Google Sheets',
      expJsonTitle: 'Backup (.json)',
      expJsonSub: 'Notes, ratings & settings',
      restoreBtn: 'Restore from JSON',
      previewMd: 'Preview .md listing',
      hideMd: 'Hide .md preview',
      dangerTitle: 'Reset local progress',
      dangerDesc: 'Clears ratings, Pattern Triggers, notes, skipped dates, and timer logs from this browser. Export a JSON backup first.',
      resetBtn: 'Reset progress',
      dialogTitle: 'Reset all local progress?',
      dialogDesc: 'This permanently clears all Green/Yellow/Red ratings, Pattern Triggers, notes, and skipped dates stored in this browser. This cannot be undone unless you downloaded a JSON backup.',
      cancel: 'Cancel',
      confirmReset: 'Yes, reset everything',
    },
    toasts: {
      skippedToday: (iso) => `Skipped ${iso} — all remaining sessions shifted +1 day.`,
      alreadySkipped: (iso) => `${iso} is already marked as skipped.`,
      ratedGreen: 'Marked Green — cleared from review queue.',
      ratedYellow: 'Marked Yellow — queued for review in +3 days.',
      ratedRed: 'Marked Red — queued for redo in +3 days & +7 days.',
      theoryMarkedDone: (w) => `Week ${w} theory marked complete — switching to LeetCode practice.`,
      reviewUpdated: (l) => `Updated review status to ${l.toUpperCase()}.`,
      restoredDate: (iso) => `Restored ${iso} — schedule recalculated.`,
      markedOffDate: (iso) => `Marked ${iso} off — remaining sessions shifted forward.`,
      startChanged: (iso) => `Schedule recalculated starting ${iso}.`,
      presetApplied: (l) => `Applied ${l}.`,
      presetRemoved: (l) => `Removed ${l}.`,
      customSkipped: (iso) => `Skipped ${iso} and shifted schedule forward.`,
      expMd: 'Downloaded dated Markdown schedule (.md).',
      expIcs: 'Downloaded iCalendar (.ics) schedule.',
      expCsv: 'Downloaded spreadsheet export (.csv).',
      expJson: 'Downloaded full JSON progress backup.',
      restoredBackup: 'Progress backup restored cleanly.',
      restoredBackupFile: (name) => `Restored backup from "${name}".`,
      resetDone: 'Local progress reset to defaults.',
    },
    foundations: {
      tabLabel: 'Core Foundations',
      bannerTitle: 'Before You Start: Core Foundations',
      bannerDesc: (done, total) =>
        `${done}/${total} foundation topics understood. Reviewing these first makes every weekly theory and exercise click faster.`,
      bannerCta: 'Open Core Foundations',
      progressLabel: (done, total) => `${done} / ${total} understood`,
      readMinutes: (m) => `~${m} min read`,
      whyItMatters: 'Why This Matters First',
      coreConcepts: 'Core Concepts',
      rulesOfThumb: 'Rules of Thumb',
      comparisonTitle: 'Quick Comparison',
      codeExamplesTitle: 'Worked Examples',
      pitfallsTitle: 'Common Pitfalls',
      quickCheckTitle: 'Quick Check',
      quickCheckSubtitle: 'Answer mentally before revealing to make sure the intuition sticks.',
      relatedResources: 'Related Resources',
      markUnderstood: 'Mark Understood',
      understood: 'Understood',
      markAllDone: 'Mark All Understood',
      allDoneBadge: 'All foundations completed',
      readyWeek1Cta: 'Ready: Go to Week 1 Theory',
      prevTopic: 'Previous topic',
      nextTopic: 'Next topic',
      emptyTitle: 'No standalone foundation modules for this track.',
      totalTimeLabel: (count, totalMin) => {
        if (totalMin < 60) return `${count} topics · ~${totalMin} min read`;
        const hrs = Math.round((totalMin / 60) * 10) / 10;
        return `${count} topics · ~${hrs} hrs reading`;
      },
      deepReadingsTitle: 'Go Deeper — Books, Technical Blogs & Primary Sources',
      deepReadingsSubtitle:
        'Dive into these canonical book chapters, papers, and engineering blogs for proofs, internals, and trade-offs.',
      deepReadingKinds: {
        book: 'Book',
        blog: 'Blog',
        paper: 'Paper',
        docs: 'Docs',
        course: 'Course',
        visualizer: 'Visualizer',
      },
      deepReadingLevels: {
        core: 'Core',
        deep: 'Deep',
        reference: 'Reference',
      },
      deepReadingSectionLabel: 'Read:',
      openExternal: 'Open source',
      tocTitle: 'On this page',
      backToTop: 'Back to top',
      jumpNavAria: 'Foundation topic section navigation',
      jump: {
        concepts: 'Concepts',
        comparison: 'Comparison',
        examples: 'Examples',
        pitfalls: 'Pitfalls',
        quickCheck: 'Quick Check',
        deepReadings: 'Go Deeper',
        resources: 'Resources',
      },
    },
    auth: {
      title: 'Unlock Cadence DSA',
      subtitle: 'Enter your personal access key to open your study workbench.',
      keyLabel: 'Access Key',
      keyPlaceholder: 'Enter access key...',
      submit: 'Unlock',
      verifying: 'Verifying...',
      showKeyAria: 'Show access key',
      hideKeyAria: 'Hide access key',
      invalidError: 'Incorrect access key. Please try again.',
      emptyError: 'Please enter an access key.',
      notConfiguredError: 'APP_ACCESS_KEY is not configured on the server.',
      networkError: 'Unable to reach the authentication server.',
      checkingSession: 'Checking session...',
      lockButton: 'Lock',
      lockButtonTitle: 'Lock app & sign out',
      lockedToast: 'Session locked.',
      sessionHint: 'Your session stays unlocked for 30 days via a secure HttpOnly cookie.',
    },
    roadmapBoard: {
      navLabel: 'Roadmap',
      pageTitle: 'Roadmap Progress Board',
      pageSubtitle: 'Explore prerequisite dependencies, topic mastery mix, and daily study streaks across all tracks.',
      canvas: {
        ariaLabel: (brand) => `${brand} roadmap progress canvas`,
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
        fitToScreen: 'Fit to screen',
        resetView: 'Reset view',
        zoomPercent: (pct) => `${pct}%`,
        panHint: 'Drag to pan · Scroll to zoom',
        controlsAriaLabel: 'Canvas zoom controls',
        prereqLabel: 'Prerequisites',
        unlocksLabel: 'Unlocks',
        nodeAriaLabel: (week, title, mastered, total, statusLabel) =>
          `Week ${week}: ${title} — ${mastered}/${total} mastered (${statusLabel})`,
      },
      status: {
        mastered: 'Mastered',
        inProgress: 'In progress',
        needsReview: 'Needs review',
        untouched: 'Not started',
        theoryDone: 'Theory done',
        theoryUnread: 'Theory unread',
      },
      drawer: {
        close: 'Close topic drawer',
        itemsCount: (shown, total) =>
          shown === total ? `${total} items` : `Showing ${shown}/${total} items`,
        masteryMixLabel: 'Mastery mix',
        ratingLabel: 'Rating',
        typeOrDifficultyLabel: 'Difficulty / Type',
        openInToday: 'Open in Today',
        startWeekPractice: (week) => `Practice Week ${week}`,
        openWeekTheory: (week) => `Read Week ${week} Theory`,
        prerequisitesHeading: 'Prerequisites',
        noPrerequisites: 'Starting topic — no prior weeks required.',
        unlocksHeading: 'Unlocks next',
        finalNode: 'Final topic in this roadmap.',
        emptyFilterTitle: 'No items match active filters',
        emptyFilterDesc: 'Reset filters from the sidebar to see every item in this topic.',
        resetFilters: 'Reset filters',
        activeFilterBadge: (label) => `Filtered: ${label}`,
        itemsHeading: 'Items',
      },
      stats: {
        title: 'Stats & Controls',
        ringAriaLabel: (label, value, total, pct) => `${label}: ${value} of ${total} (${pct}%)`,
        ringMasteredLabel: 'Mastered',
        ringMasteredDef: 'Green-rated / total items',
        ringAttemptedLabel: 'Attempted',
        ringAttemptedDef: 'Rated (G/Y/R) / total items',
        breakdownTitle: 'Breakdown',
        breakdownFilterHint: 'Click a row to filter items on the board',
        breakdownActiveAria: (label) => `Filtered by ${label} — click to clear`,
        breakdownLabels: {
          difficulty: { Easy: 'Easy', Medium: 'Medium', Hard: 'Hard' },
          exerciseType: {
            drill: 'Drill',
            design: 'Design',
            lab: 'Lab',
            incident: 'Incident',
            mock: 'Mock',
          },
          fallbackOther: 'Other',
        },
        breakdownDimensions: {
          difficulty: 'By difficulty',
          exerciseType: 'By exercise type',
          kind: 'By item kind',
        },
        trackSelectorLabel: 'Track',
        trackSelectorAria: 'Select active study track',
      },
      actions: {
        pickRandom: 'Pick random unsolved',
        allSolvedToast: 'All items matching the current filters are already mastered!',
        resetFilters: 'Reset filters',
        help: 'Help & legend',
        settings: 'Settings',
      },
      calendar: {
        title: 'Activity & Streaks',
        prevMonth: 'Previous month',
        nextMonth: 'Next month',
        jumpToToday: 'Today',
        todayBadge: 'Today',
        activeDayAria: (dateISO, count, isToday) =>
          `${dateISO}${isToday ? ' (today)' : ''}: ${count} ${count === 1 ? 'activity' : 'activities'}`,
        inactiveDayAria: (dateISO, isToday) =>
          `${dateISO}${isToday ? ' (today)' : ''}: no activity`,
        skippedDayLabel: 'Scheduled skip day',
        legendLess: 'Less',
        legendMore: 'More',
        legendActive: 'Active',
        legendToday: 'Today',
        eodCountdownLabel: 'Time left today',
        eodCountdownAria: (formatted) => `Time remaining today: ${formatted}`,
      },
      streaks: {
        currentStreakLabel: 'Current Streak',
        bestStreakLabel: 'Best Streak',
        daysUnit: (n) => (n === 1 ? '1 day' : `${n} days`),
        keepStreakPrompt: 'Solve one problem a day to keep your streak',
        preservedBySkipNote: 'Today is a scheduled skip day — your streak is preserved.',
        policyPreserveNote: 'Skipped schedule days preserve your streak without incrementing.',
        policyStrictNote: 'Strict mode: skipped days break your streak.',
      },
      helpModal: {
        title: 'Roadmap Board Guide',
        description: 'How G/Y/R mastery states, prerequisite edges, progress rings, and streak rules work.',
        masteryHeading: 'Mastery states',
        masteryGreenDesc: 'Green — Mastered: solved confidently and cleared from the review queue.',
        masteryYellowDesc: 'Yellow — Learning: scheduled for spaced-repetition review.',
        masteryRedDesc: 'Red — Needs review: struggled recently, prioritize retrying soon.',
        masteryNoneDesc: 'Not started: no rating recorded yet.',
        edgesHeading: 'Prerequisite edges',
        edgesDesc: 'Curved arrows link prerequisite topics to what they unlock. Hover or select any node to highlight its chain.',
        ringHeading: 'Progress ring metric',
        ringDesc: 'Switch between "Mastered / total" (green items only) and "Attempted / total" (any G/Y/R-rated item).',
        shortcutsHeading: 'Keyboard shortcuts',
        shortcutMove: 'Move between topics',
        shortcutOpen: 'Open topic drawer',
        shortcutZoom: 'Zoom in or out',
        shortcutFit: 'Fit roadmap to screen',
        shortcutClose: 'Close drawer or clear selection',
        streaksHeading: 'Streak rules',
        streaksDesc: 'Any day you rate an item or complete a theory/foundation module counts as an active day. By default, scheduled skip days preserve your streak without incrementing; switch to Strict mode in Settings to count them as gaps.',
        close: 'Close',
      },
      settingsModal: {
        title: 'Board Settings',
        description: 'Configure the progress ring definition, streak skipped-day policy, and node label density.',
        ringModeLabel: 'Progress ring metric',
        ringModeMastered: 'Mastered / total',
        ringModeAttempted: 'Attempted / total',
        skipPolicyLabel: 'Skipped schedule day policy',
        skipPolicyPreserve: 'Preserve streak across skip days',
        skipPolicyPreserveDesc: 'Scheduled skip days bridge gaps without incrementing your streak count.',
        skipPolicyStrict: 'Strict (break streak)',
        skipPolicyStrictDesc: 'Any inactive day, including scheduled skip days, resets the streak to 0.',
        showLabelsLabel: 'Show status text on topic cards',
        showLabelsDesc: 'Display compact status text beside the G/Y/R mastery bar for faster scanning.',
        resetFiltersBtn: 'Reset all filters',
        close: 'Done',
      },
      mobile: {
        listIntro: 'Topics stacked in roadmap order — tap any topic to inspect items.',
        prereqShort: (weeks) => `Prereqs: ${weeks}`,
      },
    },
    profileCard: {
      triggerAria: (green, total, streak) =>
        `Study stats: ${green}/${total} mastered, ${streak}-day streak`,
      dialogLabel: 'Learner stats card',
      learnerName: 'Cadence Learner',
      activeToday: 'Active today',
      mastered: 'Mastered',
      attempted: 'Attempted',
      currentStreak: 'Current streak',
      bestStreak: 'Best streak',
      masteryMix: 'Mastery mix',
      green: 'Green',
      yellow: 'Yellow',
      red: 'Red',
      theory: 'Theory',
      dueReview: 'Due for review',
      daysUnit: (n) => (n === 1 ? 'day' : 'days'),
      openDashboard: 'Dashboard',
      openRoadmap: 'Roadmap',
      scopeActive: 'This track',
      scopeAll: 'All tracks',
      weeklyGoalLabel: 'Weekly goal',
      weeklyGoalProgress: (done, target) => `${done}/${target} this week`,
      weeklyGoalReached: 'Weekly goal reached!',
      weeklyGoalPresetsAria: 'Choose weekly study goal',
      tracksTracked: (n) => (n === 1 ? '1 track' : `${n} tracks`),
      backupNudgeTitle: 'Backup reminder',
      backupNudgeDesc: (days) => `It has been ${days} days since your last JSON backup.`,
      backupNudgeNever: 'You have not exported a JSON backup yet.',
      backupNudgeCta: 'Back up now',
      backupNudgeDismiss: 'Later',
    },
    backup: {
      lastBackupLabel: (dateISO, daysAgo) =>
        daysAgo === 0
          ? `Last backup: ${dateISO} (today)`
          : `Last backup: ${dateISO} (${daysAgo === 1 ? '1 day' : `${daysAgo} days`} ago)`,
      neverBackedUp: 'No JSON backup recorded yet.',
      previewTitle: 'Preview Import Changes',
      previewDesc: (filename) => `Compare your current progress against "${filename}" before restoring.`,
      statAdded: 'Items added',
      statUpdated: 'Items updated',
      statUnchanged: 'Unchanged',
      statRemoved: 'Items removed',
      statMastered: 'Mastered',
      statTheory: 'Theory weeks',
      statFoundations: 'Foundations',
      statActivity: 'Active days',
      statNotes: 'Notes / Triggers changed',
      statStartDate: 'Start date',
      statSkippedDelta: 'Skipped days delta',
      changedYes: 'Changed',
      changedNo: 'Unchanged',
      unchangedNotice: 'This backup matches your current progress with no differences.',
      confirmImport: 'Confirm restore',
      cancel: 'Cancel',
      invalidJsonError: 'Backup file is not valid JSON.',
    },
  },
};

export function getCopy(lang: Language): UICopy {
  return UI_COPY[lang] ?? UI_COPY.vi;
}

export interface TrackCopy {
  brand: string;
  trackLabel: string;
  shortLabel: string;
  compactLabel: string;
  switcherAriaLabel: string;
  capsuleLabel: string;
  practiceLabel: string;
  toolkitTabTitle: string;
  toolkitDocAriaSuffix: string;
  quickTableTitle: string;
  quickTableColConstraint: string;
  quickTableColComplexity: string;
  quickTableColPatterns: string;
  theoryNavPatterns: string;
  theorySignalsTitle: string;
  theoryColSignal: string;
  theoryColPattern: string;
  theoryColComplexity: string;
  theoryTemplateTitle: string;
  theoryDryRunTitle: string;
  theoryDryRunInput: string;
  theoryDryRunOutput: string;
  theoryColOperation: string;
  theoryColAverage: string;
  theoryColWorst: string;
  theoryColNote: string;
  theoryQuizTitle: string;
  theoryQuizSubtitle: string;
  theoryProceedCta: (n: number) => string;
  theoryProceedCtaWeek: (w: number) => string;
  theoryResourcesSubtitle: string;
  timerDescPractice: string;
  timerDescMock: string;
  timerReachedBanner: (m: number) => string;
  dashboardNextTheoryDesc: string;
  dashboardNextPracticeDesc: string;
  dashboardNextDoneDesc: (total: number) => string;
  dashboardRadarTitle: string;
  dashboardActivityAxisUnit: string;
  weekProgress: (done: number, total: number) => string;
  diagramAria: string;
  diagramAriaFor: (brand: string, weeks: number) => string;
  courseSubtitle: string;
  resourcesSubtitle: (n: number) => string;
  resourcesSearchPlaceholder: string;
  scheduleSearchPlaceholder: string;
  scheduleColProblem: string;
  scheduleColPattern: string;
  scheduleSlotSun: string;
  reviewsSubtitle: string;
  reviewsEmptyDueDesc: string;
  reviewsEmptySatDesc: string;
  reviewsEmptyUpDesc: string;
  reviewsEmptyMastDesc: string;
  settingsSubtitle: string;
  settingsExpMdSub: string;
  settingsExpIcsSub: string;
  settingsExportDesc: (start: string) => string;
  toastsTheoryMarkedDone: (w: number) => string;
  toastsExpIcs: string;
  exportPrefix: string;
  switchedToToast: string;
  loadingTrack: string;
  importMismatchError: string;
  exerciseTypeLabels: Record<StudyExerciseType, string>;
  openReferenceLabel: string;
  authTitle: string;
}

const TRACK_COPY: Record<TrackId, Record<Language, TrackCopy>> = {
  dsa: {
    vi: {
      brand: 'Cadence DSA',
      trackLabel: 'DSA',
      shortLabel: 'DSA',
      compactLabel: 'DSA',
      switcherAriaLabel: 'Chuyển đổi lộ trình học',
      capsuleLabel: 'Core CS',
      practiceLabel: 'LeetCode',
      toolkitTabTitle: 'Python & Big-O',
      toolkitDocAriaSuffix: 'Docs Python',
      quickTableTitle: 'Kích thước input (n) → Độ phức tạp mong đợi',
      quickTableColConstraint: 'Giới hạn n',
      quickTableColComplexity: 'Độ phức tạp mục tiêu',
      quickTableColPatterns: 'Pattern phỏng vấn thường gặp',
      theoryNavPatterns: 'Pattern & Code',
      theorySignalsTitle: 'Nhận diện tín hiệu đề bài → Chọn Pattern',
      theoryColSignal: 'Tín hiệu trong đề',
      theoryColPattern: 'Pattern & Công cụ',
      theoryColComplexity: 'Time / Space',
      theoryTemplateTitle: 'Khung code Python chuẩn',
      theoryDryRunTitle: 'Chạy tay từng bước (Dry-Run)',
      theoryDryRunInput: 'Đầu vào:',
      theoryDryRunOutput: 'Kết quả:',
      theoryColOperation: 'Thao tác',
      theoryColAverage: 'Trung bình',
      theoryColWorst: 'Xấu nhất',
      theoryColNote: 'Lưu ý',
      theoryQuizTitle: 'Tự kiểm tra nhanh trước khi vào LeetCode',
      theoryQuizSubtitle: 'Tự trả lời trong đầu rồi mới mở đáp án — nắm chắc phần này là bạn đã sẵn sàng code!',
      theoryProceedCta: (n) => `Đã hiểu lý thuyết → Vào Thực hành LeetCode (${n} bài)`,
      theoryProceedCtaWeek: (w) => `Vào Thực hành LeetCode Tuần ${w}`,
      theoryResourcesSubtitle: 'Đọc thêm hoặc mở công cụ mô phỏng trực quan nếu bạn muốn đào sâu trước khi thực hành.',
      timerDescPractice: 'Tự nghĩ trong 20 phút. Nếu kẹt, mở gợi ý để hiểu pattern thay vì ngồi nhìn màn hình.',
      timerDescMock: 'Mô phỏng phỏng vấn: hỏi rõ điều kiện, brute force, tối ưu, code và chạy tay edge cases.',
      timerReachedBanner: (m) => `Đã đủ ${m} phút — mở Gợi ý #1 & ghi lại dấu hiệu pattern.`,
      dashboardNextTheoryDesc: 'Xem sơ đồ trực quan, trích dẫn blog và tự kiểm tra nhanh trước khi vào LeetCode.',
      dashboardNextPracticeDesc: 'Bật đồng hồ quy tắc 20 phút, nói to từng bước và ghi 1 dòng dấu hiệu pattern.',
      dashboardNextDoneDesc: (total) => `Bạn đã phủ xanh toàn bộ ${total} bài. Duy trì ôn tập bài Đỏ/Vàng và luyện nói mock 35 phút.`,
      dashboardRadarTitle: 'Biểu đồ Năng lực 8 Nhóm DSA',
      dashboardActivityAxisUnit: 'bài',
      weekProgress: (done, total) => `${done}/${total} bài`,
      diagramAria: 'Mindmap phụ thuộc lộ trình Cadence DSA',
      diagramAriaFor: (brand, n) => `Mindmap phụ thuộc ${n} tuần ${brand}`,
      courseSubtitle: 'Nhìn toàn cảnh phụ thuộc lộ trình, nắm vững nền tảng và trực giác từng tuần trước khi luyện LeetCode.',
      resourcesSubtitle: (n) => `${n} tài liệu Python chính thức, blog phân tích pattern, trình trực quan và nguồn Core CS.`,
      resourcesSearchPlaceholder: 'Tìm docs Python, blog, đồ thị, SQL...',
      scheduleSearchPlaceholder: 'Tìm tên bài, ngày, pattern hoặc dấu hiệu...',
      scheduleColProblem: 'Bài toán',
      scheduleColPattern: 'Pattern',
      scheduleSlotSun: 'CN Mới + CS',
      reviewsSubtitle: 'Dọn dẹp hàng đợi Vàng (+3 ngày) và Đỏ (+3 & +7 ngày) mỗi sáng Thứ 7 để nhớ pattern bền lâu.',
      reviewsEmptyDueDesc: 'Mọi bài bạn chấm Vàng (+3 ngày) hoặc Đỏ (+3 & +7 ngày) sẽ tự hiện ở đây khi đến hạn.',
      reviewsEmptySatDesc: 'Các bài đến hạn từ hôm nay đến Thứ 7 tới sẽ được gom vào đây cho khung 60 phút cuối tuần.',
      reviewsEmptyUpDesc: 'Sau khi bạn đánh giá bài Vàng hoặc Đỏ, các mốc +3 ngày / +7 ngày sẽ xếp theo thứ tự thời gian.',
      reviewsEmptyMastDesc: 'Chấm Xanh sau khi tự giải trôi chảy không nhìn lời giải để lưu vào kho này.',
      settingsSubtitle: 'Chọn ngày bắt đầu, chỉnh khung giờ 9–6, đánh dấu ngày nghỉ lễ và xuất toàn bộ lịch theo ngày.',
      settingsExpMdSub: 'Checklist lộ trình',
      settingsExpIcsSub: 'Google / Apple Calendar',
      settingsExportDesc: (s) => `Mọi file xuất đều cập nhật theo ngày bắt đầu (${s}), ngày nghỉ và khung giờ của bạn.`,
      toastsTheoryMarkedDone: (w) => `Đã hoàn thành Lý thuyết Tuần ${w} — chuyển sang Thực hành LeetCode.`,
      toastsExpIcs: 'Đã tải xuống file lịch iCalendar (.ics).',
      exportPrefix: 'cadence-dsa',
      switchedToToast: 'Đã chuyển sang lộ trình DSA.',
      loadingTrack: 'Đang tải lộ trình DSA...',
      importMismatchError: 'File sao lưu này không thuộc lộ trình DSA. Vui lòng chuyển sang đúng lộ trình trước khi khôi phục.',
      exerciseTypeLabels: {
        drill: 'Drill',
        design: 'Thiết kế',
        lab: 'Lab',
        incident: 'Sự cố',
        mock: 'Mock',
      },
      openReferenceLabel: 'Mở LeetCode',
      authTitle: 'Mở khóa Cadence DSA',
    },
    en: {
      brand: 'Cadence DSA',
      trackLabel: 'DSA',
      shortLabel: 'DSA',
      compactLabel: 'DSA',
      switcherAriaLabel: 'Switch study track',
      capsuleLabel: 'Core CS',
      practiceLabel: 'LeetCode',
      toolkitTabTitle: 'Python & Big-O',
      toolkitDocAriaSuffix: 'Python docs',
      quickTableTitle: 'Input Size (n) → Expected Time Complexity',
      quickTableColConstraint: 'Constraint',
      quickTableColComplexity: 'Target Complexity',
      quickTableColPatterns: 'Typical Interview Patterns',
      theoryNavPatterns: 'Patterns & Code',
      theorySignalsTitle: 'Problem Signals → Pattern Decision Table',
      theoryColSignal: 'Prompt Signal',
      theoryColPattern: 'Pattern & Tool',
      theoryColComplexity: 'Time / Space',
      theoryTemplateTitle: 'Canonical Python Template',
      theoryDryRunTitle: 'Step-by-Step Dry-Run',
      theoryDryRunInput: 'Input:',
      theoryDryRunOutput: 'Output:',
      theoryColOperation: 'Operation',
      theoryColAverage: 'Average',
      theoryColWorst: 'Worst',
      theoryColNote: 'Notes',
      theoryQuizTitle: 'Quick Comprehension Check Before LeetCode',
      theoryQuizSubtitle: 'Answer mentally before revealing — once these click, you are ready to code!',
      theoryProceedCta: (n) => `Got the theory → Start LeetCode Practice (${n} ${n === 1 ? 'problem' : 'problems'})`,
      theoryProceedCtaWeek: (w) => `Start Week ${w} LeetCode Practice`,
      theoryResourcesSubtitle: 'Curated reads and interactive visualizers to cement intuition before LeetCode.',
      timerDescPractice: 'Struggle on your own for 20 min. If stuck, open the hint and study the pattern instead of staring.',
      timerDescMock: 'Blind interview simulation: clarify constraints, brute force, optimize, code, and dry-run aloud.',
      timerReachedBanner: (m) => `${m}m reached — reveal Hint #1 & learn the trigger.`,
      dashboardNextTheoryDesc: 'Study the visual schematic, blog quotes, and self-check before LeetCode.',
      dashboardNextPracticeDesc: 'Run the 20-minute timer, talk aloud, and log a 1-line Pattern Trigger.',
      dashboardNextDoneDesc: (total) => `You cleared all ${total} problems. Stay sharp with timed 35-minute mocks.`,
      dashboardRadarTitle: '8-Domain DSA Skill Radar',
      dashboardActivityAxisUnit: 'probs',
      weekProgress: (done, total) => `${done}/${total} solved`,
      diagramAria: 'Cadence DSA dependency mindmap',
      diagramAriaFor: (brand, n) => `${brand} ${n}-week dependency mindmap`,
      courseSubtitle: 'See the full dependency graph, master core foundations, and build visual intuition before jumping into LeetCode.',
      resourcesSubtitle: (n) => `${n} curated official Python docs, pattern deep dives, interactive visualizers, and Core CS guides.`,
      resourcesSearchPlaceholder: 'Search Python docs, blogs, graphs, SQL...',
      scheduleSearchPlaceholder: 'Search problem, date, pattern, or trigger...',
      scheduleColProblem: 'Problem',
      scheduleColPattern: 'Pattern',
      scheduleSlotSun: 'Sun New+CS',
      reviewsSubtitle: 'Clear Yellow (+3d) and Red (+3d & +7d) problems every Saturday without memorizing solutions.',
      reviewsEmptyDueDesc: 'Any problem you rate Yellow (+3d) or Red (+3d & +7d) in the Today workbench will automatically appear here on its due date.',
      reviewsEmptySatDesc: 'Problems scheduled for review between now and this coming Saturday are grouped here for your first 60-minute weekend block.',
      reviewsEmptyUpDesc: 'Once you tag problems Yellow or Red, future +3d and +7d checkpoints will appear in chronological order.',
      reviewsEmptyMastDesc: 'Rate a problem Green after solving it cleanly without peeking at the solution to archive it here.',
      settingsSubtitle: 'Pick your start date, customize your 9–6 study windows, skip holidays, and export your full dated course listing.',
      settingsExpMdSub: 'Roadmap checklist',
      settingsExpIcsSub: 'Google / Apple Calendar',
      settingsExportDesc: (s) => `Every export uses your current Start Date (${s}), skipped holidays, and study times.`,
      toastsTheoryMarkedDone: (w) => `Week ${w} theory marked complete — switching to LeetCode practice.`,
      toastsExpIcs: 'Downloaded iCalendar (.ics) schedule.',
      exportPrefix: 'cadence-dsa',
      switchedToToast: 'Switched to DSA track.',
      loadingTrack: 'Loading DSA track...',
      importMismatchError: 'This backup belongs to a different track. Switch tracks before restoring.',
      exerciseTypeLabels: {
        drill: 'Drill',
        design: 'Design',
        lab: 'Lab',
        incident: 'Incident',
        mock: 'Mock',
      },
      openReferenceLabel: 'Open LeetCode',
      authTitle: 'Unlock Cadence DSA',
    },
  },
  sysdesign: {
    vi: {
      brand: 'Cadence System Design',
      trackLabel: 'System Design',
      shortLabel: 'SysDesign',
      compactLabel: 'SD',
      switcherAriaLabel: 'Chuyển đổi lộ trình học',
      capsuleLabel: 'Tình huống thực tế',
      practiceLabel: 'Thiết kế Hệ thống',
      toolkitTabTitle: 'Khối xây dựng & Số liệu',
      toolkitDocAriaSuffix: 'Tài liệu gốc',
      quickTableTitle: 'Số liệu độ trễ & Ước lượng tải (Back-of-the-Envelope)',
      quickTableColConstraint: 'Chỉ số / Quy mô',
      quickTableColComplexity: 'Giá trị tham khảo',
      quickTableColPatterns: 'Quy tắc tính nhanh / Hàm ý',
      theoryNavPatterns: 'Thiết kế & Khung',
      theorySignalsTitle: 'Tín hiệu yêu cầu → Bảng quyết định thiết kế',
      theoryColSignal: 'Tín hiệu yêu cầu',
      theoryColPattern: 'Lựa chọn thiết kế',
      theoryColComplexity: 'Đánh đổi / Chi phí',
      theoryTemplateTitle: 'Khung kiến trúc chuẩn',
      theoryDryRunTitle: 'Luồng xử lý request',
      theoryDryRunInput: 'Yêu cầu:',
      theoryDryRunOutput: 'Kết quả:',
      theoryColOperation: 'Phương án',
      theoryColAverage: 'Ưu điểm',
      theoryColWorst: 'Hạn chế',
      theoryColNote: 'Dùng khi',
      theoryQuizTitle: 'Tự kiểm tra nhanh trước khi thiết kế',
      theoryQuizSubtitle: 'Tự phân tích trade-off trước khi mở đáp án — nắm chắc phần này để tự tin vẽ kiến trúc!',
      theoryProceedCta: (n) => `Đã hiểu lý thuyết → Vào Thực hành Thiết kế (${n} bài)`,
      theoryProceedCtaWeek: (w) => `Vào Thực hành Thiết kế Tuần ${w}`,
      theoryResourcesSubtitle: 'Đọc thêm tài liệu gốc & bài viết kỹ thuật từ các hệ thống quy mô lớn.',
      timerDescPractice: 'Tự thiết kế trong 30 phút: làm rõ yêu cầu, ước lượng tải, API, sơ đồ HLD rồi mới mở gợi ý.',
      timerDescMock: 'Mock phỏng vấn 45 phút: Req 5 · Entities 2 · API 5 · HLD 15 · Deep Dives 15.',
      timerReachedBanner: (m) => `Đã đủ ${m} phút — mở Gợi ý #1 & ghi lại trade-off chính.`,
      dashboardNextTheoryDesc: 'Xem sơ đồ kiến trúc, trích dẫn blog kỹ thuật và tự kiểm tra trước khi thực hành thiết kế.',
      dashboardNextPracticeDesc: 'Bật đồng hồ 30 phút, vẽ luồng đọc/ghi và ghi lại 1 dòng pattern thiết kế chính.',
      dashboardNextDoneDesc: (total) => `Bạn đã phủ xanh toàn bộ ${total} bài thiết kế. Duy trì phản xạ bằng mock 45 phút bấm giờ.`,
      dashboardRadarTitle: 'Biểu đồ Năng lực 8 Nhóm System Design',
      dashboardActivityAxisUnit: 'bài',
      weekProgress: (done, total) => `${done}/${total} thiết kế`,
      diagramAria: 'Mindmap phụ thuộc lộ trình Cadence System Design',
      diagramAriaFor: (brand, n) => `Mindmap phụ thuộc ${n} tuần ${brand}`,
      courseSubtitle: 'Nhìn toàn cảnh phụ thuộc lộ trình, nắm vững nền tảng và trực giác kiến trúc trước khi vào bài tập thiết kế.',
      resourcesSubtitle: (n) => `${n} tài liệu chính thức, bài viết engineering blog, paper kinh điển và case study hệ thống lớn.`,
      resourcesSearchPlaceholder: 'Tìm Kafka, Redis, Dynamo, CDN, sharding...',
      scheduleSearchPlaceholder: 'Tìm bài thiết kế, ngày, pattern hoặc dấu hiệu...',
      scheduleColProblem: 'Bài thiết kế',
      scheduleColPattern: 'Pattern kiến trúc',
      scheduleSlotSun: 'CN Thiết kế + CS',
      reviewsSubtitle: 'Ôn lại các bài thiết kế Vàng (+3 ngày) và Đỏ (+3 & +7 ngày) mỗi Thứ 7 để vững phản xạ trade-off.',
      reviewsEmptyDueDesc: 'Mọi bài thiết kế bạn chấm Vàng (+3 ngày) hoặc Đỏ (+3 & +7 ngày) sẽ tự hiện ở đây khi đến hạn.',
      reviewsEmptySatDesc: 'Các bài đến hạn từ hôm nay đến Thứ 7 tới sẽ được gom vào đây cho phiên ôn tập cuối tuần.',
      reviewsEmptyUpDesc: 'Sau khi chấm Vàng hoặc Đỏ, các mốc +3 ngày / +7 ngày sẽ xếp theo thứ tự thời gian.',
      reviewsEmptyMastDesc: 'Chấm Xanh sau khi tự trình bày mạch lạc cả yêu cầu, HLD và deep dives.',
      settingsSubtitle: 'Chọn ngày bắt đầu, chỉnh khung giờ 9–6, đánh dấu ngày nghỉ lễ và xuất lịch System Design theo ngày.',
      settingsExpMdSub: 'Checklist lộ trình SD',
      settingsExpIcsSub: 'Google / Apple Calendar (SD)',
      settingsExportDesc: (s) => `Mọi file xuất System Design đều cập nhật theo ngày bắt đầu (${s}), ngày nghỉ và khung giờ.`,
      toastsTheoryMarkedDone: (w) => `Đã hoàn thành Lý thuyết Tuần ${w} — chuyển sang Thực hành Thiết kế.`,
      toastsExpIcs: 'Đã tải xuống file lịch System Design (.ics).',
      exportPrefix: 'cadence-sysdesign',
      switchedToToast: 'Đã chuyển sang lộ trình System Design.',
      loadingTrack: 'Đang tải lộ trình System Design...',
      importMismatchError: 'File sao lưu này không thuộc lộ trình System Design. Vui lòng chuyển sang đúng lộ trình trước khi khôi phục.',
      exerciseTypeLabels: {
        drill: 'Drill',
        design: 'Thiết kế',
        lab: 'Lab',
        incident: 'Sự cố',
        mock: 'Mock',
      },
      openReferenceLabel: 'Mở tham khảo',
      authTitle: 'Mở khóa Cadence System Design',
    },
    en: {
      brand: 'Cadence System Design',
      trackLabel: 'System Design',
      shortLabel: 'SysDesign',
      compactLabel: 'SD',
      switcherAriaLabel: 'Switch study track',
      capsuleLabel: 'Case Study',
      practiceLabel: 'System Design',
      toolkitTabTitle: 'Building Blocks & Numbers',
      toolkitDocAriaSuffix: 'Official docs',
      quickTableTitle: 'Latency & Back-of-the-Envelope Numbers',
      quickTableColConstraint: 'Metric / Scale',
      quickTableColComplexity: 'Typical Value',
      quickTableColPatterns: 'Rule of Thumb / Implication',
      theoryNavPatterns: 'Decisions & Skeleton',
      theorySignalsTitle: 'Requirement Signals → Design Decision Table',
      theoryColSignal: 'Requirement Signal',
      theoryColPattern: 'Design Choice',
      theoryColComplexity: 'Trade-off / Cost',
      theoryTemplateTitle: 'Architecture Skeleton',
      theoryDryRunTitle: 'Request Walkthrough',
      theoryDryRunInput: 'Request:',
      theoryDryRunOutput: 'Result:',
      theoryColOperation: 'Option',
      theoryColAverage: 'Strength',
      theoryColWorst: 'Trade-off',
      theoryColNote: 'Best When',
      theoryQuizTitle: 'Quick Check Before Designing',
      theoryQuizSubtitle: 'Reason through the trade-offs mentally before revealing — once these click, start sketching!',
      theoryProceedCta: (n) => `Got the theory → Start Design Practice (${n} ${n === 1 ? 'exercise' : 'exercises'})`,
      theoryProceedCtaWeek: (w) => `Start Week ${w} Design Practice`,
      theoryResourcesSubtitle: 'Curated official docs, engineering blogs, and classic papers to deepen architectural intuition.',
      timerDescPractice: 'Design independently for 30 min: clarify requirements, estimate load, sketch API & HLD before opening hints.',
      timerDescMock: '45-min timed mock: Req 5 · Entities 2 · API 5 · HLD 15 · Deep Dives 15.',
      timerReachedBanner: (m) => `${m}m reached — reveal Hint #1 & capture the key trade-off.`,
      dashboardNextTheoryDesc: 'Study the architecture diagram, engineering quotes, and self-check before designing.',
      dashboardNextPracticeDesc: 'Run the 30-minute timer, walk through read/write paths, and log a 1-line design pattern.',
      dashboardNextDoneDesc: (total) => `You cleared all ${total} design exercises. Stay sharp with timed 45-minute mocks.`,
      dashboardRadarTitle: '8-Domain System Design Skill Radar',
      dashboardActivityAxisUnit: 'designs',
      weekProgress: (done, total) => `${done}/${total} done`,
      diagramAria: 'Cadence System Design dependency mindmap',
      diagramAriaFor: (brand, n) => `${brand} ${n}-week dependency mindmap`,
      courseSubtitle: 'See the full dependency graph, master core foundations, and build architecture intuition before tackling design prompts.',
      resourcesSubtitle: (n) => `${n} curated official docs, engineering blogs, foundational papers, and real-world case studies.`,
      resourcesSearchPlaceholder: 'Search Kafka, Redis, Dynamo, CDN, sharding...',
      scheduleSearchPlaceholder: 'Search design, date, pattern, or trigger...',
      scheduleColProblem: 'Exercise',
      scheduleColPattern: 'Design Pattern',
      scheduleSlotSun: 'Sun Design+CS',
      reviewsSubtitle: 'Clear Yellow (+3d) and Red (+3d & +7d) design prompts every Saturday to sharpen trade-off recall.',
      reviewsEmptyDueDesc: 'Any exercise you rate Yellow (+3d) or Red (+3d & +7d) in Today will automatically appear here on its due date.',
      reviewsEmptySatDesc: 'Exercises due between now and this coming Saturday are grouped here for your weekend review block.',
      reviewsEmptyUpDesc: 'Once you tag exercises Yellow or Red, future +3d and +7d checkpoints appear chronologically.',
      reviewsEmptyMastDesc: 'Rate an exercise Green after walking through requirements, HLD, and deep dives cleanly.',
      settingsSubtitle: 'Pick your start date, customize your 9–6 study windows, skip holidays, and export your dated System Design plan.',
      settingsExpMdSub: 'SD roadmap checklist',
      settingsExpIcsSub: 'Google / Apple Calendar (SD)',
      settingsExportDesc: (s) => `Every System Design export uses your Start Date (${s}), skipped holidays, and study times.`,
      toastsTheoryMarkedDone: (w) => `Week ${w} theory marked complete — switching to Design practice.`,
      toastsExpIcs: 'Downloaded System Design iCalendar (.ics) schedule.',
      exportPrefix: 'cadence-sysdesign',
      switchedToToast: 'Switched to System Design track.',
      loadingTrack: 'Loading System Design track...',
      importMismatchError: 'This backup belongs to a different track. Switch tracks before restoring.',
      exerciseTypeLabels: {
        drill: 'Drill',
        design: 'Design',
        lab: 'Lab',
        incident: 'Incident',
        mock: 'Mock',
      },
      openReferenceLabel: 'Open reference',
      authTitle: 'Unlock Cadence System Design',
    },
  },
  devops: {
    vi: {
      brand: 'Cadence DevOps',
      trackLabel: 'DevOps & SRE',
      shortLabel: 'DevOps',
      compactLabel: 'DevOps',
      switcherAriaLabel: 'Chuyển đổi lộ trình học',
      capsuleLabel: 'Phân tích Sự cố & Runbook',
      practiceLabel: 'Lab DevOps & SRE',
      toolkitTabTitle: 'Công cụ CLI & Benchmark',
      toolkitDocAriaSuffix: 'Tài liệu chính thức',
      quickTableTitle: 'Chuẩn DevOps, SRE, DORA & Ngưỡng vận hành thực tế',
      quickTableColConstraint: 'Chỉ số / Ngưỡng',
      quickTableColComplexity: 'Giá trị mục tiêu',
      quickTableColPatterns: 'Quy tắc vận hành / Hàm ý',
      theoryNavPatterns: 'Quyết định & Cấu hình',
      theorySignalsTitle: 'Tín hiệu vận hành → Bảng quyết định DevOps',
      theoryColSignal: 'Tín hiệu / Sự cố',
      theoryColPattern: 'Mẫu vận hành',
      theoryColComplexity: 'Đánh đổi / Chi phí',
      theoryTemplateTitle: 'Cấu hình / Script chuẩn',
      theoryDryRunTitle: 'Luồng thực thi & Kiểm chứng',
      theoryDryRunInput: 'Tình huống:',
      theoryDryRunOutput: 'Kết quả:',
      theoryColOperation: 'Phương án',
      theoryColAverage: 'Ưu điểm',
      theoryColWorst: 'Hạn chế',
      theoryColNote: 'Dùng khi',
      theoryQuizTitle: 'Tự kiểm tra nhanh trước khi vào Lab',
      theoryQuizSubtitle: 'Tự suy luận lệnh kiểm tra và nguyên nhân gốc trước khi mở đáp án.',
      theoryProceedCta: (n) => `Đã hiểu lý thuyết → Vào Thực hành Lab (${n} bài)`,
      theoryProceedCtaWeek: (w) => `Vào Thực hành Lab Tuần ${w}`,
      theoryResourcesSubtitle: 'Đọc thêm tài liệu chính thức, SRE Book và hướng dẫn vận hành thực chiến.',
      timerDescPractice: 'Tự làm lab hoặc triage trong 30 phút: kiểm tra trạng thái, áp dụng cấu hình rồi xác minh trước khi mở gợi ý.',
      timerDescMock: 'Mock DevOps/SRE 45 phút: Triage 5 · Inspect 10 · Fix 15 · Verify 8 · Postmortem 7.',
      timerReachedBanner: (m) => `Đã đủ ${m} phút — mở Gợi ý #1 & ghi lại pattern vận hành.`,
      dashboardNextTheoryDesc: 'Xem sơ đồ hạ tầng, trích dẫn SRE/DORA và tự kiểm tra trước khi thực hành lab.',
      dashboardNextPracticeDesc: 'Bật đồng hồ 30 phút, chạy lệnh verify từng bước và ghi 1 dòng dấu hiệu pattern.',
      dashboardNextDoneDesc: (total) => `Bạn đã phủ xanh toàn bộ ${total} bài lab & incident. Duy trì phản xạ bằng mock 45 phút bấm giờ.`,
      dashboardRadarTitle: 'Biểu đồ Năng lực 8 Nhóm DevOps & SRE',
      dashboardActivityAxisUnit: 'bài',
      weekProgress: (done, total) => `${done}/${total} lab`,
      diagramAria: 'Mindmap phụ thuộc lộ trình Cadence DevOps',
      diagramAriaFor: (brand, n) => `Mindmap phụ thuộc ${n} tuần ${brand}`,
      courseSubtitle: 'Nhìn toàn cảnh phụ thuộc lộ trình, nắm vững nền tảng Linux/K8s/IaC/SRE trước khi vào bài lab thực chiến.',
      resourcesSubtitle: (n) => `${n} tài liệu chính thức, Google SRE Book, DORA và hướng dẫn thực hành DevOps & Security.`,
      resourcesSearchPlaceholder: 'Tìm Docker, Kubernetes, Terraform, Prometheus, Vault...',
      scheduleSearchPlaceholder: 'Tìm bài lab, sự cố, ngày, công cụ hoặc dấu hiệu...',
      scheduleColProblem: 'Lab / Bài tập',
      scheduleColPattern: 'Pattern vận hành',
      scheduleSlotSun: 'CN Lab + Postmortem',
      reviewsSubtitle: 'Ôn lại các bài lab và sự cố Vàng (+3 ngày) và Đỏ (+3 & +7 ngày) mỗi Thứ 7 để vững phản xạ on-call.',
      reviewsEmptyDueDesc: 'Mọi bài lab hoặc sự cố bạn chấm Vàng (+3 ngày) hoặc Đỏ (+3 & +7 ngày) sẽ tự hiện ở đây khi đến hạn.',
      reviewsEmptySatDesc: 'Các bài đến hạn từ hôm nay đến Thứ 7 tới sẽ được gom vào đây cho phiên ôn tập cuối tuần.',
      reviewsEmptyUpDesc: 'Sau khi chấm Vàng hoặc Đỏ, các mốc +3 ngày / +7 ngày sẽ xếp theo thứ tự thời gian.',
      reviewsEmptyMastDesc: 'Chấm Xanh sau khi tự hoàn thành, verify xanh và xử lý được các bước troubleshooting.',
      settingsSubtitle: 'Chọn ngày bắt đầu, chỉnh khung giờ 9–6, đánh dấu ngày nghỉ lễ và xuất lịch DevOps theo ngày.',
      settingsExpMdSub: 'Checklist lộ trình DevOps',
      settingsExpIcsSub: 'Google / Apple Calendar (DevOps)',
      settingsExportDesc: (s) => `Mọi file xuất DevOps đều cập nhật theo ngày bắt đầu (${s}), ngày nghỉ và khung giờ.`,
      toastsTheoryMarkedDone: (w) => `Đã hoàn thành Lý thuyết Tuần ${w} — chuyển sang Thực hành Lab.`,
      toastsExpIcs: 'Đã tải xuống file lịch DevOps (.ics).',
      exportPrefix: 'cadence-devops',
      switchedToToast: 'Đã chuyển sang lộ trình DevOps & SRE.',
      loadingTrack: 'Đang tải lộ trình DevOps & SRE...',
      importMismatchError: 'File sao lưu này không thuộc lộ trình DevOps & SRE. Vui lòng chuyển sang đúng lộ trình trước khi khôi phục.',
      exerciseTypeLabels: {
        drill: 'Drill',
        design: 'Thiết kế',
        lab: 'Lab',
        incident: 'Sự cố',
        mock: 'Mock',
      },
      openReferenceLabel: 'Mở tài liệu gốc',
      authTitle: 'Mở khóa Cadence DevOps',
    },
    en: {
      brand: 'Cadence DevOps',
      trackLabel: 'DevOps & SRE',
      shortLabel: 'DevOps',
      compactLabel: 'DevOps',
      switcherAriaLabel: 'Switch study track',
      capsuleLabel: 'Postmortem & Runbook',
      practiceLabel: 'DevOps & SRE Labs',
      toolkitTabTitle: 'CLI Toolkit & Benchmarks',
      toolkitDocAriaSuffix: 'Official docs',
      quickTableTitle: 'DevOps, SRE, DORA & Production Threshold Benchmarks',
      quickTableColConstraint: 'Metric / Threshold',
      quickTableColComplexity: 'Target Value',
      quickTableColPatterns: 'Operational Rule / Implication',
      theoryNavPatterns: 'Decisions & Config',
      theorySignalsTitle: 'Operational Signals → DevOps Decision Table',
      theoryColSignal: 'Signal / Failure Mode',
      theoryColPattern: 'Operational Pattern',
      theoryColComplexity: 'Trade-off / Cost',
      theoryTemplateTitle: 'Canonical Config / Script',
      theoryDryRunTitle: 'Execution & Verification Walkthrough',
      theoryDryRunInput: 'Scenario:',
      theoryDryRunOutput: 'Result:',
      theoryColOperation: 'Option',
      theoryColAverage: 'Strength',
      theoryColWorst: 'Trade-off',
      theoryColNote: 'Best When',
      theoryQuizTitle: 'Quick Check Before the Lab',
      theoryQuizSubtitle: 'Reason through the root cause and verification command before revealing answers.',
      theoryProceedCta: (n) => `Got the theory → Start Lab Practice (${n} ${n === 1 ? 'lab' : 'labs'})`,
      theoryProceedCtaWeek: (w) => `Start Week ${w} Lab Practice`,
      theoryResourcesSubtitle: 'Official documentation, Google SRE Book chapters, and DORA guides for hands-on depth.',
      timerDescPractice: 'Work through the lab or triage independently for 30 min: inspect, apply config, and verify before revealing hints.',
      timerDescMock: '45-min DevOps/SRE mock: Triage 5 · Inspect 10 · Fix 15 · Verify 8 · Postmortem 7.',
      timerReachedBanner: (m) => `${m}m reached — reveal Hint #1 & capture the operational pattern.`,
      dashboardNextTheoryDesc: 'Review the architecture diagram, SRE/DORA quotes, and self-check before starting the lab.',
      dashboardNextPracticeDesc: 'Run the 30-minute timer, execute verification checks, and log a 1-line operational trigger.',
      dashboardNextDoneDesc: (total) => `You cleared all ${total} labs and incident drills. Stay sharp with timed 45-minute mocks.`,
      dashboardRadarTitle: '8-Domain DevOps & SRE Skill Radar',
      dashboardActivityAxisUnit: 'labs',
      weekProgress: (done, total) => `${done}/${total} labs`,
      diagramAria: 'Cadence DevOps dependency mindmap',
      diagramAriaFor: (brand, n) => `${brand} ${n}-week dependency mindmap`,
      courseSubtitle: 'See the full dependency graph, master Linux/K8s/IaC/SRE foundations, and build intuition before hands-on labs.',
      resourcesSubtitle: (n) => `${n} curated official docs, Google SRE Book chapters, DORA research, and DevSecOps guides.`,
      resourcesSearchPlaceholder: 'Search Docker, Kubernetes, Terraform, Prometheus, Vault...',
      scheduleSearchPlaceholder: 'Search lab, incident, date, tool, or trigger...',
      scheduleColProblem: 'Lab Item',
      scheduleColPattern: 'Operational Pattern',
      scheduleSlotSun: 'Sun Lab+Postmortem',
      reviewsSubtitle: 'Clear Yellow (+3d) and Red (+3d & +7d) labs and incidents every Saturday to sharpen on-call recall.',
      reviewsEmptyDueDesc: 'Any lab or incident rated Yellow (+3d) or Red (+3d & +7d) in Today will automatically appear here on its due date.',
      reviewsEmptySatDesc: 'Labs and incidents due between now and this coming Saturday are grouped here for your weekend review block.',
      reviewsEmptyUpDesc: 'Once you tag labs Yellow or Red, future +3d and +7d checkpoints appear chronologically.',
      reviewsEmptyMastDesc: 'Rate a lab Green after completing, verifying, and walking through troubleshooting checks cleanly.',
      settingsSubtitle: 'Pick your start date, customize your 9–6 study windows, skip holidays, and export your dated DevOps plan.',
      settingsExpMdSub: 'DevOps roadmap checklist',
      settingsExpIcsSub: 'Google / Apple Calendar (DevOps)',
      settingsExportDesc: (s) => `Every DevOps export uses your Start Date (${s}), skipped holidays, and study times.`,
      toastsTheoryMarkedDone: (w) => `Week ${w} theory marked complete — switching to Lab practice.`,
      toastsExpIcs: 'Downloaded DevOps iCalendar (.ics) schedule.',
      exportPrefix: 'cadence-devops',
      switchedToToast: 'Switched to DevOps & SRE track.',
      loadingTrack: 'Loading DevOps & SRE track...',
      importMismatchError: 'This backup belongs to a different track. Switch tracks before restoring.',
      exerciseTypeLabels: {
        drill: 'Drill',
        design: 'Design',
        lab: 'Lab',
        incident: 'Incident',
        mock: 'Mock',
      },
      openReferenceLabel: 'Open docs',
      authTitle: 'Unlock Cadence DevOps',
    },
  },
};

export function getTrackCopy(trackId: TrackId, lang: Language): TrackCopy {
  const byTrack = TRACK_COPY[trackId] ?? TRACK_COPY.dsa;
  return byTrack[lang] ?? byTrack.vi;
}
