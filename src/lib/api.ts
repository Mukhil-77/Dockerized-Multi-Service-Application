import { authStorage } from './supabase';

const API_URL = 'http://localhost:3001/api';

// Helper function to transform MongoDB _id to id
function transformData(data: any): any {
  if (Array.isArray(data)) {
    return data.map(item => transformData(item));
  }
  
  if (data && typeof data === 'object') {
    const transformed = { ...data };
    if (transformed._id && !transformed.id) {
      transformed.id = transformed._id;
    }
    return transformed;
  }
  
  return data;
}

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = authStorage.getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Request failed');
  }

  const data = await response.json();
  return transformData(data);
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      fetchAPI('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    signup: (email: string, password: string, full_name: string, role: string) =>
      fetchAPI('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password, full_name, role }),
      }),
    logout: () => fetchAPI('/auth/logout', { method: 'POST' }),
    me: () => fetchAPI('/auth/me'),
  },

  inventory: {
    getAll: () => fetchAPI('/inventory'),
    getById: (id: string) => fetchAPI(`/inventory/${id}`),
    create: (data: { name: string; category: string; price: number; quantity: number; reorder_level: number }) =>
      fetchAPI('/inventory', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: { name: string; category: string; price: number; quantity: number; reorder_level: number }) =>
      fetchAPI(`/inventory/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`/inventory/${id}`, { method: 'DELETE' }),
    getLowStock: () => fetchAPI('/inventory/low-stock/alert'),
  },

  customers: {
    getAll: () => fetchAPI('/customers'),
    getById: (id: string) => fetchAPI(`/customers/${id}`),
    create: (data: { name: string; phone: string; email?: string }) =>
      fetchAPI('/customers', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: { name: string; phone: string; email?: string }) =>
      fetchAPI(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    searchByPhone: (phone: string) => fetchAPI(`/customers/search/phone/${phone}`),
  },

  purchases: {
    create: (data: { customer_id?: string; items: { product_id: string; quantity: number }[]; payment_method: string }) =>
      fetchAPI('/purchases', { method: 'POST', body: JSON.stringify(data) }),
    getAll: () => fetchAPI('/purchases'),
    getById: (id: string) => fetchAPI(`/purchases/${id}`),
    getByCustomer: (customer_id: string) => fetchAPI(`/purchases/customer/${customer_id}`),
  },

  payments: {
    getMethods: () => fetchAPI('/payments/methods'),
    validate: (amount: number, payment_method: string) =>
      fetchAPI('/payments/validate', { method: 'POST', body: JSON.stringify({ amount, payment_method }) }),
    getHistory: () => fetchAPI('/payments/history'),
  },

  reports: {
    getLowStock: () => fetchAPI('/reports/low-stock'),
    getUnsoldProducts: () => fetchAPI('/reports/unsold-products'),
    getTopCustomers: () => fetchAPI('/reports/top-customers'),
    getTopSellers: () => fetchAPI('/reports/top-sellers'),
    getSalesSummary: () => fetchAPI('/reports/sales-summary'),
  },
};
