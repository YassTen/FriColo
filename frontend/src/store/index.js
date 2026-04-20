import { create } from 'zustand';
import api from '../api/client';

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('fricolo_user') || 'null'),
  token: localStorage.getItem('fricolo_token') || null,
  group: null,
  members: [],

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('fricolo_token', data.token);
    localStorage.setItem('fricolo_user', JSON.stringify(data.user));
    set({ user: data.user, token: data.token });
    return data;
  },

  register: async (email, name, password, color) => {
    const { data } = await api.post('/auth/register', { email, name, password, color });
    localStorage.setItem('fricolo_token', data.token);
    localStorage.setItem('fricolo_user', JSON.stringify(data.user));
    set({ user: data.user, token: data.token });
    return data;
  },

  logout: () => {
    localStorage.removeItem('fricolo_token');
    localStorage.removeItem('fricolo_user');
    set({ user: null, token: null, group: null, members: [] });
  },

  fetchGroup: async () => {
    try {
      const { data } = await api.get('/groups/my');
      set({ group: data.group, members: data.members });
    } catch { /* no group yet */ }
  },

  createGroup: async (name) => {
    const { data } = await api.post('/groups', { name });
    const me = JSON.parse(localStorage.getItem('fricolo_user') || '{}');
    const updated = { ...me, group_id: data.group.id };
    localStorage.setItem('fricolo_user', JSON.stringify(updated));
    set({ group: data.group, user: updated });
    return data;
  },

  joinGroup: async (inviteCode) => {
    const { data } = await api.post('/groups/join', { inviteCode });
    const me = JSON.parse(localStorage.getItem('fricolo_user') || '{}');
    const updated = { ...me, group_id: data.group.id };
    localStorage.setItem('fricolo_user', JSON.stringify(updated));
    set({ group: data.group, user: updated });
    return data;
  },
}));

export const useProductStore = create((set, get) => ({
  products: [],
  stats: null,
  loading: false,
  lastConsumed: null, // Tracks the last consumed product for the smart banner

  fetch: async () => {
    set({ loading: true });
    try {
      const [prodRes, statsRes] = await Promise.all([
        api.get('/products'),
        api.get('/products/stats'),
      ]);
      set({ products: prodRes.data.products, stats: statsRes.data, loading: false });
    } catch { set({ loading: false }); }
  },

  addProducts: async (items) => {
    const { data } = await api.post('/products', items);
    await get().fetch();
    return data.products;
  },

  scanReceipt: async (file) => {
    const formData = new FormData();
    formData.append('receipt', file);
    
    // Axios automatically sets Content-Type to multipart/form-data with the correct boundary
    const { data } = await api.post('/receipts/scan', formData);
    await get().fetch();
    return data;
  },

  consume: async (id) => {
    const product = get().products.find(p => p.id === id);
    await api.delete(`/products/${id}`);
    set({ lastConsumed: product });
    await get().fetch();
  },

  clearLastConsumed: () => set({ lastConsumed: null }),
}));

export const useRecipeStore = create((set) => ({
  recipes: [],
  loading: false,

  fetch: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get('/recipes');
      set({ recipes: data.recipes, loading: false });
    } catch { set({ loading: false }); }
  },

  addRecipe: async (recipe) => {
    const { data } = await api.post('/recipes', recipe);
    set((s) => ({ recipes: [data.recipe, ...s.recipes] }));
    return data.recipe;
  },
}));
