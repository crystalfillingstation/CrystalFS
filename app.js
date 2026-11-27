/**
 * Inventory & Profit Management - Web Application
 * 100% Client-side local storage with optional Java Server API synchronization.
 * Compatible with Android APK Backup Version 2 JSON format.
 */

// Global State
const STATE = {
  currency: '$',
  theme: 'dark',
  items: [],
  sales: [],
  purchases: [],
  expenses: [],
  users: [],
  currentUser: null,
  pnlPeriod: 'all',
  pnlCustomStart: null,
  pnlCustomEnd: null,
  currentTab: 'pnl',
  serverUrl: window.location.origin
};

// STORAGE KEYS
const STORAGE_KEY = 'inventory_mgmt_data_v2';
const SETTINGS_KEY = 'inventory_mgmt_settings_v2';
const USERS_STORAGE_KEY = 'inventory_mgmt_users_v2';
const SESSION_STORAGE_KEY = 'inventory_mgmt_session_v2';

// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  loadUsers();
  loadData();
  setupEventListeners();
  initAuth();
  checkServerConnection();
});

// -----------------------------------------------------------------------------
// SETTINGS & STORAGE
// -----------------------------------------------------------------------------
function loadSettings() {
  const savedSettings = localStorage.getItem(SETTINGS_KEY);
  if (savedSettings) {
    try {
      const s = JSON.parse(savedSettings);
      if (s.currency) STATE.currency = s.currency;
      if (s.theme) STATE.theme = s.theme;
    } catch (e) {
      console.error(e);
    }
  }

  // Apply theme
  document.body.setAttribute('data-theme', STATE.theme);
  updateThemeButton();

  // Apply currency selector
  setCurrencySelectValue(STATE.currency);
}

function setCurrencySelectValue(symbol) {
  const curSelect = document.getElementById('currencySelect');
  if (!curSelect) return;

  let exists = false;
  for (let i = 0; i < curSelect.options.length; i++) {
    if (curSelect.options[i].value === symbol) {
      exists = true;
      break;
    }
  }

  if (!exists && symbol && symbol !== 'CUSTOM') {
    const customOpt = document.createElement('option');
    customOpt.value = symbol;
    customOpt.textContent = `${symbol} (Custom Currency)`;
    curSelect.insertBefore(customOpt, curSelect.lastElementChild);
  }

  curSelect.value = symbol;
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({
    currency: STATE.currency,
    theme: STATE.theme
  }));
}

function loadUsers() {
  const savedUsers = localStorage.getItem(USERS_STORAGE_KEY);
  if (savedUsers) {
    try {
      STATE.users = JSON.parse(savedUsers) || [];
    } catch (e) {
      console.error(e);
    }
  }

  // Ensure default Admin and Staff accounts exist if empty
  if (!STATE.users || STATE.users.length === 0) {
    STATE.users = [
      {
        id: 1,
        name: "System Administrator",
        username: "admin",
        password: "admin123",
        role: "admin",
        status: "active",
        department: "System Administration",
        createdAt: 1700000000000,
        lastLogin: Date.now()
      },
      {
        id: 2,
        name: "Store Cashier",
        username: "staff",
        password: "staff123",
        role: "staff",
        status: "active",
        department: "Sales & Front Counter",
        createdAt: 1700000000000,
        lastLogin: null
      }
    ];
    saveUsers();
  }
}

function saveUsers() {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(STATE.users));
}

function loadData() {
  const savedData = localStorage.getItem(STORAGE_KEY);
  if (savedData) {
    try {
      const parsed = JSON.parse(savedData);
      STATE.items = parsed.items || [];
      STATE.sales = parsed.sales || [];
      STATE.purchases = parsed.purchases || [];
      STATE.expenses = parsed.expenses || [];
      if (parsed.users && Array.isArray(parsed.users) && parsed.users.length > 0) {
        STATE.users = parsed.users;
        saveUsers();
      }
      if (parsed.currency) {
        STATE.currency = parsed.currency;
        setCurrencySelectValue(STATE.currency);
      }
    } catch (e) {
      console.error(e);
      loadSeedSampleData();
    }
  } else {
    loadSeedSampleData();
  }
}

function saveData() {
  const payload = {
    version: 2,
    app: "Inventory & Profit",
    exportTimestamp: Date.now(),
    exportDate: formatDateTime(new Date()),
    currency: STATE.currency,
    items: STATE.items,
    sales: STATE.sales,
    purchases: STATE.purchases,
    expenses: STATE.expenses,
    users: STATE.users
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}
    version: 2,
    app: "Inventory & Profit",
    exportTimestamp: Date.now(),
    exportDate: formatDateTime(new Date()),
    currency: STATE.currency,
    items: STATE.items,
    sales: STATE.sales,
    purchases: STATE.purchases,
    expenses: STATE.expenses
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

// SEED SAMPLE DATA (Matching Android App & Liters)
function loadSeedSampleData() {
  const today = formatDate(new Date());
  const yesterday = formatDate(offsetDays(new Date(), -1));
  const twoDaysAgo = formatDate(offsetDays(new Date(), -2));
  const fourDaysAgo = formatDate(offsetDays(new Date(), -4));

  STATE.items = [
    {
      id: 1,
      name: "Synthetic Engine Oil 5W-30",
      sku: "OIL-5W30",
      category: "Automotive",
      quantity: 50.0,
      unit: "ltr",
      buyPrice: 8.50,
      sellPrice: 16.00,
      lowStockThreshold: 12.0,
      createdAt: Date.now()
    },
    {
      id: 2,
      name: "Pure Sunflower Oil",
      sku: "GROC-001",
      category: "Groceries",
      quantity: 75.0,
      unit: "ltr",
      buyPrice: 2.20,
      sellPrice: 4.50,
      lowStockThreshold: 15.0,
      createdAt: Date.now()
    },
    {
      id: 3,
      name: "Whole Dairy Milk",
      sku: "DAIRY-001",
      category: "Groceries",
      quantity: 30.0,
      unit: "ltr",
      buyPrice: 1.20,
      sellPrice: 2.40,
      lowStockThreshold: 10.0,
      createdAt: Date.now()
    },
    {
      id: 4,
      name: "Wireless Mouse",
      sku: "TECH-M01",
      category: "Electronics",
      quantity: 20.0,
      unit: "pcs",
      buyPrice: 12.00,
      sellPrice: 25.00,
      lowStockThreshold: 5.0,
      createdAt: Date.now()
    },
    {
      id: 5,
      name: "Mechanical Keyboard",
      sku: "TECH-KB01",
      category: "Electronics",
      quantity: 15.0,
      unit: "pcs",
      buyPrice: 45.00,
      sellPrice: 85.00,
      lowStockThreshold: 4.0,
      createdAt: Date.now()
    }
  ];

  STATE.sales = [
    // Today
    { id: 101, itemId: 1, itemName: "Synthetic Engine Oil 5W-30", quantity: 4.0, buyPrice: 8.50, sellPrice: 16.00, totalRevenue: 64.00, totalCost: 34.00, profit: 30.00, dateString: today, timestamp: Date.now() - 3600000, notes: "Oil change 4 ltr" },
    { id: 102, itemId: 2, itemName: "Pure Sunflower Oil", quantity: 5.0, buyPrice: 2.20, sellPrice: 4.50, totalRevenue: 22.50, totalCost: 11.00, profit: 11.50, dateString: today, timestamp: Date.now() - 7200000, notes: "5 ltr container" },
    { id: 103, itemId: 3, itemName: "Whole Dairy Milk", quantity: 8.0, buyPrice: 1.20, sellPrice: 2.40, totalRevenue: 19.20, totalCost: 9.60, profit: 9.60, dateString: today, timestamp: Date.now() - 10800000, notes: "Morning delivery 8 ltr" },
    // Yesterday
    { id: 104, itemId: 1, itemName: "Synthetic Engine Oil 5W-30", quantity: 6.0, buyPrice: 8.50, sellPrice: 16.00, totalRevenue: 96.00, totalCost: 51.00, profit: 45.00, dateString: yesterday, timestamp: Date.now() - 86400000, notes: "Service package 6 ltr" },
    { id: 105, itemId: 4, itemName: "Wireless Mouse", quantity: 3.0, buyPrice: 12.00, sellPrice: 25.00, totalRevenue: 75.00, totalCost: 36.00, profit: 39.00, dateString: yesterday, timestamp: Date.now() - 90000000, notes: "Office bulk order" },
    { id: 106, itemId: 3, itemName: "Whole Dairy Milk", quantity: 12.0, buyPrice: 1.20, sellPrice: 2.40, totalRevenue: 28.80, totalCost: 14.40, profit: 14.40, dateString: yesterday, timestamp: Date.now() - 93600000, notes: "Cafeteria supply 12 ltr" },
    // 2 Days Ago
    { id: 107, itemId: 4, itemName: "Wireless Mouse", quantity: 2.0, buyPrice: 12.00, sellPrice: 25.00, totalRevenue: 50.00, totalCost: 24.00, profit: 26.00, dateString: twoDaysAgo, timestamp: Date.now() - 172800000, notes: "Customer walk-in" },
    { id: 108, itemId: 5, itemName: "Mechanical Keyboard", quantity: 2.0, buyPrice: 45.00, sellPrice: 85.00, totalRevenue: 170.00, totalCost: 90.00, profit: 80.00, dateString: twoDaysAgo, timestamp: Date.now() - 176400000, notes: "Gaming keyboards" },
    // 4 Days Ago
    { id: 109, itemId: 1, itemName: "Synthetic Engine Oil 5W-30", quantity: 5.0, buyPrice: 8.50, sellPrice: 16.00, totalRevenue: 80.00, totalCost: 42.50, profit: 37.50, dateString: fourDaysAgo, timestamp: Date.now() - 345600000, notes: "Full service 5 ltr" },
    { id: 110, itemId: 2, itemName: "Pure Sunflower Oil", quantity: 10.0, buyPrice: 2.20, sellPrice: 4.50, totalRevenue: 45.00, totalCost: 22.00, profit: 23.00, dateString: fourDaysAgo, timestamp: Date.now() - 349200000, notes: "Restaurant batch 10 ltr" }
  ];

  STATE.purchases = [
    { id: 201, itemId: 1, itemName: "Synthetic Engine Oil 5W-30", quantity: 20.0, buyPrice: 8.50, totalCost: 170.00, dateString: fourDaysAgo, timestamp: Date.now() - 350000000, notes: "Supplier batch A-102" },
    { id: 202, itemId: 2, itemName: "Pure Sunflower Oil", quantity: 30.0, buyPrice: 2.20, totalCost: 66.00, dateString: fourDaysAgo, timestamp: Date.now() - 351000000, notes: "Farm wholesale crate" }
  ];

  STATE.expenses = [
    { id: 301, title: "Shop Electricity & AC", category: "Utilities", amount: 18.50, dateString: today, timestamp: Date.now(), notes: "Daily bill share" },
    { id: 302, title: "Delivery Fuel & Bike Expense", category: "Transport", amount: 12.00, dateString: today, timestamp: Date.now(), notes: "Local customer deliveries" },
    { id: 303, title: "Packaging Bottles & Seals", category: "Packaging", amount: 24.00, dateString: yesterday, timestamp: Date.now() - 86400000, notes: "HDPE 5L & 1L containers" },
    { id: 304, title: "Store Assistant Daily Wage", category: "Salaries", amount: 40.00, dateString: twoDaysAgo, timestamp: Date.now() - 172800000, notes: "Part-time assistant" },
    { id: 305, title: "Shop Rent Share", category: "Rent", amount: 90.00, dateString: fourDaysAgo, timestamp: Date.now() - 345600000, notes: "Weekly store rent" }
  ];

  saveData();
}

// -----------------------------------------------------------------------------
// EVENT LISTENERS & NAVIGATION
// -----------------------------------------------------------------------------
function setupEventListeners() {
  // Tab Navigation Buttons
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      const tabId = btn.getAttribute('data-tab');
      STATE.currentTab = tabId;
      document.getElementById(`tab-${tabId}`).classList.add('active');
      
      updateHeaderForTab(tabId);
      renderCurrentTab();

      // Close mobile sidebar if open
      document.querySelector('.sidebar').classList.remove('open');
    });
  });

  // Mobile menu button
  const mobileBtn = document.getElementById('mobileMenuBtn');
  if (mobileBtn) {
    mobileBtn.addEventListener('click', () => {
      document.querySelector('.sidebar').classList.toggle('open');
    });
  }

  // Currency select
  document.getElementById('currencySelect').addEventListener('change', (e) => {
    if (e.target.value === 'CUSTOM') {
      const customSymbol = prompt("Enter your currency symbol or code (e.g. KSh, GHS, UGX, DH, BDT, etc.):", STATE.currency || "$");
      if (customSymbol && customSymbol.trim()) {
        const trimmed = customSymbol.trim();
        STATE.currency = trimmed;
        setCurrencySelectValue(trimmed);
        saveSettings();
        renderCurrentTab();
      } else {
        setCurrencySelectValue(STATE.currency);
      }
      return;
    }
    STATE.currency = e.target.value;
    saveSettings();
    renderCurrentTab();
  });

  // Theme toggle
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    STATE.theme = STATE.theme === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', STATE.theme);
    updateThemeButton();
    saveSettings();
  });

  // P&L Period Filter Pills
  document.querySelectorAll('#pnlFilterGroup .pill-btn').forEach(pill => {
    pill.addEventListener('click', () => {
      const period = pill.getAttribute('data-period');
      if (period === 'custom') {
        openModal('modalCustomDate');
        return;
      }
      document.querySelectorAll('#pnlFilterGroup .pill-btn').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      STATE.pnlPeriod = period;
      STATE.pnlCustomStart = null;
      STATE.pnlCustomEnd = null;
      renderPnLTab();
    });
  });

  // Custom Date Form
  document.getElementById('formCustomDate').addEventListener('submit', (e) => {
    e.preventDefault();
    const start = document.getElementById('customStartDate').value;
    const end = document.getElementById('customEndDate').value;
    if (start && end) {
      STATE.pnlPeriod = 'custom';
      STATE.pnlCustomStart = start;
      STATE.pnlCustomEnd = end;
      document.querySelectorAll('#pnlFilterGroup .pill-btn').forEach(p => {
        p.classList.toggle('active', p.getAttribute('data-period') === 'custom');
      });
      closeModal('modalCustomDate');
      renderPnLTab();
    }
  });

  // Action Buttons
  document.getElementById('headerActionBtn').addEventListener('click', onHeaderActionClick);
  document.getElementById('btnAddProduct').addEventListener('click', () => openProductModal());
  document.getElementById('btnQuickStockIn').addEventListener('click', () => openStockInModal());
  document.getElementById('btnNewSale').addEventListener('click', () => openSaleModal());
  document.getElementById('btnNewStockIn').addEventListener('click', () => openStockInModal());
  document.getElementById('btnAddExpense').addEventListener('click', () => openExpenseModal());

  // Search & Filter Inputs
  document.getElementById('invSearchInput').addEventListener('input', renderInventoryTab);
  document.getElementById('invCategoryFilter').addEventListener('change', renderInventoryTab);
  document.getElementById('salesSearchInput').addEventListener('input', renderSalesTab);
  document.getElementById('expCategoryFilter').addEventListener('change', renderExpensesTab);

  // Forms
  document.getElementById('formProduct').addEventListener('submit', handleProductSubmit);
  document.getElementById('formSale').addEventListener('submit', handleSaleSubmit);
  document.getElementById('formStockIn').addEventListener('submit', handleStockInSubmit);
  document.getElementById('formExpense').addEventListener('submit', handleExpenseSubmit);

  // Live modal preview listeners
  document.getElementById('prodBuyPrice').addEventListener('input', updateProductProfitPreview);
  document.getElementById('prodSellPrice').addEventListener('input', updateProductProfitPreview);
  document.getElementById('saleQuantity').addEventListener('input', updateSaleCalculations);
  document.getElementById('salePrice').addEventListener('input', updateSaleCalculations);
  document.getElementById('saleCost').addEventListener('input', updateSaleCalculations);
  document.getElementById('saleItemSelect').addEventListener('change', onSaleProductSelected);
  document.getElementById('stockInQuantity').addEventListener('input', updateStockInCostPreview);
  document.getElementById('stockInBuyPrice').addEventListener('input', updateStockInCostPreview);
  document.getElementById('stockInItemSelect').addEventListener('change', onStockInProductSelected);

  // Authentication events
  const loginForm = document.getElementById('loginForm');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);
  const btnTogglePwd = document.getElementById('btnTogglePassword');
  if (btnTogglePwd) btnTogglePwd.addEventListener('click', togglePasswordVisibility);
  const btnLogout = document.getElementById('btnLogout');
  if (btnLogout) btnLogout.addEventListener('click', handleLogout);

  // Admin User Management events
  const btnOpenAddUser = document.getElementById('btnOpenAddUser');
  if (btnOpenAddUser) btnOpenAddUser.addEventListener('click', () => openCreateUserModal());
  const userSearch = document.getElementById('userSearchInput');
  if (userSearch) userSearch.addEventListener('input', renderUsersTab);
  const userRoleFilter = document.getElementById('userRoleFilter');
  if (userRoleFilter) userRoleFilter.addEventListener('change', renderUsersTab);
  const formCreateUser = document.getElementById('formCreateUser');
  if (formCreateUser) formCreateUser.addEventListener('submit', handleCreateUserSubmit);
  const formEditUser = document.getElementById('formEditUser');
  if (formEditUser) formEditUser.addEventListener('submit', handleEditUserSubmit);

  // Backup & Sync
  document.getElementById('btnExportBackup').addEventListener('click', exportBackupJson);
  document.getElementById('fileRestoreInput').addEventListener('change', importBackupJson);
  document.getElementById('btnLoadDemoData').addEventListener('click', () => {
    if (confirm("Reset current data and load demo items and multi-day transactions?")) {
      loadSeedSampleData();
      renderCurrentTab();
      alert("Demo data loaded successfully!");
    }
  });
  document.getElementById('btnClearData').addEventListener('click', () => {
    if (confirm("Are you sure you want to delete ALL inventory, sales, purchases, and expenses? This cannot be undone.")) {
      STATE.items = [];
      STATE.sales = [];
      STATE.purchases = [];
      STATE.expenses = [];
      saveData();
      renderCurrentTab();
      alert("All data cleared.");
    }
  });
  document.getElementById('btnExportPnlCsv').addEventListener('click', exportPnlCsv);
  document.getElementById('btnCopyPnl').addEventListener('click', copyPnlSummary);
  document.getElementById('btnSyncServer').addEventListener('click', syncWithJavaServer);
}

function updateThemeButton() {
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.textContent = STATE.theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
  }
}

function updateHeaderForTab(tabId) {
  const pageTitle = document.getElementById('pageTitle');
  const actionBtn = document.getElementById('headerActionBtn');

  switch (tabId) {
    case 'pnl':
      pageTitle.textContent = 'Profit & Loss (P&L) Statement';
      actionBtn.textContent = '+ Record Sale';
      actionBtn.className = 'btn btn-primary';
      break;
    case 'inventory':
      pageTitle.textContent = 'Inventory & Stock Management';
      actionBtn.textContent = '+ Add New Product';
      actionBtn.className = 'btn btn-primary';
      break;
    case 'sales':
      pageTitle.textContent = 'Sales & Profit Recording';
      actionBtn.textContent = '+ Record Sale';
      actionBtn.className = 'btn btn-success';
      break;
    case 'stock-in':
      pageTitle.textContent = 'Stock In (Purchases & Replenishment)';
      actionBtn.textContent = '+ Add Stock Batch';
      actionBtn.className = 'btn btn-primary';
      break;
    case 'expenses':
      pageTitle.textContent = 'Operating Expenditures & Overheads';
      actionBtn.textContent = '+ Add Expense';
      actionBtn.className = 'btn btn-danger';
      break;
    case 'backup':
      pageTitle.textContent = 'Backup, Restore & Server Synchronization';
      actionBtn.textContent = '📤 Save Backup';
      actionBtn.className = 'btn btn-primary';
      break;
    case 'users':
      pageTitle.textContent = 'User Accounts & Access Management';
      actionBtn.textContent = '+ Create New User';
      actionBtn.className = 'btn btn-primary';
      break;
  }
}

function onHeaderActionClick() {
  switch (STATE.currentTab) {
    case 'pnl':
    case 'sales':
      openSaleModal();
      break;
    case 'inventory':
      openProductModal();
      break;
    case 'stock-in':
      openStockInModal();
      break;
    case 'expenses':
      openExpenseModal();
      break;
    case 'backup':
      exportBackupJson();
      break;
    case 'users':
      openCreateUserModal();
      break;
  }
}

function renderCurrentTab() {
  switch (STATE.currentTab) {
    case 'pnl': renderPnLTab(); break;
    case 'inventory': renderInventoryTab(); break;
    case 'sales': renderSalesTab(); break;
    case 'stock-in': renderStockInTab(); break;
    case 'expenses': renderExpensesTab(); break;
    case 'users': renderUsersTab(); break;
  }
}

// -----------------------------------------------------------------------------
// TAB 1: PROFIT & LOSS (P&L) STATEMENT
// -----------------------------------------------------------------------------
function getPnLDateBounds() {
  const now = new Date();
  if (STATE.pnlPeriod === 'today') {
    const d = formatDate(now);
    return { start: d, end: d, label: `Date: ${d}` };
  } else if (STATE.pnlPeriod === 'yesterday') {
    const d = formatDate(offsetDays(now, -1));
    return { start: d, end: d, label: `Date: ${d}` };
  } else if (STATE.pnlPeriod === '7days') {
    const start = formatDate(offsetDays(now, -6));
    const end = formatDate(now);
    return { start, end, label: `Period: ${start} to ${end}` };
  } else if (STATE.pnlPeriod === 'month') {
    const start = formatDate(new Date(now.getFullYear(), now.getMonth(), 1));
    const end = formatDate(now);
    return { start, end, label: `Period: ${start} to ${end}` };
  } else if (STATE.pnlPeriod === 'custom' && STATE.pnlCustomStart && STATE.pnlCustomEnd) {
    return { start: STATE.pnlCustomStart, end: STATE.pnlCustomEnd, label: `Period: ${STATE.pnlCustomStart} to ${STATE.pnlCustomEnd}` };
  }
  return { start: null, end: null, label: 'Period: All Recorded History' };
}

function computePnL() {
  const { start, end, label } = getPnLDateBounds();
  
  // Filter sales
  const filteredSales = STATE.sales.filter(s => {
    if (!start || !end) return true;
    return s.dateString >= start && s.dateString <= end;
  });

  // Filter expenses
  const filteredExpenses = STATE.expenses.filter(e => {
    if (!start || !end) return true;
    return e.dateString >= start && e.dateString <= end;
  });

  // Group by date
  const dateMap = {};

  filteredSales.forEach(s => {
    const d = s.dateString;
    if (!dateMap[d]) dateMap[d] = { date: d, orders: 0, volume: 0, revenue: 0, cogs: 0, gross: 0, expenses: 0, net: 0 };
    dateMap[d].orders += 1;
    dateMap[d].volume += Number(s.quantity) || 0;
    dateMap[d].revenue += Number(s.totalRevenue) || 0;
    dateMap[d].cogs += Number(s.totalCost) || 0;
    dateMap[d].gross += Number(s.profit) || 0;
  });

  filteredExpenses.forEach(e => {
    const d = e.dateString;
    if (!dateMap[d]) dateMap[d] = { date: d, orders: 0, volume: 0, revenue: 0, cogs: 0, gross: 0, expenses: 0, net: 0 };
    dateMap[d].expenses += Number(e.amount) || 0;
  });

  // Category breakdown
  const catBreakdown = {};
  filteredExpenses.forEach(e => {
    const c = e.category || 'General';
    catBreakdown[c] = (catBreakdown[c] || 0) + (Number(e.amount) || 0);
  });

  // Calculate net per date
  const dateList = Object.values(dateMap).map(row => {
    row.net = row.gross - row.expenses;
    row.margin = row.revenue > 0 ? (row.net / row.revenue) * 100 : 0;
    return row;
  }).sort((a, b) => b.date.localeCompare(a.date));

  // Executive summary totals
  let totalRevenue = 0;
  let totalCogs = 0;
  let totalGross = 0;
  let totalExpenses = 0;
  let totalOrders = filteredSales.length;
  let totalVolume = 0;

  dateList.forEach(r => {
    totalRevenue += r.revenue;
    totalCogs += r.cogs;
    totalGross += r.gross;
    totalExpenses += r.expenses;
    totalVolume += r.volume;
  });

  const totalNet = totalGross - totalExpenses;
  const grossMargin = totalRevenue > 0 ? (totalGross / totalRevenue) * 100 : 0;
  const netMargin = totalRevenue > 0 ? (totalNet / totalRevenue) * 100 : 0;

  return {
    label,
    totalRevenue,
    totalCogs,
    totalGross,
    totalExpenses,
    totalNet,
    totalOrders,
    totalVolume,
    grossMargin,
    netMargin,
    expCount: filteredExpenses.length,
    dateList,
    catBreakdown
  };
}

function renderPnLTab() {
  const pnl = computePnL();

  // Label
  document.getElementById('pnlDateLabel').textContent = pnl.label;

  // Hero Card
  const netCard = document.getElementById('kpiNetProfitCard');
  netCard.classList.toggle('loss', pnl.totalNet < 0);
  document.getElementById('kpiNetProfit').textContent = formatCurrency(pnl.totalNet);
  document.getElementById('kpiNetMargin').textContent = `Net Margin: ${pnl.netMargin.toFixed(1)}%`;

  // Other KPI Cards
  document.getElementById('kpiRevenue').textContent = formatCurrency(pnl.totalRevenue);
  document.getElementById('kpiSalesCount').textContent = `${pnl.totalOrders} sales orders`;

  document.getElementById('kpiCogs').textContent = formatCurrency(pnl.totalCogs);
  document.getElementById('kpiVolumeSold').textContent = `${pnl.totalVolume.toFixed(2)} volume sold`;

  document.getElementById('kpiGross').textContent = formatCurrency(pnl.totalGross);
  document.getElementById('kpiGrossMargin').textContent = `Gross Margin: ${pnl.grossMargin.toFixed(1)}%`;

  document.getElementById('kpiExpenses').textContent = formatCurrency(pnl.totalExpenses);
  document.getElementById('kpiExpCount').textContent = `${pnl.expCount} expense entries`;

  // Table Body
  const tbody = document.getElementById('pnlTableBody');
  if (pnl.dateList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="text-center" style="padding: 24px; color: var(--text-muted);">No sales or expenses found for this time period.</td></tr>`;
  } else {
    tbody.innerHTML = pnl.dateList.map(r => `
      <tr>
        <td><strong>${r.date}</strong></td>
        <td class="text-center">${r.orders}</td>
        <td class="text-right">${r.volume.toFixed(2)}</td>
        <td class="text-right text-blue">${formatCurrency(r.revenue)}</td>
        <td class="text-right text-red">${formatCurrency(r.cogs)}</td>
        <td class="text-right text-yellow">${formatCurrency(r.gross)}</td>
        <td class="text-right text-rose">${formatCurrency(r.expenses)}</td>
        <td class="text-right ${r.net >= 0 ? 'text-green' : 'text-red'}"><strong>${formatCurrency(r.net)}</strong></td>
        <td class="text-right">${r.margin.toFixed(1)}%</td>
      </tr>
    `).join('');
  }

  // Category Breakdown
  const catContainer = document.getElementById('pnlCatBreakdown');
  const catEntries = Object.entries(pnl.catBreakdown).sort((a, b) => b[1] - a[1]);
  if (catEntries.length === 0) {
    catContainer.innerHTML = `<div style="padding: 20px; color: var(--text-muted); font-size: 13px; text-align: center;">No expenses recorded in this period.</div>`;
  } else {
    catContainer.innerHTML = catEntries.map(([name, amt]) => {
      const pct = pnl.totalExpenses > 0 ? (amt / pnl.totalExpenses) * 100 : 0;
      return `
        <div class="cat-item">
          <div class="cat-item-top">
            <span>${name}</span>
            <span class="text-rose">${formatCurrency(amt)}</span>
          </div>
          <div class="cat-progress-bar">
            <div class="cat-progress-fill" style="width: ${pct}%;"></div>
          </div>
          <div class="cat-pct-label">${pct.toFixed(1)}% of total expenses</div>
        </div>
      `;
    }).join('');
  }
}

function exportPnlCsv() {
  const pnl = computePnL();
  let csv = 'PROFIT & LOSS STATEMENT\n';
  csv += `Period,${pnl.label}\n`;
  csv += `Generated,${formatDateTime(new Date())}\n`;
  csv += `Currency,${STATE.currency}\n\n`;
  csv += `EXECUTIVE SUMMARY\n`;
  csv += `Gross Revenue,${pnl.totalRevenue.toFixed(2)}\n`;
  csv += `Cost of Goods Sold (COGS),${pnl.totalCogs.toFixed(2)}\n`;
  csv += `Gross Profit,${pnl.totalGross.toFixed(2)}\n`;
  csv += `Gross Margin,${pnl.grossMargin.toFixed(1)}%\n`;
  csv += `Operating Expenses,${pnl.totalExpenses.toFixed(2)}\n`;
  csv += `Net Profit / Loss,${pnl.totalNet.toFixed(2)}\n`;
  csv += `Net Margin,${pnl.netMargin.toFixed(1)}%\n`;
  csv += `Orders,${pnl.totalOrders}\n`;
  csv += `Volume Sold,${pnl.totalVolume.toFixed(2)}\n\n`;
  csv += `DATE-WISE PERFORMANCE\n`;
  csv += `Date,Orders,Volume,Revenue,COGS,Gross Profit,Expenses,Net Profit,Net Margin %\n`;
  pnl.dateList.forEach(r => {
    csv += `"${r.date}",${r.orders},${r.volume.toFixed(2)},${r.revenue.toFixed(2)},${r.cogs.toFixed(2)},${r.gross.toFixed(2)},${r.expenses.toFixed(2)},${r.net.toFixed(2)},${r.margin.toFixed(1)}%\n`;
  });

  downloadBlob(csv, `PnL_Statement_${formatDate(new Date())}.csv`, 'text/csv;charset=utf-8;');
}

function copyPnlSummary() {
  const pnl = computePnL();
  const text = `📊 PROFIT & LOSS STATEMENT (${pnl.label})
Generated: ${formatDateTime(new Date())}
----------------------------------------
• Gross Revenue:       ${formatCurrency(pnl.totalRevenue)}
• Cost of Goods (COGS):${formatCurrency(pnl.totalCogs)}
• Gross Profit:        ${formatCurrency(pnl.totalGross)} (${pnl.grossMargin.toFixed(1)}%)
• Operating Expenses:  ${formatCurrency(pnl.totalExpenses)}
----------------------------------------
★ NET PROFIT / (LOSS): ${formatCurrency(pnl.totalNet)} (${pnl.netMargin.toFixed(1)}%)
----------------------------------------
Sales Orders: ${pnl.totalOrders} | Volume: ${pnl.totalVolume.toFixed(2)} ltr/pcs`;

  navigator.clipboard.writeText(text).then(() => {
    alert("Profit & Loss Summary copied to clipboard!");
  }).catch(() => {
    prompt("Copy text below:", text);
  });
}

// -----------------------------------------------------------------------------
// TAB 2: INVENTORY & STOCK
// -----------------------------------------------------------------------------
function renderInventoryTab() {
  const search = document.getElementById('invSearchInput').value.toLowerCase().trim();
  const catFilter = document.getElementById('invCategoryFilter').value;

  // Update categories dropdown
  const cats = ['All', ...new Set(STATE.items.map(it => it.category || 'General'))].sort();
  const catSelect = document.getElementById('invCategoryFilter');
  catSelect.innerHTML = cats.map(c => `<option value="${c}" ${c === catFilter ? 'selected' : ''}>${c === 'All' ? 'All Categories' : c}</option>`).join('');

  // Filter items
  const filtered = STATE.items.filter(it => {
    const matchSearch = it.name.toLowerCase().includes(search) || (it.sku && it.sku.toLowerCase().includes(search)) || (it.category && it.category.toLowerCase().includes(search));
    const matchCat = catFilter === 'All' || it.category === catFilter;
    return matchSearch && matchCat;
  });

  // Calculate metrics
  let totalCost = 0;
  let totalRetail = 0;
  let totalQty = 0;
  let lowCount = 0;

  STATE.items.forEach(it => {
    const qty = Number(it.quantity) || 0;
    const buy = Number(it.buyPrice) || 0;
    const sell = Number(it.sellPrice) || 0;
    totalCost += qty * buy;
    totalRetail += qty * sell;
    totalQty += qty;
    if (qty <= (Number(it.lowStockThreshold) || 5)) lowCount++;
  });

  document.getElementById('invTotalProducts').textContent = STATE.items.length;
  document.getElementById('invTotalVolume').textContent = `${totalQty.toFixed(1)} units/ltr`;
  document.getElementById('invCostValue').textContent = formatCurrency(totalCost);
  document.getElementById('invRetailValue').textContent = formatCurrency(totalRetail);
  const lowBadge = document.getElementById('invLowStockCount');
  lowBadge.textContent = `${lowCount} items`;
  lowBadge.className = `strip-value ${lowCount > 0 ? 'text-yellow' : 'text-green'}`;

  // Render Table
  const tbody = document.getElementById('inventoryTableBody');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="11" class="text-center" style="padding: 24px; color: var(--text-muted);">No products found. Click "+ Add New Product" to get started.</td></tr>`;
  } else {
    tbody.innerHTML = filtered.map(it => {
      const buy = Number(it.buyPrice) || 0;
      const sell = Number(it.sellPrice) || 0;
      const profit = sell - buy;
      const margin = sell > 0 ? (profit / sell) * 100 : 0;
      const isLow = (Number(it.quantity) || 0) <= (Number(it.lowStockThreshold) || 5);

      return `
        <tr>
          <td><strong>${it.name}</strong></td>
          <td><code>${it.sku || '-'}</code></td>
          <td>${it.category || 'General'}</td>
          <td class="text-right"><strong>${Number(it.quantity).toFixed(2)}</strong></td>
          <td><span class="chip" style="background: rgba(255,255,255,0.06);">${it.unit || 'ltr'}</span></td>
          <td class="text-right text-red">${formatCurrency(buy)}</td>
          <td class="text-right text-blue">${formatCurrency(sell)}</td>
          <td class="text-right text-green">${formatCurrency(profit)}</td>
          <td class="text-right">${margin.toFixed(1)}%</td>
          <td class="text-center">
            <span class="status-badge ${isLow ? 'low-stock' : 'in-stock'}">
              ${isLow ? '⚠️ LOW STOCK' : '✅ In Stock'}
            </span>
          </td>
          <td class="text-center">
            <button class="btn-icon" title="Edit" onclick="editProduct(${it.id})">✏️</button>
            <button class="btn-icon" title="Delete" onclick="deleteProduct(${it.id})">🗑️</button>
          </td>
        </tr>
      `;
    }).join('');
  }
}

function openProductModal(item = null) {
  const form = document.getElementById('formProduct');
  form.reset();
  document.getElementById('prodEditId').value = item ? item.id : '';
  document.getElementById('modalProductTitle').textContent = item ? `Edit Product - ${item.name}` : 'Add New Product';

  if (item) {
    document.getElementById('prodName').value = item.name;
    document.getElementById('prodSku').value = item.sku || '';
    document.getElementById('prodCategory').value = item.category || 'General';
    document.getElementById('prodQuantity').value = item.quantity;
    document.getElementById('prodUnit').value = item.unit || 'ltr';
    document.getElementById('prodBuyPrice').value = item.buyPrice;
    document.getElementById('prodSellPrice').value = item.sellPrice;
    document.getElementById('prodThreshold').value = item.lowStockThreshold || 5;
  } else {
    document.getElementById('prodUnit').value = 'ltr';
    document.getElementById('prodThreshold').value = '5.0';
    document.getElementById('prodQuantity').value = '10.0';
  }

  updateProductProfitPreview();
  openModal('modalProduct');
}

function setProductUnit(u) {
  document.getElementById('prodUnit').value = u;
}

function updateProductProfitPreview() {
  const buy = parseFloat(document.getElementById('prodBuyPrice').value) || 0;
  const sell = parseFloat(document.getElementById('prodSellPrice').value) || 0;
  const profit = sell - buy;
  const margin = sell > 0 ? (profit / sell) * 100 : 0;
  const color = profit >= 0 ? '#10b981' : '#ef4444';

  document.getElementById('productProfitPreview').innerHTML = `
    <span>Profit Per Unit: <strong style="color:${color};">${formatCurrency(profit)}</strong> (Margin: ${margin.toFixed(1)}%)</span>
  `;
}

function handleProductSubmit(e) {
  e.preventDefault();
  const idStr = document.getElementById('prodEditId').value;
  const name = document.getElementById('prodName').value.trim();
  const sku = document.getElementById('prodSku').value.trim();
  const category = document.getElementById('prodCategory').value.trim() || 'General';
  const quantity = parseFloat(document.getElementById('prodQuantity').value) || 0;
  const unit = document.getElementById('prodUnit').value || 'ltr';
  const buyPrice = parseFloat(document.getElementById('prodBuyPrice').value) || 0;
  const sellPrice = parseFloat(document.getElementById('prodSellPrice').value) || 0;
  const lowStockThreshold = parseFloat(document.getElementById('prodThreshold').value) || 5;

  if (idStr) {
    // Update
    const id = parseInt(idStr, 10);
    const idx = STATE.items.findIndex(it => it.id === id);
    if (idx !== -1) {
      STATE.items[idx] = { ...STATE.items[idx], name, sku, category, quantity, unit, buyPrice, sellPrice, lowStockThreshold };
    }
  } else {
    // Add new
    const newId = STATE.items.length > 0 ? Math.max(...STATE.items.map(it => it.id)) + 1 : 1;
    STATE.items.push({
      id: newId,
      name,
      sku,
      category,
      quantity,
      unit,
      buyPrice,
      sellPrice,
      lowStockThreshold,
      createdAt: Date.now()
    });
  }

  saveData();
  closeModal('modalProduct');
  renderCurrentTab();
}

function editProduct(id) {
  const it = STATE.items.find(x => x.id === id);
  if (it) openProductModal(it);
}

function deleteProduct(id) {
  const it = STATE.items.find(x => x.id === id);
  if (it && confirm(`Are you sure you want to delete '${it.name}' from inventory?`)) {
    STATE.items = STATE.items.filter(x => x.id !== id);
    saveData();
    renderCurrentTab();
  }
}

// -----------------------------------------------------------------------------
// TAB 3: SALES & REVENUE
// -----------------------------------------------------------------------------
function renderSalesTab() {
  const search = document.getElementById('salesSearchInput').value.toLowerCase().trim();

  const filtered = STATE.sales.filter(s => {
    return s.itemName.toLowerCase().includes(search) || (s.notes && s.notes.toLowerCase().includes(search));
  }).sort((a, b) => (b.dateString || '').localeCompare(a.dateString || '') || (b.timestamp || 0) - (a.timestamp || 0));

  let totalRev = 0;
  let totalCost = 0;
  let totalProfit = 0;
  let totalQty = 0;

  STATE.sales.forEach(s => {
    totalRev += Number(s.totalRevenue) || 0;
    totalCost += Number(s.totalCost) || 0;
    totalProfit += Number(s.profit) || 0;
    totalQty += Number(s.quantity) || 0;
  });

  document.getElementById('salesTotalOrders').textContent = STATE.sales.length;
  document.getElementById('salesTotalVolume').textContent = `${totalQty.toFixed(2)} ltr/pcs`;
  document.getElementById('salesTotalRevenue').textContent = formatCurrency(totalRev);
  document.getElementById('salesTotalCost').textContent = formatCurrency(totalCost);
  document.getElementById('salesTotalProfit').textContent = formatCurrency(totalProfit);

  const tbody = document.getElementById('salesTableBody');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" class="text-center" style="padding: 24px; color: var(--text-muted);">No sales recorded yet. Click "+ Record New Sale" to record a sale.</td></tr>`;
  } else {
    tbody.innerHTML = filtered.map(s => {
      const rev = Number(s.totalRevenue) || 0;
      const profit = Number(s.profit) || 0;
      const margin = rev > 0 ? (profit / rev) * 100 : 0;

      return `
        <tr>
          <td><strong>${s.dateString}</strong></td>
          <td>${s.itemName}</td>
          <td class="text-right"><strong>${Number(s.quantity).toFixed(2)}</strong></td>
          <td class="text-right">${formatCurrency(s.sellPrice)}</td>
          <td class="text-right text-blue">${formatCurrency(rev)}</td>
          <td class="text-right text-red">${formatCurrency(s.totalCost)}</td>
          <td class="text-right text-green"><strong>${formatCurrency(profit)}</strong></td>
          <td class="text-right">${margin.toFixed(1)}%</td>
          <td>${s.notes || '-'}</td>
          <td class="text-center">
            <button class="btn-icon" title="Delete Sale (Restore Stock)" onclick="deleteSale(${s.id})">🗑️</button>
          </td>
        </tr>
      `;
    }).join('');
  }
}

function openSaleModal() {
  if (STATE.items.length === 0) {
    alert("Please add products to your inventory before recording sales.");
    openProductModal();
    return;
  }

  const select = document.getElementById('saleItemSelect');
  select.innerHTML = STATE.items.map(it => `
    <option value="${it.id}">
      ${it.name} (${Number(it.quantity).toFixed(1)} ${it.unit} in stock)
    </option>
  `).join('');

  document.getElementById('saleQuantity').value = '1.0';
  document.getElementById('saleDate').value = formatDate(new Date());
  document.getElementById('saleNotes').value = '';

  onSaleProductSelected();
  openModal('modalSale');
}

function onSaleProductSelected() {
  const select = document.getElementById('saleItemSelect');
  const id = parseInt(select.value, 10);
  const it = STATE.items.find(x => x.id === id);
  if (it) {
    document.getElementById('salePrice').value = it.sellPrice;
    document.getElementById('saleCost').value = it.buyPrice;
    document.getElementById('saleUnitBadge').textContent = it.unit || 'ltr';
    updateSaleCalculations();
  }
}

function updateSaleCalculations() {
  const qty = parseFloat(document.getElementById('saleQuantity').value) || 0;
  const sell = parseFloat(document.getElementById('salePrice').value) || 0;
  const buy = parseFloat(document.getElementById('saleCost').value) || 0;

  const rev = qty * sell;
  const cost = qty * buy;
  const profit = rev - cost;
  const margin = rev > 0 ? (profit / rev) * 100 : 0;

  document.getElementById('salePreviewRev').textContent = formatCurrency(rev);
  const profitEl = document.getElementById('salePreviewProfit');
  profitEl.textContent = formatCurrency(profit);
  profitEl.style.color = profit >= 0 ? '#10b981' : '#ef4444';
  document.getElementById('salePreviewMargin').textContent = `${margin.toFixed(1)}%`;
}

function handleSaleSubmit(e) {
  e.preventDefault();
  const itemId = parseInt(document.getElementById('saleItemSelect').value, 10);
  const it = STATE.items.find(x => x.id === itemId);
  if (!it) return;

  const quantity = parseFloat(document.getElementById('saleQuantity').value) || 0;
  const sellPrice = parseFloat(document.getElementById('salePrice').value) || 0;
  const buyPrice = parseFloat(document.getElementById('saleCost').value) || it.buyPrice;
  const dateString = document.getElementById('saleDate').value || formatDate(new Date());
  const notes = document.getElementById('saleNotes').value.trim();

  // Deduct stock
  it.quantity = Math.max(0, (Number(it.quantity) || 0) - quantity);

  const totalRevenue = quantity * sellPrice;
  const totalCost = quantity * buyPrice;
  const profit = totalRevenue - totalCost;

  const newId = STATE.sales.length > 0 ? Math.max(...STATE.sales.map(s => s.id)) + 1 : 101;
  STATE.sales.unshift({
    id: newId,
    itemId: it.id,
    itemName: it.name,
    quantity,
    buyPrice,
    sellPrice,
    totalRevenue,
    totalCost,
    profit,
    dateString,
    timestamp: Date.now(),
    notes
  });

  saveData();
  closeModal('modalSale');
  renderCurrentTab();
}

function deleteSale(id) {
  const s = STATE.sales.find(x => x.id === id);
  if (s && confirm(`Delete sale for '${s.itemName}'?\nThis will automatically restore ${s.quantity} units back into inventory stock.`)) {
    // Restore stock
    const it = STATE.items.find(x => x.id === s.itemId);
    if (it) {
      it.quantity = (Number(it.quantity) || 0) + (Number(s.quantity) || 0);
    }
    STATE.sales = STATE.sales.filter(x => x.id !== id);
    saveData();
    renderCurrentTab();
  }
}

// -----------------------------------------------------------------------------
// TAB 4: STOCK IN (PURCHASES)
// -----------------------------------------------------------------------------
function renderStockInTab() {
  const tbody = document.getElementById('purchasesTableBody');
  const sorted = [...STATE.purchases].sort((a, b) => (b.dateString || '').localeCompare(a.dateString || '') || (b.timestamp || 0) - (a.timestamp || 0));

  if (sorted.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="padding: 24px; color: var(--text-muted);">No stock purchases recorded yet. Click "+ Add Stock Batch" to replenish inventory.</td></tr>`;
  } else {
    tbody.innerHTML = sorted.map(p => `
      <tr>
        <td><strong>${p.dateString}</strong></td>
        <td>${p.itemName}</td>
        <td class="text-right"><strong>${Number(p.quantity).toFixed(2)}</strong></td>
        <td class="text-right text-red">${formatCurrency(p.buyPrice)}</td>
        <td class="text-right text-blue"><strong>${formatCurrency(p.totalCost)}</strong></td>
        <td>${p.notes || '-'}</td>
      </tr>
    `).join('');
  }
}

function openStockInModal() {
  if (STATE.items.length === 0) {
    alert("Please add products first before adding stock batches.");
    openProductModal();
    return;
  }

  const select = document.getElementById('stockInItemSelect');
  select.innerHTML = STATE.items.map(it => `
    <option value="${it.id}">${it.name} (Current: ${Number(it.quantity).toFixed(1)} ${it.unit})</option>
  `).join('');

  document.getElementById('stockInQuantity').value = '10.0';
  document.getElementById('stockInDate').value = formatDate(new Date());
  document.getElementById('stockInNotes').value = '';
  document.getElementById('stockInUpdatePrice').checked = false;

  onStockInProductSelected();
  openModal('modalStockIn');
}

function onStockInProductSelected() {
  const select = document.getElementById('stockInItemSelect');
  const id = parseInt(select.value, 10);
  const it = STATE.items.find(x => x.id === id);
  if (it) {
    document.getElementById('stockInBuyPrice').value = it.buyPrice;
    updateStockInCostPreview();
  }
}

function updateStockInCostPreview() {
  const qty = parseFloat(document.getElementById('stockInQuantity').value) || 0;
  const buy = parseFloat(document.getElementById('stockInBuyPrice').value) || 0;
  document.getElementById('stockInPreviewCost').textContent = formatCurrency(qty * buy);
}

function handleStockInSubmit(e) {
  e.preventDefault();
  const itemId = parseInt(document.getElementById('stockInItemSelect').value, 10);
  const it = STATE.items.find(x => x.id === itemId);
  if (!it) return;

  const quantity = parseFloat(document.getElementById('stockInQuantity').value) || 0;
  const buyPrice = parseFloat(document.getElementById('stockInBuyPrice').value) || 0;
  const updatePrice = document.getElementById('stockInUpdatePrice').checked;
  const dateString = document.getElementById('stockInDate').value || formatDate(new Date());
  const notes = document.getElementById('stockInNotes').value.trim();

  // Replenish stock
  it.quantity = (Number(it.quantity) || 0) + quantity;
  if (updatePrice) {
    it.buyPrice = buyPrice;
  }

  const newId = STATE.purchases.length > 0 ? Math.max(...STATE.purchases.map(p => p.id)) + 1 : 201;
  STATE.purchases.unshift({
    id: newId,
    itemId: it.id,
    itemName: it.name,
    quantity,
    buyPrice,
    totalCost: quantity * buyPrice,
    dateString,
    timestamp: Date.now(),
    notes
  });

  saveData();
  closeModal('modalStockIn');
  renderCurrentTab();
}

// -----------------------------------------------------------------------------
// TAB 5: EXPENDITURES
// -----------------------------------------------------------------------------
function renderExpensesTab() {
  const catFilter = document.getElementById('expCategoryFilter').value;

  // Update categories
  const cats = ['All', ...new Set(STATE.expenses.map(e => e.category || 'General'))].sort();
  const catSelect = document.getElementById('expCategoryFilter');
  catSelect.innerHTML = cats.map(c => `<option value="${c}" ${c === catFilter ? 'selected' : ''}>${c === 'All' ? 'All Categories' : c}</option>`).join('');

  const filtered = STATE.expenses.filter(e => {
    return catFilter === 'All' || e.category === catFilter;
  }).sort((a, b) => (b.dateString || '').localeCompare(a.dateString || '') || (b.timestamp || 0) - (a.timestamp || 0));

  let totalSpent = 0;
  const catTotals = {};

  STATE.expenses.forEach(e => {
    const amt = Number(e.amount) || 0;
    totalSpent += amt;
    const c = e.category || 'General';
    catTotals[c] = (catTotals[c] || 0) + amt;
  });

  document.getElementById('expTotalSpent').textContent = formatCurrency(totalSpent);
  document.getElementById('expTotalCount').textContent = `${STATE.expenses.length} entries`;

  const topCat = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];
  document.getElementById('expTopCategory').textContent = topCat ? `${topCat[0]} (${formatCurrency(topCat[1])})` : '-';

  const tbody = document.getElementById('expensesTableBody');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="padding: 24px; color: var(--text-muted);">No expenses recorded. Click "+ Add Expense" to log overhead costs.</td></tr>`;
  } else {
    tbody.innerHTML = filtered.map(e => `
      <tr>
        <td><strong>${e.dateString}</strong></td>
        <td>${e.title}</td>
        <td><span class="chip" style="background: rgba(255,255,255,0.06);">${e.category || 'General'}</span></td>
        <td class="text-right text-rose"><strong>${formatCurrency(e.amount)}</strong></td>
        <td>${e.notes || '-'}</td>
        <td class="text-center">
          <button class="btn-icon" title="Edit" onclick="editExpense(${e.id})">✏️</button>
          <button class="btn-icon" title="Delete" onclick="deleteExpense(${e.id})">🗑️</button>
        </td>
      </tr>
    `).join('');
  }
}

function openExpenseModal(expense = null) {
  const form = document.getElementById('formExpense');
  form.reset();
  document.getElementById('expEditId').value = expense ? expense.id : '';
  document.getElementById('modalExpenseTitle').textContent = expense ? `Edit Expense - ${expense.title}` : 'Record Business Expenditure';

  if (expense) {
    document.getElementById('expTitle').value = expense.title;
    document.getElementById('expCategory').value = expense.category || 'General';
    document.getElementById('expAmount').value = expense.amount;
    document.getElementById('expDate').value = expense.dateString;
    document.getElementById('expNotes').value = expense.notes || '';
  } else {
    document.getElementById('expDate').value = formatDate(new Date());
    document.getElementById('expCategory').value = 'Utilities';
  }

  openModal('modalExpense');
}

function handleExpenseSubmit(e) {
  e.preventDefault();
  const idStr = document.getElementById('expEditId').value;
  const title = document.getElementById('expTitle').value.trim();
  const category = document.getElementById('expCategory').value.trim() || 'General';
  const amount = parseFloat(document.getElementById('expAmount').value) || 0;
  const dateString = document.getElementById('expDate').value || formatDate(new Date());
  const notes = document.getElementById('expNotes').value.trim();

  if (idStr) {
    const id = parseInt(idStr, 10);
    const idx = STATE.expenses.findIndex(x => x.id === id);
    if (idx !== -1) {
      STATE.expenses[idx] = { ...STATE.expenses[idx], title, category, amount, dateString, notes };
    }
  } else {
    const newId = STATE.expenses.length > 0 ? Math.max(...STATE.expenses.map(x => x.id)) + 1 : 301;
    STATE.expenses.unshift({
      id: newId,
      title,
      category,
      amount,
      dateString,
      timestamp: Date.now(),
      notes
    });
  }

  saveData();
  closeModal('modalExpense');
  renderCurrentTab();
}

function editExpense(id) {
  const e = STATE.expenses.find(x => x.id === id);
  if (e) openExpenseModal(e);
}

function deleteExpense(id) {
  const e = STATE.expenses.find(x => x.id === id);
  if (e && confirm(`Are you sure you want to delete expense '${e.title}'?`)) {
    STATE.expenses = STATE.expenses.filter(x => x.id !== id);
    saveData();
    renderCurrentTab();
  }
}

// -----------------------------------------------------------------------------
// TAB 6: BACKUP & DATA SYNC (Phone-to-Web 100% Compatible)
// -----------------------------------------------------------------------------
function exportBackupJson() {
  const payload = {
    version: 2,
    app: "Inventory & Profit",
    exportTimestamp: Date.now(),
    exportDate: formatDateTime(new Date()),
    currency: STATE.currency,
    items: STATE.items,
    sales: STATE.sales,
    purchases: STATE.purchases,
    expenses: STATE.expenses,
    users: STATE.users
  };

  const json = JSON.stringify(payload, null, 2);
  downloadBlob(json, `Inventory_Backup_${formatDate(new Date())}.json`, 'application/json');
}

function importBackupJson(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      if (!data.items && !data.sales) {
        throw new Error("Invalid backup JSON format.");
      }

      if (confirm(`Restore data from backup file (${data.exportDate || 'Unknown date'})?\nThis will replace existing items, sales, and expenses.`)) {
        STATE.items = data.items || [];
        STATE.sales = data.sales || [];
        STATE.purchases = data.purchases || [];
        STATE.expenses = data.expenses || [];
        if (data.users && Array.isArray(data.users) && data.users.length > 0) {
          STATE.users = data.users;
          saveUsers();
        }
        if (data.currency) {
          STATE.currency = data.currency;
          setCurrencySelectValue(STATE.currency);
        }

        saveData();
        saveSettings();
        renderCurrentTab();
        alert(`Restore successful!\n• ${STATE.items.length} Products\n• ${STATE.sales.length} Sales\n• ${STATE.purchases.length} Purchases\n• ${STATE.expenses.length} Expenses`);
      }
    } catch (err) {
      alert("Failed to parse backup JSON: " + err.message);
    }
  };
  reader.readAsText(file);
  e.target.value = ''; // reset
}

// Server Sync (Optional Java Backend)
async function checkServerConnection() {
  const indicator = document.getElementById('serverSyncStatus');
  if (!indicator) return;

  try {
    const res = await fetch('/api/status', { method: 'GET' });
    if (res.ok) {
      indicator.textContent = '🟢 Connected to Java Server';
      indicator.style.color = '#34d399';
    } else {
      indicator.textContent = '⚪ Running Standalone (Local Mode)';
      indicator.style.color = 'var(--text-muted)';
    }
  } catch (e) {
    indicator.textContent = '⚪ Running Standalone (Local Mode)';
    indicator.style.color = 'var(--text-muted)';
  }
}

async function syncWithJavaServer() {
  const indicator = document.getElementById('serverSyncStatus');
  indicator.textContent = '⏳ Syncing with server...';

  const payload = {
    version: 2,
    app: "Inventory & Profit",
    exportTimestamp: Date.now(),
    exportDate: formatDateTime(new Date()),
    currency: STATE.currency,
    items: STATE.items,
    sales: STATE.sales,
    purchases: STATE.purchases,
    expenses: STATE.expenses
  };

  try {
    const res = await fetch('/api/backup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      indicator.textContent = '🟢 Server in sync!';
      indicator.style.color = '#34d399';
      alert("Database successfully saved to Java Server!");
    } else {
      indicator.textContent = '⚠️ Server sync error';
      indicator.style.color = '#f87171';
      alert("Failed to sync with server. Response code: " + res.status);
    }
  } catch (err) {
    indicator.textContent = '⚪ Server unreachable';
    alert("Could not reach Java server. (You are running in client-side standalone mode, which safely saves data in your browser!).");
  }
}

// -----------------------------------------------------------------------------
// UTILITIES & MODAL HELPERS
// -----------------------------------------------------------------------------
function formatCurrency(num) {
  const val = Number(num) || 0;
  return `${STATE.currency} ${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateTime(d) {
  const dateStr = formatDate(d);
  const timeStr = [
    String(d.getHours()).padStart(2, '0'),
    String(d.getMinutes()).padStart(2, '0'),
    String(d.getSeconds()).padStart(2, '0')
  ].join(':');
  return `${dateStr} ${timeStr}`;
}

function offsetDays(d, days) {
  const res = new Date(d);
  res.setDate(res.getDate() + days);
  return res;
}

function downloadBlob(content, filename, contentType) {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function openModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.add('active');
}

function closeModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.remove('active');
}

// Close modal on click outside
window.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

// =============================================================================
// AUTHENTICATION & SESSION MANAGEMENT
// =============================================================================
function initAuth() {
  const sessionUser = getActiveSession();
  if (sessionUser && sessionUser.status === 'active') {
    setLoggedInUser(sessionUser);
  } else {
    showLoginScreen();
  }
}

function getActiveSession() {
  let stored = localStorage.getItem(SESSION_STORAGE_KEY) || sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (!stored) return null;
  try {
    const sessionObj = JSON.parse(stored);
    // Always find latest user object from STATE.users
    const found = STATE.users.find(u => u.username.toLowerCase() === sessionObj.username.toLowerCase());
    return found || null;
  } catch (e) {
    return null;
  }
}

function handleLogin(e) {
  e.preventDefault();
  const alertEl = document.getElementById('loginErrorAlert');
  alertEl.style.display = 'none';

  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  const remember = document.getElementById('loginRememberMe').checked;

  const foundUser = STATE.users.find(u => u.username.toLowerCase() === username.toLowerCase());

  if (!foundUser || foundUser.password !== password) {
    alertEl.textContent = '❌ Invalid username or password. Please try again.';
    alertEl.style.display = 'block';
    return;
  }

  if (foundUser.status === 'inactive') {
    alertEl.textContent = '⚠️ This account has been suspended by an administrator.';
    alertEl.style.display = 'block';
    return;
  }

  // Update last login timestamp
  foundUser.lastLogin = Date.now();
  saveUsers();

  // Save session
  const sessionData = JSON.stringify({ id: foundUser.id, username: foundUser.username, role: foundUser.role });
  if (remember) {
    localStorage.setItem(SESSION_STORAGE_KEY, sessionData);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } else {
    sessionStorage.setItem(SESSION_STORAGE_KEY, sessionData);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  setLoggedInUser(foundUser);
}

function handleLogout() {
  if (confirm("Are you sure you want to log out?")) {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    STATE.currentUser = null;
    showLoginScreen();
  }
}

function togglePasswordVisibility() {
  const pwdInput = document.getElementById('loginPassword');
  const btn = document.getElementById('btnTogglePassword');
  if (pwdInput.type === 'password') {
    pwdInput.type = 'text';
    btn.textContent = '🙈';
  } else {
    pwdInput.type = 'password';
    btn.textContent = '👁️';
  }
}

function setLoggedInUser(user) {
  STATE.currentUser = user;

  // Hide login screen, show app
  const authScreen = document.getElementById('authScreen');
  if (authScreen) authScreen.style.display = 'none';
  const appContainer = document.getElementById('appContainer');
  if (appContainer) appContainer.style.display = 'flex';

  // Update header profile badge
  const avatarEl = document.getElementById('headerUserAvatar');
  const nameEl = document.getElementById('headerUserName');
  const roleEl = document.getElementById('headerUserRole');

  if (avatarEl) avatarEl.textContent = (user.name || user.username).charAt(0).toUpperCase();
  if (nameEl) nameEl.textContent = user.name || user.username;
  if (roleEl) {
    roleEl.textContent = getRoleDisplayName(user.role);
    roleEl.style.color = getRoleColor(user.role);
  }

  // Enforce role-based tab access
  const navBtnUsers = document.getElementById('navBtnUsers');
  if (navBtnUsers) {
    navBtnUsers.style.display = (user.role === 'admin') ? 'flex' : 'none';
  }

  // If non-admin was on users tab, redirect to pnl
  if (user.role !== 'admin' && STATE.currentTab === 'users') {
    STATE.currentTab = 'pnl';
    document.querySelectorAll('.nav-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-tab') === 'pnl');
    });
    document.querySelectorAll('.tab-pane').forEach(p => {
      p.classList.toggle('active', p.id === 'tab-pnl');
    });
    updateHeaderForTab('pnl');
  }

  renderCurrentTab();
}

function showLoginScreen() {
  const authScreen = document.getElementById('authScreen');
  if (authScreen) authScreen.style.display = 'flex';
  const appContainer = document.getElementById('appContainer');
  if (appContainer) appContainer.style.display = 'none';

  const loginForm = document.getElementById('loginForm');
  if (loginForm) loginForm.reset();
  const alertEl = document.getElementById('loginErrorAlert');
  if (alertEl) alertEl.style.display = 'none';
}

function getRoleDisplayName(role) {
  switch (role) {
    case 'admin': return 'Administrator';
    case 'manager': return 'Manager';
    case 'staff': return 'Staff / Cashier';
    case 'viewer': return 'Viewer';
    default: return role;
  }
}

function getRoleColor(role) {
  switch (role) {
    case 'admin': return '#c084fc';
    case 'manager': return '#60a5fa';
    case 'staff': return '#34d399';
    case 'viewer': return '#94a3b8';
    default: return '#38bdf8';
  }
}

// =============================================================================
// ADMIN DASHBOARD & USER MANAGEMENT
// =============================================================================
function renderUsersTab() {
  if (!STATE.currentUser || STATE.currentUser.role !== 'admin') {
    return;
  }

  // Admin Metrics
  const totalUsers = STATE.users.length;
  const adminCount = STATE.users.filter(u => u.role === 'admin').length;
  const staffCount = STATE.users.filter(u => u.role === 'staff' || u.role === 'manager').length;
  const activeCount = STATE.users.filter(u => u.status === 'active').length;

  document.getElementById('userMetricTotal').textContent = totalUsers;
  document.getElementById('userMetricAdmins').textContent = `${adminCount} Admins`;
  document.getElementById('userMetricStaff').textContent = `${staffCount} Staff`;
  document.getElementById('userMetricActive').textContent = `${activeCount} Active`;

  // Search & Role Filters
  const search = (document.getElementById('userSearchInput').value || '').toLowerCase().trim();
  const roleFilter = document.getElementById('userRoleFilter').value;

  const filtered = STATE.users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search) || u.username.toLowerCase().includes(search) || (u.department && u.department.toLowerCase().includes(search));
    const matchRole = roleFilter === 'All' || u.role === roleFilter;
    return matchSearch && matchRole;
  }).sort((a, b) => (a.role === 'admin' ? -1 : 1) || a.username.localeCompare(b.username));

  const tbody = document.getElementById('usersTableBody');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center" style="padding: 24px; color: var(--text-muted);">No users match the search criteria. Click "+ Create New User" to add one.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(u => {
    const isSelf = STATE.currentUser && STATE.currentUser.id === u.id;
    const isPrimaryAdmin = u.username.toLowerCase() === 'admin';
    const lastActiveText = u.lastLogin ? formatDateTime(new Date(u.lastLogin)) : 'Never';
    const createdText = u.createdAt ? formatDate(new Date(u.createdAt)) : '-';

    return `
      <tr>
        <td>
          <div class="user-cell">
            <div class="user-avatar" style="background:${getRoleColor(u.role)}22; color:${getRoleColor(u.role)}; border: 1px solid ${getRoleColor(u.role)}44;">
              ${(u.name || u.username).charAt(0).toUpperCase()}
            </div>
            <div class="user-cell-meta">
              <span class="user-cell-name">${u.name} ${isSelf ? '<span style="font-size: 10px; color: #38bdf8;">(You)</span>' : ''}</span>
              <span class="user-cell-sub">@${u.username}</span>
            </div>
          </div>
        </td>
        <td><code>${u.username}</code></td>
        <td>
          <span class="role-badge role-${u.role}">${getRoleDisplayName(u.role)}</span>
        </td>
        <td>${u.department || 'General'}</td>
        <td class="text-center">
          <span class="status-pill ${u.status === 'active' ? 'active' : 'inactive'}">
            <span class="status-dot"></span>
            ${u.status === 'active' ? 'Active' : 'Suspended'}
          </span>
        </td>
        <td>${createdText}</td>
        <td><small style="color:var(--text-dim);">${lastActiveText}</small></td>
        <td class="text-center">
          <button class="btn-icon" title="Edit User & Password" onclick="openEditUserModal(${u.id})">✏️</button>
          ${!isSelf && !isPrimaryAdmin ? `
            <button class="btn-icon" title="${u.status === 'active' ? 'Suspend Account' : 'Activate Account'}" onclick="toggleUserStatus(${u.id})">
              ${u.status === 'active' ? '🚫' : '✅'}
            </button>
            <button class="btn-icon" title="Delete User" onclick="deleteUser(${u.id})">🗑️</button>
          ` : ''}
        </td>
      </tr>
    `;
  }).join('');
}

function openCreateUserModal() {
  const form = document.getElementById('formCreateUser');
  if (form) form.reset();
  document.getElementById('newUserStatus').value = 'active';
  document.getElementById('newUserRole').value = 'staff';
  openModal('modalUser');
}

function handleCreateUserSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('newFullName').value.trim();
  const username = document.getElementById('newUsername').value.trim().toLowerCase();
  const password = document.getElementById('newPassword').value.trim();
  const role = document.getElementById('newUserRole').value;
  const status = document.getElementById('newUserStatus').value;
  const department = document.getElementById('newUserDepartment').value.trim() || 'General';

  // Check unique username
  const exists = STATE.users.some(u => u.username.toLowerCase() === username);
  if (exists) {
    alert(`The username '${username}' is already taken. Please choose another username.`);
    return;
  }

  const nextId = STATE.users.length > 0 ? Math.max(...STATE.users.map(u => u.id)) + 1 : 1;

  STATE.users.push({
    id: nextId,
    name,
    username,
    password,
    role,
    status,
    department,
    createdAt: Date.now(),
    lastLogin: null
  });

  saveUsers();
  saveData();
  closeModal('modalUser');
  renderUsersTab();
  alert(`User account for '${name}' (@${username}) created successfully!`);
}

function openEditUserModal(userId) {
  const user = STATE.users.find(u => u.id === userId);
  if (!user) return;

  document.getElementById('editUserId').value = user.id;
  document.getElementById('editFullName').value = user.name;
  document.getElementById('editUsername').value = user.username;
  document.getElementById('editUserRole').value = user.role;
  document.getElementById('editUserStatus').value = user.status;
  document.getElementById('editNewPassword').value = '';
  document.getElementById('editUserDepartment').value = user.department || '';

  // Prevent demoting last admin or suspending oneself
  const isSelf = STATE.currentUser && STATE.currentUser.id === user.id;
  document.getElementById('editUserStatus').disabled = isSelf;

  openModal('modalEditUser');
}

function handleEditUserSubmit(e) {
  e.preventDefault();
  const id = parseInt(document.getElementById('editUserId').value, 10);
  const user = STATE.users.find(u => u.id === id);
  if (!user) return;

  const name = document.getElementById('editFullName').value.trim();
  const role = document.getElementById('editUserRole').value;
  const status = document.getElementById('editUserStatus').value;
  const newPassword = document.getElementById('editNewPassword').value.trim();
  const department = document.getElementById('editUserDepartment').value.trim();

  user.name = name;
  user.role = role;
  user.status = status;
  user.department = department;

  if (newPassword) {
    user.password = newPassword;
  }

  saveUsers();
  saveData();

  // If updated oneself, update UI immediately
  if (STATE.currentUser && STATE.currentUser.id === user.id) {
    setLoggedInUser(user);
  }

  closeModal('modalEditUser');
  renderUsersTab();
  alert(`User account '@${user.username}' updated successfully!`);
}

function toggleUserStatus(userId) {
  const user = STATE.users.find(u => u.id === userId);
  if (!user) return;

  if (STATE.currentUser && STATE.currentUser.id === user.id) {
    alert("You cannot suspend your own account.");
    return;
  }

  const newStatus = user.status === 'active' ? 'inactive' : 'active';
  const actionText = newStatus === 'active' ? 'activate' : 'suspend';

  if (confirm(`Are you sure you want to ${actionText} the account for '${user.name}' (@${user.username})?`)) {
    user.status = newStatus;
    saveUsers();
    saveData();
    renderUsersTab();
  }
}

function deleteUser(userId) {
  const user = STATE.users.find(u => u.id === userId);
  if (!user) return;

  if (STATE.currentUser && STATE.currentUser.id === user.id) {
    alert("You cannot delete your own account.");
    return;
  }

  if (user.username.toLowerCase() === 'admin') {
    alert("The primary system administrator account cannot be deleted.");
    return;
  }

  if (confirm(`Permanently delete user '${user.name}' (@${user.username})?\nThis action cannot be undone.`)) {
    STATE.users = STATE.users.filter(u => u.id !== userId);
    saveUsers();
    saveData();
    renderUsersTab();
    alert(`User '@${user.username}' deleted.`);
  }
}
