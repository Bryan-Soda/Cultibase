const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.error || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}

// ── Read endpoints ──

export const getOwnerRanch = (userId) => requestJson(`/ranch/${userId}`);
export const getRanchSummary = (ranchId) => requestJson(`/ranch-summary/${ranchId}`);
export const getRanchStaff = (ranchId) => requestJson(`/staff/${ranchId}`);
export const getInventory = (ranchId) => requestJson(`/inventory/${ranchId}`);
export const getWorkers = (ranchId) => requestJson(`/workers/${ranchId}`);
export const getCrews = (ranchId) => requestJson(`/crews/${ranchId}`);
export const getProducts = () => requestJson('/products');
export const getAlmonds = () => requestJson('/almonds');
export const getProfitRanking = (ranchId) => requestJson(`/profit-ranking/${ranchId}`);
export const getApplications = (ranchId) => requestJson(`/applications/${ranchId}`);
export const getFieldPlantings = (fieldId) => requestJson(`/planted-info/${fieldId}`);
export const getActiveFields = (ranchId) => requestJson(`/active-fields/${ranchId}`);
export const getUnplantedAlmonds = (ranchId) => requestJson(`/unplanted-almonds/${ranchId}`);
export const getInventoryByCategory = (ranchId, category) =>
  requestJson(`/inventory-by-category/${ranchId}?category=${encodeURIComponent(category)}`);

// ── Users ──

export const inviteUser = (ownerId, payload) =>
  requestJson(`/users/${ownerId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

// ── Admin endpoints ──

export const getAdminStockAlerts = (userId) => requestJson(`/admin/stock-alerts/${userId}`);
export const getAdminRanches = (userId) => requestJson(`/admin/ranches/${userId}`);
export const getAdminUsers = (userId) => requestJson(`/admin/users/${userId}`);
export const createAdminUser = (userId, payload) =>
  requestJson(`/admin/users/${userId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

// ── Workers CRUD ──

export const addWorker = (ranchId, payload) =>
  requestJson(`/workers/${ranchId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateWorker = (workerId, payload) =>
  requestJson(`/workers/${workerId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteWorker = (workerId) =>
  requestJson(`/workers/${workerId}`, {
    method: 'DELETE',
  });

// ── Fields CRUD ──

export const addField = (ranchId, payload) =>
  requestJson(`/fields/${ranchId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateField = (fieldId, payload) =>
  requestJson(`/fields/${fieldId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteField = (fieldId) =>
  requestJson(`/fields/${fieldId}`, {
    method: 'DELETE',
  });

// ── Field Plantings CRUD ──

export const addFieldPlanting = (fieldId, payload) =>
  requestJson(`/field-plantings/${fieldId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateFieldPlanting = (plantingId, payload) =>
  requestJson(`/field-plantings/${plantingId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteFieldPlanting = (plantingId) =>
  requestJson(`/field-plantings/${plantingId}`, {
    method: 'DELETE',
  });

// ── Crews CRUD ──

export const addCrew = (ranchId, payload) =>
  requestJson(`/crews/${ranchId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateCrew = (crewId, payload) =>
  requestJson(`/crews/${crewId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteCrew = (crewId) =>
  requestJson(`/crews/${crewId}`, {
    method: 'DELETE',
  });

// ── Inventory CRUD ──

export const addInventoryItem = (ranchId, payload) =>
  requestJson(`/inventory/${ranchId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateInventoryItem = (inventoryId, payload) =>
  requestJson(`/inventory/${inventoryId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteInventoryItem = (inventoryId) =>
  requestJson(`/inventory/${inventoryId}`, {
    method: 'DELETE',
  });
