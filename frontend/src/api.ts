import type {
  Banner, Category, Member, OrderReceipt, Product, StaffSalesRow, Store, StoreSalesRow,
  ThemeKey, TopProductRow, Topping, User
} from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Lỗi ${res.status}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : ({} as T);
}

export const api = {
  login: (username: string, password: string) =>
    request<User>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  getTheme: () => request<{ theme: ThemeKey; shopName: string }>('/api/settings/theme'),
  setTheme: (theme: ThemeKey) =>
    request<{ theme: ThemeKey }>('/api/settings/theme', {
      method: 'PUT',
      body: JSON.stringify({ theme }),
    }),

  getPosMenu: () =>
    request<{
      categories: Category[];
      products: Product[];
      toppings: Topping[];
      banners: Banner[];
      theme: ThemeKey;
    }>('/api/pos/menu'),

  lookupMember: (phone: string) =>
    request<Member>(`/api/members/lookup?phone=${encodeURIComponent(phone)}`),

  createMember: (data: { phone: string; fullName: string; tierName: string; discountPercent: number }) =>
    request<Member>('/api/members', { method: 'POST', body: JSON.stringify(data) }),

  createOrder: (payload: {
    storeId: number;
    userId: number;
    memberPhone?: string;
    paymentMethod: 'Cash' | 'Transfer';
    cashReceived: number;
    note?: string;
    items: {
      productId: number;
      quantity: number;
      isGift: boolean;
      toppings: { id: number; name: string; price: number }[];
    }[];
  }) => request<OrderReceipt>('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),

  getOrders: (storeId?: number, userId?: number) => {
    const q = new URLSearchParams();
    if (storeId) q.set('storeId', String(storeId));
    if (userId) q.set('userId', String(userId));
    return request<any[]>(`/api/orders?${q.toString()}`);
  },
  getOrderReceipt: (id: number) => request<OrderReceipt>(`/api/orders/${id}`),

  // Admin
  getCategories: () => request<Category[]>('/api/admin/categories'),
  createCategory: (data: Omit<Category, 'id'>) =>
    request<{ id: number }>('/api/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id: number, data: Omit<Category, 'id'>) =>
    request('/api/admin/categories/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id: number) =>
    request('/api/admin/categories/' + id, { method: 'DELETE' }),

  getProducts: () => request<Product[]>('/api/admin/products'),
  createProduct: (data: any) =>
    request<{ id: number }>('/api/admin/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id: number, data: any) =>
    request('/api/admin/products/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id: number) =>
    request('/api/admin/products/' + id, { method: 'DELETE' }),

  getToppings: () => request<Topping[]>('/api/admin/toppings'),
  createTopping: (data: Omit<Topping, 'id'>) =>
    request<{ id: number }>('/api/admin/toppings', { method: 'POST', body: JSON.stringify(data) }),
  updateTopping: (id: number, data: Omit<Topping, 'id'>) =>
    request('/api/admin/toppings/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTopping: (id: number) =>
    request('/api/admin/toppings/' + id, { method: 'DELETE' }),

  getBanners: () => request<Banner[]>('/api/admin/banners'),
  createBanner: (data: Omit<Banner, 'id'>) =>
    request<{ id: number }>('/api/admin/banners', { method: 'POST', body: JSON.stringify(data) }),
  updateBanner: (id: number, data: Omit<Banner, 'id'>) =>
    request('/api/admin/banners/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBanner: (id: number) =>
    request('/api/admin/banners/' + id, { method: 'DELETE' }),

  uploadImage: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Lỗi tải ảnh (${res.status})`);
    }
    return res.json();
  },

  getStores: () => request<Store[]>('/api/admin/stores'),
  createStore: (data: Omit<Store, 'id'>) =>
    request<{ id: number }>('/api/admin/stores', { method: 'POST', body: JSON.stringify(data) }),
  updateStore: (id: number, data: Omit<Store, 'id'>) =>
    request('/api/admin/stores/' + id, { method: 'PUT', body: JSON.stringify(data) }),

  getUsers: () => request<User[]>('/api/admin/users'),
  createUser: (data: any) =>
    request<{ id: number }>('/api/admin/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id: number, data: any) =>
    request('/api/admin/users/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUser: (id: number) =>
    request('/api/admin/users/' + id, { method: 'DELETE' }),

  getMembers: () => request<Member[]>('/api/admin/members'),
  updateMember: (id: number, data: any) =>
    request('/api/admin/members/' + id, { method: 'PUT', body: JSON.stringify(data) }),

  getSalesReport: (params: { from?: string; to?: string; storeId?: number; userId?: number }) => {
    const q = new URLSearchParams();
    if (params.from) q.set('from', params.from);
    if (params.to) q.set('to', params.to);
    if (params.storeId) q.set('storeId', String(params.storeId));
    if (params.userId) q.set('userId', String(params.userId));
    return request<{
      byStaff: StaffSalesRow[];
      byStore: StoreSalesRow[];
      topProducts: TopProductRow[];
    }>(`/api/admin/reports/sales?${q.toString()}`);
  },
};
