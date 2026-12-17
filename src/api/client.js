const rawBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const BASE = rawBase ? (rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`) : '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Dashboard
  getDashboardSummary: (month = '2026-10') => request(`/dashboard/summary?month=${encodeURIComponent(month)}`),

  // Herd / Animals
  getAnimals: () => request('/animals'),
  createAnimal: (data) => request('/animals', { method: 'POST', body: JSON.stringify(data) }),
  updateAnimal: (id, data) => request(`/animals/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteAnimal: (id) => request(`/animals/${id}`, { method: 'DELETE' }),

  // Daily Milk Logs
  getMilkLogs: (month) => request(`/milk-logs${month ? `?month=${encodeURIComponent(month)}` : ''}`),
  upsertMilkLog: (data) => request('/milk-logs/upsert', { method: 'PUT', body: JSON.stringify(data) }),

  // Sales & Customers
  getCustomers: () => request('/sales/customers'),
  createCustomer: (data) => request('/sales/customers', { method: 'POST', body: JSON.stringify(data) }),
  getSales: (month) => request(`/sales${month ? `?month=${encodeURIComponent(month)}` : ''}`),
  createSale: (data) => request('/sales', { method: 'POST', body: JSON.stringify(data) }),
  recordSalePayment: (id, amount, notes) =>
    request(`/sales/${encodeURIComponent(id)}/payment`, {
      method: 'PATCH',
      body: JSON.stringify({ amount, notes }),
    }),
  deleteSale: (id) => request(`/sales/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Expenses & Categories
  getExpenses: (month) => request(`/expenses${month ? `?month=${encodeURIComponent(month)}` : ''}`),
  createExpense: (data) => request('/expenses', { method: 'POST', body: JSON.stringify(data) }),
  updateExpense: (id, data) => request(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),
  getExpenseCategories: () => request('/expenses/categories'),
  createExpenseCategory: (data) =>
    request('/expenses/categories', { method: 'POST', body: JSON.stringify(data) }),
};
