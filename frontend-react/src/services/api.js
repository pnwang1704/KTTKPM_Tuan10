import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  login: async (username, password) => {
    const response = await api.post('/api/users/login', { username, password });
    return response.data;
  },
  register: async (username, password, role = 'USER') => {
    const response = await api.post('/api/users/register', { username, password, role });
    return response.data;
  },
};

export const foodService = {
  getAll: async () => {
    const response = await api.get('/api/foods');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/api/foods/${id}`);
    return response.data;
  },
};

export const orderService = {
  create: async (userId, foodId, quantity) => {
    const response = await api.post('/api/orders', { userId, foodId, quantity });
    return response.data;
  },
  getByUserId: async (userId) => {
    const response = await api.get(`/api/orders?userId=${userId}`);
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/api/orders/${id}`);
    return response.data;
  },
};

// WebSocket config url for real-time notifications
export const WEBSOCKET_URL = 'ws://localhost:8085/ws-notifications';
export default api;
