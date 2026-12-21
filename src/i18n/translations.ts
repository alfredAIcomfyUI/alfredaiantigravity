import type { CustomTitles, Language, TitleKey, Trip } from '../types';

export interface Dictionary {
  defaultTitles: Required<CustomTitles>;
  nav: {
    newTrip: string;
    tripSettings: string;
    addExpense: string;
    printPdf: string;
    exportMenu: string;
    copySummary: string;
    copied: string;
    exportCsv: string;
    exportJson: string;
    importJson: string;
    language: string;
  };
  kpi: {
    totalSpent: string;
    avgPerPerson: string;
    transactionsCount: string;
    outstandingToSettle: string;
    allSettled: string;
  };
  partners: {
    title: string;
    addPartner: string;
    partnerNamePlaceholder: string;
    paid: string;
    share: string;
    settledNet: string;
    balance: string;
    toGet: string;
    toPay: string;
    settled: string;
    removeConfirm: string;
    cannotRemoveInUse: string;
    noPartners: string;
  };
  settlement: {
    suggestedTransfers: string;
    pays: string;
    markAsPaid: string;
    recordedSettlements: string;
    noTransfersNeeded: string;
    allBalancedDesc: string;
    undo: string;
    date: string;
  };
  transactions: {
    searchPlaceholder: string;
    allPayers: string;
    allCategories: string;
    allParticipants: string;
    date: string;
    itemTitle: string;
    category: string;
    paidBy: string;
    sharedBy: string;
    originalAmount: string;
    baseAmount: string;
    actions: string;
    noTransactions: string;
    addFirstExpense: string;
    deleteConfirm: string;
    edit: string;
    delete: string;
    splitTypes: {
      equal: string;
      exact: string;
      percent: string;
      shares: string;
    };
  };
  txModal: {
    addTitle: string;
    editTitle: string;
    expenseTitle: string;
    expenseTitlePlaceholder: string;
    date: string;
    category: string;
    currency: string;
    amount: string;
    exchangeRate: string;
    rateHint: string;
    baseEquivalent: string;
    paidBy: string;
    splitMethod: string;
    sharedBy: string;
    selectAll: string;
    selectNone: string;
    notes: string;
    notesPlaceholder: string;
    cancel: string;
    save: string;
    validationTitle: string;
    validationAmount: string;
    validationPayer: string;
    validationParticipants: string;
    validationExactSum: string;
    validationPercentSum: string;
    validationSharesSum: string;
    remaining: string;
  };
  settingsModal: {
    title: string;
    tabs: {
      general: string;
      titles: string;
      currencies: string;
      categories: string;
    };
    tripName: string;
    tripSubtitle: string;
    startDate: string;
    endDate: string;
    baseCurrency: string;
    deleteTrip: string;
    deleteTripConfirm: string;
    customTitlesDesc: string;
    resetDefaults: string;
    titleLabels: Record<TitleKey, string>;
    currenciesDesc: string;
    currencyCode: string;
    rateToBase: string;
    addCurrency: string;
    categoriesDesc: string;
    categoryName: string;
    addCategory: string;
    close: string;
    saveChanges: string;
  };
  charts: {
    byCategory: string;
    paidVsShare: string;
    paidLabel: string;
    shareLabel: string;
    noData: string;
  };
  print: {
    previewTitle: string;
    printNow: string;
    close: string;
    generatedOn: string;
    tripDates: string;
    baseCurrency: string;
    exchangeRatesUsed: string;
    itemizedExpenses: string;
    settlementSummary: string;
    partnerSummary: string;
    status: string;
    pending: string;
    completed: string;
  };
  multiTrip: {
    allTrips: string;
    portfolioTitle: string;
    portfolioSubtitle: string;
    totalTrips: string;
    activeUnsettled: string;
    totalExpensesCount: string;
    openTrip: string;
    duplicateTrip: string;
    createNewTrip: string;
    partnersUnit: string;
    txUnit: string;
    renamePartnerHint: string;
  };
}

export const translations: Record<Language, Dictionary> = {
  en: {
    defaultTitles: {
      appTitle: 'TripSplit',
      overviewTitle: 'Trip Overview',
      chartsTitle: 'Spending Breakdown',
      balancesTitle: 'Partner Balances',
      settlementTitle: 'Post-Trip Settlement',
      transactionsTitle: 'Expense Transactions',
      reportHeaderTitle: 'Trip Expense & Settlement Report',
    },
    nav: {
      newTrip: 'New Trip',
      tripSettings: 'Settings & Titles',
      addExpense: 'Add Expense',
      printPdf: 'PDF Printout',
      exportMenu: 'Export / Backup',
      copySummary: 'Copy Text Summary',
      copied: 'Copied!',
      exportCsv: 'Export CSV',
      exportJson: 'Backup JSON',
      importJson: 'Import JSON',
      language: '繁體中文',
    },
    kpi: {
      totalSpent: 'Total Trip Spent',
      avgPerPerson: 'Avg per Partner',
      transactionsCount: 'Transactions',
      outstandingToSettle: 'Outstanding to Settle',
      allSettled: 'All Settled',
    },
    partners: {
      title: 'Partners',
      addPartner: 'Add Partner',
      partnerNamePlaceholder: 'Partner name...',
      paid: 'Total Paid',
      share: 'Total Share',
      settledNet: 'Settled',
      balance: 'Net Balance',
      toGet: 'To Get',
      toPay: 'To Pay',
      settled: 'Settled',
      removeConfirm: 'Remove this partner?',
      cannotRemoveInUse: 'Cannot remove a partner who has transactions or settlements.',
      noPartners: 'Add partners to start splitting expenses.',
    },
    settlement: {
      suggestedTransfers: 'Suggested Transfers (Minimum Steps)',
      pays: 'pays',
      markAsPaid: 'Mark Paid',
      recordedSettlements: 'Recorded Repayments',
      noTransfersNeeded: 'Everyone is settled up!',
      allBalancedDesc: 'There are no outstanding balances remaining for this trip.',
      undo: 'Undo',
      date: 'Date',
    },
    transactions: {
      searchPlaceholder: 'Search expenses...',
      allPayers: 'All Payers',
      allCategories: 'All Categories',
      allParticipants: 'All Partners',
      date: 'Date',
      itemTitle: 'Title',
      category: 'Category',
      paidBy: 'Paid By',
      sharedBy: 'Shared By',
      originalAmount: 'Original',
      baseAmount: 'Base Amount',
      actions: 'Actions',
      noTransactions: 'No expenses recorded yet.',
      addFirstExpense: 'Add your first trip expense to see live balances.',
      deleteConfirm: 'Delete this transaction?',
      edit: 'Edit',
      delete: 'Delete',
      splitTypes: {
        equal: 'Equal',
        exact: 'Exact',
        percent: 'Percent %',
        shares: 'Shares',
      },
    },
    txModal: {
      addTitle: 'Add Expense',
      editTitle: 'Edit Expense',
      expenseTitle: 'Expense Title',
      expenseTitlePlaceholder: 'e.g. Izakaya Dinner, Shinkansen Tickets',
      date: 'Date',
      category: 'Category',
      currency: 'Currency',
      amount: 'Amount',
      exchangeRate: 'Exchange Rate',
      rateHint: '1 {from} = {rate} {to}',
      baseEquivalent: 'Base Currency Equivalent',
      paidBy: 'Paid By',
      splitMethod: 'Split Method',
      sharedBy: 'Shared By',
      selectAll: 'Select All',
      selectNone: 'Clear',
      notes: 'Notes (Optional)',
      notesPlaceholder: 'Receipt info, remarks...',
      cancel: 'Cancel',
      save: 'Save Expense',
      validationTitle: 'Please enter an expense title.',
      validationAmount: 'Amount must be greater than 0.',
      validationPayer: 'Please select who paid.',
      validationParticipants: 'Select at least one partner to share this expense.',
      validationExactSum: 'Exact amounts must add up to the total amount.',
      validationPercentSum: 'Percentages must add up to 100%.',
      validationSharesSum: 'Total shares must be greater than 0.',
      remaining: 'Remaining',
    },
    settingsModal: {
      title: 'Trip Settings & Custom Titles',
      tabs: {
        general: 'Trip Info',
        titles: 'Custom Titles',
        currencies: 'Currencies & Rates',
        categories: 'Categories',
      },
      tripName: 'Trip Title',
      tripSubtitle: 'Subtitle / Description',
      startDate: 'Start Date',
      endDate: 'End Date',
      baseCurrency: 'Base Currency (Settlement Currency)',
      deleteTrip: 'Delete This Trip',
      deleteTripConfirm: 'Are you sure you want to permanently delete this trip?',
      customTitlesDesc:
        'Customize any title shown on the dashboard and PDF printout. Leave blank to use the default bilingual label.',
      resetDefaults: 'Reset All Titles to Default',
      titleLabels: {
        appTitle: 'Dashboard / App Title',
        overviewTitle: 'Overview Section Title',
        chartsTitle: 'Charts Section Title',
        balancesTitle: 'Partner Balances Section Title',
        settlementTitle: 'Settlement Section Title',
        transactionsTitle: 'Transactions Section Title',
        reportHeaderTitle: 'PDF Printout Report Title',
      },
      currenciesDesc:
        'Configure exchange rates relative to your Base Currency. You can also override the rate on any individual transaction.',
      currencyCode: 'Currency Code (e.g. JPY)',
      rateToBase: 'Rate to Base',
      addCurrency: 'Add Currency',
      categoriesDesc: 'Add, rename, or recolor expense categories for this trip.',
      categoryName: 'Category Name',
      addCategory: 'Add Category',
      close: 'Close',
      saveChanges: 'Save Changes',
    },
    charts: {
      byCategory: 'Spending by Category',
      paidVsShare: 'Paid vs. Share by Partner',
      paidLabel: 'Paid',
      shareLabel: 'Share',
      noData: 'Add expenses to view charts.',
    },
    print: {
      previewTitle: 'PDF Printout Preview',
      printNow: 'Print / Save as PDF',
      close: 'Close',
      generatedOn: 'Generated on',
      tripDates: 'Trip Dates',
      baseCurrency: 'Settlement Currency',
      exchangeRatesUsed: 'Exchange Rates',
      itemizedExpenses: 'Itemized Expenses',
      settlementSummary: 'Settlement Plan',
      partnerSummary: 'Partner Balances',
      status: 'Status',
      pending: 'Pending',
      completed: 'Paid',
    },
    multiTrip: {
      allTrips: 'All Trips',
      portfolioTitle: 'All Trips Dashboard',
      portfolioSubtitle: 'Manage and switch between multiple trips in one place.',
      totalTrips: 'Total Trips',
      activeUnsettled: 'Trips with Unsettled Balance',
      totalExpensesCount: 'Total Transactions',
      openTrip: 'Open Trip',
      duplicateTrip: 'Duplicate',
      createNewTrip: 'Create New Trip',
      partnersUnit: 'partners',
      txUnit: 'expenses',
      renamePartnerHint: 'Tap pencil or double-click to rename',
    },
  },
  'zh-Hant': {
    defaultTitles: {
      appTitle: '旅費分帳通',
      overviewTitle: '旅程總覽',
      chartsTitle: '開支分析圖表',
      balancesTitle: '夥伴結餘明細',
      settlementTitle: '旅後結算方案',
      transactionsTitle: '消費交易紀錄',
      reportHeaderTitle: '旅程費用與結算報表',
    },
    nav: {
      newTrip: '新增旅程',
      tripSettings: '設定與自訂標題',
      addExpense: '新增消費',
      printPdf: '列印 PDF 報表',
      exportMenu: '匯出 / 備份',
      copySummary: '複製文字摘要',
      copied: '已複製！',
      exportCsv: '匯出 CSV',
      exportJson: '備份 JSON',
      importJson: '匯入 JSON',
      language: 'English',
    },
    kpi: {
      totalSpent: '旅程總花費',
      avgPerPerson: '每人平均',
      transactionsCount: '交易筆數',
      outstandingToSettle: '待結算金額',
      allSettled: '已全部結清',
    },
    partners: {
      title: '旅程夥伴',
      addPartner: '新增夥伴',
      partnerNamePlaceholder: '輸入夥伴名稱...',
      paid: '已墊付',
      share: '應分攤',
      settledNet: '已結算',
      balance: '淨結餘',
      toGet: '應收',
      toPay: '應付',
      settled: '已平帳',
      removeConfirm: '確定移除這位夥伴？',
      cannotRemoveInUse: '此夥伴已有交易或結算紀錄，無法移除。',
      noPartners: '請先新增旅程夥伴以開始分帳。',
    },
    settlement: {
      suggestedTransfers: '建議轉帳方案（最少轉帳次數）',
      pays: '付款給',
      markAsPaid: '標記已付',
      recordedSettlements: '已記錄之還款',
      noTransfersNeeded: '所有帳目已結清！',
      allBalancedDesc: '目前旅程沒有任何未結清的款項。',
      undo: '撤銷',
      date: '日期',
    },
    transactions: {
      searchPlaceholder: '搜尋消費項目...',
      allPayers: '全部付款人',
      allCategories: '全部分類',
      allParticipants: '全部分攤人',
      date: '日期',
      itemTitle: '項目名稱',
      category: '分類',
      paidBy: '付款人',
      sharedBy: '分攤夥伴',
      originalAmount: '原幣金額',
      baseAmount: '結算金額',
      actions: '操作',
      noTransactions: '尚無消費紀錄。',
      addFirstExpense: '新增第一筆旅程消費，即可即時計算結餘。',
      deleteConfirm: '確定刪除此筆交易？',
      edit: '編輯',
      delete: '刪除',
      splitTypes: {
        equal: '平均分攤',
        exact: '指定金額',
        percent: '百分比 %',
        shares: '按份數',
      },
    },
    txModal: {
      addTitle: '新增消費',
      editTitle: '編輯消費',
      expenseTitle: '消費標題',
      expenseTitlePlaceholder: '例如：居酒屋晚餐、新幹線車票',
      date: '日期',
      category: '分類',
      currency: '幣別',
      amount: '金額',
      exchangeRate: '匯率',
      rateHint: '1 {from} = {rate} {to}',
      baseEquivalent: '折合結算幣別',
      paidBy: '付款人',
      splitMethod: '分攤方式',
      sharedBy: '分攤夥伴',
      selectAll: '全選',
      selectNone: '清除',
      notes: '備註（選填）',
      notesPlaceholder: '收據備註、說明...',
      cancel: '取消',
      save: '儲存消費',
      validationTitle: '請輸入消費標題。',
      validationAmount: '金額必須大於 0。',
      validationPayer: '請選擇付款人。',
      validationParticipants: '請至少選擇一位分攤夥伴。',
      validationExactSum: '各人指定金額總和必須等於消費總額。',
      validationPercentSum: '百分比總和必須等於 100%。',
      validationSharesSum: '總份數必須大於 0。',
      remaining: '尚餘',
    },
    settingsModal: {
      title: '旅程設定與自訂標題',
      tabs: {
        general: '旅程資料',
        titles: '自訂標題',
        currencies: '多幣別與匯率',
        categories: '消費分類',
      },
      tripName: '旅程標題',
      tripSubtitle: '副標題 / 說明',
      startDate: '開始日期',
      endDate: '結束日期',
      baseCurrency: '結算主幣別',
      deleteTrip: '刪除此旅程',
      deleteTripConfirm: '確定要永久刪除此旅程及所有紀錄嗎？',
      customTitlesDesc:
        '可自訂儀表板與 PDF 列印報表上的每一個標題。留空將使用預設的雙語標題。',
      resetDefaults: '全部重設為預設標題',
      titleLabels: {
        appTitle: '儀表板 / 應用程式標題',
        overviewTitle: '總覽區塊標題',
        chartsTitle: '圖表區塊標題',
        balancesTitle: '夥伴結餘區塊標題',
        settlementTitle: '結算方案區塊標題',
        transactionsTitle: '交易紀錄區塊標題',
        reportHeaderTitle: 'PDF 列印報表標題',
      },
      currenciesDesc:
        '設定各外幣兌換結算主幣別的匯率。新增交易時亦可針對單筆消費微調匯率。',
      currencyCode: '幣別代碼（如 JPY）',
      rateToBase: '兌主幣別匯率',
      addCurrency: '新增幣別',
      categoriesDesc: '自訂此旅程的消費分類名稱與顏色。',
      categoryName: '分類名稱',
      addCategory: '新增分類',
      close: '關閉',
      saveChanges: '儲存設定',
    },
    charts: {
      byCategory: '分類支出佔比',
      paidVsShare: '夥伴墊付 vs 應分攤',
      paidLabel: '已墊付',
      shareLabel: '應分攤',
      noData: '新增消費後即可顯示圖表。',
    },
    print: {
      previewTitle: 'PDF 列印預覽',
      printNow: '列印 / 另存為 PDF',
      close: '關閉',
      generatedOn: '報表產生時間',
      tripDates: '旅程日期',
      baseCurrency: '結算幣別',
      exchangeRatesUsed: '使用匯率',
      itemizedExpenses: '消費明細表',
      settlementSummary: '最終結算方案',
      partnerSummary: '夥伴結餘總表',
      status: '狀態',
      pending: '待付款',
      completed: '已結清',
    },
    multiTrip: {
      allTrips: '全部旅程',
      portfolioTitle: '多旅程總覽儀表板',
      portfolioSubtitle: '在同一儀表板中管理並快速切換多個旅程。',
      totalTrips: '旅程總數',
      activeUnsettled: '待結算旅程',
      totalExpensesCount: '總消費筆數',
      openTrip: '開啟旅程',
      duplicateTrip: '複製旅程',
      createNewTrip: '新增旅程',
      partnersUnit: '位夥伴',
      txUnit: '筆消費',
      renamePartnerHint: '點按鉛筆或雙擊以修改名稱',
    },
  },
};

/**
 * Resolve a section/app/report title: returns the user-defined custom title if set,
 * otherwise falls back to the active language's default title.
 */
export function resolveTitle(trip: Trip, key: TitleKey, lang: Language): string {
  const custom = trip.customTitles?.[key]?.trim();
  if (custom) return custom;
  return translations[lang].defaultTitles[key];
}
