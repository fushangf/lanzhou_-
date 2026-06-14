(() => {
  const STORAGE_KEYS = {
    features: 'lanzhou_spatial_features_rbac_v1',
    accounts: 'lanzhou_spatial_accounts_rbac_v1',
    session: 'lanzhou_spatial_session_rbac_v1',
    uiTheme: 'lanzhou_spatial_ui_theme_v2',
    baseMap: 'lanzhou_spatial_base_map_v2'
  };

  const UI_THEMES = {
    brown: {
      label: '棕色主题',
      bodyBgStart: '#C19A6B',
      bodyBgEnd: '#8B5A2B',
      shellBg: 'rgba(255,248,235,.97)',
      headerText: '#fff8e7',
      primary: '#8B5A2B',
      secondary: '#A0522D',
      light: '#FFF8F0',
      gold: '#DAA520',
      dark: '#6B4226',
      muted: '#8d6e63',
      text: '#4e342e',
      panelBg: '#FFF8F0',
      statusBg: '#fff8f0',
      toolbarBg: 'rgba(255,248,235,.78)',
      legendBg: 'rgba(255,248,235,.95)',
      border: '#e4ccb3',
      mapBorder: '#d8b88e',
      tableHeadBg: '#f4e7d8',
      inputBg: '#fffdfa',
      inputBorder: '#d9c0a7',
      note: '#8d6e63',
      readonlyBg: '#fff3cd',
      readonlyText: '#7a5b00',
      toastInfo: '#8B5A2B',
      riverColor: '#1E88E5',
      landmarkColor: '#D4AF37',
      featureFallback: '#CD853F',
      mockMapBg: 'linear-gradient(135deg,#f0dfc8 0%,#e6c8a0 100%)'
    },
    green: {
      label: '绿色主题',
      bodyBgStart: '#A5D6A7',
      bodyBgEnd: '#2E7D32',
      shellBg: 'rgba(244,251,239,.97)',
      headerText: '#f4fff4',
      primary: '#2E7D32',
      secondary: '#4CAF50',
      light: '#F4FBEF',
      gold: '#9CCC65',
      dark: '#1B5E20',
      muted: '#5f7d61',
      text: '#233126',
      panelBg: '#F4FBEF',
      statusBg: '#eef8ea',
      toolbarBg: 'rgba(244,251,239,.82)',
      legendBg: 'rgba(244,251,239,.95)',
      border: '#bfd9bc',
      mapBorder: '#9bc78d',
      tableHeadBg: '#e1f0de',
      inputBg: '#fcfffb',
      inputBorder: '#b8d2b4',
      note: '#5f7d61',
      readonlyBg: '#e8f5e9',
      readonlyText: '#2e6b34',
      toastInfo: '#2E7D32',
      riverColor: '#2E7D32',
      landmarkColor: '#66BB6A',
      featureFallback: '#43A047',
      mockMapBg: 'linear-gradient(135deg,#dbeed0 0%,#f4fbef 100%)'
    },
    monochrome: {
      label: '黑白主题',
      bodyBgStart: '#d9d9d9',
      bodyBgEnd: '#2f2f2f',
      shellBg: 'rgba(248,248,248,.97)',
      headerText: '#f5f5f5',
      primary: '#2B2B2B',
      secondary: '#5B5B5B',
      light: '#F5F5F5',
      gold: '#8E8E8E',
      dark: '#111111',
      muted: '#666666',
      text: '#222222',
      panelBg: '#F5F5F5',
      statusBg: '#efefef',
      toolbarBg: 'rgba(250,250,250,.86)',
      legendBg: 'rgba(248,248,248,.96)',
      border: '#c9c9c9',
      mapBorder: '#999999',
      tableHeadBg: '#e3e3e3',
      inputBg: '#ffffff',
      inputBorder: '#bdbdbd',
      note: '#666666',
      readonlyBg: '#ececec',
      readonlyText: '#444444',
      toastInfo: '#333333',
      riverColor: '#111111',
      landmarkColor: '#F5F5F5',
      featureFallback: '#212121',
      mockMapBg: 'linear-gradient(135deg,#f6f6f6 0%,#cfcfcf 100%)'
    }
  };

  const BASE_MAPS = {
    street: {
      label: '街道地图',
      tileUrl: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
      tileClass: ''
    },
    imagery: {
      label: '遥感影像',
      tileUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri',
      maxZoom: 18,
      tileClass: ''
    },
    topo: {
      label: '地形地图',
      tileUrl: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenTopoMap contributors',
      maxZoom: 17,
      tileClass: ''
    },
    light: {
      label: '浅色底图',
      tileUrl: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 20,
      tileClass: ''
    }
  };

  const DEFAULT_UI_THEME = 'brown';
  const DEFAULT_BASE_MAP = 'street';

  const DEFAULT_FEATURES = [
    { id: 1, name: '中山桥', description: '黄河第一桥，兰州标志性景观', type: 'POINT', featureType: 'POINT', tableName: 'point_features', geometry: 'POINT(103.816 36.064)', color: '#E53935', createdTime: '2026-06-05T00:00:00.000Z' },
    { id: 2, name: '黄河风情线', description: '沿黄河城市景观带', type: 'LINE', featureType: 'LINE', tableName: 'line_features', geometry: 'LINESTRING(103.750 36.070,103.800 36.060,103.850 36.055)', color: '#1E88E5', createdTime: '2026-06-05T00:00:00.000Z' },
    { id: 3, name: '东方红广场', description: '兰州市中心重要广场', type: 'POINT', featureType: 'POINT', tableName: 'point_features', geometry: 'POINT(103.842 36.055)', color: '#CD853F', createdTime: '2026-06-05T00:00:00.000Z' },
    { id: 4, name: '白塔山景区范围', description: '示意面数据', type: 'POLYGON', featureType: 'POLYGON', tableName: 'polygon_features', geometry: 'POLYGON((103.808 36.068,103.821 36.068,103.821 36.076,103.808 36.076,103.808 36.068))', color: '#8BC34A', createdTime: '2026-06-05T00:00:00.000Z' }
  ];

  const DEFAULT_ACCOUNTS = [
    { id: 1, username: 'supervisor', password: '123456', role: 'supervisor', status: 'active', phone: '', email: 'supervisor@local.demo', displayName: '系统主管', createdTime: '2026-06-05T00:00:00.000Z' },
    { id: 2, username: 'admin', password: '123456', role: 'admin', status: 'active', phone: '', email: 'admin@local.demo', displayName: '系统管理员', createdTime: '2026-06-05T00:00:00.000Z' },
    { id: 3, username: 'user01', password: '123456', role: 'user', status: 'active', phone: '13800138001', email: '', displayName: '普通用户01', createdTime: '2026-06-05T00:00:00.000Z' },
    { id: 4, username: 'user02', password: '123456', role: 'user', status: 'active', phone: '13800138002', email: '', displayName: '普通用户02', createdTime: '2026-06-05T00:00:00.000Z' }
  ];

  const LANDMARKS = [
    { name: '中山桥', desc: '黄河第一桥', coords: [36.064, 103.816], icon: '🌉' },
    { name: '白塔山', desc: '俯瞰黄河', coords: [36.070, 103.815], icon: '⛰️' },
    { name: '五泉山', desc: '兰州名胜', coords: [36.045, 103.828], icon: '⛰️' },
    { name: '黄河母亲', desc: '黄河主题雕塑', coords: [36.062, 103.804], icon: '🗿' },
    { name: '兰州西站', desc: '高铁枢纽', coords: [36.070, 103.756], icon: '🚉' },
    { name: '中川机场', desc: '国际机场', coords: [36.515, 103.620], icon: '✈️' },
    { name: '兰州大学', desc: '985高校', coords: [36.052, 103.856], icon: '🎓' }
  ];

  const state = {
    features: [],
    filteredFeatures: [],
    accounts: [],
    currentUser: null,
    selectedFeatureId: null,
    mapMode: 'mock',
    map: null,
    tileLayer: null,
    landmarkLayerGroup: null,
    riverLayer: null,
    dataLayerGroup: null,
    mockFeatureNodes: [],
    uiTheme: DEFAULT_UI_THEME,
    baseMap: DEFAULT_BASE_MAP
  };

  const els = {};
  let loginModalInstance = null;
  let toastTimer = null;

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    cacheEls();
    bootstrapStorage();
    loadState();
    initializeMap();
    bindEvents();
    renderAll();
    connectBackendIfAvailable();
    showToast('系统已启动', '当前版本已按点/线/面三表与账号人员表完成前端适配；后端未启动时自动使用本地演示数据。', 'info');
  }


  async function connectBackendIfAvailable() {
    if (!window.connectionManager || typeof window.connectionManager.checkConnection !== 'function') return;
    const result = await window.connectionManager.checkConnection();
    if (result.status !== 'connected') return;
    try {
      await syncFeaturesFromServer();
      if (canManageAccounts()) await syncAccountsFromServer();
      renderAll();
      showToast('后端已连接', '前端已切换到四表接口模式。', 'success');
    } catch (error) {
      console.warn('同步后端数据失败，继续使用本地数据：', error);
      showToast('后端同步失败', '已保留本地演示数据，接口恢复后可重新同步。', 'warning');
    }
  }

  function cacheEls() {
    const ids = [
      'currentIdentityText', 'currentRoleBadge', 'permissionSummary', 'totalFeatures', 'storageModeText',
      'searchKeyword', 'searchType', 'resetSearchBtn', 'featuresTableBody', 'filterResultText',
      'permissionTip', 'readonlyMask', 'featureForm', 'featureName', 'featureDescription', 'featureType',
      'featureGeometry', 'featureColor', 'saveFeatureBtn', 'clearFormBtn', 'centerMapBtn', 'fitAllBtn',
      'exportDataBtn', 'importDataBtn', 'fileInput', 'accountManagePanel', 'accountTableBody',
      'loginTriggerBtn', 'logoutBtn', 'loginForm', 'loginUsername', 'loginPassword', 'simpleToast', 'map',
      'loginModal', 'closeLoginModalBtn',
      'uiThemeSelect', 'uiThemeBrownBtn', 'uiThemeGreenBtn', 'uiThemeMonoBtn',
      'baseMapSelect', 'legendLandmarkDot', 'legendRiverDot', 'legendFeatureDot', 'baseMapHint'
    ];
    ids.forEach((id) => { els[id] = document.getElementById(id); });
  }

  function bootstrapStorage() {
    if (!readJSON(STORAGE_KEYS.features)) {
      localStorage.setItem(STORAGE_KEYS.features, JSON.stringify(DEFAULT_FEATURES));
    }
    if (!readJSON(STORAGE_KEYS.accounts)) {
      localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(DEFAULT_ACCOUNTS));
    }
  }

  function loadState() {
    state.features = normalizeFeatures(readJSON(STORAGE_KEYS.features) || [...DEFAULT_FEATURES]);
    state.accounts = normalizeAccounts(readJSON(STORAGE_KEYS.accounts) || [...DEFAULT_ACCOUNTS]);
    const session = readJSON(STORAGE_KEYS.session);
    if (session) {
      const account = state.accounts.find((item) => item.id === session.id) || session.account;
      if (account && account.status !== 'banned') {
        state.currentUser = normalizeAccount(account);
        if (session.token) state.currentUser.token = session.token;
      } else {
        clearSession();
      }
    }
    state.uiTheme = getSavedUITheme();
    state.baseMap = getSavedBaseMap();
    applyFilters();
  }

  function bindEvents() {
    els.loginTriggerBtn?.addEventListener('click', redirectToAuth);
    els.logoutBtn?.addEventListener('click', logout);

    els.featureForm?.addEventListener('submit', handleFeatureSubmit);
    els.clearFormBtn?.addEventListener('click', clearForm);
    els.centerMapBtn?.addEventListener('click', centerOnLanzhou);
    els.fitAllBtn?.addEventListener('click', fitAllFeatures);
    els.exportDataBtn?.addEventListener('click', () => exportData());
    els.importDataBtn?.addEventListener('click', importData);
    els.fileInput?.addEventListener('change', handleFileImport);
    els.baseMapSelect?.addEventListener('change', (e) => switchBaseMap(e.target.value));
    els.uiThemeSelect?.addEventListener('change', (e) => switchUITheme(e.target.value));
    [els.uiThemeBrownBtn, els.uiThemeGreenBtn, els.uiThemeMonoBtn].forEach((btn) => {
      btn?.addEventListener('click', () => switchUITheme(btn.dataset.uiTheme));
    });

    els.searchKeyword?.addEventListener('input', () => {
      applyFilters();
      renderFeatureTable();
      renderMapFeatures();
    });
    els.searchType?.addEventListener('change', () => {
      applyFilters();
      renderFeatureTable();
      renderMapFeatures();
    });
    els.resetSearchBtn?.addEventListener('click', () => {
      els.searchKeyword.value = '';
      els.searchType.value = '';
      applyFilters();
      renderFeatureTable();
      renderMapFeatures();
    });
  }

  function initializeMap() {
    if (window.L && els.map && window.APP_MODE === 'web') {
      state.mapMode = 'leaflet';
      state.map = L.map('map').setView([36.058, 103.823], 12);
      state.landmarkLayerGroup = L.layerGroup().addTo(state.map);
      state.dataLayerGroup = L.layerGroup().addTo(state.map);
      applyUITheme(false);
      applyBaseMap(false);

      state.map.on('click', (e) => {
        if (canEditData()) {
          els.featureGeometry.value = `POINT(${e.latlng.lng.toFixed(6)} ${e.latlng.lat.toFixed(6)})`;
          showToast('已写入坐标', '点击地图后，POINT 几何已自动填入表单。', 'info');
        }
      });
    } else {
      state.mapMode = 'mock';
      initializeMockMap();
    }
  }

  function initializeMockMap() {
    if (!els.map) return;
    applyUITheme(false);
    applyBaseMap(false);
    LANDMARKS.forEach((landmark) => {
      const pos = convertCoordsToMockPosition(landmark.coords[1], landmark.coords[0]);
      const wrapper = document.createElement('div');
      wrapper.className = 'mock-landmark';
      wrapper.style.left = `${pos.x}%`;
      wrapper.style.top = `${pos.y}%`;
      wrapper.innerHTML = `${landmark.icon}<div class="mock-label">${landmark.name}</div>`;
      wrapper.title = `${landmark.name} - ${landmark.desc}`;
      wrapper.addEventListener('click', (e) => {
        e.stopPropagation();
        showToast(landmark.name, landmark.desc, 'info');
      });
      els.map.appendChild(wrapper);
    });
    renderMockBaseStyle();

    els.map.addEventListener('click', (e) => {
      if (!canEditData()) return;
      const rect = els.map.getBoundingClientRect();
      const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
      const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
      const lng = 103.55 + (xPercent / 100) * 0.45;
      const lat = 36.12 - (yPercent / 100) * 0.12;
      els.featureGeometry.value = `POINT(${lng.toFixed(6)} ${lat.toFixed(6)})`;
      showToast('已写入坐标', '点击示意图后，POINT 几何已自动填入表单。', 'info');
    });
  }

  function getSavedUITheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.uiTheme);
    return UI_THEMES[saved] ? saved : DEFAULT_UI_THEME;
  }

  function getSavedBaseMap() {
    const saved = localStorage.getItem(STORAGE_KEYS.baseMap);
    return BASE_MAPS[saved] ? saved : DEFAULT_BASE_MAP;
  }

  function switchUITheme(themeKey) {
    if (!UI_THEMES[themeKey]) return;
    state.uiTheme = themeKey;
    localStorage.setItem(STORAGE_KEYS.uiTheme, themeKey);
    applyUITheme(true);
  }

  function switchBaseMap(baseMapKey) {
    if (!BASE_MAPS[baseMapKey]) return;
    state.baseMap = baseMapKey;
    localStorage.setItem(STORAGE_KEYS.baseMap, baseMapKey);
    applyBaseMap(true);
  }

  function currentUITheme() {
    return UI_THEMES[state.uiTheme] || UI_THEMES[DEFAULT_UI_THEME];
  }

  function currentBaseMap() {
    return BASE_MAPS[state.baseMap] || BASE_MAPS[DEFAULT_BASE_MAP];
  }

  function applyThemeVariables(theme) {
    const root = document.documentElement;
    root.style.setProperty('--primary', theme.primary);
    root.style.setProperty('--secondary', theme.secondary);
    root.style.setProperty('--light', theme.light);
    root.style.setProperty('--gold', theme.gold);
    root.style.setProperty('--dark', theme.dark);
    root.style.setProperty('--muted', theme.muted);
    root.style.setProperty('--text-main', theme.text);
    root.style.setProperty('--body-bg-start', theme.bodyBgStart);
    root.style.setProperty('--body-bg-end', theme.bodyBgEnd);
    root.style.setProperty('--shell-bg', theme.shellBg);
    root.style.setProperty('--panel-bg', theme.panelBg);
    root.style.setProperty('--status-card-bg', theme.statusBg);
    root.style.setProperty('--toolbar-bg', theme.toolbarBg);
    root.style.setProperty('--legend-bg', theme.legendBg);
    root.style.setProperty('--panel-border', theme.border);
    root.style.setProperty('--map-border', theme.mapBorder);
    root.style.setProperty('--table-head-bg', theme.tableHeadBg);
    root.style.setProperty('--input-bg', theme.inputBg);
    root.style.setProperty('--input-border', theme.inputBorder);
    root.style.setProperty('--note-color', theme.note);
    root.style.setProperty('--readonly-bg', theme.readonlyBg);
    root.style.setProperty('--readonly-text', theme.readonlyText);
    root.style.setProperty('--mock-map-bg', theme.mockMapBg);
  }

  function applyUITheme(announce = false) {
    const theme = currentUITheme();
    document.body.dataset.uiTheme = state.uiTheme;
    applyThemeVariables(theme);
    renderAppearanceControls();
    renderLegend();

    if (els.simpleToast) {
      els.simpleToast.style.color = '#fff';
    }

    if (state.mapMode === 'leaflet' && state.map) {
      renderLeafletBaseLayers();
      renderMapFeatures();
    } else {
      renderMockBaseStyle();
      renderMapFeatures();
    }
    if (announce) showToast('界面主题已切换', `当前主题：${theme.label}。`, 'success');
  }

  function applyBaseMap(announce = false) {
    const baseMap = currentBaseMap();
    if (els.baseMapSelect) els.baseMapSelect.value = state.baseMap;
    if (els.baseMapHint) {
      els.baseMapHint.textContent = state.mapMode === 'leaflet'
        ? `当前底图：${baseMap.label}`
        : '离线模式下显示示意底图，联网后可切换遥感影像 / 街道 / 地形。';
    }

    if (state.mapMode === 'leaflet' && state.map) {
      if (state.tileLayer) state.map.removeLayer(state.tileLayer);
      state.tileLayer = L.tileLayer(baseMap.tileUrl, {
        attribution: baseMap.attribution,
        maxZoom: baseMap.maxZoom || 18,
        subdomains: 'abcd',
        className: baseMap.tileClass || ''
      }).addTo(state.map);
      renderLeafletBaseLayers();
      renderMapFeatures();
    } else {
      renderMockBaseStyle();
      renderMapFeatures();
    }

    if (announce) showToast('地图底图已切换', `当前底图：${baseMap.label}。`, 'success');
  }

  function renderLeafletBaseLayers() {
    if (!window.L || !state.map) return;
    const theme = currentUITheme();
    if (state.landmarkLayerGroup) state.landmarkLayerGroup.clearLayers();
    LANDMARKS.forEach((landmark) => {
      const isMono = state.uiTheme === 'monochrome';
      const icon = L.divIcon({
        html: `<div class="landmark-pin" style="background:${theme.landmarkColor};color:${isMono ? '#111' : '#fff'};border-color:${isMono ? '#111' : '#fff'};">${landmark.icon}</div>`,
        className: '',
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });
      L.marker(landmark.coords, { icon })
        .bindPopup(`<strong>${landmark.name}</strong><br>${landmark.desc}`)
        .addTo(state.landmarkLayerGroup || state.map);
    });
    if (state.riverLayer) state.map.removeLayer(state.riverLayer);
    state.riverLayer = L.polyline([
      [36.120, 103.650], [36.105, 103.680], [36.090, 103.710], [36.075, 103.740],
      [36.064, 103.770], [36.058, 103.800], [36.055, 103.830], [36.052, 103.860], [36.050, 103.890]
    ], { color: theme.riverColor, weight: 6, opacity: 0.85 }).addTo(state.map).bindPopup('黄河（示意）');
  }

  function renderMockBaseStyle() {
    if (!els.map) return;
    const theme = currentUITheme();
    els.map.dataset.uiTheme = state.uiTheme;
    els.map.querySelectorAll('.mock-landmark').forEach((node) => {
      node.style.background = theme.landmarkColor;
      node.style.color = state.uiTheme === 'monochrome' ? '#111' : '#fff';
      node.style.borderColor = state.uiTheme === 'monochrome' ? '#111' : '#fff8e7';
    });
    els.map.querySelectorAll('.mock-river').forEach((node) => {
      node.style.background = theme.riverColor;
    });
  }

  function renderLegend() {
    const theme = currentUITheme();
    if (els.legendLandmarkDot) els.legendLandmarkDot.style.background = theme.landmarkColor;
    if (els.legendRiverDot) els.legendRiverDot.style.background = theme.riverColor;
    if (els.legendFeatureDot) els.legendFeatureDot.style.background = theme.featureFallback;
  }

  function mapFeatureColor(feature) {
    return state.uiTheme === 'monochrome' ? currentUITheme().featureFallback : (feature.color || currentUITheme().featureFallback);
  }

  function renderAll() {
    applyFilters();
    renderAuthState();
    renderPermissionSummary();
    renderFeatureFormState();
    renderFeatureTable();
    renderAppearanceControls();
    renderMapFeatures();
    renderAccountPanel();
    updateStatistics();
  }

  function renderAppearanceControls() {
    if (els.baseMapSelect) els.baseMapSelect.value = state.baseMap;
    if (els.uiThemeSelect) els.uiThemeSelect.value = state.uiTheme;
    [els.uiThemeBrownBtn, els.uiThemeGreenBtn, els.uiThemeMonoBtn].forEach((btn) => {
      btn?.classList.toggle('active', btn.dataset.uiTheme === state.uiTheme);
    });
    if (els.baseMapSelect) {
      els.baseMapSelect.disabled = state.mapMode !== 'leaflet';
      els.baseMapSelect.title = state.mapMode === 'leaflet' ? '' : '离线模式下不可切换在线底图';
    }
    if (els.baseMapHint) {
      els.baseMapHint.textContent = state.mapMode === 'leaflet' ? `当前底图：${currentBaseMap().label}` : '离线模式下显示示意底图，联网后可切换 API 地图。';
    }
  }

  function renderAuthState() {
    const role = getRole();
    const username = state.currentUser?.username;
    if (state.currentUser) {
      els.currentIdentityText.textContent = `${username}（${roleLabel(role)}）`;
      els.currentRoleBadge.textContent = `${roleLabel(role)} / 已登录`;
      els.currentRoleBadge.className = `badge ${role === 'supervisor' ? badgeClass('gold') : role === 'admin' ? badgeClass('blue') : badgeClass('green')}`;
      toggleHidden(els.logoutBtn, false);
      toggleHidden(els.loginTriggerBtn, true);
    } else {
      els.currentIdentityText.textContent = '未登录访客';
      els.currentRoleBadge.textContent = '访客 / 只读';
      els.currentRoleBadge.className = `badge ${badgeClass('gold')}`;
      toggleHidden(els.logoutBtn, true);
      toggleHidden(els.loginTriggerBtn, false);
    }
    if (els.storageModeText) {
      const apiMode = window.connectionManager?.connectionStatus === 'connected' ? '四表接口模式' : (window.APP_MODE === 'web' ? '本地浏览器存储' : '离线本地存储');
      els.storageModeText.textContent = apiMode;
    }
  }

  function renderPermissionSummary() {
    const role = getRole();
    let summary = '未登录仅查看，不能保存或修改数据';
    let tip = '未登录状态仅可查看，不可保存、导入、删除或下载。';
    if (role === 'user') {
      summary = '用户：仅支持查询和下载数据';
      tip = '当前为用户账号：可查询、查看、下载数据，但不能新增、删除、导入或维护账号。';
    } else if (role === 'admin') {
      summary = '管理员：可封禁普通用户，可新增、编辑、删除、导入数据';
      tip = '当前为管理员账号：可维护数据，并可封禁普通用户；不能设置管理员，也不能处理主管账号。';
    } else if (role === 'supervisor') {
      summary = '主管：拥有最高前端演示权限，可设管理员、撤销管理员、封禁账号';
      tip = '当前为主管账号：可维护数据，可将用户设为管理员、撤销管理员并封禁账号。';
    }
    if (els.permissionSummary) els.permissionSummary.textContent = summary;
    if (els.permissionTip) els.permissionTip.textContent = tip;
  }

  function renderFeatureFormState() {
    const writable = canEditData();
    const readOnlyFields = [els.featureName, els.featureDescription, els.featureType, els.featureGeometry, els.featureColor];
    readOnlyFields.forEach((el) => {
      if (!el) return;
      el.disabled = !writable;
    });
    if (els.saveFeatureBtn) els.saveFeatureBtn.disabled = !writable;
    if (els.clearFormBtn) els.clearFormBtn.disabled = !writable;
    if (els.importDataBtn) els.importDataBtn.disabled = !canImportData();
    if (els.exportDataBtn) els.exportDataBtn.disabled = !canDownloadData();

    if (els.readonlyMask) {
      els.readonlyMask.style.display = writable ? 'none' : 'block';
    }
  }

  function renderFeatureTable() {
    if (!els.featuresTableBody) return;
    els.featuresTableBody.innerHTML = '';
    if (!state.filteredFeatures.length) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="4" class="text-center text-muted">暂无匹配数据</td>`;
      els.featuresTableBody.appendChild(tr);
    } else {
      state.filteredFeatures.forEach((feature) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${escapeHTML(feature.name)}</td>
          <td><span class="badge ${feature.type === 'POINT' ? badgeClass('blue') : feature.type === 'LINE' ? badgeClass('green') : badgeClass('gold')}">${feature.type}</span><br><small class="text-muted">${escapeHTML(feature.tableName || tableNameForType(feature.type))}</small></td>
          <td>${escapeHTML(feature.description || '-')}</td>
          <td>${buildFeatureActions(feature)}</td>
        `;
        els.featuresTableBody.appendChild(tr);
      });
    }

    if (els.filterResultText) {
      els.filterResultText.textContent = `显示 ${state.filteredFeatures.length} 条`;
    }

    bindFeatureActionButtons();
  }

  function buildFeatureActions(feature) {
    const buttons = [
      `<button class="${buttonClasses('locate')}" data-action="locate" data-id="${feature.id}">定位</button>`
    ];

    if (canDownloadData()) {
      buttons.push(`<button class="${buttonClasses('download')}" data-action="download" data-id="${feature.id}">下载</button>`);
    }
    if (canEditData()) {
      buttons.push(`<button class="${buttonClasses('edit')}" data-action="edit" data-id="${feature.id}">编辑</button>`);
    }
    if (canDeleteData()) {
      buttons.push(`<button class="${buttonClasses('delete')}" data-action="delete" data-id="${feature.id}">删除</button>`);
    }
    return buttons.join(' ');
  }

  function bindFeatureActionButtons() {
    document.querySelectorAll('[data-action][data-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        const action = btn.dataset.action;
        if (action === 'locate') locateFeature(id);
        if (action === 'download') downloadSingleFeature(id);
        if (action === 'edit') editFeature(id);
        if (action === 'delete') deleteFeature(id);
      });
    });
  }

  function renderMapFeatures() {
    if (state.mapMode === 'leaflet') {
      renderLeafletFeatures();
    } else {
      renderMockFeatures();
    }
  }

  function renderLeafletFeatures() {
    if (!state.dataLayerGroup) return;
    state.dataLayerGroup.clearLayers();
    state.filteredFeatures.forEach((feature) => {
      const layer = createLeafletLayer(feature);
      if (layer) state.dataLayerGroup.addLayer(layer);
    });
  }

  function renderMockFeatures() {
    state.mockFeatureNodes.forEach((node) => node.remove());
    state.mockFeatureNodes = [];
    if (!els.map) return;

    state.filteredFeatures.forEach((feature) => {
      const geometry = parseWKT(feature.geometry);
      if (!geometry || geometry.type !== 'Point') return;
      const pos = convertCoordsToMockPosition(geometry.coordinates[1], geometry.coordinates[0]);
      const node = document.createElement('div');
      node.className = 'map-point';
      node.style.left = `${pos.x}%`;
      node.style.top = `${pos.y}%`;
      node.style.background = mapFeatureColor(feature);
      node.title = feature.name;
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        showToast(feature.name, feature.description || feature.geometry, 'info');
      });
      els.map.appendChild(node);
      state.mockFeatureNodes.push(node);
    });
  }

  function createLeafletLayer(feature) {
    const geometry = parseWKT(feature.geometry);
    if (!geometry || !window.L) return null;

    let layer = null;
    if (feature.type === 'POINT' && geometry.type === 'Point') {
      layer = L.circleMarker(geometry.coordinates, {
        radius: 7,
        color: mapFeatureColor(feature),
        fillColor: mapFeatureColor(feature),
        fillOpacity: 0.85
      });
    } else if (feature.type === 'LINE' && geometry.type === 'LineString') {
      layer = L.polyline(geometry.coordinates, {
        color: mapFeatureColor(feature),
        weight: 4
      });
    } else if (feature.type === 'POLYGON' && geometry.type === 'Polygon') {
      layer = L.polygon(geometry.coordinates, {
        color: mapFeatureColor(feature),
        fillColor: mapFeatureColor(feature),
        fillOpacity: 0.25,
        weight: 2
      });
    }

    if (!layer) return null;
    const actions = [];
    actions.push(`<button onclick="window.__spatialApp.locateFeature(${feature.id})" style="margin-right:6px;">定位</button>`);
    if (canDownloadData()) actions.push(`<button onclick="window.__spatialApp.downloadSingleFeature(${feature.id})" style="margin-right:6px;">下载</button>`);
    if (canEditData()) actions.push(`<button onclick="window.__spatialApp.editFeature(${feature.id})" style="margin-right:6px;">编辑</button>`);
    if (canDeleteData()) actions.push(`<button onclick="window.__spatialApp.deleteFeature(${feature.id})">删除</button>`);

    layer.bindPopup(`
      <strong>${escapeHTML(feature.name)}</strong><br>
      ${escapeHTML(feature.description || '')}<br>
      <small>${escapeHTML(feature.geometry)}</small><br><br>
      ${actions.join('')}
    `);
    return layer;
  }

  function renderAccountPanel() {
    const visible = canManageAccounts();
    toggleHidden(els.accountManagePanel, !visible);
    if (!visible || !els.accountTableBody) return;

    els.accountTableBody.innerHTML = '';
    state.accounts.forEach((account) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHTML(account.username)}</td>
        <td><span class="badge ${account.role === 'supervisor' ? badgeClass('gold') : account.role === 'admin' ? badgeClass('blue') : badgeClass('green')}">${roleLabel(account.role)}</span></td>
        <td><small>${escapeHTML(account.phone || account.email || '-')}</small></td>
        <td><span class="badge ${account.status === 'banned' ? badgeClass('red') : badgeClass('green')}">${account.status === 'banned' ? '已封禁' : '正常'}</span></td>
        <td>${buildAccountActions(account)}</td>
      `;
      els.accountTableBody.appendChild(tr);
    });

    document.querySelectorAll('[data-account-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleAccountAction(btn.dataset.accountAction, Number(btn.dataset.accountId));
      });
    });
  }

  function buildAccountActions(account) {
    if (!state.currentUser) return '-';
    const isSelf = state.currentUser.id === account.id;
    if (isSelf) return '<span class="text-muted">当前账号</span>';

    const buttons = [];
    if (canPromoteToAdmin(account)) {
      buttons.push(`<button class="${buttonClasses('edit')}" data-account-action="promote" data-account-id="${account.id}">设管理员</button>`);
    }
    if (canRevokeAdmin(account)) {
      buttons.push(`<button class="${buttonClasses('edit')}" data-account-action="revoke" data-account-id="${account.id}">撤销管理员</button>`);
    }
    if (canBanAccount(account)) {
      if (account.status === 'banned') {
        buttons.push(`<button class="${buttonClasses('download')}" data-account-action="unban" data-account-id="${account.id}">解封</button>`);
      } else {
        buttons.push(`<button class="${buttonClasses('delete')}" data-account-action="ban" data-account-id="${account.id}">封禁</button>`);
      }
    }
    return buttons.length ? buttons.join(' ') : '<span class="text-muted">无权限</span>';
  }

  async function handleAccountAction(action, accountId) {
    const account = state.accounts.find((item) => item.id === accountId);
    if (!account) return;

    try {
      if (isRemoteConnected() && window.accountAPI) {
        if (action === 'promote' && canPromoteToAdmin(account)) {
          await window.accountAPI.setRole(account.id, 'admin');
          showToast('账号已更新', `${account.username} 已设为管理员。`, 'success');
        } else if (action === 'revoke' && canRevokeAdmin(account)) {
          await window.accountAPI.setRole(account.id, 'user');
          showToast('账号已更新', `${account.username} 已撤销管理员身份。`, 'success');
        } else if (action === 'ban' && canBanAccount(account)) {
          await window.accountAPI.setStatus(account.id, 'banned');
          showToast('账号已封禁', `${account.username} 已被封禁。`, 'warning');
        } else if (action === 'unban' && canBanAccount(account)) {
          await window.accountAPI.setStatus(account.id, 'active');
          showToast('账号已解封', `${account.username} 已恢复正常。`, 'success');
        } else {
          showToast('无权限', '当前身份不能执行该账号操作。', 'error');
          return;
        }
        await syncAccountsFromServer();
        renderAll();
        return;
      }

      if (action === 'promote' && canPromoteToAdmin(account)) {
        account.role = 'admin';
        showToast('账号已更新', `${account.username} 已设为管理员。`, 'success');
      } else if (action === 'revoke' && canRevokeAdmin(account)) {
        account.role = 'user';
        showToast('账号已更新', `${account.username} 已撤销管理员身份。`, 'success');
      } else if (action === 'ban' && canBanAccount(account)) {
        account.status = 'banned';
        showToast('账号已封禁', `${account.username} 已被封禁。`, 'warning');
        if (state.currentUser?.id === account.id) logout();
      } else if (action === 'unban' && canBanAccount(account)) {
        account.status = 'active';
        showToast('账号已解封', `${account.username} 已恢复正常。`, 'success');
      } else {
        showToast('无权限', '当前身份不能执行该账号操作。', 'error');
        return;
      }

      persistAccounts();
      loadState();
      renderAll();
    } catch (error) {
      showToast('账号操作失败', error.message || '接口请求失败。', 'error');
    }
  }

  function handleLogin(e) {
    e.preventDefault();
    const username = (els.loginUsername?.value || '').trim();
    const password = els.loginPassword?.value || '';
    const account = state.accounts.find((item) => item.username === username && item.password === password);

    if (!account) {
      showToast('登录失败', '用户名或密码错误。', 'error');
      return;
    }
    if (account.status === 'banned') {
      showToast('登录失败', '该账号已被封禁，无法登录。', 'error');
      return;
    }

    state.currentUser = { id: account.id, username: account.username, role: account.role, status: account.status };
    saveSession();
    renderAll();
    closeLoginModal();
    els.loginForm?.reset();
    showToast('登录成功', `欢迎，${account.username}。`, 'success');
  }

  function logout() {
    state.currentUser = null;
    clearSession();
    state.selectedFeatureId = null;
    clearForm();
    renderAll();
    showToast('已退出', '当前已返回未登录访客状态。', 'info');
  }

  async function handleFeatureSubmit(e) {
    e.preventDefault();
    if (!canEditData()) {
      showToast('无权限', '当前账号没有保存数据的权限。', 'error');
      return;
    }

    const feature = normalizeFeature({
      id: state.selectedFeatureId || Date.now(),
      name: (els.featureName?.value || '').trim(),
      description: (els.featureDescription?.value || '').trim(),
      type: (els.featureType?.value || '').trim(),
      geometry: (els.featureGeometry?.value || '').trim(),
      color: els.featureColor?.value || '#CD853F',
      createdTime: new Date().toISOString()
    });

    if (!feature.name || !feature.type || !feature.geometry) {
      showToast('表单不完整', '请填写名称、类型和几何信息。', 'error');
      return;
    }
    if (!validateWKT(feature.geometry, feature.type)) {
      showToast('WKT 无效', '请检查几何格式是否与类型匹配。', 'error');
      return;
    }

    try {
      if (isRemoteConnected() && window.spatialAPI) {
        const existing = state.features.find((item) => item.id === feature.id);
        if (existing) {
          await window.spatialAPI.updateFeature(feature.id, feature);
          showToast('保存成功', `已更新要素：${feature.name}`, 'success');
        } else {
          await window.spatialAPI.createFeature(feature);
          showToast('保存成功', `已新增要素：${feature.name}`, 'success');
        }
        await syncFeaturesFromServer();
      } else {
        const existingIndex = state.features.findIndex((item) => item.id === feature.id);
        if (existingIndex >= 0) {
          feature.createdTime = state.features[existingIndex].createdTime || feature.createdTime;
          state.features[existingIndex] = feature;
          showToast('保存成功', `已更新要素：${feature.name}`, 'success');
        } else {
          state.features.push(feature);
          showToast('保存成功', `已新增要素：${feature.name}`, 'success');
        }
        persistFeatures();
      }
      state.selectedFeatureId = null;
      clearForm(false);
      renderAll();
    } catch (error) {
      showToast('保存失败', error.message || '接口请求失败。', 'error');
    }
  }

  function editFeature(id) {
    if (!canEditData()) {
      showToast('无权限', '当前账号不能编辑数据。', 'error');
      return;
    }
    const feature = state.features.find((item) => item.id === id);
    if (!feature) return;
    state.selectedFeatureId = feature.id;
    els.featureName.value = feature.name || '';
    els.featureDescription.value = feature.description || '';
    els.featureType.value = feature.type || '';
    els.featureGeometry.value = feature.geometry || '';
    els.featureColor.value = feature.color || '#CD853F';
    showToast('已进入编辑模式', `正在编辑：${feature.name}`, 'info');
  }

  async function deleteFeature(id) {
    if (!canDeleteData()) {
      showToast('无权限', '当前账号不能删除数据。', 'error');
      return;
    }
    const feature = state.features.find((item) => item.id === id);
    if (!feature) return;
    if (!window.confirm(`确定删除要素“${feature.name}”吗？`)) return;

    try {
      if (isRemoteConnected() && window.spatialAPI) {
        await window.spatialAPI.deleteFeature(id, feature.type);
        await syncFeaturesFromServer();
      } else {
        state.features = state.features.filter((item) => item.id !== id);
        persistFeatures();
      }
      if (state.selectedFeatureId === id) {
        state.selectedFeatureId = null;
        clearForm(false);
      }
      renderAll();
      showToast('删除成功', `${feature.name} 已删除。`, 'success');
    } catch (error) {
      showToast('删除失败', error.message || '接口请求失败。', 'error');
    }
  }

  function locateFeature(id) {
    const feature = state.features.find((item) => item.id === id);
    if (!feature) return;
    const geometry = parseWKT(feature.geometry);
    if (!geometry) {
      showToast('无法定位', '该要素几何无法解析。', 'error');
      return;
    }

    if (state.mapMode === 'leaflet' && state.map) {
      if (geometry.type === 'Point') {
        state.map.setView(geometry.coordinates, 15);
      } else if (geometry.type === 'LineString' || geometry.type === 'Polygon') {
        state.map.fitBounds(L.latLngBounds(geometry.coordinates));
      }
    } else {
      showToast('定位提示', `${feature.name} 已在示意图中高亮显示。`, 'info');
    }
  }

  function downloadSingleFeature(id) {
    if (!canDownloadData()) {
      showToast('无权限', '未登录不能下载数据。', 'error');
      return;
    }
    const feature = state.features.find((item) => item.id === id);
    if (!feature) return;
    downloadJSON([feature], `${feature.name}.json`);
    showToast('下载已开始', `已导出要素：${feature.name}`, 'success');
  }

  function exportData() {
    if (!canDownloadData()) {
      showToast('无权限', '未登录状态不能下载数据。', 'error');
      return;
    }
    downloadJSON(state.filteredFeatures.length ? state.filteredFeatures : state.features, `lanzhou_data_${dateStamp()}.json`);
    showToast('下载已开始', '当前筛选结果已导出为 JSON 文件。', 'success');
  }

  function importData() {
    if (!canImportData()) {
      showToast('无权限', '仅管理员或主管可导入数据。', 'error');
      return;
    }
    els.fileInput?.click();
  }

  function handleFileImport(e) {
    if (!canImportData()) {
      showToast('无权限', '仅管理员或主管可导入数据。', 'error');
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (!Array.isArray(parsed)) throw new Error('文件内容不是数组');
        const normalized = parsed.map((item, index) => ({
          id: Number(item.id) || Date.now() + index,
          name: item.name || `导入要素${index + 1}`,
          description: item.description || '',
          type: item.type || item.featureType || 'POINT',
          geometry: item.geometry || item.wktGeometry || item.wkt_geometry || '',
          color: item.color || '#CD853F',
          createdTime: item.createdTime || item.created_time || new Date().toISOString()
        })).map(normalizeFeature).filter((item) => item.geometry && validateWKT(item.geometry, item.type));

        if (isRemoteConnected() && window.spatialAPI) {
          await window.spatialAPI.importFeatures(normalized);
          await syncFeaturesFromServer();
        } else {
          state.features = normalized;
          persistFeatures();
        }
        renderAll();
        showToast('导入成功', `共导入 ${normalized.length} 条有效数据。`, 'success');
      } catch (error) {
        showToast('导入失败', '文件格式错误，需为要素 JSON 数组。', 'error');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  function clearForm(resetSelection = true) {
    els.featureForm?.reset();
    if (els.featureColor) els.featureColor.value = '#CD853F';
    if (resetSelection) state.selectedFeatureId = null;
  }

  function centerOnLanzhou() {
    if (state.mapMode === 'leaflet' && state.map) {
      state.map.setView([36.058, 103.823], 12);
    }
    showToast('视图已重置', '已回到兰州中心位置。', 'info');
  }

  function fitAllFeatures() {
    if (state.mapMode === 'leaflet' && state.map && state.dataLayerGroup && state.dataLayerGroup.getLayers().length) {
      state.map.fitBounds(state.dataLayerGroup.getBounds(), { padding: [20, 20] });
      showToast('视图已调整', '已适应当前全部要素。', 'success');
      return;
    }
    showToast('提示', '当前无可适应的地图范围，已保持当前视图。', 'info');
  }

  function updateStatistics() {
    if (els.totalFeatures) els.totalFeatures.textContent = state.features.length;
  }

  function applyFilters() {
    const keyword = (els.searchKeyword?.value || '').trim().toLowerCase();
    const type = (els.searchType?.value || '').trim();
    state.filteredFeatures = state.features.filter((feature) => {
      const matchesKeyword = !keyword || [feature.name, feature.description, feature.type, feature.geometry]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(keyword);
      const matchesType = !type || feature.type === type;
      return matchesKeyword && matchesType;
    });
  }

  function validateWKT(wkt, type) {
    const value = (wkt || '').trim();
    const patterns = {
      POINT: /^POINT\s*\(\s*-?\d+(\.\d+)?\s+-?\d+(\.\d+)?\s*\)$/i,
      LINE: /^LINESTRING\s*\(\s*(-?\d+(\.\d+)?\s+-?\d+(\.\d+)?\s*,\s*)*(-?\d+(\.\d+)?\s+-?\d+(\.\d+)?)\s*\)$/i,
      POLYGON: /^POLYGON\s*\(\(\s*(-?\d+(\.\d+)?\s+-?\d+(\.\d+)?\s*,\s*)*(-?\d+(\.\d+)?\s+-?\d+(\.\d+)?)\s*\)\)$/i
    };
    return Boolean(patterns[type] && patterns[type].test(value));
  }

  function parseWKT(wkt) {
    if (!wkt) return null;
    const value = wkt.trim();

    if (/^POINT/i.test(value)) {
      const match = value.match(/POINT\s*\(\s*(-?\d+(\.\d+)?)\s+(-?\d+(\.\d+)?)\s*\)/i);
      if (!match) return null;
      const lng = Number(match[1]);
      const lat = Number(match[3]);
      return { type: 'Point', coordinates: [lat, lng] };
    }

    if (/^LINESTRING/i.test(value)) {
      const match = value.match(/LINESTRING\s*\(\s*(.+)\s*\)/i);
      if (!match) return null;
      const coordinates = match[1].split(',').map((pair) => {
        const [lng, lat] = pair.trim().split(/\s+/).map(Number);
        return [lat, lng];
      });
      return { type: 'LineString', coordinates };
    }

    if (/^POLYGON/i.test(value)) {
      const match = value.match(/POLYGON\s*\(\(\s*(.+)\s*\)\)/i);
      if (!match) return null;
      const coordinates = match[1].split(',').map((pair) => {
        const [lng, lat] = pair.trim().split(/\s+/).map(Number);
        return [lat, lng];
      });
      return { type: 'Polygon', coordinates };
    }

    return null;
  }


  async function syncFeaturesFromServer() {
    if (!window.spatialAPI || !isRemoteConnected()) return;
    const rows = await window.spatialAPI.getAllFeatures();
    state.features = normalizeFeatures(rows);
    localStorage.setItem(STORAGE_KEYS.features, JSON.stringify(state.features));
    applyFilters();
  }

  async function syncAccountsFromServer() {
    if (!window.accountAPI || !isRemoteConnected()) return;
    const rows = await window.accountAPI.listAccounts();
    state.accounts = normalizeAccounts(rows);
    localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(state.accounts));
    if (state.currentUser) {
      const fresh = state.accounts.find((item) => item.id === state.currentUser.id);
      if (fresh) state.currentUser = { ...normalizeAccount(fresh), token: state.currentUser.token || '' };
    }
  }

  function isRemoteConnected() {
    return window.connectionManager?.connectionStatus === 'connected';
  }

  function normalizeFeatures(features) {
    return (features || []).map(normalizeFeature);
  }

  function normalizeFeature(feature) {
    const type = String(feature.type || feature.featureType || feature.feature_type || 'POINT').toUpperCase();
    return {
      id: Number(feature.id) || Date.now(),
      name: feature.name || '',
      description: feature.description || '',
      type,
      featureType: type,
      tableName: feature.tableName || feature.table_name || tableNameForType(type),
      geometry: feature.geometry || feature.wktGeometry || feature.wkt_geometry || '',
      color: feature.color || '#CD853F',
      createdTime: feature.createdTime || feature.created_time || new Date().toISOString(),
      updatedTime: feature.updatedTime || feature.updated_time || null
    };
  }

  function normalizeAccounts(accounts) {
    return (accounts || []).map(normalizeAccount);
  }

  function normalizeAccount(account) {
    return {
      id: Number(account.id) || Date.now(),
      username: account.username || '',
      password: account.password || '',
      role: account.role || 'user',
      status: account.status || 'active',
      phone: account.phone || '',
      email: account.email || '',
      displayName: account.displayName || account.display_name || '',
      createdTime: account.createdTime || account.created_time || null,
      updatedTime: account.updatedTime || account.updated_time || null
    };
  }

  function tableNameForType(type) {
    const map = { POINT: 'point_features', LINE: 'line_features', POLYGON: 'polygon_features' };
    return map[String(type || '').toUpperCase()] || 'point_features';
  }

  function canDownloadData() {
    return Boolean(state.currentUser);
  }

  function canEditData() {
    return ['supervisor', 'admin'].includes(getRole());
  }

  function canDeleteData() {
    return ['supervisor', 'admin'].includes(getRole());
  }

  function canImportData() {
    return ['supervisor', 'admin'].includes(getRole());
  }

  function canManageAccounts() {
    return ['supervisor', 'admin'].includes(getRole());
  }

  function canPromoteToAdmin(account) {
    return getRole() === 'supervisor' && account.role === 'user' && account.status !== 'banned';
  }

  function canRevokeAdmin(account) {
    return getRole() === 'supervisor' && account.role === 'admin';
  }

  function canBanAccount(account) {
    if (!state.currentUser || account.id === state.currentUser.id) return false;
    if (getRole() === 'supervisor') {
      return account.role !== 'supervisor';
    }
    if (getRole() === 'admin') {
      return account.role === 'user';
    }
    return false;
  }

  function getRole() {
    return state.currentUser?.role || 'guest';
  }

  function roleLabel(role) {
    const map = {
      supervisor: '主管',
      admin: '管理员',
      user: '用户',
      guest: '访客'
    };
    return map[role] || role;
  }

  function badgeClass(kind) {
    if (window.APP_MODE === 'web') {
      return {
        blue: 'text-bg-primary',
        green: 'text-bg-success',
        red: 'text-bg-danger',
        gold: 'text-bg-warning'
      }[kind] || 'text-bg-secondary';
    }
    return {
      blue: 'badge-blue',
      green: 'badge-green',
      red: 'badge-red',
      gold: 'badge-gold'
    }[kind] || '';
  }

  function buttonClasses(kind) {
    if (window.APP_MODE === 'web') {
      return {
        locate: 'btn btn-sm btn-outline-secondary me-1 mb-1',
        download: 'btn btn-sm btn-outline-success me-1 mb-1',
        edit: 'btn btn-sm btn-outline-primary me-1 mb-1',
        delete: 'btn btn-sm btn-outline-danger me-1 mb-1'
      }[kind];
    }
    return {
      locate: 'btn btn-outline btn-sm',
      download: 'btn btn-success btn-sm',
      edit: 'btn btn-primary btn-sm',
      delete: 'btn btn-danger btn-sm'
    }[kind];
  }

  function toggleHidden(el, hidden) {
    if (!el) return;
    if (window.APP_MODE === 'web') {
      el.classList.toggle('d-none', hidden);
    } else {
      el.classList.toggle('hidden', hidden);
    }
  }

  function redirectToAuth() {
    const currentPage = location.pathname.split('/').pop() || 'index.html';
    location.href = `./auth.html?return=${encodeURIComponent(currentPage)}`;
  }

  function openLoginModal() {
    redirectToAuth();
  }

  function closeLoginModal() {
    if (window.bootstrap && loginModalInstance) {
      loginModalInstance.hide();
    } else if (els.loginModal) {
      els.loginModal.classList.remove('show');
    }
  }

  function showToast(title, message, type = 'info') {
    if (window.bootstrap && window.APP_MODE === 'web') {
      const container = document.querySelector('.toast-container') || createWebToastContainer();
      const id = `toast_${Date.now()}`;
      const bgClass = {
        success: 'bg-success',
        error: 'bg-danger',
        warning: 'bg-warning',
        info: 'bg-info'
      }[type] || 'bg-secondary';

      const html = `
        <div id="${id}" class="toast align-items-center text-white ${bgClass} border-0" role="alert">
          <div class="d-flex">
            <div class="toast-body"><strong>${escapeHTML(title)}</strong><br>${escapeHTML(message)}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
          </div>
        </div>
      `;
      container.insertAdjacentHTML('beforeend', html);
      const toastEl = document.getElementById(id);
      const toast = new bootstrap.Toast(toastEl, { delay: 3200 });
      toast.show();
      toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
      return;
    }

    if (!els.simpleToast) return;
    const theme = currentUITheme();
    const bg = { success: '#4CAF50', error: '#C62828', warning: '#D4A017', info: theme.toastInfo }[type] || theme.toastInfo;
    els.simpleToast.style.background = bg;
    els.simpleToast.innerHTML = `<strong>${escapeHTML(title)}</strong><br>${escapeHTML(message)}`;
    els.simpleToast.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.simpleToast.style.display = 'none';
    }, 3000);
  }

  function createWebToastContainer() {
    const div = document.createElement('div');
    div.className = 'toast-container position-fixed top-0 end-0 p-3';
    document.body.appendChild(div);
    return div;
  }

  function persistFeatures() {
    state.features = normalizeFeatures(state.features);
    localStorage.setItem(STORAGE_KEYS.features, JSON.stringify(state.features));
    applyFilters();
  }

  function persistAccounts() {
    state.accounts = normalizeAccounts(state.accounts);
    localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(state.accounts));
  }

  function saveSession() {
    if (!state.currentUser) return;
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify({
      id: state.currentUser.id,
      token: state.currentUser.token || '',
      account: normalizeAccount(state.currentUser)
    }));
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_KEYS.session);
  }

  function downloadJSON(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 300);
  }

  function dateStamp() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function readJSON(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function convertCoordsToMockPosition(lng, lat) {
    const x = ((lng - 103.60) / 0.35) * 100;
    const y = ((36.12 - lat) / 0.10) * 100;
    return {
      x: clamp(x, 6, 94),
      y: clamp(y, 8, 92)
    };
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function escapeHTML(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  window.updateConnectionStatus = function updateConnectionStatus(status) {
    const mapping = {
      connected: '四表接口模式',
      disconnected: '离线',
      local: '本地模式'
    };
    if (els.storageModeText && status && mapping[status]) {
      els.storageModeText.textContent = mapping[status];
    }
  };

  window.__spatialApp = {
    editFeature,
    deleteFeature,
    locateFeature,
    downloadSingleFeature,
    switchUITheme,
    switchBaseMap
  };
})();
