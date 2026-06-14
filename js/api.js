/**
 * 兰州市空间数据管理系统 - 四表入库准备版 API 层
 *
 * 目标结构：
 * 1. point_features   存储点数据
 * 2. line_features    存储线数据
 * 3. polygon_features 存储面数据
 * 4. user_accounts    存储账号人员信息
 *
 * 当前前端会优先尝试调用后端接口；后端不可用时自动回退到浏览器 localStorage，
 * 方便继续演示权限、注册和空间数据操作流程。
 */
(function () {
  const API_CONFIG = {
    baseUrl: 'http://localhost:8081/api',
    spatialBase: '/spatial',
    authBase: '/auth',
    accountBase: '/accounts',
    timeout: 10000
  };

  const FEATURE_TABLES = {
    POINT: { endpoint: '/points', tableName: 'point_features', dbGeometryType: 'Point' },
    LINE: { endpoint: '/lines', tableName: 'line_features', dbGeometryType: 'LineString' },
    POLYGON: { endpoint: '/polygons', tableName: 'polygon_features', dbGeometryType: 'Polygon' }
  };

  class APIError extends Error {
    constructor(message, originalError = null, status = null) {
      super(message);
      this.name = 'APIError';
      this.originalError = originalError;
      this.status = status;
    }
  }

  class BaseAPI {
    constructor(baseUrl = API_CONFIG.baseUrl) {
      this.baseUrl = baseUrl.replace(/\/$/, '');
    }

    get token() {
      try {
        const session = JSON.parse(localStorage.getItem('lanzhou_spatial_session_rbac_v1') || 'null');
        return session?.token || '';
      } catch (error) {
        return '';
      }
    }

    async request(endpoint, options = {}) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), options.timeout || API_CONFIG.timeout);
      const headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(options.headers || {})
      };
      if (this.token) headers.Authorization = `Bearer ${this.token}`;

      try {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
          ...options,
          headers,
          signal: controller.signal
        });
        const contentType = response.headers.get('content-type') || '';
        const payload = contentType.includes('application/json') ? await response.json() : await response.text();
        if (!response.ok) {
          const message = typeof payload === 'object' && payload ? (payload.message || payload.error || JSON.stringify(payload)) : String(payload || `HTTP ${response.status}`);
          throw new APIError(message, null, response.status);
        }
        return payload;
      } catch (error) {
        if (error instanceof APIError) throw error;
        throw new APIError(`接口请求失败：${error.message}`, error);
      } finally {
        clearTimeout(timer);
      }
    }
  }

  class SpatialDataAPI extends BaseAPI {
    async healthCheck() {
      return this.request(`${API_CONFIG.spatialBase}/health`, { method: 'GET', timeout: 3000 });
    }

    async getAllFeatures() {
      const [points, lines, polygons] = await Promise.all([
        this.getFeaturesByType('POINT'),
        this.getFeaturesByType('LINE'),
        this.getFeaturesByType('POLYGON')
      ]);
      return [...points, ...lines, ...polygons];
    }

    async getFeaturesByType(type) {
      const meta = this.getFeatureTableMeta(type);
      const rows = await this.request(`${API_CONFIG.spatialBase}${meta.endpoint}`, { method: 'GET' });
      return this.convertFeaturesFromServer(rows, type);
    }

    async createFeature(feature) {
      const normalized = this.normalizeFeature(feature);
      const meta = this.getFeatureTableMeta(normalized.type);
      const saved = await this.request(`${API_CONFIG.spatialBase}${meta.endpoint}`, {
        method: 'POST',
        body: JSON.stringify(this.convertToServerFormat(normalized))
      });
      return this.convertFromServerFormat(saved, normalized.type);
    }

    async updateFeature(id, feature) {
      const normalized = this.normalizeFeature(feature);
      const meta = this.getFeatureTableMeta(normalized.type);
      const saved = await this.request(`${API_CONFIG.spatialBase}${meta.endpoint}/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(this.convertToServerFormat(normalized))
      });
      return this.convertFromServerFormat(saved, normalized.type);
    }

    async deleteFeature(id, type) {
      const meta = this.getFeatureTableMeta(type);
      return this.request(`${API_CONFIG.spatialBase}${meta.endpoint}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    }

    async importFeatures(features) {
      const groups = { POINT: [], LINE: [], POLYGON: [] };
      features.forEach((item) => {
        const feature = this.normalizeFeature(item);
        if (groups[feature.type]) groups[feature.type].push(this.convertToServerFormat(feature));
      });
      const results = [];
      for (const type of Object.keys(groups)) {
        if (!groups[type].length) continue;
        const meta = this.getFeatureTableMeta(type);
        const saved = await this.request(`${API_CONFIG.spatialBase}${meta.endpoint}/batch`, {
          method: 'POST',
          body: JSON.stringify(groups[type])
        });
        results.push(...this.convertFeaturesFromServer(saved, type));
      }
      return results;
    }

    async searchFeatures(keyword, type = '') {
      if (type) {
        const meta = this.getFeatureTableMeta(type);
        const rows = await this.request(`${API_CONFIG.spatialBase}${meta.endpoint}/search?keyword=${encodeURIComponent(keyword || '')}`, { method: 'GET' });
        return this.convertFeaturesFromServer(rows, type);
      }
      const rows = await this.request(`${API_CONFIG.spatialBase}/features/search?keyword=${encodeURIComponent(keyword || '')}`, { method: 'GET' });
      return this.convertFeaturesFromServer(rows);
    }

    getFeatureTableMeta(type) {
      const key = String(type || '').toUpperCase();
      const meta = FEATURE_TABLES[key];
      if (!meta) throw new APIError(`不支持的要素类型：${type}`);
      return meta;
    }

    normalizeFeature(feature) {
      const type = String(feature.type || feature.featureType || '').toUpperCase();
      const meta = this.getFeatureTableMeta(type);
      return {
        id: feature.id ?? null,
        name: feature.name || '',
        description: feature.description || '',
        type,
        featureType: type,
        tableName: meta.tableName,
        geometry: feature.geometry || feature.wktGeometry || feature.wkt_geometry || '',
        wktGeometry: feature.geometry || feature.wktGeometry || feature.wkt_geometry || '',
        color: feature.color || '#CD853F',
        createdTime: feature.createdTime || feature.created_time || null,
        updatedTime: feature.updatedTime || feature.updated_time || null
      };
    }

    convertToServerFormat(feature) {
      const normalized = this.normalizeFeature(feature);
      return {
        id: normalized.id,
        name: normalized.name,
        description: normalized.description,
        wktGeometry: normalized.geometry,
        color: normalized.color,
        featureType: normalized.type,
        tableName: normalized.tableName
      };
    }

    convertFromServerFormat(serverFeature, fallbackType = '') {
      const type = String(serverFeature.featureType || serverFeature.feature_type || serverFeature.type || fallbackType || '').toUpperCase();
      const meta = this.getFeatureTableMeta(type);
      return {
        id: serverFeature.id,
        name: serverFeature.name,
        description: serverFeature.description || '',
        type,
        featureType: type,
        tableName: serverFeature.tableName || serverFeature.table_name || meta.tableName,
        geometry: serverFeature.wktGeometry || serverFeature.wkt_geometry || serverFeature.geometry || '',
        color: serverFeature.color || '#CD853F',
        createdTime: serverFeature.createdTime || serverFeature.created_time || null,
        updatedTime: serverFeature.updatedTime || serverFeature.updated_time || null
      };
    }

    convertFeaturesFromServer(rows, fallbackType = '') {
      if (!Array.isArray(rows)) return [];
      return rows.map((item) => this.convertFromServerFormat(item, fallbackType));
    }
  }

  class AuthAPI extends BaseAPI {
    async healthCheck() {
      return this.request(`${API_CONFIG.authBase}/health`, { method: 'GET', timeout: 3000 });
    }

    async sendVerificationCode({ channel, target }) {
      return this.request(`${API_CONFIG.authBase}/verification-code`, {
        method: 'POST',
        body: JSON.stringify({ channel, target })
      });
    }

    async register({ username, password, channel, contact, verificationCode }) {
      const payload = {
        username,
        password,
        role: 'user',
        status: 'active',
        phone: channel === 'phone' ? contact : '',
        email: channel === 'email' ? contact : '',
        verificationCode
      };
      return this.request(`${API_CONFIG.authBase}/register`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }

    async login({ identifier, password }) {
      return this.request(`${API_CONFIG.authBase}/login`, {
        method: 'POST',
        body: JSON.stringify({ identifier, password })
      });
    }

    normalizeLoginResult(result) {
      const account = result.account || result.user || result;
      return {
        token: result.token || result.accessToken || '',
        account: this.normalizeAccount(account)
      };
    }

    normalizeAccount(account) {
      if (!account) return null;
      return {
        id: account.id,
        username: account.username,
        role: account.role || 'user',
        status: account.status || 'active',
        phone: account.phone || '',
        email: account.email || '',
        displayName: account.displayName || account.display_name || ''
      };
    }
  }

  class AccountAPI extends BaseAPI {
    async listAccounts() {
      const rows = await this.request(API_CONFIG.accountBase, { method: 'GET' });
      return this.convertAccountsFromServer(rows);
    }

    async setRole(id, role) {
      const row = await this.request(`${API_CONFIG.accountBase}/${encodeURIComponent(id)}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role })
      });
      return this.convertAccountFromServer(row);
    }

    async setStatus(id, status) {
      const row = await this.request(`${API_CONFIG.accountBase}/${encodeURIComponent(id)}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      return this.convertAccountFromServer(row);
    }

    convertAccountFromServer(account) {
      return {
        id: account.id,
        username: account.username,
        role: account.role || 'user',
        status: account.status || 'active',
        phone: account.phone || '',
        email: account.email || '',
        displayName: account.displayName || account.display_name || '',
        createdTime: account.createdTime || account.created_time || null,
        updatedTime: account.updatedTime || account.updated_time || null
      };
    }

    convertAccountsFromServer(rows) {
      if (!Array.isArray(rows)) return [];
      return rows.map((item) => this.convertAccountFromServer(item));
    }
  }

  class ConnectionManager {
    constructor(spatialApi, authApi) {
      this.spatialApi = spatialApi;
      this.authApi = authApi;
      this.connectionStatus = 'unknown';
    }

    async checkConnection() {
      try {
        await this.spatialApi.healthCheck();
        this.connectionStatus = 'connected';
      } catch (error) {
        this.connectionStatus = 'local';
      }
      if (typeof window.updateConnectionStatus === 'function') {
        window.updateConnectionStatus(this.connectionStatus);
      }
      return { status: this.connectionStatus };
    }

    async reconnect() {
      return this.checkConnection();
    }
  }

  const spatialAPI = new SpatialDataAPI();
  const authAPI = new AuthAPI();
  const accountAPI = new AccountAPI();
  const connectionManager = new ConnectionManager(spatialAPI, authAPI);

  window.API_CONFIG = API_CONFIG;
  window.FEATURE_TABLES = FEATURE_TABLES;
  window.APIError = APIError;
  window.spatialAPI = spatialAPI;
  window.authAPI = authAPI;
  window.accountAPI = accountAPI;
  window.connectionManager = connectionManager;
})();
