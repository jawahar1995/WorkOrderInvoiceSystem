import axios from 'axios';
export default axios.create({ baseURL: '/api' });
export const errorText = (e) => e.response?.data?.message || 'Cannot reach the server';
export const money = (n) => `$${Number(n || 0).toFixed(2)}`;
