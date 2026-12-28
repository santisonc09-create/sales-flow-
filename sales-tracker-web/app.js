// SalesFlow PWA Core Logic

// Initialize Firebase
const firebaseConfig = {
    apiKey: "AIzaSyAOz_siIZ62MzezZhYqOsg8I3pBrem9_WU",
    authDomain: "base-de-datos-15693.firebaseapp.com",
    projectId: "base-de-datos-15693",
    storageBucket: "base-de-datos-15693.firebasestorage.app",
    messagingSenderId: "618422633241",
    appId: "1:618422633241:web:df57b1e945a3e0b2e67b88",
    measurementId: "G-W9EV5TFEM3"
};
firebase.initializeApp(firebaseConfig);

// State Management
let state = {
    clients: [],
    purchases: [],
    products: [],          // Stock catalog
    priceHistory: {},      // { productName: [{date, price}, ...] }
    activeClientId: null,
    searchQuery: '',
    theme: 'light',
    userEmail: null,
    userToken: null,
    authMode: 'login', // 'login' or 'register'
    customColors: JSON.parse(localStorage.getItem('salesflow-custom-colors')) || {},
    currency: localStorage.getItem('salesflow-currency') || '$',
    importHistory: []
};

function formatCurrency(amount) {
    if (amount === undefined || amount === null) return 'S/P';
    return `${state.currency}${amount.toFixed(2)}`;
}

let activeChartFilter = 'ingresos';

// DOM Reference Cache
const elements = {
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    searchInput: document.getElementById('searchInput'),
    contactsList: document.getElementById('contactsList'),
    contactsCount: document.getElementById('contactsCount'),
    addClientBtn: document.getElementById('addClientBtn'),
    welcomeAddClientBtn: document.getElementById('welcomeAddClientBtn'),
    menuBtn: document.getElementById('menuBtn'),
    mobileCloseBtn: document.getElementById('mobileCloseBtn'),
    sidebar: document.getElementById('sidebar'),
    clientDetailPane: document.getElementById('clientDetailPane'),
    welcomePane: document.getElementById('welcomePane'),
    clientAvatar: document.getElementById('clientAvatar'),
    clientNameTitle: document.getElementById('clientNameTitle'),
    clientPhoneSub: document.getElementById('clientPhoneSub'),
    deleteClientBtn: document.getElementById('deleteClientBtn'),

    // Stats
    totalPurchasesNum: document.getElementById('totalPurchasesNum'),
    totalItemsNum: document.getElementById('totalItemsNum'),

    // Forms
    purchaseForm: document.getElementById('purchaseForm'),
    productName: document.getElementById('productName'),
    productQty: document.getElementById('productQty'),
    productPrice: document.getElementById('productPrice'),
    productDate: document.getElementById('productDate'),

    // Excel Modal (unified)
    excelFileInput: document.getElementById('excelFileInput'),
    excelDropzone: document.getElementById('excelDropzone'),
    excelModalBtn: document.getElementById('excelModalBtn'),
    excelModal: document.getElementById('excelModal'),
    closeExcelModalBtn: document.getElementById('closeExcelModalBtn'),
    tabImport: document.getElementById('tabImport'),
    tabExport: document.getElementById('tabExport'),
    panelImport: document.getElementById('panelImport'),
    panelExport: document.getElementById('panelExport'),

    // Export form (inside Excel modal)
    exportForm: document.getElementById('exportForm'),
    exportStartDate: document.getElementById('exportStartDate'),
    exportEndDate: document.getElementById('exportEndDate'),
    confirmExportBtn: document.getElementById('confirmExportBtn'),

    // Modal
    clientModal: document.getElementById('clientModal'),
    clientForm: document.getElementById('clientForm'),
    clientNameInput: document.getElementById('clientNameInput'),
    clientPhoneInput: document.getElementById('clientPhoneInput'),
    closeModalBtn: document.getElementById('closeModalBtn'),

    // List
    purchaseHistoryList: document.getElementById('purchaseHistoryList'),
    purchaseHistoryFilter: document.getElementById('purchaseHistoryFilter'),

    // Actions
    backupBtn: document.getElementById('backupBtn'),
    installBtn: document.getElementById('installBtn'),
    pwaHelpModal: document.getElementById('pwaHelpModal'),
    closePwaHelpModalBtn: document.getElementById('closePwaHelpModalBtn'),
    toast: document.getElementById('toast'),

    // Menu Drawer
    menuDrawer: document.getElementById('menuDrawer'),
    closeMenuDrawerBtn: document.getElementById('closeMenuDrawerBtn'),
    clientSidebarBtn: document.getElementById('clientSidebarBtn'),
    menuNavClientes: document.getElementById('menuNavClientes'),
    menuNavClientChart: document.getElementById('menuNavClientChart'),
    menuNavGraficos: document.getElementById('menuNavGraficos'),
    menuActionImport: document.getElementById('menuActionImport'),
    menuActionExport: document.getElementById('menuActionExport'),

    // Client Chart Elements & Modal
    clientChartBtn: document.getElementById('clientChartBtn'),
    clientProfileChartBtn: document.getElementById('clientProfileChartBtn'),
    clientChartModal: document.getElementById('clientChartModal'),
    clientChartModalTitle: document.getElementById('clientChartModalTitle'),
    clientChartModalSubtitle: document.getElementById('clientChartModalSubtitle'),
    closeClientChartModalBtn: document.getElementById('closeClientChartModalBtn'),
    clientChartTotalSpent: document.getElementById('clientChartTotalSpent'),
    clientChartPurchasesCount: document.getElementById('clientChartPurchasesCount'),
    clientChartItemsCount: document.getElementById('clientChartItemsCount'),
    clientChartTabProducts: document.getElementById('clientChartTabProducts'),
    clientChartTabTimeline: document.getElementById('clientChartTabTimeline'),
    currentClientChartCanvas: document.getElementById('currentClientChartCanvas'),
    currentClientChartEmpty: document.getElementById('currentClientChartEmpty'),
    currentClientChartLegend: document.getElementById('currentClientChartLegend'),

    // Dropdown (Tres Puntitos)
    moreOptionsBtn: document.getElementById('moreOptionsBtn'),
    moreOptionsMenu: document.getElementById('moreOptionsMenu'),
    alertBadge: document.getElementById('alertBadge'),
    dropdownDashboard: document.getElementById('dropdownDashboard'),
    dropdownSearch: document.getElementById('dropdownSearch'),
    dropdownPending: document.getElementById('dropdownPending'),
    dropdownStock: document.getElementById('dropdownStock'),
    pendingBadge: document.getElementById('pendingBadge'),
    stockBadge: document.getElementById('stockBadge'),
    dropdownClientChart: document.getElementById('dropdownClientChart'),
    dropdownClientHistory: document.getElementById('dropdownClientHistory'),
    dropdownNavGraficos: document.getElementById('dropdownNavGraficos'),
    dropdownImportExcel: document.getElementById('dropdownImportExcel'),
    dropdownExportExcel: document.getElementById('dropdownExportExcel'),
    dropdownBackup: document.getElementById('dropdownBackup'),
    dropdownInstall: document.getElementById('dropdownInstall'),

    // Client History Modal (Historial a Fondo)
    openDeepHistoryBtn: document.getElementById('openDeepHistoryBtn'),
    clientHistoryModal: document.getElementById('clientHistoryModal'),
    closeClientHistoryModalBtn: document.getElementById('closeClientHistoryModalBtn'),
    clientHistoryBody: document.getElementById('clientHistoryBody'),
    clientHistoryTitle: document.getElementById('clientHistoryTitle'),
    clientHistorySubtitle: document.getElementById('clientHistorySubtitle'),
    clientHistoryScopeClient: document.getElementById('clientHistoryScopeClient'),
    clientHistoryScopeClientLabel: document.getElementById('clientHistoryScopeClientLabel'),
    clientHistoryScopeAll: document.getElementById('clientHistoryScopeAll'),
    clientHistoryStatsTotal: document.getElementById('clientHistoryStatsTotal'),
    clientHistoryStatsCount: document.getElementById('clientHistoryStatsCount'),
    clientHistoryStatsUnits: document.getElementById('clientHistoryStatsUnits'),
    clientHistorySearchInput: document.getElementById('clientHistorySearchInput'),
    clientHistorySortSelect: document.getElementById('clientHistorySortSelect'),
    clientHistorySourceFilter: document.getElementById('clientHistorySourceFilter'),

    // Charts
    chartsPane: document.getElementById('chartsPane'),
    chartLegend: document.getElementById('chartLegend'),
    chartEmpty: document.getElementById('chartEmpty'),
    chartMonthSelect: document.getElementById('chartMonthSelect'),
    chartStatTotalRevenue: document.getElementById('chartStatTotalRevenue'),
    chartStatActiveClients: document.getElementById('chartStatActiveClients'),
    chartStatTotalPurchases: document.getElementById('chartStatTotalPurchases'),

    // Menu Drawer new items
    menuNavDashboard: document.getElementById('menuNavDashboard'),
    menuNavSearch: document.getElementById('menuNavSearch'),
    menuNavPending: document.getElementById('menuNavPending'),
    menuNavStock: document.getElementById('menuNavStock'),

    // Dashboard elements
    dashboardContent: document.getElementById('dashboardContent'),
    dashboardMonthLabel: document.getElementById('dashboardMonthLabel'),
    dashboardMonthSelect: document.getElementById('dashboardMonthSelect'),
    dashboardMonthlyChart: document.getElementById('dashboardMonthlyChart'),
    dashboardChartEmpty: document.getElementById('dashboardChartEmpty'),
    dashboardChartSubtitle: document.getElementById('dashboardChartSubtitle'),
    dashboardChartLegend: document.getElementById('dashboardChartLegend'),
    dashChartTabDaily: document.getElementById('dashChartTabDaily'),
    dashChartTabClients: document.getElementById('dashChartTabClients'),
    dashChartTabProducts: document.getElementById('dashChartTabProducts'),
    kpiMonthTotal: document.getElementById('kpiMonthTotal'),
    kpiTopProduct: document.getElementById('kpiTopProduct'),
    kpiTopClient: document.getElementById('kpiTopClient'),
    kpiPending: document.getElementById('kpiPending'),
    dashboardAlerts: document.getElementById('dashboardAlerts'),
    dashboardAlertsList: document.getElementById('dashboardAlertsList'),
    dashboardPendingSection: document.getElementById('dashboardPendingSection'),
    dashboardPendingList: document.getElementById('dashboardPendingList'),
    dashboardViewAllPending: document.getElementById('dashboardViewAllPending'),

    // Purchase pending checkbox
    pendingCheck: document.getElementById('pendingCheck'),
    productAutocomplete: document.getElementById('productAutocomplete'),

    // Search Modal
    searchModal: document.getElementById('searchModal'),
    closeSearchModalBtn: document.getElementById('closeSearchModalBtn'),
    globalSearchInput: document.getElementById('globalSearchInput'),
    searchResults: document.getElementById('searchResults'),
    searchEmptyState: document.getElementById('searchEmptyState'),

    // Pending Modal
    pendingModal: document.getElementById('pendingModal'),
    closePendingModalBtn: document.getElementById('closePendingModalBtn'),
    pendingList: document.getElementById('pendingList'),
    pendingEmptyState: document.getElementById('pendingEmptyState'),

    // Stock Modal
    stockModal: document.getElementById('stockModal'),
    closeStockModalBtn: document.getElementById('closeStockModalBtn'),
    importStockBtn: document.getElementById('importStockBtn'),
    stockExcelFileInput: document.getElementById('stockExcelFileInput'),
    addStockForm: document.getElementById('addStockForm'),
    stockProductName: document.getElementById('stockProductName'),
    stockQtyInput: document.getElementById('stockQtyInput'),
    stockMinInput: document.getElementById('stockMinInput'),
    stockList: document.getElementById('stockList'),
    stockEmptyState: document.getElementById('stockEmptyState'),

    // Import History Modal
    importHistoryModal: document.getElementById('importHistoryModal'),
    closeImportHistoryModalBtn: document.getElementById('closeImportHistoryModalBtn'),
    importHistoryListPurchases: document.getElementById('importHistoryListPurchases'),
    importHistoryListStock: document.getElementById('importHistoryListStock'),
    importHistoryTabPurchases: document.getElementById('importHistoryTabPurchases'),
    importHistoryTabStock: document.getElementById('importHistoryTabStock'),
    menuNavImportHistory: document.getElementById('menuNavImportHistory'),

    // Price History Modal
    priceHistoryModal: document.getElementById('priceHistoryModal'),
    closePriceHistoryModalBtn: document.getElementById('closePriceHistoryModalBtn'),
    priceHistoryTitle: document.getElementById('priceHistoryTitle'),
    priceHistorySubtitle: document.getElementById('priceHistorySubtitle'),
    priceHistoryChart: document.getElementById('priceHistoryChart'),
    priceHistoryChartEmpty: document.getElementById('priceHistoryChartEmpty'),
    priceHistoryList: document.getElementById('priceHistoryList'),

    // Auth Elements
    authOverlay: document.getElementById('authOverlay'),
    authForm: document.getElementById('authForm'),
    authEmail: document.getElementById('authEmail'),
    authPassword: document.getElementById('authPassword'),
    authSubmitBtn: document.getElementById('authSubmitBtn'),
    authSubmitBtnText: document.getElementById('authSubmitBtnText'),
    authSubtitle: document.getElementById('authSubtitle'),
    authToggleText: document.getElementById('authToggleText'),
    authToggleLink: document.getElementById('authToggleLink'),
    skipAuthBtn: document.getElementById('skipAuthBtn'),
    userProfileCard: document.getElementById('userProfileCard'),
    userAvatar: document.getElementById('userAvatar'),
    userEmailText: document.getElementById('userEmailText'),
    logoutBtn: document.getElementById('logoutBtn'),
    passwordHint: document.getElementById('passwordHint'),
    
    // Config elements
    settingsModal: document.getElementById('settingsModal'),
    closeSettingsModalBtn: document.getElementById('closeSettingsModalBtn'),
    currencySelect: document.getElementById('currencySelect'),
    saveSettingsBtn: document.getElementById('saveSettingsBtn'),

    // Forgot password elements
    forgotPasswordLink: document.getElementById('forgotPasswordLink'),
    forgotStep1: document.getElementById('forgotStep1'),
    forgotStep2: document.getElementById('forgotStep2'),
    forgotStep3: document.getElementById('forgotStep3'),
    forgotEmail: document.getElementById('forgotEmail'),
    forgotEmailDisplay: document.getElementById('forgotEmailDisplay'),
    forgotCode: document.getElementById('forgotCode'),
    newPassword: document.getElementById('newPassword'),
    newPasswordHint: document.getElementById('newPasswordHint'),
    sendCodeBtn: document.getElementById('sendCodeBtn'),
    verifyCodeBtn: document.getElementById('verifyCodeBtn'),
    resetPasswordBtn: document.getElementById('resetPasswordBtn'),
    resendCodeBtn: document.getElementById('resendCodeBtn'),
    backToLoginFromStep1: document.getElementById('backToLoginFromStep1'),
    backToLoginFromStep2: document.getElementById('backToLoginFromStep2')
};

// PWA Install Event Cache
let deferredInstallPrompt = null;

// Initialization
function init() {
    loadTheme();
    loadAuthState();
    loadData();
    setupEventListeners();
    renderClients();
    updateUIState();
    registerServiceWorker();
    lucide.createIcons();
}

function loadAuthState() {
    firebase.auth().onAuthStateChanged((user) => {
        if (user) {
            state.userEmail = user.email;
            state.userToken = user.uid;
            localStorage.setItem('salesflow-user-email', user.email);
            localStorage.setItem('salesflow-user-token', user.uid);
            elements.authOverlay.style.display = 'none';
            elements.userProfileCard.style.display = 'flex';
            elements.userEmailText.textContent = user.email;
            elements.userAvatar.textContent = user.email.charAt(0).toUpperCase();
            fetchCloudData(); // Sincroniza desde la nube
        } else {
            state.userEmail = null;
            state.userToken = null;
            localStorage.removeItem('salesflow-user-email');
            localStorage.removeItem('salesflow-user-token');
            elements.authOverlay.style.display = 'flex';
            elements.userProfileCard.style.display = 'none';
        }
    });
}

// Themes
function loadTheme() {
    const savedTheme = localStorage.getItem('salesflow-theme');
    if (savedTheme) {
        state.theme = savedTheme;
    } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        state.theme = prefersDark ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', state.theme);
}

function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    localStorage.setItem('salesflow-theme', state.theme);
}

// Data loading and local persistence
function loadData() {
    const savedClients = localStorage.getItem('salesflow-clients');
    const savedPurchases = localStorage.getItem('salesflow-purchases');
    const savedProducts = localStorage.getItem('salesflow-products');
    const savedPriceHistory = localStorage.getItem('salesflow-price-history');
    const savedImportHistory = localStorage.getItem('salesflow-import-history');

    if (savedImportHistory) {
        try { state.importHistory = JSON.parse(savedImportHistory); } catch (e) { state.importHistory = []; }
    } else {
        state.importHistory = [];
    }

    if (savedClients) {
        try { state.clients = JSON.parse(savedClients); } catch (e) { state.clients = []; }
    } else {
        // Sample seed clients
        state.clients = [
            { id: 'client_1', name: 'Ariadna Pérez', phone: '+54 11 5555-1234', createdAt: new Date().toISOString() },
            { id: 'client_2', name: 'Carlos Giménez', phone: '+34 611 222 333', createdAt: new Date().toISOString() }
        ];
        saveData();
    }

    if (savedPurchases) {
        try { state.purchases = JSON.parse(savedPurchases); } catch (e) { state.purchases = []; }
    } else {
        // Sample seed purchases
        state.purchases = [
            { id: 'p_1', clientId: 'client_1', product: 'Zapatillas Deportivas', qty: 1, price: 85.00, date: new Date().toISOString(), pending: false },
            { id: 'p_2', clientId: 'client_1', product: 'Camiseta de Algodón', qty: 2, price: 15.50, date: new Date().toISOString(), pending: false },
            { id: 'p_3', clientId: 'client_2', product: 'Café Expreso Premium', qty: 5, price: 12.00, date: new Date().toISOString(), pending: false }
        ];
        saveData();
    }

    if (savedProducts) {
        try { state.products = JSON.parse(savedProducts); } catch (e) { state.products = []; }
    }

    if (savedPriceHistory) {
        try { state.priceHistory = JSON.parse(savedPriceHistory); } catch (e) { state.priceHistory = {}; }
    }
}

function saveData() {
    localStorage.setItem('salesflow-clients', JSON.stringify(state.clients));
    localStorage.setItem('salesflow-purchases', JSON.stringify(state.purchases));
    localStorage.setItem('salesflow-products', JSON.stringify(state.products));
    localStorage.setItem('salesflow-price-history', JSON.stringify(state.priceHistory));
    localStorage.setItem('salesflow-import-history', JSON.stringify(state.importHistory));
    syncCloudData();
}

// Event handlers setting
function setupEventListeners() {
    // Theme toggle
    elements.themeToggleBtn.addEventListener('click', toggleTheme);

    // Search bar
    elements.searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value.toLowerCase();
        renderClients();
    });

    // Sidebar triggers
    elements.clientSidebarBtn.addEventListener('click', () => elements.sidebar.classList.add('open'));
    elements.mobileCloseBtn.addEventListener('click', () => elements.sidebar.classList.remove('open'));

    // Close Menu Drawer
    elements.closeMenuDrawerBtn.addEventListener('click', () => {
        elements.menuDrawer.classList.remove('open');
    });

    // Modals
    const openClientModal = () => {
        elements.clientForm.reset();
        elements.clientModal.classList.add('open');
        elements.clientNameInput.focus();
    };
    elements.addClientBtn.addEventListener('click', openClientModal);
    elements.welcomeAddClientBtn.addEventListener('click', openClientModal);
    elements.closeModalBtn.addEventListener('click', () => elements.clientModal.classList.remove('open'));

    // Submit Client Form
    elements.clientForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = elements.clientNameInput.value.trim();
        const phone = elements.clientPhoneInput.value.trim() || 'Sin teléfono';

        if (!name) return;

        const newClient = {
            id: 'client_' + Date.now(),
            name,
            phone,
            createdAt: new Date().toISOString()
        };

        state.clients.unshift(newClient);
        saveData();

        elements.clientModal.classList.remove('open');
        state.activeClientId = newClient.id;

        renderClients();
        updateUIState();
        showToast('Cliente creado exitosamente');
    });

    // Delete Client
    elements.deleteClientBtn.addEventListener('click', () => {
        if (!state.activeClientId) return;
        const client = state.clients.find(c => c.id === state.activeClientId);

        if (confirm(`¿Estás seguro de eliminar a ${client.name} y todos sus registros de compra?`)) {
            // Delete client
            state.clients = state.clients.filter(c => c.id !== state.activeClientId);
            // Delete associated purchases
            state.purchases = state.purchases.filter(p => p.clientId !== state.activeClientId);

            state.activeClientId = null;
            saveData();
            renderClients();
            updateUIState();
            showToast('Cliente y compras eliminadas');
        }
    });

    // Add Purchase Record
    elements.purchaseForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!state.activeClientId) return;

        const product = elements.productName.value.trim();
        const qty = parseInt(elements.productQty.value);
        const priceVal = elements.productPrice.value;
        const price = priceVal ? parseFloat(priceVal) : 0;
        const dateVal = elements.productDate.value;
        const isPending = elements.pendingCheck ? elements.pendingCheck.checked : false;

        if (!product || qty < 1) return;

        const newPurchase = {
            id: 'p_' + Date.now(),
            clientId: state.activeClientId,
            product,
            qty,
            price,
            date: dateVal ? new Date(dateVal + 'T12:00:00').toISOString() : new Date().toISOString(),
            createdAt: new Date().toISOString(),
            source: 'manual',
            pending: isPending
        };

        // Track price history
        if (price > 0) {
            if (!state.priceHistory[product]) state.priceHistory[product] = [];
            state.priceHistory[product].push({ date: newPurchase.date, price });
        }

        // Deduct from stock if product matches
        const stockItem = state.products.find(p => p.name.toLowerCase() === product.toLowerCase());
        if (stockItem) {
            stockItem.stock = Math.max(0, stockItem.stock - qty);
        }

        state.purchases.unshift(newPurchase);
        saveData();

        // Reset form fields
        elements.productName.value = '';
        elements.productQty.value = '1';
        elements.productPrice.value = '';
        elements.productDate.value = '';
        if (elements.pendingCheck) elements.pendingCheck.checked = false;
        if (elements.productAutocomplete) elements.productAutocomplete.innerHTML = '';

        renderPurchaseHistory();
        renderClients();
        updateAlertBadges();
        if (elements.clientChartModal && elements.clientChartModal.classList.contains('open')) {
            renderCurrentClientChart(currentClientChartMode);
        }
        
        // Toast: alert if stock is low after deduction
        if (stockItem && stockItem.stock === 0) {
            showToast(`${isPending ? 'Compra registrada — pendiente de cobro' : 'Compra registrada'}. ⚠️ ${product}: sin stock`);
        } else if (stockItem && stockItem.stock <= stockItem.minStock) {
            showToast(`${isPending ? 'Compra registrada — pendiente de cobro' : 'Compra registrada'}. ⚠️ ${product}: stock bajo (${stockItem.stock} restantes)`);
        } else {
            showToast(isPending ? 'Compra registrada — pendiente de cobro' : 'Compra registrada');
        }
    });

    // ────────────────────────────────────
    // EXCEL / CSV IMPORT
    // ────────────────────────────────────

    // Click on label triggers file input (already wired via for/id)
    elements.excelFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) processExcelFile(file);
        e.target.value = ''; // reset so same file can be re-imported
    });

    // Drag & drop on dropzone
    elements.excelDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        elements.excelDropzone.classList.add('drag-over');
    });
    elements.excelDropzone.addEventListener('dragleave', () => {
        elements.excelDropzone.classList.remove('drag-over');
    });
    elements.excelDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        elements.excelDropzone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file) processExcelFile(file);
    });

    // ────────────────────────────────────
    // UNIFIED EXCEL MODAL (IMPORT / EXPORT)
    // ────────────────────────────────────

    // Open modal
    if (elements.excelModalBtn) {
        elements.excelModalBtn.addEventListener('click', () => {
            elements.excelModal.classList.add('open');
            // Always open on Import tab
            switchExcelTab('import');
        });
    }

    // Close modal
    elements.closeExcelModalBtn.addEventListener('click', () => {
        elements.excelModal.classList.remove('open');
    });

    // Tab switching
    function switchExcelTab(tab) {
        const isImport = tab === 'import';
        elements.tabImport.classList.toggle('active', isImport);
        elements.tabExport.classList.toggle('active', !isImport);
        elements.panelImport.style.display = isImport ? '' : 'none';
        elements.panelExport.style.display = isImport ? 'none' : '';
        if (!isImport) elements.exportForm.reset();
    }

    elements.tabImport.addEventListener('click', () => switchExcelTab('import'));
    elements.tabExport.addEventListener('click', () => switchExcelTab('export'));

    // Dropzone click → trigger file input
    elements.excelDropzone.addEventListener('click', () => elements.excelFileInput.click());

    // ────────────────────────────────────
    // MENU DRAWER (HAMBURGER)
    // ────────────────────────────────────

    elements.menuBtn.addEventListener('click', () => {
        elements.menuDrawer.classList.add('open');
    });

    elements.closeMenuDrawerBtn.addEventListener('click', () => {
        elements.menuDrawer.classList.remove('open');
    });

    elements.clientSidebarBtn.addEventListener('click', () => {
        elements.sidebar.classList.add('open');
    });

    // Navigation options in hamburger menu
    elements.menuNavClientes.addEventListener('click', () => {
        elements.menuNavClientes.classList.add('active');
        elements.menuNavGraficos.classList.remove('active');
        elements.chartsPane.style.display = 'none';
        elements.menuDrawer.classList.remove('open');
        updateUIState();
    });

    elements.menuNavGraficos.addEventListener('click', () => {
        elements.menuNavGraficos.classList.add('active');
        elements.menuNavClientes.classList.remove('active');
        // Hide other main content panes
        elements.welcomePane.style.display = 'none';
        elements.clientDetailPane.style.display = 'none';
        elements.chartsPane.style.display = 'flex';
        elements.menuDrawer.classList.remove('open');
        updateChartMonthSelectOptions();
        renderChart(activeChartFilter);
    });

    // Action options in hamburger menu
    if (elements.menuNavClientChart) {
        elements.menuNavClientChart.addEventListener('click', () => {
            elements.menuDrawer.classList.remove('open');
            openCurrentClientChart('products');
        });
    }

    if (elements.menuNavDashboard) {
        elements.menuNavDashboard.addEventListener('click', () => {
            elements.menuDrawer.classList.remove('open');
            showDashboard();
        });
    }

    if (elements.menuNavSearch) {
        elements.menuNavSearch.addEventListener('click', () => {
            elements.menuDrawer.classList.remove('open');
            openSearchModal();
        });
    }

    if (elements.menuNavPending) {
        elements.menuNavPending.addEventListener('click', () => {
            elements.menuDrawer.classList.remove('open');
            openPendingModal();
        });
    }

    if (elements.menuNavStock) {
        elements.menuNavStock.addEventListener('click', () => {
            elements.menuDrawer.classList.remove('open');
            openStockModal();
        });
    }

    if (elements.menuNavImportHistory) {
        elements.menuNavImportHistory.addEventListener('click', () => {
            elements.menuDrawer.classList.remove('open');
            if (elements.importHistoryModal) {
                elements.importHistoryModal.classList.add('open');
                renderImportHistory();
            }
        });
    }

    if (elements.closeImportHistoryModalBtn) {
        elements.closeImportHistoryModalBtn.addEventListener('click', () => {
            if (elements.importHistoryModal) {
                elements.importHistoryModal.classList.remove('open');
            }
        });
    }

    if (elements.importHistoryTabPurchases && elements.importHistoryTabStock) {
        elements.importHistoryTabPurchases.addEventListener('click', () => {
            elements.importHistoryTabPurchases.classList.add('active');
            elements.importHistoryTabStock.classList.remove('active');
            elements.importHistoryListPurchases.style.display = 'block';
            elements.importHistoryListStock.style.display = 'none';
        });
        elements.importHistoryTabStock.addEventListener('click', () => {
            elements.importHistoryTabStock.classList.add('active');
            elements.importHistoryTabPurchases.classList.remove('active');
            elements.importHistoryListStock.style.display = 'block';
            elements.importHistoryListPurchases.style.display = 'none';
        });
    }

    if (elements.menuActionImport) {
        elements.menuActionImport.addEventListener('click', () => {
            elements.menuDrawer.classList.remove('open');
            elements.excelModal.classList.add('open');
            switchExcelTab('import');
        });
    }

    if (elements.menuActionExport) {
        elements.menuActionExport.addEventListener('click', () => {
            elements.menuDrawer.classList.remove('open');
            elements.excelModal.classList.add('open');
            switchExcelTab('export');
        });
    }

    const menuActionConfig = document.getElementById('menuActionConfig');
    if (menuActionConfig) {
        menuActionConfig.addEventListener('click', () => {
            if (elements.menuDrawer) elements.menuDrawer.classList.remove('open');
            if (elements.settingsModal) {
                elements.currencySelect.value = state.currency;
                elements.settingsModal.classList.add('open');
            }
        });
    }

    // ────────────────────────────────────
    // SETTINGS MODAL
    // ────────────────────────────────────
    if (elements.closeSettingsModalBtn) {
        elements.closeSettingsModalBtn.addEventListener('click', () => {
            elements.settingsModal.classList.remove('open');
        });
    }

    if (elements.closeClientHistoryModalBtn) {
        elements.closeClientHistoryModalBtn.addEventListener('click', () => {
            elements.clientHistoryModal.classList.remove('open');
        });
    }
    if (elements.clientHistoryModal) {
        elements.clientHistoryModal.addEventListener('click', (e) => {
            if (e.target === elements.clientHistoryModal) {
                elements.clientHistoryModal.classList.remove('open');
            }
        });
    }

    // Botón directo "Ver a fondo" en header de compras
    if (elements.openDeepHistoryBtn) {
        elements.openDeepHistoryBtn.addEventListener('click', () => {
            openClientHistoryModal('client');
        });
    }

    if (elements.purchaseHistoryFilter) {
        elements.purchaseHistoryFilter.addEventListener('change', () => {
            renderPurchaseHistory();
        });
    }

    if (elements.dashboardMonthSelect) {
        elements.dashboardMonthSelect.addEventListener('change', () => {
            renderDashboard();
        });
    }

    const dashTabs = [elements.dashChartTabDaily, elements.dashChartTabClients, elements.dashChartTabProducts];
    dashTabs.forEach(tab => {
        if (!tab) return;
        tab.addEventListener('click', () => {
            dashTabs.forEach(t => t && t.classList.remove('active'));
            tab.classList.add('active');
            dashboardChartMode = tab.dataset.mode;
            const selectedKey = elements.dashboardMonthSelect ? elements.dashboardMonthSelect.value : null;
            if (selectedKey) {
                renderDashboardMonthlyChart(selectedKey, dashboardChartMode);
            }
        });
    });

    // Controles de alcance (Scope) del Historial a Fondo
    if (elements.clientHistoryScopeClient) {
        elements.clientHistoryScopeClient.addEventListener('click', () => {
            elements.clientHistoryScopeClient.classList.add('active');
            if (elements.clientHistoryScopeAll) elements.clientHistoryScopeAll.classList.remove('active');
            clientHistoryScope = 'client';
            renderClientHistory();
        });
    }
    if (elements.clientHistoryScopeAll) {
        elements.clientHistoryScopeAll.addEventListener('click', () => {
            elements.clientHistoryScopeAll.classList.add('active');
            if (elements.clientHistoryScopeClient) elements.clientHistoryScopeClient.classList.remove('active');
            clientHistoryScope = 'all';
            renderClientHistory();
        });
    }

    // Filtros del Historial a Fondo
    if (elements.clientHistorySearchInput) {
        elements.clientHistorySearchInput.addEventListener('input', (e) => {
            clientHistorySearch = e.target.value.toLowerCase().trim();
            renderClientHistory();
        });
    }
    if (elements.clientHistorySortSelect) {
        elements.clientHistorySortSelect.addEventListener('change', (e) => {
            clientHistorySort = e.target.value;
            renderClientHistory();
        });
    }
    if (elements.clientHistorySourceFilter) {
        elements.clientHistorySourceFilter.addEventListener('change', (e) => {
            clientHistorySource = e.target.value;
            renderClientHistory();
        });
    }

    if (elements.settingsModal) {
        elements.settingsModal.addEventListener('click', (e) => {
            if (e.target === elements.settingsModal) {
                elements.settingsModal.classList.remove('open');
            }
        });
    }

    if (elements.saveSettingsBtn) {
        elements.saveSettingsBtn.addEventListener('click', () => {
            const newCurrency = elements.currencySelect.value;
            state.currency = newCurrency;
            localStorage.setItem('salesflow-currency', newCurrency);
            elements.settingsModal.classList.remove('open');
            showToast('Configuración guardada.');
            
            renderDashboard();
            renderClients();
            if (state.activeClientId) renderPurchaseHistory();
            if (elements.clientChartModal && elements.clientChartModal.classList.contains('open')) {
                renderCurrentClientChart(currentClientChartMode);
            }
            if (elements.pendingModal && elements.pendingModal.classList.contains('open')) {
                renderPendingList();
            }
            if (elements.chartsPane && elements.chartsPane.style.display !== 'none') {
                renderChart(activeChartFilter);
            }
        });
    }

    // ────────────────────────────────────
    // TRES PUNTITOS & DROPDOWN MENU
    // ────────────────────────────────────
    if (elements.moreOptionsBtn && elements.moreOptionsMenu) {
        // Toggle dropdown al hacer clic en los tres puntos
        elements.moreOptionsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            elements.moreOptionsMenu.classList.toggle('show');
        });

        // Cerrar dropdown al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (elements.moreOptionsMenu && !elements.moreOptionsMenu.contains(e.target) && !elements.moreOptionsBtn.contains(e.target)) {
                elements.moreOptionsMenu.classList.remove('show');
            }
        });

        // Opción: Dashboard
        if (elements.dropdownDashboard) {
            elements.dropdownDashboard.addEventListener('click', () => {
                elements.moreOptionsMenu.classList.remove('show');
                showDashboard();
            });
        }

        // Opción: Buscar Ventas
        if (elements.dropdownSearch) {
            elements.dropdownSearch.addEventListener('click', () => {
                elements.moreOptionsMenu.classList.remove('show');
                openSearchModal();
            });
        }

        // Opción: Cobros Pendientes
        if (elements.dropdownPending) {
            elements.dropdownPending.addEventListener('click', () => {
                elements.moreOptionsMenu.classList.remove('show');
                openPendingModal();
            });
        }

        // Opción: Stock de Productos
        if (elements.dropdownStock) {
            elements.dropdownStock.addEventListener('click', () => {
                elements.moreOptionsMenu.classList.remove('show');
                openStockModal();
            });
        }

        // Opción: Gráfico del Cliente Actual
        if (elements.dropdownClientChart) {
            elements.dropdownClientChart.addEventListener('click', () => {
                elements.moreOptionsMenu.classList.remove('show');
                openCurrentClientChart('products');
            });
        }

        // Opción: Historial Completo del Cliente
        if (elements.dropdownClientHistory) {
            elements.dropdownClientHistory.addEventListener('click', () => {
                elements.moreOptionsMenu.classList.remove('show');
                openClientHistoryModal();
            });
        }

        // Opción: Gráfico General de Ventas
        if (elements.dropdownNavGraficos) {
            elements.dropdownNavGraficos.addEventListener('click', () => {
                elements.moreOptionsMenu.classList.remove('show');
                elements.welcomePane.style.display = 'none';
                elements.clientDetailPane.style.display = 'none';
                elements.chartsPane.style.display = 'flex';
                updateChartMonthSelectOptions();
                renderChart(activeChartFilter);
            });
        }

        // Opción: Importar Excel / CSV
        if (elements.dropdownImportExcel) {
            elements.dropdownImportExcel.addEventListener('click', () => {
                elements.moreOptionsMenu.classList.remove('show');
                elements.excelModal.classList.add('open');
                switchExcelTab('import');
            });
        }

        // Opción: Exportar a Excel
        if (elements.dropdownExportExcel) {
            elements.dropdownExportExcel.addEventListener('click', () => {
                elements.moreOptionsMenu.classList.remove('show');
                elements.excelModal.classList.add('open');
                switchExcelTab('export');
            });
        }

        // Opción: Configuración
        const dropdownConfig = document.getElementById('dropdownConfig');
        if (dropdownConfig) {
            dropdownConfig.addEventListener('click', () => {
                elements.moreOptionsMenu.classList.remove('show');
                if (elements.settingsModal) {
                    elements.currencySelect.value = state.currency;
                    elements.settingsModal.classList.add('open');
                }
            });
        }

        // Opción: Backup
        if (elements.dropdownBackup) {
            elements.dropdownBackup.addEventListener('click', () => {
                elements.moreOptionsMenu.classList.remove('show');
                downloadBackup();
            });
        }

        // Opción: Instalar
        if (elements.dropdownInstall) {
            elements.dropdownInstall.addEventListener('click', () => {
                elements.moreOptionsMenu.classList.remove('show');
                triggerInstallApp();
            });
        }
    }

    // ────────────────────────────────────
    // SEARCH MODAL
    // ────────────────────────────────────
    if (elements.closeSearchModalBtn) {
        elements.closeSearchModalBtn.addEventListener('click', () => elements.searchModal.classList.remove('open'));
        elements.searchModal.addEventListener('click', (e) => { if (e.target === elements.searchModal) elements.searchModal.classList.remove('open'); });
    }
    if (elements.globalSearchInput) {
        elements.globalSearchInput.addEventListener('input', (e) => renderGlobalSearch(e.target.value));
    }

    // ────────────────────────────────────
    // PENDING MODAL
    // ────────────────────────────────────
    if (elements.closePendingModalBtn) {
        elements.closePendingModalBtn.addEventListener('click', () => elements.pendingModal.classList.remove('open'));
        elements.pendingModal.addEventListener('click', (e) => { if (e.target === elements.pendingModal) elements.pendingModal.classList.remove('open'); });
    }

    // ────────────────────────────────────
    // STOCK MODAL
    // ────────────────────────────────────
    if (elements.closeStockModalBtn) {
        elements.closeStockModalBtn.addEventListener('click', () => elements.stockModal.classList.remove('open'));
        elements.stockModal.addEventListener('click', (e) => { if (e.target === elements.stockModal) elements.stockModal.classList.remove('open'); });
    }
    if (elements.importStockBtn) {
        elements.importStockBtn.addEventListener('click', () => elements.stockExcelFileInput.click());
    }
    if (elements.stockExcelFileInput) {
        elements.stockExcelFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) processStockExcelFile(file);
            e.target.value = '';
        });
    }
    if (elements.addStockForm) {
        elements.addStockForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = elements.stockProductName.value.trim();
            const stock = parseInt(elements.stockQtyInput.value) || 0;
            const minStock = parseInt(elements.stockMinInput.value) || 0;
            if (!name) return;
            const existing = state.products.find(p => p.name.toLowerCase() === name.toLowerCase());
            if (existing) {
                existing.stock = stock;
                existing.minStock = minStock;
                showToast('Stock actualizado');
            } else {
                state.products.push({ id: 'prod_' + Date.now(), name, stock, minStock });
                showToast('Producto agregado al stock');
            }
            saveData();
            renderStockList();
            updateAlertBadges();
            elements.addStockForm.reset();
            elements.stockQtyInput.value = '10';
            elements.stockMinInput.value = '3';
        });
    }

    // ────────────────────────────────────
    // PRICE HISTORY MODAL
    // ────────────────────────────────────
    if (elements.closePriceHistoryModalBtn) {
        elements.closePriceHistoryModalBtn.addEventListener('click', () => elements.priceHistoryModal.classList.remove('open'));
        elements.priceHistoryModal.addEventListener('click', (e) => { if (e.target === elements.priceHistoryModal) elements.priceHistoryModal.classList.remove('open'); });
    }

    // ────────────────────────────────────
    // PRODUCT AUTOCOMPLETE
    // ────────────────────────────────────
    if (elements.productName) {
        elements.productName.addEventListener('input', () => {
            const val = elements.productName.value.trim().toLowerCase();
            if (!val || !elements.productAutocomplete) {
                if (elements.productAutocomplete) elements.productAutocomplete.innerHTML = '';
                return;
            }
            const matches = state.products
                .filter(p => p.name.toLowerCase().includes(val))
                .slice(0, 5);
            if (matches.length === 0) {
                elements.productAutocomplete.innerHTML = '';
                return;
            }
            elements.productAutocomplete.innerHTML = matches.map(p =>
                `<div class="autocomplete-item" data-name="${escapeHtml(p.name)}" data-stock="${p.stock}">
                    <span>${escapeHtml(p.name)}</span>
                    <span class="autocomplete-stock ${p.stock <= p.minStock ? 'low' : ''}">${p.stock} en stock</span>
                </div>`
            ).join('');
            elements.productAutocomplete.querySelectorAll('.autocomplete-item').forEach(item => {
                item.addEventListener('click', () => {
                    elements.productName.value = item.dataset.name;
                    elements.productAutocomplete.innerHTML = '';
                });
            });
        });
        document.addEventListener('click', (e) => {
            if (!elements.productName.contains(e.target)) {
                if (elements.productAutocomplete) elements.productAutocomplete.innerHTML = '';
            }
        });
    }

    // Dashboard "ver todos pendientes"
    if (elements.dashboardViewAllPending) {
        elements.dashboardViewAllPending.addEventListener('click', openPendingModal);
    }

    // Botones directos para abrir Gráfico del Cliente
    if (elements.clientChartBtn) {
        elements.clientChartBtn.addEventListener('click', () => openCurrentClientChart('products'));
    }
    if (elements.clientProfileChartBtn) {
        elements.clientProfileChartBtn.addEventListener('click', () => openCurrentClientChart('products'));
    }

    // Modal Gráfico del Cliente: Cerrar y Tabs
    if (elements.closeClientChartModalBtn && elements.clientChartModal) {
        elements.closeClientChartModalBtn.addEventListener('click', () => {
            elements.clientChartModal.classList.remove('open');
        });

        elements.clientChartModal.addEventListener('click', (e) => {
            if (e.target === elements.clientChartModal) {
                elements.clientChartModal.classList.remove('open');
            }
        });
    }

    if (elements.clientChartTabProducts) {
        elements.clientChartTabProducts.addEventListener('click', () => {
            elements.clientChartTabProducts.classList.add('active');
            elements.clientChartTabTimeline.classList.remove('active');
            renderCurrentClientChart('products');
        });
    }

    if (elements.clientChartTabTimeline) {
        elements.clientChartTabTimeline.addEventListener('click', () => {
            elements.clientChartTabTimeline.classList.add('active');
            elements.clientChartTabProducts.classList.remove('active');
            renderCurrentClientChart('timeline');
        });
    }

    // Botón de continuar sin cuenta (Modo Local)
    if (elements.skipAuthBtn) {
        elements.skipAuthBtn.addEventListener('click', () => {
            elements.authOverlay.style.display = 'none';
            showToast('Continuando en modo local');
        });
    }

    // Chart filter tab switching
    document.querySelectorAll('.charts-pane .chart-filter-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.charts-pane .chart-filter-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeChartFilter = tab.dataset.filter;
            renderChart(activeChartFilter);
        });
    });

    if (elements.chartMonthSelect) {
        elements.chartMonthSelect.addEventListener('change', () => {
            renderChart(activeChartFilter);
        });
    }

    // Export Logic
    elements.exportForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const startDateVal = elements.exportStartDate.value;
        const endDateVal = elements.exportEndDate.value;

        let filteredPurchases = state.purchases;

        if (startDateVal) {
            const start = new Date(startDateVal + 'T00:00:00');
            filteredPurchases = filteredPurchases.filter(p => new Date(p.date) >= start);
        }
        if (endDateVal) {
            const end = new Date(endDateVal + 'T23:59:59');
            filteredPurchases = filteredPurchases.filter(p => new Date(p.date) <= end);
        }

        if (filteredPurchases.length === 0) {
            showToast('No hay datos para exportar en ese rango de fechas');
            return;
        }

        // Map data for Excel
        const exportData = filteredPurchases.map(p => {
            const client = state.clients.find(c => c.id === p.clientId);
            return {
                'Fecha': p.date.substring(0, 10),
                'Cliente': client ? client.name : 'Desconocido',
                'Teléfono': client ? client.phone : '',
                'Producto': p.product,
                'Cantidad': p.qty,
                'Precio Unitario': p.price,
                'Total': p.price * p.qty
            };
        });

        // Create workbook and worksheet
        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Ventas");

        // Generate Excel file
        let filename = 'Ventas_SalesFlow.xlsx';
        if (startDateVal || endDateVal) {
            filename = `Ventas_${startDateVal || 'inicio'}_al_${endDateVal || 'fin'}.xlsx`;
        }
        XLSX.writeFile(wb, filename);

        elements.excelModal.classList.remove('open');
        showToast('Archivo Excel exportado con éxito');
    });

    // Backup & Install Functions
    function downloadBackup() {
        const payload = {
            clients: state.clients,
            purchases: state.purchases,
            customColors: state.customColors,
            exportDate: new Date().toISOString()
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `salesflow_backup_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Copia de seguridad descargada');
    }

    async function triggerInstallApp() {
        if (deferredInstallPrompt) {
            deferredInstallPrompt.prompt();
            const { outcome } = await deferredInstallPrompt.userChoice;
            console.log(`PWA Install Choice outcome: ${outcome}`);
            deferredInstallPrompt = null;
        } else {
            // Show help modal for manual installation instructions
            if (elements.pwaHelpModal) elements.pwaHelpModal.classList.add('open');
        }
    }

    // Optional listeners if buttons are present
    if (elements.backupBtn) elements.backupBtn.addEventListener('click', downloadBackup);
    if (elements.installBtn) {
        elements.installBtn.addEventListener('click', () => {
            if (elements.menuDrawer) elements.menuDrawer.classList.remove('open');
            triggerInstallApp();
        });
    }

    // PWA Install prompt handling
    window.addEventListener('beforeinstallprompt', (e) => {
        // Prevent default mini-infobar
        e.preventDefault();
        // Save prompt trigger for later
        deferredInstallPrompt = e;
    });

    if (elements.closePwaHelpModalBtn) {
        elements.closePwaHelpModalBtn.addEventListener('click', () => {
            if (elements.pwaHelpModal) elements.pwaHelpModal.classList.remove('open');
        });
    }

    window.addEventListener('appinstalled', () => {
        deferredInstallPrompt = null;
        showToast('¡Aplicación instalada con éxito!');
    });

    // Password validation hint — always visible, updates color on input
    const PASSWORD_REGEX = /^(?=.*[A-Z]).{7,}$/;

    function updatePasswordHint() {
        const val = elements.authPassword.value;
        const ok = PASSWORD_REGEX.test(val);
        elements.passwordHint.style.color = ok ? 'var(--success-color, #22c55e)' : (val.length > 0 ? '#ef4444' : 'var(--text-muted)');
        elements.passwordHint.querySelector('i').setAttribute('data-lucide', ok ? 'check-circle' : 'info');
        lucide.createIcons({ nodes: [elements.passwordHint] });
    }

    elements.authPassword.addEventListener('input', updatePasswordHint);

    // Toggle Login / Registro
    elements.authToggleLink.addEventListener('click', (e) => {
        e.preventDefault();
        if (state.authMode === 'login') {
            state.authMode = 'register';
            elements.authSubmitBtnText.textContent = 'Registrarse';
            elements.authSubtitle.textContent = 'Crea una cuenta para sincronizar con la nube';
            elements.authToggleText.textContent = '¿Ya tienes una cuenta?';
            elements.authToggleLink.textContent = 'Iniciar sesión aquí';
        } else {
            state.authMode = 'login';
            elements.authSubmitBtnText.textContent = 'Iniciar Sesión';
            elements.authSubtitle.textContent = 'Inicia sesión para respaldar tus datos en la nube';
            elements.authToggleText.textContent = '¿No tienes una cuenta?';
            elements.authToggleLink.textContent = 'Registrarse aquí';
        }
    });

    // Formulario de Autenticación
    elements.authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = elements.authEmail.value.trim();
        const password = elements.authPassword.value;

        if (!email || !password) return;

        // Enforce password policy
        if (!PASSWORD_REGEX.test(password)) {
            elements.passwordHint.style.color = '#ef4444';
            elements.passwordHint.querySelector('i').setAttribute('data-lucide', 'alert-circle');
            lucide.createIcons({ nodes: [elements.passwordHint] });
            elements.authPassword.focus();
            return;
        }

        elements.authSubmitBtn.disabled = true;

        try {
            if (state.authMode === 'register') {
                showToast('Creando cuenta...');
                await firebase.auth().createUserWithEmailAndPassword(email, password);
                showToast('Cuenta creada con éxito');
            } else {
                showToast('Iniciando sesión...');
                await firebase.auth().signInWithEmailAndPassword(email, password);
                showToast('Sesión iniciada');
            }
        } catch (err) {
            console.error('Auth request failed', err);
            let errorMsg = 'Ocurrió un error al autenticar';
            if (err.code === 'auth/email-already-in-use') {
                errorMsg = 'El correo electrónico ya está en uso por otra cuenta.';
            } else if (err.code === 'auth/invalid-email') {
                errorMsg = 'El formato del correo electrónico no es válido.';
            } else if (err.code === 'auth/user-disabled') {
                errorMsg = 'Esta cuenta de usuario ha sido inhabilitada.';
            } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
                errorMsg = 'Correo electrónico o contraseña incorrectos.';
            } else if (err.code === 'auth/weak-password') {
                errorMsg = 'La contraseña es demasiado débil.';
            } else if (err.message) {
                errorMsg = err.message;
            }
            alert(errorMsg);
        } finally {
            elements.authSubmitBtn.disabled = false;
        }
    });

    // Cerrar Sesión
    elements.logoutBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        if (confirm('¿Cerrar sesión? Se mantendrán tus datos locales.')) {
            try {
                await firebase.auth().signOut();
                showToast('Sesión cerrada');
            } catch (err) {
                console.error('Error closing session', err);
                showToast('Error al cerrar sesión');
            }
        }
    });

    // ────────────────────────────────────
    // FORGOT PASSWORD FLOW
    // ────────────────────────────────────

    // Helper: show which section is visible inside the auth card
    function showAuthSection(section) {
        // sections: 'login', 'forgot1', 'forgot2', 'forgot3'
        const mainForm = elements.authForm;
        const footer = document.querySelector('.auth-footer');
        const isLogin = section === 'login';
        mainForm.style.display = isLogin ? '' : 'none';
        if (footer) footer.style.display = isLogin ? '' : 'none';
        elements.forgotStep1.style.display = section === 'forgot1' ? '' : 'none';
        elements.forgotStep2.style.display = section === 'forgot2' ? '' : 'none';
        elements.forgotStep3.style.display = section === 'forgot3' ? '' : 'none';
    }

    // «Olvidaste tu contraseña?» → Step 1
    elements.forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        elements.forgotEmail.value = elements.authEmail.value || '';
        showAuthSection('forgot1');
        elements.forgotEmail.focus();
    });

    // Back to login from Step 1
    elements.backToLoginFromStep1.addEventListener('click', (e) => {
        e.preventDefault();
        showAuthSection('login');
    });

    // Back to login from Step 2
    elements.backToLoginFromStep2.addEventListener('click', (e) => {
        e.preventDefault();
        showAuthSection('login');
    });

    // Step 1: Send recovery email
    async function sendRecoveryCode() {
        const email = elements.forgotEmail.value.trim();
        if (!email) { alert('Ingresa tu correo electrónico'); return; }

        elements.sendCodeBtn.disabled = true;
        elements.sendCodeBtn.textContent = 'Enviando...';

        try {
            await firebase.auth().sendPasswordResetEmail(email);
            showToast('Correo de restablecimiento enviado');
            alert('Se ha enviado un correo electrónico con instrucciones para restablecer tu contraseña. Por favor, revisa tu bandeja de entrada.');
            showAuthSection('login');
        } catch (err) {
            console.error('Password reset failed', err);
            let errorMsg = 'No se pudo enviar el correo de recuperación';
            if (err.code === 'auth/invalid-email') {
                errorMsg = 'El formato del correo electrónico no es válido.';
            } else if (err.code === 'auth/user-not-found') {
                errorMsg = 'No existe ningún usuario registrado con este correo electrónico.';
            } else if (err.message) {
                errorMsg = err.message;
            }
            alert(errorMsg);
        } finally {
            elements.sendCodeBtn.disabled = false;
            elements.sendCodeBtn.innerHTML = '<i data-lucide="send"></i> Enviar Código';
            lucide.createIcons({ nodes: [elements.sendCodeBtn] });
        }
    }

    elements.sendCodeBtn.addEventListener('click', sendRecoveryCode);

    // Step 2 and 3 fallbacks (obsoleted by Firebase Auth direct email reset links)
    elements.resendCodeBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        showAuthSection('forgot1');
        await sendRecoveryCode();
    });

    elements.verifyCodeBtn.addEventListener('click', () => {
        alert('Este paso ya no es necesario. Por favor, usa el enlace enviado a tu correo.');
    });

    elements.resetPasswordBtn.addEventListener('click', () => {
        alert('Este paso ya no es necesario. Por favor, usa el enlace enviado a tu correo.');
    });
}

// UI State Switcher
function updateUIState() {
    if (state.activeClientId) {
        elements.welcomePane.style.display = 'none';
        elements.clientDetailPane.style.display = 'flex';
        elements.chartsPane.style.display = 'none';

        const client = state.clients.find(c => String(c.id) === String(state.activeClientId) || (c.name && c.name.toLowerCase() === String(state.activeClientId).toLowerCase()));
        if (client) {
            elements.clientNameTitle.textContent = client.name;
            elements.clientPhoneSub.textContent = client.phone || 'Sin teléfono';
            elements.clientAvatar.textContent = client.name.charAt(0).toUpperCase();
        }
        renderPurchaseHistory();
    } else {
        elements.welcomePane.style.display = 'flex';
        elements.clientDetailPane.style.display = 'none';
        elements.chartsPane.style.display = 'none';
        renderDashboard();
    }

    // Keep hamburger navigation states synchronized
    if (elements.menuNavClientes && elements.menuNavGraficos) {
        elements.menuNavClientes.classList.add('active');
        elements.menuNavGraficos.classList.remove('active');
    }
    updateAlertBadges();
}

// Render clients list
function renderClients() {
    let filtered = state.clients;

    if (state.searchQuery) {
        filtered = filtered.filter(c =>
            c.name.toLowerCase().includes(state.searchQuery) ||
            (c.phone && c.phone.includes(state.searchQuery))
        );
    }

    elements.contactsCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'cliente' : 'clientes'}`;

    if (filtered.length === 0) {
        elements.contactsList.innerHTML = `
            <div class="placeholder-text">
                <i data-lucide="search-slash"></i>
                <p>No se encontraron clientes</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    elements.contactsList.innerHTML = filtered.map(client => {
        const isActive = client.id === state.activeClientId ? 'active' : '';
        const letter = client.name.charAt(0).toUpperCase();

        // Count total purchases
        const matchKeys = new Set([String(client.id).toLowerCase(), String(client.name).toLowerCase()]);
        const clientPurchases = state.purchases.filter(p => {
            if (!p) return false;
            const pId = p.clientId ? String(p.clientId).toLowerCase() : '';
            const pName = p.clientName ? String(p.clientName).toLowerCase() : '';
            const pClient = p.client ? String(p.client).toLowerCase() : '';
            return matchKeys.has(pId) || matchKeys.has(pName) || matchKeys.has(pClient);
        });
        const purchaseSummaryText = clientPurchases.length === 1
            ? '1 compra registrada'
            : `${clientPurchases.length} compras registradas`;

        return `
            <div class="contact-item ${isActive}" data-id="${client.id}">
                <div class="contact-avatar-small">${letter}</div>
                <div class="contact-item-info">
                    <div class="contact-item-name">${escapeHtml(client.name)}</div>
                    <div class="contact-item-meta">${purchaseSummaryText}</div>
                </div>
            </div>
        `;
    }).join('');

    lucide.createIcons();

    // Attach click triggers
    document.querySelectorAll('.contact-item').forEach(item => {
        item.addEventListener('click', () => {
            state.activeClientId = item.dataset.id;
            renderClients();
            updateUIState();
            elements.sidebar.classList.remove('open');
        });
    });
}

// Render active client's purchases
function renderPurchaseHistory() {
    if (!state.activeClientId) return;

    const activeClient = state.clients.find(c => String(c.id) === String(state.activeClientId) || (c.name && c.name.toLowerCase() === String(state.activeClientId).toLowerCase()));

    // Collect all identifiers for this client (ID, name, lowercase)
    const matchKeys = new Set();
    matchKeys.add(String(state.activeClientId).trim().toLowerCase());
    if (activeClient) {
        if (activeClient.id) matchKeys.add(String(activeClient.id).trim().toLowerCase());
        if (activeClient.name) matchKeys.add(String(activeClient.name).trim().toLowerCase());
    }

    // Filter purchases belonging to this client
    const clientPurchases = state.purchases.filter(p => {
        if (!p) return false;
        const pId = p.clientId ? String(p.clientId).trim().toLowerCase() : '';
        const pName = p.clientName ? String(p.clientName).trim().toLowerCase() : '';
        const pClient = p.client ? String(p.client).trim().toLowerCase() : '';
        return matchKeys.has(pId) || matchKeys.has(pName) || matchKeys.has(pClient);
    });

    let history = [...clientPurchases];

    // Filter by period (Mensual, Anual, Todo)
    const filter = elements.purchaseHistoryFilter ? elements.purchaseHistoryFilter.value : 'Todo';
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();

    if (filter === 'Mensual') {
        history = history.filter(p => {
            const raw = p.date || p.createdAt;
            if (!raw) return false;
            const parsed = new Date(parseExcelDate(raw));
            return !isNaN(parsed.getTime()) && parsed.getMonth() === curMonth && parsed.getFullYear() === curYear;
        });
    } else if (filter === 'Anual') {
        history = history.filter(p => {
            const raw = p.date || p.createdAt;
            if (!raw) return false;
            const parsed = new Date(parseExcelDate(raw));
            return !isNaN(parsed.getTime()) && parsed.getFullYear() === curYear;
        });
    }

    // Sort chronological (newest first)
    history.sort((a, b) => {
        const da = new Date(parseExcelDate(a.date || a.createdAt || 0));
        const db = new Date(parseExcelDate(b.date || b.createdAt || 0));
        return db - da;
    });

    // Stats calculations
    const totalPurchases = history.length;
    const totalItems = history.reduce((sum, item) => sum + (parseInt(item.qty, 10) || 1), 0);

    elements.totalPurchasesNum.textContent = totalPurchases;
    elements.totalItemsNum.textContent = totalItems;

    if (history.length === 0) {
        if (clientPurchases.length > 0 && filter === 'Mensual') {
            elements.purchaseHistoryList.innerHTML = `
                <div class="placeholder-text" style="padding: 24px 16px; text-align: center;">
                    <i data-lucide="calendar" style="width: 32px; height: 32px; color: var(--text-muted); margin-bottom: 8px;"></i>
                    <p style="font-weight: 600; margin-bottom: 4px;">Sin compras en ${monthNames[curMonth]} ${curYear}</p>
                    <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 12px;">
                        Este cliente tiene <strong>${clientPurchases.length}</strong> compra${clientPurchases.length !== 1 ? 's' : ''} en meses anteriores.
                    </p>
                    <button type="button" class="btn-primary" id="historyShowAllBtn" style="padding: 8px 16px; font-size: 13px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; margin: 0 auto;">
                        <i data-lucide="eye" style="width: 14px; height: 14px;"></i> Ver todo el historial (${clientPurchases.length})
                    </button>
                </div>
            `;
            lucide.createIcons();
            const showAllBtn = document.getElementById('historyShowAllBtn');
            if (showAllBtn) {
                showAllBtn.addEventListener('click', () => {
                    if (elements.purchaseHistoryFilter) {
                        elements.purchaseHistoryFilter.value = 'Todo';
                    }
                    renderPurchaseHistory();
                });
            }
            return;
        }

        elements.purchaseHistoryList.innerHTML = `
            <div class="placeholder-text">
                <i data-lucide="shopping-cart"></i>
                <p>No hay compras registradas para este cliente.</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    elements.purchaseHistoryList.innerHTML = history.map(item => {
        const formattedPrice = item.price > 0 ? formatCurrency(item.price * item.qty) : 'S/P';
        const qtyLabel = item.qty === 1 ? '1 unidad' : `${item.qty} unidades`;
        const dateStr = formatDate(item.date);
        const pendingBadge = item.pending ? '<span class="pending-tag"><i data-lucide="clock" style="width:11px;height:11px;"></i> Pendiente</span>' : '';
        const hasPriceHistory = item.price > 0 && state.priceHistory[item.product] && state.priceHistory[item.product].length > 1;
        const priceHistoryBtn = hasPriceHistory
            ? `<button class="price-history-btn" data-product="${escapeHtml(item.product)}" title="Ver historial de precios"><i data-lucide="trending-up"></i></button>`
            : '';

        const saleDateStr = formatSaleDate(item.date);
        const addedDate = getPurchaseAddedDate(item);
        const addedDateStr = formatFullDateTime(addedDate);

        return `
            <div class="purchase-item ${item.pending ? 'purchase-pending' : ''}">
                <div class="purchase-item-left">
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        <span class="purchase-prod-name">${escapeHtml(item.product)}</span>
                        ${pendingBadge}
                    </div>
                    <span class="purchase-prod-qty">${qtyLabel} ${item.price > 0 ? `(a ${formatCurrency(item.price)} c/u)` : ''}</span>
                </div>
                <div class="purchase-item-right" style="display:flex;flex-direction:column;align-items:flex-end;gap:3px;text-align:right;">
                    <span class="purchase-prod-price">${formattedPrice}</span>
                    <span class="purchase-date" style="display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;color:var(--text-primary);" title="Fecha de venta registrada">
                        <i data-lucide="calendar" style="width:12px;height:12px;color:var(--accent-color);"></i>
                        <span>Venta: ${saleDateStr}</span>
                    </span>
                    <span style="font-size:10px;color:var(--text-muted);display:inline-flex;align-items:center;gap:3px;" title="Fecha y hora de carga al sistema">
                        <i data-lucide="clock" style="width:10px;height:10px;"></i>
                        <span>Carga: ${addedDateStr}</span>
                    </span>
                </div>
                <div style="display:flex;align-items:center;gap:4px;">
                    ${item.pending ? `<button class="mark-paid-btn" data-id="${item.id}" title="Marcar como cobrado" style="border:none;background:rgba(34,197,94,0.12);color:#22c55e;cursor:pointer;border-radius:6px;padding:4px;display:flex;align-items:center;justify-content:center;"><i data-lucide="check"></i></button>` : ''}
                    ${priceHistoryBtn}
                    <button class="delete-purchase-btn" data-id="${item.id}" title="Eliminar registro">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    lucide.createIcons();

    // Attach purchase delete handlers
    document.querySelectorAll('.delete-purchase-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const purchaseId = btn.dataset.id;
            if (confirm('¿Eliminar este registro de compra?')) {
                state.purchases = state.purchases.filter(p => p.id !== purchaseId);
                saveData();
                renderPurchaseHistory();
                renderClients(); // updates stats on client preview item
                if (elements.clientChartModal && elements.clientChartModal.classList.contains('open')) {
                    renderCurrentClientChart(currentClientChartMode);
                }
                updateAlertBadges();
                showToast('Registro eliminado');
            }
        });
    });

    // Mark as paid
    document.querySelectorAll('.mark-paid-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const p = state.purchases.find(x => x.id === btn.dataset.id);
            if (p) {
                p.pending = false;
                saveData();
                renderPurchaseHistory();
                updateAlertBadges();
                showToast('¡Cobro marcado como recibido!');
            }
        });
    });

    // Price history buttons
    document.querySelectorAll('.price-history-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openPriceHistoryModal(btn.dataset.product);
        });
    });
}

// Helpers
function escapeHtml(text) {
    if (text === undefined || text === null) return '';
    const str = String(text);
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return str.replace(/[&<>"']/g, function (m) { return map[m]; });
}

function formatSaleDate(isoString) {
    if (!isoString) return 'Sin fecha';
    const parsedISO = parseExcelDate(isoString);
    const date = new Date(parsedISO);
    if (isNaN(date.getTime())) return 'Sin fecha';
    const day = String(date.getDate()).padStart(2, '0');
    const monthNames = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    const hours = date.getHours();
    const minutes = date.getMinutes();
    if (hours !== 12 || minutes !== 0) {
        return `${day} ${month} ${year}, ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} hs`;
    }
    return `${day} ${month} ${year}`;
}

function parseExcelDate(dateVal) {
    if (!dateVal) return new Date().toISOString();
    if (dateVal instanceof Date && !isNaN(dateVal.getTime())) {
        return dateVal.toISOString();
    }
    // Excel numeric date serial code
    if (typeof dateVal === 'number' && dateVal > 25000 && dateVal < 70000) {
        const utcDays = Math.floor(dateVal - 25569);
        const utcValue = utcDays * 86400;
        const dateInfo = new Date(utcValue * 1000);
        const fractionalDay = dateVal - Math.floor(dateVal) + 0.0000001;
        let totalSeconds = Math.floor(86400 * fractionalDay);
        const seconds = totalSeconds % 60;
        totalSeconds = Math.floor(totalSeconds / 60);
        const minutes = totalSeconds % 60;
        const hours = Math.floor(totalSeconds / 60);
        const d = new Date(Date.UTC(dateInfo.getUTCFullYear(), dateInfo.getUTCMonth(), dateInfo.getUTCDate(), hours, minutes, seconds));
        if (!isNaN(d.getTime())) return d.toISOString();
    }
    const str = dateVal.toString().trim();
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) {
        return parsed.toISOString();
    }
    const parts = str.split(/[\/\-\.]/);
    if (parts.length === 3) {
        let y, m, d;
        if (parts[0].length === 4) {
            y = parts[0]; m = parts[1]; d = parts[2];
        } else {
            d = parts[0]; m = parts[1]; y = parts[2];
            if (y.length === 2) y = '20' + y;
        }
        const custom = new Date(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}T12:00:00`);
        if (!isNaN(custom.getTime())) return custom.toISOString();
    }
    return new Date().toISOString();
}

function formatDate(isoString) {
    return formatSaleDate(isoString);
}

function showToast(message, options = null) {
    const msgEl = document.getElementById('toastMessage');
    const btnEl = document.getElementById('toastActionBtn');
    if (msgEl) {
        msgEl.textContent = message;
    } else if (elements.toast) {
        elements.toast.textContent = message;
    }
    
    if (options && options.label && options.callback && btnEl) {
        btnEl.textContent = options.label;
        btnEl.style.display = 'block';
        btnEl.onclick = () => {
            options.callback();
            elements.toast.classList.remove('show');
        };
    } else if (btnEl) {
        btnEl.style.display = 'none';
        btnEl.onclick = null;
    }
    
    elements.toast.classList.add('show');
    
    if (window.toastTimeout) clearTimeout(window.toastTimeout);
    window.toastTimeout = setTimeout(() => {
        elements.toast.classList.remove('show');
    }, options ? 5000 : 2500);
}

// Service Worker Registration for offline capabilities
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js')
                .then(registration => {
                    console.log('ServiceWorker registered with scope: ', registration.scope);

                    // Listen for updates
                    registration.addEventListener('updatefound', () => {
                        const newWorker = registration.installing;
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                showToast('¡Actualizando a nueva versión!');
                                setTimeout(() => window.location.reload(), 1500);
                            }
                        });
                    });
                })
                .catch(error => {
                    console.error('ServiceWorker registration failed: ', error);
                });

            // Handle forced reload when the new Service Worker takes over
            let refreshing = false;
            navigator.serviceWorker.addEventListener('controllerchange', () => {
                if (!refreshing) {
                    refreshing = true;
                    window.location.reload();
                }
            });
        });
    }
}

function handleSuccessfulLogin(data) {
    state.userEmail = data.email;
    state.userToken = data.token;
    localStorage.setItem('salesflow-user-email', data.email);
    localStorage.setItem('salesflow-user-token', data.token);

    elements.authOverlay.style.display = 'none';
    elements.userProfileCard.style.display = 'flex';
    elements.userEmailText.textContent = data.email;
    elements.userAvatar.textContent = data.email.charAt(0).toUpperCase();

    showToast('Sesión iniciada con éxito');
    fetchCloudData();
}

async function syncCloudData() {
    if (!state.userEmail) return;

    try {
        const db = firebase.firestore();
        await db.collection('users').doc(state.userEmail).set({
            clients: state.clients,
            purchases: state.purchases,
            products: state.products || [],
            importHistory: state.importHistory || [],
            customColors: state.customColors,
            updatedAt: new Date().toISOString()
        }, { merge: true });
        console.log('Sincronización en la nube exitosa (Firestore)');
    } catch (err) {
        console.error('Error al sincronizar con la nube', err);
    }
}

async function fetchCloudData() {
    if (!state.userEmail) return;

    try {
        const db = firebase.firestore();
        const doc = await db.collection('users').doc(state.userEmail).get();
        if (doc.exists) {
            const data = doc.data();
            let changed = false;

            // Merge clients safely by ID
            if (data.clients && Array.isArray(data.clients)) {
                const clientMap = new Map();
                data.clients.forEach(c => clientMap.set(c.id, c));
                state.clients.forEach(c => clientMap.set(c.id, c)); // local takes precedence
                state.clients = Array.from(clientMap.values());
                changed = true;
            }

            // Merge purchases safely by ID so newly added purchases are NEVER lost on reload
            if (data.purchases && Array.isArray(data.purchases)) {
                const purchaseMap = new Map();
                data.purchases.forEach(p => purchaseMap.set(p.id, p));
                state.purchases.forEach(p => purchaseMap.set(p.id, p)); // local takes precedence
                state.purchases = Array.from(purchaseMap.values());
                changed = true;
            }

            if (data.products && Array.isArray(data.products)) {
                const prodMap = new Map();
                data.products.forEach(p => prodMap.set(p.id, p));
                (state.products || []).forEach(p => prodMap.set(p.id, p));
                state.products = Array.from(prodMap.values());
            }

            if (data.importHistory && Array.isArray(data.importHistory)) {
                const histMap = new Map();
                data.importHistory.forEach(h => histMap.set(h.batchId, h));
                (state.importHistory || []).forEach(h => histMap.set(h.batchId, h));
                state.importHistory = Array.from(histMap.values());
            }

            if (data.customColors) {
                state.customColors = data.customColors;
                localStorage.setItem('salesflow-custom-colors', JSON.stringify(state.customColors));
            }

            localStorage.setItem('salesflow-clients', JSON.stringify(state.clients));
            localStorage.setItem('salesflow-purchases', JSON.stringify(state.purchases));
            localStorage.setItem('salesflow-products', JSON.stringify(state.products));
            localStorage.setItem('salesflow-import-history', JSON.stringify(state.importHistory));

            if (changed) {
                renderClients();
                updateUIState();
                showToast('Datos sincronizados correctamente');
            }
        }
    } catch (err) {
        console.error('Error al descargar datos de la nube', err);
    }
}


// ────────────────────────────────────────────────────────────────
// EXCEL / CSV IMPORT — processExcelFile
// ────────────────────────────────────────────────────────────────

/**
 * Normaliza las columnas de una fila identificando inteligentemente
 * cliente/contacto, producto, cantidad, precio, fecha y categoría.
 */
function normalizeExcelRow(rawRow) {
    const keys = Object.keys(rawRow).map(k => k.trim().toLowerCase());
    
    // Comprobar si existe una columna explícita de producto
    const hasExplicitProductCol = keys.some(k => 
        ['producto', 'product', 'articulo', 'artículo', 'item', 'descripcion', 'descripción', 'detalle', 'mercaderia', 'mercadería', 'concepto'].includes(k)
    );

    const normalized = {};

    for (const [key, val] of Object.entries(rawRow)) {
        if (val === undefined || val === null) continue;
        const k = key.trim().toLowerCase();

        // CLIENTE / CONTACTO
        if (['cliente', 'clientes', 'contacto', 'contactos', 'comprador', 'client', 'customer', 'nombres', 'nombre cliente', 'nombre del cliente', 'nombre_cliente', 'nombre contacto', 'contacto nombre', 'persona', 'destinatario'].includes(k)) {
            normalized.client = val;
        } else if ((k === 'nombre' || k === 'name') && hasExplicitProductCol) {
            normalized.client = val;
        }

        // PRODUCTO / ARTÍCULO
        if (['producto', 'product', 'articulo', 'artículo', 'item', 'descripcion', 'descripción', 'detalle', 'mercaderia', 'mercadería', 'concepto'].includes(k)) {
            normalized.product = val;
        } else if ((k === 'nombre' || k === 'name') && !hasExplicitProductCol) {
            normalized.product = val;
        }

        // CANTIDAD
        if (['cantidad', 'quantity', 'qty', 'cant', 'unidades', 'unid', 'uds', 'total unidades'].includes(k)) {
            normalized.qty = val;
        }

        // PRECIO
        if (['precio', 'price', 'precio unitario', 'precio_unitario', 'unit price', 'unit_price', 'valor', 'importe', 'monto', 'costo', 'precio venta'].includes(k)) {
            normalized.price = val;
        }

        // FECHA DE VENTA
        if (['fecha', 'date', 'fecha venta', 'fecha de venta', 'fecha compra', 'fecha de compra', 'fechaventa', 'dia', 'día', 'f.venta', 'f. venta', 'f.compra', 'f. compra'].includes(k)) {
            normalized.date = val;
        }

        // CATEGORÍA
        if (['categoria', 'categoría', 'category', 'rubro'].includes(k)) {
            normalized.category = val;
        }
    }

    return normalized;
}

function processExcelFile(file) {
    const isExcel = file.name.match(/\.(xlsx|xls)$/i);
    const isCSV = file.name.match(/\.csv$/i);

    if (!isExcel && !isCSV) {
        showToast('Formato no soportado. Usá .xlsx, .xls o .csv');
        return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
        try {
            let rows;

            if (isCSV) {
                // Parse CSV manually for UTF-8 safety
                const text = new TextDecoder('utf-8').decode(new Uint8Array(e.target.result));
                rows = parseCSVToRows(text);
            } else {
                // Parse Excel with SheetJS
                const data = new Uint8Array(e.target.result);
                const wb = XLSX.read(data, { type: 'array', cellDates: true });
                const ws = wb.Sheets[wb.SheetNames[0]];
                rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
            }

            if (!rows || rows.length === 0) {
                showToast('El archivo está vacío o no tiene datos válidos');
                return;
            }

            // Normalizar filas
            const normalizedRows = rows.map(r => normalizeExcelRow(r));

            // Cache de clientes existentes (nombre en minúsculas -> objeto cliente)
            const clientCache = new Map();
            (state.clients || []).forEach(c => {
                if (c && c.name) clientCache.set(c.name.trim().toLowerCase(), c);
            });

            const newClientsCreated = [];
            const batchId = `batch_${Date.now()}`;
            let imported = 0;
            const newPurchases = [];
            let lastAssignedClient = null;

            for (const row of normalizedRows) {
                // Skip rows without a product
                const productRaw = row.product || row.category || '';
                if (!productRaw.toString().trim()) continue;

                // Combine product + category if both present
                let productLabel = productRaw.toString().trim();
                if (row.category && row.category !== row.product) {
                    productLabel = `${productLabel} (${row.category.toString().trim()})`;
                }

                const qty = parseInt(row.qty) || 1;
                const price = parseFloat(row.price) || 0;

                // Parse fecha de venta usando parseExcelDate
                const dateISO = parseExcelDate(row.date);

                // Determinar el cliente para esta compra:
                let targetClient = null;
                const rowClientName = (row.client || '').toString().trim();

                if (rowClientName) {
                    const clientKey = rowClientName.toLowerCase();
                    if (clientCache.has(clientKey)) {
                        // El cliente YA existe: solo sumale los artículos
                        targetClient = clientCache.get(clientKey);
                    } else {
                        // El cliente NO estaba antes: crealo automáticamente y sumale los artículos
                        targetClient = {
                            id: 'client_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
                            name: rowClientName,
                            phone: 'Sin teléfono',
                            createdAt: new Date().toISOString()
                        };
                        state.clients.unshift(targetClient);
                        clientCache.set(clientKey, targetClient);
                        newClientsCreated.push(targetClient);
                    }
                } else if (state.activeClientId) {
                    targetClient = state.clients.find(c => c.id === state.activeClientId);
                } else if (state.clients.length > 0) {
                    targetClient = state.clients[0];
                } else {
                    targetClient = {
                        id: 'client_' + Date.now(),
                        name: 'Cliente General',
                        phone: 'Sin teléfono',
                        createdAt: new Date().toISOString()
                    };
                    state.clients.unshift(targetClient);
                    clientCache.set('cliente general', targetClient);
                    newClientsCreated.push(targetClient);
                }

                if (!targetClient) continue;
                lastAssignedClient = targetClient;

                newPurchases.push({
                    id: `p_import_${Date.now()}_${imported}`,
                    clientId: targetClient.id,
                    batchId,
                    product: productLabel,
                    qty,
                    price,
                    date: dateISO, // Fecha de venta
                    createdAt: new Date().toISOString(), // Fecha en que se sumó
                    source: 'excel'
                });
                imported++;
            }

            if (imported === 0) {
                showToast('No se encontraron filas con productos válidos para importar');
                return;
            }

            // Record batch in history
            state.importHistory.unshift({
                batchId,
                type: 'purchases',
                date: new Date().toISOString(),
                count: imported,
                clientId: lastAssignedClient ? lastAssignedClient.id : (state.activeClientId || ''),
                clientName: lastAssignedClient ? lastAssignedClient.name : 'Varios Clientes'
            });

            // Prepend to purchases list (newest on top)
            state.purchases = [...newPurchases, ...state.purchases];

            // Deduct stock for each imported purchase
            let stockWarnings = [];
            console.log('[Stock] Descontando stock para', newPurchases.length, 'compras importadas');
            newPurchases.forEach(p => {
                const stockItem = state.products.find(s => s.name.toLowerCase() === p.product.toLowerCase());
                if (stockItem) {
                    const antes = stockItem.stock;
                    stockItem.stock = Math.max(0, stockItem.stock - p.qty);
                    console.log('[Stock]', stockItem.name, 'stock:', antes, '->', stockItem.stock);
                    if (stockItem.stock <= stockItem.minStock) {
                        stockWarnings.push(stockItem.name);
                    }
                }
            });

            // Si se creó un cliente nuevo o no había cliente activo, activar al último cliente procesado
            if (lastAssignedClient) {
                state.activeClientId = lastAssignedClient.id;
            }

            saveData();
            updateAlertBadges();
            renderClients();
            renderPurchaseHistory();
            updateUIState();

            if (elements.excelModal) elements.excelModal.classList.remove('open');
            if (elements.menuDrawer) elements.menuDrawer.classList.remove('open');

            let toastMsg = `✅ ${imported} artículo${imported !== 1 ? 's' : ''} sumado${imported !== 1 ? 's' : ''}`;
            if (newClientsCreated.length > 0) {
                toastMsg += ` · Se crearon ${newClientsCreated.length} cliente(s) nuevo(s)`;
            }
            showToast(toastMsg, {
                label: 'Deshacer',
                callback: () => undoImport(batchId)
            });

        } catch (err) {
            console.error('Error importando archivo:', err);
            showToast('Error al procesar el archivo. Verificá el formato.');
        }
    };

    reader.readAsArrayBuffer(file);
}
/**
 * Parses a CSV text string into an array of objects using the first row as headers.
 */
function parseCSVToRows(text) {
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const rows = [];

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
        if (values.length < headers.length) continue;
        const obj = {};
        headers.forEach((h, idx) => { obj[h] = values[idx] || ''; });
        rows.push(obj);
    }
    return rows;
}

const STOCK_COLUMN_MAP = {
    'producto': 'name', 'nombre': 'name', 'product': 'name', 'item': 'name', 'artículo': 'name',
    'stock': 'stock', 'cantidad': 'stock', 'qty': 'stock', 'actual': 'stock',
    'stock minimo': 'minStock', 'stock mínimo': 'minStock', 'minimo': 'minStock', 'mínimo': 'minStock'
};

function processStockExcelFile(file) {
    const isExcel = file.name.match(/\.(xlsx|xls)$/i);
    const isCSV = file.name.match(/\.csv$/i);

    if (!isExcel && !isCSV) {
        showToast('Formato no soportado. Usá .xlsx, .xls o .csv');
        return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
        try {
            let rows;
            if (isCSV) {
                const text = new TextDecoder('utf-8').decode(new Uint8Array(e.target.result));
                rows = parseCSVToRows(text);
            } else {
                const data = new Uint8Array(e.target.result);
                const wb = XLSX.read(data, { type: 'array' });
                const ws = wb.Sheets[wb.SheetNames[0]];
                rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
            }

            if (!rows || rows.length === 0) {
                showToast('El archivo está vacío o no tiene datos válidos');
                return;
            }

            const normalizedRows = rows.map(row => {
                const normalized = {};
                for (const [key, val] of Object.entries(row)) {
                    const mappedKey = STOCK_COLUMN_MAP[key.toLowerCase().trim()];
                    if (mappedKey) normalized[mappedKey] = val;
                }
                return normalized;
            });

            const batchId = `batch_stock_${Date.now()}`;
            const changes = [];
            let imported = 0;
            let updated = 0;

            for (const row of normalizedRows) {
                if (!row.name) continue;
                const name = String(row.name).trim();
                const stock = parseInt(row.stock) || 0;
                const minStock = parseInt(row.minStock) || 3;

                if (!name) continue;

                const existing = state.products.find(p => p.name.toLowerCase() === name.toLowerCase());
                if (existing) {
                    const previousStock = existing.stock;
                    existing.stock = stock; // Reemplaza el stock con el valor del Excel
                    if (row.minStock !== undefined) existing.minStock = minStock;
                    changes.push({ type: 'update', id: existing.id, previousStock, newStock: stock });
                    updated++;
                } else {
                    const newProd = {
                        id: 'prod_' + Date.now() + Math.floor(Math.random() * 1000),
                        name,
                        stock,
                        minStock
                    };
                    state.products.push(newProd);
                    changes.push({ type: 'new', id: newProd.id });
                    imported++;
                }
            }

            if (imported > 0 || updated > 0) {
                // Record in import history
                state.importHistory.unshift({
                    batchId,
                    type: 'stock',
                    date: new Date().toISOString(),
                    count: imported + updated,
                    newCount: imported,
                    updatedCount: updated,
                    changes
                });
                saveData();
                renderStockList();
                updateAlertBadges();
                showToast(`Stock importado: ${imported} nuevos, ${updated} actualizados.`, {
                    label: 'Deshacer',
                    callback: () => undoImport(batchId)
                });
            } else {
                showToast('No se encontraron productos para importar.');
            }
        } catch (err) {
            console.error('Error procesando Excel de stock:', err);
            showToast('Error al leer el archivo. Verificá el formato.');
        }
    };
    reader.readAsArrayBuffer(file);
}

// Run App
window.addEventListener('DOMContentLoaded', init);

// ─────────────────────────────────────────────────
// UNDO IMPORT
// ─────────────────────────────────────────────────
function undoImport(batchId) {
    const entry = state.importHistory.find(e => e.batchId === batchId);
    if (!entry) { showToast('No se encontró el lote para deshacer.'); return; }

    if (entry.type === 'purchases') {
        const before = state.purchases.length;
        state.purchases = state.purchases.filter(p => p.batchId !== batchId);
        const removed = before - state.purchases.length;
        state.importHistory = state.importHistory.filter(e => e.batchId !== batchId);
        saveData();
        renderPurchaseHistory();
        renderClients();
        showToast(`↩ ${removed} compra${removed !== 1 ? 's' : ''} eliminada${removed !== 1 ? 's' : ''} correctamente.`);
    } else if (entry.type === 'stock') {
        for (const change of entry.changes) {
            if (change.type === 'new') {
                state.products = state.products.filter(p => p.id !== change.id);
            } else if (change.type === 'update') {
                const prod = state.products.find(p => p.id === change.id);
                if (prod) prod.stock = change.previousStock !== undefined ? change.previousStock : Math.max(0, prod.stock - (change.addedStock || 0));
            }
        }
        state.importHistory = state.importHistory.filter(e => e.batchId !== batchId);
        saveData();
        renderStockList();
        updateAlertBadges();
        showToast(`↩ Importación de stock deshecha (${entry.newCount} productos eliminados, ${entry.updatedCount} revertidos).`);
    }

    // If history modal is open, refresh it
    if (elements.importHistoryModal && elements.importHistoryModal.classList.contains('open')) {
        renderImportHistory();
    }
}

function renderImportHistory() {
    if (!elements.importHistoryListPurchases || !elements.importHistoryListStock) return;

    const purchases = state.importHistory ? state.importHistory.filter(e => e.type === 'purchases') : [];
    const stock = state.importHistory ? state.importHistory.filter(e => e.type === 'stock') : [];

    // Render Purchases
    if (purchases.length === 0) {
        elements.importHistoryListPurchases.innerHTML = `<div class="search-empty">
            <i data-lucide="file-spreadsheet" style="width:32px;height:32px;"></i>
            <p>No hay importaciones recientes de clientes</p>
        </div>`;
    } else {
        elements.importHistoryListPurchases.innerHTML = purchases.map(entry => renderImportHistoryItem(entry)).join('');
    }

    // Render Stock
    if (stock.length === 0) {
        elements.importHistoryListStock.innerHTML = `<div class="search-empty">
            <i data-lucide="package" style="width:32px;height:32px;"></i>
            <p>No hay importaciones recientes de stock</p>
        </div>`;
    } else {
        elements.importHistoryListStock.innerHTML = stock.map(entry => renderImportHistoryItem(entry)).join('');
    }

    lucide.createIcons();
}

function renderImportHistoryItem(entry) {
    const date = new Date(entry.date);
    const dateStr = date.toLocaleDateString('es-ES', { day:'2-digit', month:'short', year:'numeric' });
    const timeStr = date.toLocaleTimeString('es-ES', { hour:'2-digit', minute:'2-digit' });
    const typeLabel = entry.type === 'purchases'
        ? `<span style="color:var(--accent-color);"><i data-lucide="shopping-cart" style="width:12px;height:12px;"></i> Compras &mdash; ${entry.clientName || ''}</span>`
        : `<span style="color:var(--success-color, #22c55e);"><i data-lucide="package" style="width:12px;height:12px;"></i> Stock</span>`;
    const countLabel = entry.type === 'purchases'
        ? `${entry.count} compra${entry.count !== 1 ? 's' : ''}`
        : `${entry.newCount || 0} nuevos, ${entry.updatedCount || 0} actualizados`;

    return `<div class="purchase-item">
        <div class="purchase-item-left">
            <span class="purchase-prod-name">${typeLabel}</span>
            <span class="purchase-prod-qty">${countLabel}</span>
            <span class="purchase-date">${dateStr} &middot; ${timeStr}</span>
        </div>
        <div class="purchase-item-right">
            <button class="btn-primary" onclick="undoImport('${entry.batchId}')" style="padding:5px 10px;font-size:12px;width:auto;">
                <i data-lucide="undo-2" style="width:12px;height:12px;"></i> Deshacer
            </button>
        </div>
    </div>`;
}

// ─────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────
function showDashboard() {
    state.activeClientId = null;
    elements.welcomePane.style.display = 'flex';
    elements.clientDetailPane.style.display = 'none';
    elements.chartsPane.style.display = 'none';
    renderDashboard();
}

let dashboardChartInstance = null;
let dashboardChartMode = 'daily'; // 'daily' | 'clients' | 'products'

function updateDashboardMonthSelectOptions() {
    if (!elements.dashboardMonthSelect) return;
    const currentVal = elements.dashboardMonthSelect.value;
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

    const now = new Date();
    const currentKey = `${now.getFullYear()}-${String(now.getMonth()).padStart(2, '0')}`;

    // Collect all unique year-month from state.purchases
    const monthKeys = new Set();
    monthKeys.add(currentKey);

    (state.purchases || []).forEach(p => {
        const raw = p.date || p.createdAt;
        if (!raw) return;
        const d = new Date(parseExcelDate(raw));
        if (!isNaN(d.getTime())) {
            const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`;
            monthKeys.add(key);
        }
    });

    // Sort descending (most recent first)
    const sortedKeys = Array.from(monthKeys).sort().reverse();

    let optionsHtml = '';
    sortedKeys.forEach(key => {
        const [yearStr, monthStr] = key.split('-');
        const year = parseInt(yearStr, 10);
        const month = parseInt(monthStr, 10);
        const isCurrent = key === currentKey;
        const label = `${monthNames[month]} ${year}${isCurrent ? ' (Mes actual)' : ''}`;
        optionsHtml += `<option value="${key}">${label}</option>`;
    });

    elements.dashboardMonthSelect.innerHTML = optionsHtml;

    if (currentVal && Array.from(elements.dashboardMonthSelect.options).some(o => o.value === currentVal)) {
        elements.dashboardMonthSelect.value = currentVal;
    } else {
        elements.dashboardMonthSelect.value = currentKey;
    }
}

function renderDashboardMonthlyChart(monthKey, mode = 'daily') {
    const canvas = elements.dashboardMonthlyChart;
    const emptyEl = elements.dashboardChartEmpty;
    const legendEl = elements.dashboardChartLegend;
    const subtitleEl = elements.dashboardChartSubtitle;

    if (!canvas || !emptyEl) return;

    const [yearStr, monthStr] = monthKey.split('-');
    const targetYear = parseInt(yearStr, 10);
    const targetMonth = parseInt(monthStr, 10);
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

    const monthPurchases = (state.purchases || []).filter(p => {
        const raw = p.date || p.createdAt;
        if (!raw) return false;
        const d = new Date(parseExcelDate(raw));
        return !isNaN(d.getTime()) && d.getMonth() === targetMonth && d.getFullYear() === targetYear;
    });

    if (dashboardChartInstance) {
        dashboardChartInstance.destroy();
        dashboardChartInstance = null;
    }

    if (monthPurchases.length === 0) {
        emptyEl.style.display = 'flex';
        canvas.style.display = 'none';
        if (legendEl) legendEl.innerHTML = '';
        if (subtitleEl) subtitleEl.textContent = `Sin ventas en ${monthNames[targetMonth]} ${targetYear}`;
        lucide.createIcons({ nodes: [emptyEl] });
        return;
    }

    emptyEl.style.display = 'none';
    canvas.style.display = 'block';

    let chartType = 'bar';
    let labels = [];
    let dataValues = [];
    let backgroundColors = [];
    let borderColors = [];

    if (mode === 'daily') {
        if (subtitleEl) subtitleEl.textContent = `Ventas diarias de ${monthNames[targetMonth]} ${targetYear}`;
        const daysInMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
        const dailyRevenue = new Array(daysInMonth).fill(0);
        const dailyCount = new Array(daysInMonth).fill(0);

        monthPurchases.forEach(p => {
            const raw = p.date || p.createdAt;
            const d = new Date(parseExcelDate(raw));
            const dayIdx = d.getDate() - 1;
            if (dayIdx >= 0 && dayIdx < daysInMonth) {
                const amount = ((parseFloat(p.price) || 0) * (parseInt(p.qty, 10) || 1));
                dailyRevenue[dayIdx] += amount;
                dailyCount[dayIdx] += (parseInt(p.qty, 10) || 1);
            }
        });

        const hasRevenue = dailyRevenue.some(v => v > 0);
        labels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}`);
        dataValues = hasRevenue ? dailyRevenue.map(v => parseFloat(v.toFixed(2))) : dailyCount;

        backgroundColors = 'rgba(99, 102, 241, 0.75)';
        borderColors = '#6366f1';
        chartType = 'bar';

        if (legendEl) {
            const totalMonthSpent = dailyRevenue.reduce((s, v) => s + v, 0);
            const totalUnits = dailyCount.reduce((s, v) => s + v, 0);
            legendEl.innerHTML = `
                <span style="font-size: 12px; color: var(--text-secondary); background: var(--input-bg); border: 1px solid var(--border-color); padding: 4px 10px; border-radius: 8px;">
                    Total mes: <strong>${formatCurrency(totalMonthSpent)}</strong>
                </span>
                <span style="font-size: 12px; color: var(--text-secondary); background: var(--input-bg); border: 1px solid var(--border-color); padding: 4px 10px; border-radius: 8px;">
                    Productos vendidos: <strong>${totalUnits} unid.</strong>
                </span>
                <span style="font-size: 12px; color: var(--text-secondary); background: var(--input-bg); border: 1px solid var(--border-color); padding: 4px 10px; border-radius: 8px;">
                    Total operaciones: <strong>${monthPurchases.length}</strong>
                </span>
            `;
        }
    } else if (mode === 'clients') {
        if (subtitleEl) subtitleEl.textContent = `Ventas por cliente en ${monthNames[targetMonth]} ${targetYear}`;
        const cMap = {};
        monthPurchases.forEach(p => {
            const match = state.clients.find(c => 
                String(c.id) === String(p.clientId) || (c.name && c.name.toLowerCase() === String(p.clientId).toLowerCase())
            );
            const name = match ? match.name : (p.clientName || p.clientId || 'Cliente sin registrar');
            const amt = ((parseFloat(p.price) || 0) * (parseInt(p.qty, 10) || 1));
            cMap[name] = (cMap[name] || 0) + (amt > 0 ? amt : (parseInt(p.qty, 10) || 1));
        });

        const sorted = Object.entries(cMap).sort((a, b) => b[1] - a[1]);
        labels = sorted.map(e => e[0]);
        dataValues = sorted.map(e => parseFloat(e[1].toFixed(2)));
        backgroundColors = labels.map((l, i) => state.customColors[l] || CHART_COLORS[i % CHART_COLORS.length]);
        chartType = 'doughnut';

        if (legendEl) {
            legendEl.innerHTML = labels.map((label, i) => `
                <div style="display:inline-flex; align-items:center; gap:6px; font-size:12px; color:var(--text-secondary); background:var(--input-bg); border:1px solid var(--border-color); padding:3px 8px; border-radius:8px;">
                    <span style="width:10px; height:10px; border-radius:50%; background:${backgroundColors[i]};"></span>
                    <span>${escapeHtml(label)}: <strong>${dataValues[i]}</strong></span>
                </div>
            `).join('');
        }
    } else if (mode === 'products') {
        if (subtitleEl) subtitleEl.textContent = `Ventas por producto en ${monthNames[targetMonth]} ${targetYear}`;
        const pMap = {};
        monthPurchases.forEach(p => {
            const prod = p.product || 'Sin nombre';
            const amt = ((parseFloat(p.price) || 0) * (parseInt(p.qty, 10) || 1));
            pMap[prod] = (pMap[prod] || 0) + (amt > 0 ? amt : (parseInt(p.qty, 10) || 1));
        });

        const sorted = Object.entries(pMap).sort((a, b) => b[1] - a[1]).slice(0, 10);
        labels = sorted.map(e => e[0]);
        dataValues = sorted.map(e => parseFloat(e[1].toFixed(2)));
        backgroundColors = labels.map((l, i) => state.customColors[l] || CHART_COLORS[i % CHART_COLORS.length]);
        chartType = 'doughnut';

        if (legendEl) {
            legendEl.innerHTML = labels.map((label, i) => `
                <div style="display:inline-flex; align-items:center; gap:6px; font-size:12px; color:var(--text-secondary); background:var(--input-bg); border:1px solid var(--border-color); padding:3px 8px; border-radius:8px;">
                    <span style="width:10px; height:10px; border-radius:50%; background:${backgroundColors[i]};"></span>
                    <span>${escapeHtml(label)}: <strong>${dataValues[i]}</strong></span>
                </div>
            `).join('');
        }
    }

    const ctx = canvas.getContext('2d');
    dashboardChartInstance = new Chart(ctx, {
        type: chartType,
        data: {
            labels,
            datasets: [{
                label: mode === 'daily' ? 'Monto ($)' : 'Total',
                data: dataValues,
                backgroundColor: backgroundColors,
                borderColor: borderColors.length ? borderColors : undefined,
                borderWidth: chartType === 'bar' ? 1 : 2,
                borderRadius: chartType === 'bar' ? 6 : 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(ctx) {
                            const val = ctx.parsed.y !== undefined ? ctx.parsed.y : ctx.parsed;
                            return ` Total: ${formatCurrency(val)}`;
                        }
                    }
                }
            },
            scales: chartType === 'bar' ? {
                x: {
                    grid: { display: false },
                    ticks: { color: 'var(--text-muted)', font: { size: 11 } }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: {
                        color: 'var(--text-muted)',
                        font: { size: 11 },
                        callback: function(val) { return formatCurrency(val); }
                    }
                }
            } : undefined
        }
    });
}

function renderDashboard() {
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const now = new Date();
    const currentKey = `${now.getFullYear()}-${String(now.getMonth()).padStart(2, '0')}`;

    updateDashboardMonthSelectOptions();

    const selectedKey = elements.dashboardMonthSelect ? elements.dashboardMonthSelect.value || currentKey : currentKey;
    const [yearStr, monthStr] = selectedKey.split('-');
    const currentYear = parseInt(yearStr, 10);
    const currentMonth = parseInt(monthStr, 10);

    if (elements.dashboardMonthLabel) {
        const isCurrent = selectedKey === currentKey;
        elements.dashboardMonthLabel.textContent = `${monthNames[currentMonth]} ${currentYear}${isCurrent ? ' (Mes actual)' : ''}`;
    }

    // Month purchases
    const monthPurchases = (state.purchases || []).filter(p => {
        const raw = p.date || p.createdAt;
        if (!raw) return false;
        const d = new Date(parseExcelDate(raw));
        return !isNaN(d.getTime()) && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    // Month total
    const monthTotal = monthPurchases.reduce((sum, p) => sum + ((parseFloat(p.price) || 0) * (parseInt(p.qty, 10) || 1)), 0);
    if (elements.kpiMonthTotal) elements.kpiMonthTotal.textContent = formatCurrency(monthTotal);

    // Top product (by qty, selected month)
    const prodMap = {};
    monthPurchases.forEach(p => {
        const key = p.product || 'Sin nombre';
        prodMap[key] = (prodMap[key] || 0) + (parseInt(p.qty, 10) || 1);
    });
    const topProduct = Object.entries(prodMap).sort((a, b) => b[1] - a[1])[0];
    if (elements.kpiTopProduct) elements.kpiTopProduct.textContent = topProduct ? topProduct[0] : '—';

    // Top client (by purchase count, selected month)
    const clientMap = {};
    monthPurchases.forEach(p => {
        const matchClient = state.clients.find(c => 
            String(c.id) === String(p.clientId) || (c.name && c.name.toLowerCase() === String(p.clientId).toLowerCase())
        );
        const cKey = matchClient ? matchClient.name : (p.clientName || p.clientId || 'Desconocido');
        clientMap[cKey] = (clientMap[cKey] || 0) + 1;
    });
    const topClientEntry = Object.entries(clientMap).sort((a, b) => b[1] - a[1])[0];
    if (elements.kpiTopClient) {
        elements.kpiTopClient.textContent = topClientEntry ? topClientEntry[0] : '—';
    }

    // Pending count in selected month
    const pendingInMonth = monthPurchases.filter(p => p.pending);
    if (elements.kpiPending) elements.kpiPending.textContent = pendingInMonth.length;

    // Render monthly chart for selected month
    renderDashboardMonthlyChart(selectedKey, dashboardChartMode);

    // Stock alerts
    const lowStock = state.products.filter(p => p.stock <= p.minStock);
    if (elements.dashboardAlerts) {
        if (lowStock.length > 0) {
            elements.dashboardAlerts.style.display = '';
            elements.dashboardAlertsList.innerHTML = lowStock.map(p => `
                <div class="stock-alert-row">
                    <i data-lucide="alert-triangle" style="width:14px;height:14px;color:#f97316;flex-shrink:0;"></i>
                    <span><strong>${escapeHtml(p.name)}</strong> — ${p.stock} unidades (mín: ${p.minStock})</span>
                    <button class="btn-link" onclick="openStockModal()">Actualizar</button>
                </div>
            `).join('');
            lucide.createIcons({ nodes: [elements.dashboardAlertsList] });
        } else {
            elements.dashboardAlerts.style.display = 'none';
        }
    }

    // Recent pending payments (up to 3)
    if (elements.dashboardPendingSection) {
        const pendingAll = state.purchases.filter(p => p.pending);
        if (pendingAll.length > 0) {
            elements.dashboardPendingSection.style.display = '';
            const recent = pendingAll.slice(0, 3);
            elements.dashboardPendingList.innerHTML = recent.map(p => {
                const c = state.clients.find(x => String(x.id) === String(p.clientId) || (x.name && x.name.toLowerCase() === String(p.clientId).toLowerCase()));
                return `<div class="pending-row">
                    <div>
                        <strong>${escapeHtml(p.product)}</strong><br>
                        <small style="color:var(--text-secondary);">${c ? escapeHtml(c.name) : 'Desconocido'} — ${formatDate(p.date)}</small>
                    </div>
                    <span style="color:#f97316;font-weight:600;">${p.price > 0 ? formatCurrency(p.price * p.qty) : 'S/P'}</span>
                </div>`;
            }).join('');
        } else {
            elements.dashboardPendingSection.style.display = 'none';
        }
    }

    lucide.createIcons({ nodes: [elements.dashboardContent] });
}

// ─────────────────────────────────────────────────
// ALERT BADGES
// ─────────────────────────────────────────────────
function updateAlertBadges() {
    const pending = state.purchases.filter(p => p.pending).length;
    const lowStock = state.products.filter(p => p.stock <= p.minStock).length;
    const total = pending + lowStock;

    // Pending badge in dropdown
    if (elements.pendingBadge) {
        elements.pendingBadge.textContent = pending;
        elements.pendingBadge.style.display = pending > 0 ? 'inline-flex' : 'none';
    }
    // Stock badge in dropdown
    if (elements.stockBadge) {
        elements.stockBadge.style.display = lowStock > 0 ? 'inline-flex' : 'none';
    }
    // Overall alert badge on tres puntitos
    if (elements.alertBadge) {
        elements.alertBadge.style.display = total > 0 ? 'block' : 'none';
    }
}

// ─────────────────────────────────────────────────
// GLOBAL SEARCH
// ─────────────────────────────────────────────────
function openSearchModal() {
    if (elements.searchModal) {
        elements.searchModal.classList.add('open');
        elements.globalSearchInput.value = '';
        elements.searchResults.innerHTML = `<div class="search-empty" id="searchEmptyState"><i data-lucide="search" style="width:32px;height:32px;"></i><p>Escribí algo para buscar</p></div>`;
        lucide.createIcons({ nodes: [elements.searchResults] });
        setTimeout(() => elements.globalSearchInput.focus(), 100);
    }
}

function renderGlobalSearch(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
        elements.searchResults.innerHTML = `<div class="search-empty"><i data-lucide="search" style="width:32px;height:32px;"></i><p>Escribí algo para buscar</p></div>`;
        lucide.createIcons({ nodes: [elements.searchResults] });
        return;
    }
    const results = state.purchases.filter(p => {
        const client = state.clients.find(c => c.id === p.clientId);
        return p.product.toLowerCase().includes(q) || (client && client.name.toLowerCase().includes(q));
    });
    if (results.length === 0) {
        elements.searchResults.innerHTML = `<div class="search-empty"><i data-lucide="search-x" style="width:32px;height:32px;"></i><p>Sin resultados para "${escapeHtml(query)}"</p></div>`;
        lucide.createIcons({ nodes: [elements.searchResults] });
        return;
    }
    elements.searchResults.innerHTML = results.slice(0, 30).map(p => {
        const client = state.clients.find(c => c.id === p.clientId);
        const clientName = client ? client.name : 'Desconocido';
        const price = p.price > 0 ? formatCurrency(p.price * p.qty) : 'S/P';
        return `<div class="search-result-item" data-clientid="${p.clientId}">
            <div class="search-result-main">
                <span class="search-result-product">${escapeHtml(p.product)}</span>
                ${p.pending ? '<span class="pending-tag"><i data-lucide="clock" style="width:11px;height:11px;"></i> Pendiente</span>' : ''}
            </div>
            <div class="search-result-meta">
                <span><i data-lucide="user" style="width:12px;height:12px;"></i> ${escapeHtml(clientName)}</span>
                <span><i data-lucide="calendar" style="width:12px;height:12px;"></i> ${formatDate(p.date)}</span>
                <span class="search-result-price">${price}</span>
            </div>
        </div>`;
    }).join('');
    lucide.createIcons({ nodes: [elements.searchResults] });
    // Click result to go to client
    elements.searchResults.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', () => {
            state.activeClientId = item.dataset.clientid;
            elements.searchModal.classList.remove('open');
            renderClients();
            updateUIState();
        });
    });
}

// ─────────────────────────────────────────────────
// PENDING PAYMENTS
// ─────────────────────────────────────────────────
function openPendingModal() {
    if (elements.pendingModal) {
        elements.pendingModal.classList.add('open');
        renderPendingList();
    }
}

function renderPendingList() {
    const pending = state.purchases.filter(p => p.pending);
    if (pending.length === 0) {
        elements.pendingList.innerHTML = `<div class="search-empty"><i data-lucide="check-circle" style="width:32px;height:32px;color:#22c55e;"></i><p>¡Sin cobros pendientes! Todo al día.</p></div>`;
        lucide.createIcons({ nodes: [elements.pendingList] });
        return;
    }
    elements.pendingList.innerHTML = pending.map(p => {
        const client = state.clients.find(c => c.id === p.clientId);
        const clientName = client ? client.name : 'Desconocido';
        const price = p.price > 0 ? formatCurrency(p.price * p.qty) : 'S/P';
        return `<div class="pending-item">
            <div class="pending-item-info">
                <div class="pending-item-product">${escapeHtml(p.product)}</div>
                <div class="pending-item-meta">${escapeHtml(clientName)} — ${formatDate(p.date)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">
                <span class="pending-item-amount">${price}</span>
                <button class="btn-primary" data-id="${p.id}" style="width:auto;padding:8px 14px;font-size:12px;" onclick="markAsPaid('${p.id}')">
                    <i data-lucide="check"></i> Cobrado
                </button>
            </div>
        </div>`;
    }).join('');
    lucide.createIcons({ nodes: [elements.pendingList] });
}

function markAsPaid(purchaseId) {
    const p = state.purchases.find(x => x.id === purchaseId);
    if (p) {
        p.pending = false;
        saveData();
        renderPendingList();
        if (state.activeClientId) renderPurchaseHistory();
        updateAlertBadges();
        if (!elements.welcomePane.style.display || elements.welcomePane.style.display === 'flex') renderDashboard();
        showToast('¡Cobro marcado como recibido!');
    }
}

// ─────────────────────────────────────────────────
// STOCK MANAGEMENT
// ─────────────────────────────────────────────────
function openStockModal() {
    if (elements.stockModal) {
        elements.stockModal.classList.add('open');
        renderStockList();
    }
}

function renderStockList() {
    if (state.products.length === 0) {
        elements.stockList.innerHTML = `<div class="search-empty"><i data-lucide="package" style="width:32px;height:32px;"></i><p>No hay productos en stock aún</p></div>`;
        lucide.createIcons({ nodes: [elements.stockList] });
        return;
    }
    elements.stockList.innerHTML = state.products.map(p => {
        const isLow = p.stock <= p.minStock;
        const safeName = p.name ? escapeHtml(p.name) : 'Sin nombre';
        return `<div class="stock-item ${isLow ? 'stock-low' : ''}">
            <div class="stock-item-info">
                <span class="stock-item-name">${safeName}</span>
                ${isLow ? '<span class="stock-alert-badge"><i data-lucide="alert-triangle" style="width:11px;height:11px;"></i> Stock bajo</span>' : ''}
            </div>
            <div class="stock-item-controls">
                <button class="stock-ctrl-btn" onclick="changeStock('${p.id}', -1)"><i data-lucide="minus"></i></button>
                <span class="stock-qty ${isLow ? 'low' : ''}">${p.stock}</span>
                <button class="stock-ctrl-btn" onclick="changeStock('${p.id}', 1)"><i data-lucide="plus"></i></button>
                <small style="color:var(--text-muted);font-size:11px;">mín: ${p.minStock}</small>
                <button class="delete-purchase-btn" onclick="deleteProduct('${p.id}')" title="Eliminar producto"><i data-lucide="trash-2"></i></button>
            </div>
        </div>`;
    }).join('');
    lucide.createIcons({ nodes: [elements.stockList] });
}

function changeStock(productId, delta) {
    const p = state.products.find(x => x.id === productId);
    if (p) {
        p.stock = Math.max(0, p.stock + delta);
        saveData();
        renderStockList();
        updateAlertBadges();
    }
}

function deleteProduct(productId) {
    if (confirm('¿Eliminar este producto del catálogo?')) {
        state.products = state.products.filter(p => p.id !== productId);
        saveData();
        renderStockList();
        updateAlertBadges();
    }
}

// ─────────────────────────────────────────────────
// PRICE HISTORY
// ─────────────────────────────────────────────────
let priceHistoryChartInstance = null;

function openPriceHistoryModal(productName) {
    if (!elements.priceHistoryModal) return;
    elements.priceHistoryModal.classList.add('open');
    elements.priceHistoryTitle.textContent = `Precios: ${productName}`;
    const history = state.priceHistory[productName] || [];
    elements.priceHistorySubtitle.textContent = `${history.length} registro${history.length !== 1 ? 's' : ''} de precio`;

    // Destroy prev chart
    if (priceHistoryChartInstance) {
        priceHistoryChartInstance.destroy();
        priceHistoryChartInstance = null;
    }

    if (history.length < 2) {
        elements.priceHistoryChart.style.display = 'none';
        elements.priceHistoryChartEmpty.style.display = 'flex';
    } else {
        elements.priceHistoryChart.style.display = 'block';
        elements.priceHistoryChartEmpty.style.display = 'none';
        const sorted = [...history].sort((a, b) => new Date(a.date) - new Date(b.date));
        priceHistoryChartInstance = new Chart(elements.priceHistoryChart, {
            type: 'line',
            data: {
                labels: sorted.map(h => {
                    const d = new Date(h.date);
                    return `${d.getDate()}/${d.getMonth() + 1}`;
                }),
                datasets: [{
                    label: 'Precio',
                    data: sorted.map(h => h.price),
                    borderColor: '#06b6d4',
                    backgroundColor: 'rgba(6,182,212,0.1)',
                    borderWidth: 2,
                    tension: 0.3,
                    fill: true,
                    pointBackgroundColor: '#06b6d4',
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false }, ticks: { color: 'var(--text-secondary)' } },
                    y: { beginAtZero: false, ticks: { color: 'var(--text-secondary)', callback: v => state.currency + v } }
                }
            }
        });
    }

    // List
    const sorted = [...history].sort((a, b) => new Date(b.date) - new Date(a.date));
    elements.priceHistoryList.innerHTML = sorted.map((h, i) => {
        const prev = sorted[i + 1];
        let diff = '';
        if (prev) {
            const delta = h.price - prev.price;
            const sign = delta >= 0 ? '+' : '';
            const color = delta > 0 ? '#f43f5e' : (delta < 0 ? '#22c55e' : 'var(--text-muted)');
            diff = `<span style="font-size:11px;color:${color};font-weight:600;">${sign}${formatCurrency(Math.abs(delta))}</span>`;
        }
        return `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-radius:10px;border:1px solid var(--border-color);margin-bottom:8px;font-size:13px;">
            <span style="color:var(--text-secondary);">${formatDate(h.date)}</span>
            <div style="display:flex;align-items:center;gap:10px;">
                ${diff}
                <strong style="color:var(--accent-color);font-size:15px;">${formatCurrency(h.price)}</strong>
            </div>
        </div>`;
    }).join('');

    lucide.createIcons({ nodes: [elements.priceHistoryChartEmpty] });
}

// ─────────────────────────────────────────────────
// CHART RENDERING — renderChart(filter)
// filter: 'clientes' | 'productos' | 'ingresos'
// ─────────────────────────────────────────────────

const CHART_COLORS = [
    '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316',
    '#eab308', '#22c55e', '#10b981', '#06b6d4', '#3b82f6',
    '#a855f7', '#14b8a6', '#84cc16', '#f59e0b', '#ef4444'
];

let salesChartInstance = null;

function updateChartMonthSelectOptions() {
    if (!elements.chartMonthSelect) return;
    const currentVal = elements.chartMonthSelect.value;
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

    const now = new Date();
    const currentKey = `${now.getFullYear()}-${String(now.getMonth()).padStart(2, '0')}`;

    // Collect all unique year-month from state.purchases
    const monthKeys = new Set();
    monthKeys.add(currentKey);

    (state.purchases || []).forEach(p => {
        if (!p.date) return;
        const d = new Date(p.date);
        if (!isNaN(d.getTime())) {
            const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`;
            monthKeys.add(key);
        }
    });

    // Sort descending (most recent first)
    const sortedKeys = Array.from(monthKeys).sort().reverse();

    let optionsHtml = '';
    sortedKeys.forEach(key => {
        const [yearStr, monthStr] = key.split('-');
        const year = parseInt(yearStr, 10);
        const month = parseInt(monthStr, 10);
        const isCurrent = key === currentKey;
        const label = `${monthNames[month]} ${year}${isCurrent ? ' (Mes actual)' : ''}`;
        optionsHtml += `<option value="${key}">${label}</option>`;
    });

    optionsHtml += `<option value="all">Histórico completo</option>`;

    elements.chartMonthSelect.innerHTML = optionsHtml;

    // Restore previous selection if valid, otherwise select current month
    if (currentVal && Array.from(elements.chartMonthSelect.options).some(o => o.value === currentVal)) {
        elements.chartMonthSelect.value = currentVal;
    } else {
        elements.chartMonthSelect.value = currentKey;
    }
}

function renderChart(filter) {
    const canvas = document.getElementById('salesChart');
    const legendEl = elements.chartLegend;
    const emptyEl = elements.chartEmpty;

    if (!canvas) return;

    // Filter purchases by selected month
    let filteredPurchases = state.purchases || [];
    const selectedMonth = elements.chartMonthSelect ? elements.chartMonthSelect.value : 'all';

    if (selectedMonth && selectedMonth !== 'all') {
        const [yearStr, monthStr] = selectedMonth.split('-');
        const targetYear = parseInt(yearStr, 10);
        const targetMonth = parseInt(monthStr, 10);
        filteredPurchases = filteredPurchases.filter(p => {
            const d = new Date(p.date);
            return !isNaN(d.getTime()) && d.getFullYear() === targetYear && d.getMonth() === targetMonth;
        });
    }

    // Update mini stat cards in charts pane
    const totalRevenue = filteredPurchases.reduce((sum, p) => sum + (p.price * p.qty), 0);
    const activeClientsSet = new Set(filteredPurchases.map(p => p.clientId));
    const totalPurchasesCount = filteredPurchases.length;

    if (elements.chartStatTotalRevenue) {
        elements.chartStatTotalRevenue.textContent = formatCurrency(totalRevenue);
    }
    if (elements.chartStatActiveClients) {
        elements.chartStatActiveClients.textContent = activeClientsSet.size;
    }
    if (elements.chartStatTotalPurchases) {
        elements.chartStatTotalPurchases.textContent = totalPurchasesCount;
    }

    // Build dataset based on filter
    let labels = [];
    let values = [];

    if (filter === 'clientes') {
        // Total purchases count per client
        state.clients.forEach(c => {
            const matchKeys = new Set([String(c.id).toLowerCase(), String(c.name).toLowerCase()]);
            const count = filteredPurchases.filter(p => {
                if (!p) return false;
                const pId = p.clientId ? String(p.clientId).toLowerCase() : '';
                const pName = p.clientName ? String(p.clientName).toLowerCase() : '';
                const pClient = p.client ? String(p.client).toLowerCase() : '';
                return matchKeys.has(pId) || matchKeys.has(pName) || matchKeys.has(pClient);
            }).length;
            if (count > 0) {
                labels.push(c.name);
                values.push(count);
            }
        });
    } else if (filter === 'productos') {
        // Quantity sold per product name
        const map = {};
        filteredPurchases.forEach(p => {
            const key = p.product || 'Sin nombre';
            map[key] = (map[key] || 0) + (parseInt(p.qty, 10) || 1);
        });
        const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 15);
        labels = sorted.map(e => e[0]);
        values = sorted.map(e => e[1]);
    } else if (filter === 'ingresos') {
        // Revenue per client
        state.clients.forEach(c => {
            const matchKeys = new Set([String(c.id).toLowerCase(), String(c.name).toLowerCase()]);
            const revenue = filteredPurchases
                .filter(p => {
                    if (!p) return false;
                    const pId = p.clientId ? String(p.clientId).toLowerCase() : '';
                    const pName = p.clientName ? String(p.clientName).toLowerCase() : '';
                    const pClient = p.client ? String(p.client).toLowerCase() : '';
                    return matchKeys.has(pId) || matchKeys.has(pName) || matchKeys.has(pClient);
                })
                .reduce((sum, p) => sum + ((parseFloat(p.price) || 0) * (parseInt(p.qty, 10) || 1)), 0);
            if (revenue > 0) {
                labels.push(c.name);
                values.push(parseFloat(revenue.toFixed(2)));
            }
        });
    }

    const hasData = labels.length > 0 && values.some(v => v > 0);

    // Show/hide empty state
    emptyEl.style.display = hasData ? 'none' : 'flex';
    canvas.style.display = hasData ? 'block' : 'none';

    // Destroy previous chart instance
    if (salesChartInstance) {
        salesChartInstance.destroy();
        salesChartInstance = null;
    }

    if (!hasData) {
        legendEl.innerHTML = '<div class="chart-legend-title">Sin datos para este período</div>';
        lucide.createIcons({ nodes: [emptyEl, elements.chartsPane] });
        return;
    }

    // Assign custom colors or fall back to default palette
    const colors = labels.map((label, i) => {
        if (!state.customColors[label]) {
            state.customColors[label] = CHART_COLORS[i % CHART_COLORS.length];
        }
        return state.customColors[label];
    });
    localStorage.setItem('salesflow-custom-colors', JSON.stringify(state.customColors));

    salesChartInstance = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{
                data: values,
                backgroundColor: colors,
                borderColor: 'transparent',
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            cutout: '65%',
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            const val = ctx.parsed;
                            const suffix = filter === 'ingresos' ? ` (${formatCurrency(val)})` : ` (${val})`;
                            return `${ctx.label}${suffix}`;
                        }
                    }
                }
            },
            animation: { animateRotate: true, duration: 600 }
        }
    });

    // Render custom legend with color pickers
    const total = values.reduce((a, b) => a + b, 0);
    const filterLabel = filter === 'ingresos' ? 'Ingresos ($)' : filter === 'productos' ? 'Unidades' : 'Compras';

    legendEl.innerHTML = `<div class="chart-legend-title">${filterLabel}</div>` +
        labels.map((label, i) => {
            const pct = total > 0 ? ((values[i] / total) * 100).toFixed(1) : 0;
            const display = filter === 'ingresos' ? formatCurrency(values[i]) : values[i];
            const color = colors[i];
            return `
                <div class="legend-item" style="display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <input type="color" class="legend-color-picker" data-label="${escapeHtml(label)}" value="${color}" title="Haz clic para cambiar el color" style="border: none; background: none; width: 18px; height: 18px; cursor: pointer; padding: 0; border-radius: 50%; overflow: hidden; flex-shrink: 0;">
                        <span class="legend-label" style="font-size: 13px; color: var(--text-secondary); text-align: left;">${escapeHtml(label)}</span>
                    </div>
                    <span class="legend-value" style="font-size: 13px; font-weight: 600; color: var(--text-primary); flex-shrink: 0;">${display} <small style="color:var(--text-muted)">(${pct}%)</small></span>
                </div>`;
        }).join('');

    // Attach real-time color picker update listeners
    legendEl.querySelectorAll('.legend-color-picker').forEach((picker, index) => {
        picker.addEventListener('input', (e) => {
            const newColor = e.target.value;
            const label = e.target.dataset.label;

            // Update state & localStorage
            state.customColors[label] = newColor;
            localStorage.setItem('salesflow-custom-colors', JSON.stringify(state.customColors));

            // Update chart dynamically
            if (salesChartInstance) {
                salesChartInstance.data.datasets[0].backgroundColor[index] = newColor;
                salesChartInstance.update();
            }
        });

        picker.addEventListener('change', () => {
            syncCloudData();
        });
    });

    lucide.createIcons({ nodes: [elements.chartsPane] });
}

// ─────────────────────────────────────────────────
// CURRENT CLIENT CHART LOGIC
// ─────────────────────────────────────────────────

let currentClientChartInstance = null;
let currentClientChartMode = 'products';

// ─────────────────────────────────────────────────
// CLIENT FULL HISTORY MODAL (HISTORIAL A FONDO)
// ─────────────────────────────────────────────────

let clientHistoryScope = 'client'; // 'client' | 'all'
let clientHistorySearch = '';
let clientHistorySort = 'added_desc';
let clientHistorySource = 'all';

function getPurchaseAddedDate(p) {
    if (!p) return new Date();
    if (p.createdAt) {
        const d = new Date(p.createdAt);
        if (!isNaN(d.getTime())) return d;
    }
    // Check if ID has a timestamp (e.g. p_1728570000000 or p_import_1728570000000_1)
    if (p.id) {
        const match = p.id.match(/\d{10,13}/);
        if (match) {
            const ts = parseInt(match[0], 10);
            if (!isNaN(ts) && ts > 1500000000000 && ts < 2500000000000) {
                return new Date(ts);
            }
        }
    }
    // Check batch date from importHistory
    if (p.batchId && state.importHistory && Array.isArray(state.importHistory)) {
        const batch = state.importHistory.find(b => b.batchId === p.batchId);
        if (batch && batch.date) {
            const d = new Date(batch.date);
            if (!isNaN(d.getTime())) return d;
        }
    }
    // Fallback to purchase date
    if (p.date) {
        const d = new Date(p.date);
        if (!isNaN(d.getTime())) return d;
    }
    return new Date();
}

function formatFullDateTime(dateVal) {
    if (!dateVal) return 'Sin fecha';
    const d = (dateVal instanceof Date) ? dateVal : new Date(dateVal);
    if (isNaN(d.getTime())) return 'Sin fecha';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} a las ${hours}:${mins} hs`;
}

function openClientHistoryModal(preferredScope = 'client') {
    const hasClient = Boolean(state.activeClientId);
    if (!hasClient && preferredScope === 'client') {
        clientHistoryScope = 'all';
    } else {
        clientHistoryScope = preferredScope;
    }

    if (elements.clientHistoryScopeClient) {
        if (hasClient) {
            elements.clientHistoryScopeClient.style.display = 'inline-flex';
            const client = state.clients.find(c => c.id === state.activeClientId);
            if (elements.clientHistoryScopeClientLabel) {
                elements.clientHistoryScopeClientLabel.textContent = client ? client.name : 'Cliente Actual';
            }
        } else {
            elements.clientHistoryScopeClient.style.display = 'none';
            clientHistoryScope = 'all';
        }
        elements.clientHistoryScopeClient.classList.toggle('active', clientHistoryScope === 'client');
    }

    if (elements.clientHistoryScopeAll) {
        elements.clientHistoryScopeAll.classList.toggle('active', clientHistoryScope === 'all');
    }

    if (elements.clientHistorySearchInput) elements.clientHistorySearchInput.value = clientHistorySearch = '';
    if (elements.clientHistorySortSelect) elements.clientHistorySortSelect.value = clientHistorySort = 'added_desc';
    if (elements.clientHistorySourceFilter) elements.clientHistorySourceFilter.value = clientHistorySource = 'all';

    if (elements.clientHistoryModal) {
        elements.clientHistoryModal.classList.add('open');
        renderClientHistory();
    }
}

function renderClientHistory() {
    const body = elements.clientHistoryBody;
    if (!body) return;

    const activeClient = state.activeClientId ? state.clients.find(c => c.id === state.activeClientId) : null;
    const isClientScope = (clientHistoryScope === 'client') && Boolean(activeClient);

    // Title & Subtitle
    if (elements.clientHistoryTitle) {
        elements.clientHistoryTitle.textContent = isClientScope
            ? `Historial a Fondo: ${activeClient.name}`
            : 'Historial a Fondo de Todas las Ventas';
    }
    if (elements.clientHistorySubtitle) {
        elements.clientHistorySubtitle.textContent = isClientScope
            ? 'Detalle de compras y fecha exacta en que se sumó cada producto'
            : 'Todas las compras registradas en el sistema con fecha y hora de carga';
    }

    // Filter purchases by scope
    let list = isClientScope
        ? state.purchases.filter(p => p.clientId === activeClient.id)
        : [...state.purchases];

    // Filter by search query
    if (clientHistorySearch) {
        const q = clientHistorySearch.toLowerCase();
        list = list.filter(p => (p.product && p.product.toLowerCase().includes(q)));
    }

    // Filter by source
    if (clientHistorySource === 'excel') {
        list = list.filter(p => p.batchId || p.source === 'excel' || (p.id && p.id.startsWith('p_import_')));
    } else if (clientHistorySource === 'manual') {
        list = list.filter(p => !p.batchId && p.source !== 'excel' && !(p.id && p.id.startsWith('p_import_')));
    }

    // Stats calculation
    const totalSpent = list.reduce((s, p) => s + (p.price * p.qty), 0);
    const totalUnits = list.reduce((s, p) => s + (p.qty || 1), 0);
    if (elements.clientHistoryStatsTotal) elements.clientHistoryStatsTotal.textContent = formatCurrency(totalSpent);
    if (elements.clientHistoryStatsCount) elements.clientHistoryStatsCount.textContent = list.length;
    if (elements.clientHistoryStatsUnits) elements.clientHistoryStatsUnits.textContent = totalUnits;

    // Sorting
    list.sort((a, b) => {
        if (clientHistorySort === 'added_desc') {
            return getPurchaseAddedDate(b) - getPurchaseAddedDate(a);
        } else if (clientHistorySort === 'added_asc') {
            return getPurchaseAddedDate(a) - getPurchaseAddedDate(b);
        } else if (clientHistorySort === 'date_desc') {
            return new Date(b.date || 0) - new Date(a.date || 0);
        } else if (clientHistorySort === 'date_asc') {
            return new Date(a.date || 0) - new Date(b.date || 0);
        } else if (clientHistorySort === 'price_desc') {
            return (b.price * b.qty) - (a.price * a.qty);
        }
        return 0;
    });

    if (list.length === 0) {
        body.innerHTML = `<div class="search-empty" style="padding:40px 20px; text-align:center;">
            <i data-lucide="scroll-text" style="width:36px;height:36px;margin-bottom:8px;color:var(--text-muted);"></i>
            <p style="font-size:14px;color:var(--text-secondary);margin:0;">No se encontraron registros de compra con los filtros seleccionados</p>
        </div>`;
        lucide.createIcons({ nodes: [body] });
        return;
    }

    const clientMap = new Map((state.clients || []).map(c => [c.id, c.name]));

    body.innerHTML = list.map(p => {
        const addedDate = getPurchaseAddedDate(p);
        const addedFormatted = formatFullDateTime(addedDate);
        const purchaseDateStr = formatDate(p.date);
        const isExcel = Boolean(p.batchId || p.source === 'excel' || (p.id && p.id.startsWith('p_import_')));
        const clientName = clientMap.get(p.clientId) || 'Cliente no asignado';
        const formattedTotal = p.price > 0 ? formatCurrency(p.price * p.qty) : 'S/P';
        const formattedUnitPrice = p.price > 0 ? formatCurrency(p.price) : 'S/P';

        const clientBadge = (!isClientScope)
            ? `<span style="font-size:11px; background:rgba(255,255,255,0.06); padding:2px 8px; border-radius:6px; color:var(--text-secondary); display:inline-flex; align-items:center; gap:4px;"><i data-lucide="user" style="width:11px;height:11px;"></i> ${escapeHtml(clientName)}</span>`
            : '';

        const sourceBadge = isExcel
            ? `<span style="font-size:10px; background:rgba(16,185,129,0.12); color:#10b981; border:1px solid rgba(16,185,129,0.25); border-radius:5px; padding:2px 6px; font-weight:600; display:inline-flex; align-items:center; gap:3px;"><i data-lucide="file-spreadsheet" style="width:10px;height:10px;"></i> Excel</span>`
            : `<span style="font-size:10px; background:rgba(59,130,246,0.12); color:#60a5fa; border:1px solid rgba(59,130,246,0.25); border-radius:5px; padding:2px 6px; font-weight:600; display:inline-flex; align-items:center; gap:3px;"><i data-lucide="edit-3" style="width:10px;height:10px;"></i> Manual</span>`;

        const statusBadge = p.pending
            ? `<span class="pending-tag" style="font-size:10px; padding:2px 6px;"><i data-lucide="clock" style="width:10px;height:10px;"></i> Pendiente</span>`
            : `<span style="font-size:10px; background:rgba(34,197,94,0.12); color:#22c55e; border:1px solid rgba(34,197,94,0.25); border-radius:5px; padding:2px 6px; font-weight:600; display:inline-flex; align-items:center; gap:3px;"><i data-lucide="check" style="width:10px;height:10px;"></i> Cobrado</span>`;

        return `
            <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:12px; padding:12px 14px; margin-bottom:10px; display:flex; flex-direction:column; gap:8px; transition:border-color 0.2s;">
                <!-- Header: Producto, badges y precio total -->
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
                    <div style="display:flex; flex-direction:column; gap:4px; flex:1; min-width:200px;">
                        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                            <span style="font-size:15px; font-weight:700; color:var(--text-primary);">${escapeHtml(p.product)}</span>
                            ${statusBadge}
                            ${sourceBadge}
                            ${clientBadge}
                        </div>
                        <div style="font-size:12px; color:var(--text-secondary);">
                            <strong>${p.qty}</strong> unidad${p.qty !== 1 ? 'es' : ''} ${p.price > 0 ? `· ${formattedUnitPrice} c/u` : ''}
                        </div>
                    </div>
                    <div style="text-align:right; flex-shrink:0;">
                        <div style="font-size:16px; font-weight:800; color:var(--accent-color);">${formattedTotal}</div>
                    </div>
                </div>

                <!-- Footer de fechas: Cuándo se sumó y fecha de compra -->
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; padding-top:8px; border-top:1px dashed var(--border-color);">
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <!-- FECHA EXACTA DE CUÁNDO SE SUMÓ AL SISTEMA -->
                        <span style="background:rgba(124,58,237,0.12); color:#c4b5fd; border:1px solid rgba(124,58,237,0.25); border-radius:6px; padding:3px 8px; font-size:11px; font-weight:600; display:inline-flex; align-items:center; gap:5px;" title="Fecha y hora exacta en que se sumó o cargó al sistema">
                            <i data-lucide="clock" style="width:12px;height:12px;color:#a78bfa;"></i>
                            <span>Sumado: <strong>${addedFormatted}</strong></span>
                        </span>

                        <!-- FECHA DE LA VENTA / FACTURA -->
                        <span style="background:rgba(59,130,246,0.12); color:#60a5fa; border:1px solid rgba(59,130,246,0.25); border-radius:6px; padding:3px 8px; font-size:11px; font-weight:600; display:inline-flex; align-items:center; gap:5px;" title="Fecha asignada a la venta / compra">
                            <i data-lucide="calendar" style="width:12px;height:12px;color:#3b82f6;"></i>
                            <span>Fecha venta: <strong>${purchaseDateStr}</strong></span>
                        </span>
                    </div>

                    <!-- Acciones rápidas -->
                    <div style="display:flex; align-items:center; gap:4px;">
                        ${p.pending ? `<button class="deep-history-pay-btn" data-id="${p.id}" title="Marcar como cobrado" style="border:none; background:rgba(34,197,94,0.15); color:#22c55e; cursor:pointer; border-radius:6px; padding:4px 8px; font-size:11px; font-weight:600; display:inline-flex; align-items:center; gap:4px;"><i data-lucide="check" style="width:11px;height:11px;"></i> Cobrar</button>` : ''}
                        <button class="deep-history-delete-btn" data-id="${p.id}" title="Eliminar registro" style="border:none; background:rgba(239,68,68,0.12); color:#ef4444; cursor:pointer; border-radius:6px; padding:4px 8px; font-size:11px; font-weight:600; display:inline-flex; align-items:center; gap:4px;"><i data-lucide="trash-2" style="width:11px;height:11px;"></i></button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    lucide.createIcons({ nodes: [body] });

    // Attach actions in modal
    body.querySelectorAll('.deep-history-pay-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.dataset.id;
            const p = state.purchases.find(item => item.id === id);
            if (p) {
                p.pending = false;
                saveData();
                renderClientHistory();
                renderPurchaseHistory();
                updateAlertBadges();
                showToast('Marcado como cobrado');
            }
        });
    });

    body.querySelectorAll('.deep-history-delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.dataset.id;
            if (confirm('¿Eliminar este registro del historial?')) {
                state.purchases = state.purchases.filter(p => p.id !== id);
                saveData();
                renderClientHistory();
                renderPurchaseHistory();
                renderClients();
                updateAlertBadges();
                showToast('Registro eliminado');
            }
        });
    });
}


function openCurrentClientChart(mode = 'products') {
    if (!state.activeClientId) {
        showToast('Selecciona un cliente para ver su gráfico');
        return;
    }

    const client = state.clients.find(c => c.id === state.activeClientId);
    if (!client) {
        showToast('Cliente no encontrado');
        return;
    }

    currentClientChartMode = mode;
    if (elements.clientChartTabProducts) elements.clientChartTabProducts.classList.toggle('active', mode === 'products');
    if (elements.clientChartTabTimeline) elements.clientChartTabTimeline.classList.toggle('active', mode === 'timeline');

    if (elements.clientChartModal) {
        elements.clientChartModal.classList.add('open');
    }
    renderCurrentClientChart(currentClientChartMode);
    lucide.createIcons();
}

function renderCurrentClientChart(mode = 'products') {
    if (!state.activeClientId) return;
    const client = state.clients.find(c => c.id === state.activeClientId);
    if (!client) return;

    const purchases = state.purchases.filter(p => p.clientId === client.id);

    // Update client details in header
    if (elements.clientChartModalTitle) {
        elements.clientChartModalTitle.textContent = `Gráfico de ${client.name}`;
    }
    if (elements.clientChartModalSubtitle) {
        elements.clientChartModalSubtitle.textContent = client.phone && client.phone !== 'Sin teléfono'
            ? `Tel: ${client.phone}`
            : 'Análisis de compras y consumo';
    }

    // Summary calculations
    const totalSpent = purchases.reduce((sum, p) => sum + (p.price * p.qty), 0);
    const purchasesCount = purchases.length;
    const itemsCount = purchases.reduce((sum, p) => sum + p.qty, 0);

    if (elements.clientChartTotalSpent) elements.clientChartTotalSpent.textContent = formatCurrency(totalSpent);
    if (elements.clientChartPurchasesCount) elements.clientChartPurchasesCount.textContent = purchasesCount;
    if (elements.clientChartItemsCount) elements.clientChartItemsCount.textContent = itemsCount;

    const canvas = elements.currentClientChartCanvas;
    const emptyEl = elements.currentClientChartEmpty;
    const legendEl = elements.currentClientChartLegend;

    if (!canvas || !emptyEl || !legendEl) return;

    if (purchasesCount === 0) {
        emptyEl.style.display = 'flex';
        canvas.style.display = 'none';
        legendEl.innerHTML = '';
        if (currentClientChartInstance) {
            currentClientChartInstance.destroy();
            currentClientChartInstance = null;
        }
        lucide.createIcons({ nodes: [emptyEl] });
        return;
    }

    emptyEl.style.display = 'none';
    canvas.style.display = 'block';

    if (currentClientChartInstance) {
        currentClientChartInstance.destroy();
        currentClientChartInstance = null;
    }

    if (mode === 'products') {
        // Group by product name
        const prodMap = {};
        purchases.forEach(p => {
            const name = p.product || 'Sin nombre';
            if (!prodMap[name]) {
                prodMap[name] = { name, qty: 0, spent: 0 };
            }
            prodMap[name].qty += p.qty;
            prodMap[name].spent += (p.price * p.qty);
        });

        const sorted = Object.values(prodMap).sort((a, b) => b.qty - a.qty);
        const labels = sorted.map(p => p.name);
        const values = sorted.map(p => p.qty);

        const colors = labels.map((label, i) => {
            if (!state.customColors[label]) {
                state.customColors[label] = CHART_COLORS[i % CHART_COLORS.length];
            }
            return state.customColors[label];
        });

        currentClientChartInstance = new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels,
                datasets: [{
                    data: values,
                    backgroundColor: colors,
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '62%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => {
                                const p = sorted[ctx.dataIndex];
                                const spentText = p.spent > 0 ? ` - ${formatCurrency(p.spent)}` : '';
                                return ` ${p.name}: ${p.qty} un.${spentText}`;
                            }
                        }
                    }
                },
                animation: { animateRotate: true, duration: 500 }
            }
        });

        // Render product breakdown list
        legendEl.innerHTML = sorted.map((item, i) => {
            const pct = itemsCount > 0 ? ((item.qty / itemsCount) * 100).toFixed(1) : 0;
            const spentText = item.spent > 0 ? formatCurrency(item.spent) : 'S/P';
            const color = colors[i];
            return `
                <div style="display: flex; align-items: center; justify-content: space-between; font-size: 13px; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-color);">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span style="width: 12px; height: 12px; border-radius: 50%; background: ${color}; flex-shrink: 0;"></span>
                        <strong style="color: var(--text-primary); font-weight: 500;">${escapeHtml(item.name)}</strong>
                    </div>
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <span style="color: var(--text-secondary);">${item.qty} un. <small style="color: var(--text-muted)">(${pct}%)</small></span>
                        <strong style="color: var(--accent-color);">${spentText}</strong>
                    </div>
                </div>
            `;
        }).join('');

    } else if (mode === 'timeline') {
        // Group by Date (YYYY-MM-DD)
        const dateMap = {};
        const sortedPurchases = [...purchases].sort((a, b) => new Date(a.date) - new Date(b.date));
        sortedPurchases.forEach(p => {
            const dateKey = p.date.substring(0, 10);
            if (!dateMap[dateKey]) {
                dateMap[dateKey] = { date: dateKey, spent: 0, items: 0 };
            }
            dateMap[dateKey].spent += (p.price * p.qty);
            dateMap[dateKey].items += p.qty;
        });

        const timelineData = Object.values(dateMap);
        const labels = timelineData.map(d => {
            const parts = d.date.split('-');
            return parts.length === 3 ? `${parts[2]}/${parts[1]}` : d.date;
        });
        const values = timelineData.map(d => parseFloat(d.spent.toFixed(2)));

        currentClientChartInstance = new Chart(canvas, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Gasto total ($)',
                    data: values,
                    backgroundColor: 'rgba(99, 102, 241, 0.85)',
                    borderRadius: 8,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => ` Total: ${formatCurrency(ctx.parsed.y)}`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: 'var(--text-secondary)' }
                    },
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255,255,255,0.06)' },
                        ticks: {
                            color: 'var(--text-secondary)',
                            callback: (val) => state.currency + val
                        }
                    }
                }
            }
        });

        legendEl.innerHTML = `
            <div style="font-size: 12px; color: var(--text-secondary); text-align: center; padding: 6px;">
                Historial de gasto en orden cronológico por fecha de compra.
            </div>
        `;
    }
}
