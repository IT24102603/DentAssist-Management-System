const API_BASE_URL = 'http://localhost:8080/api/admin';

import authService from '../auth/authService';

const adminService = {
  async getMe() {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/me`, { headers });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to fetch profile');
  },

  async updateMe(payload) {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/me`, { method: 'PUT', headers, body: JSON.stringify(payload) });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to update profile');
  },

  async listDoctors() {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/doctors`, { headers });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to fetch doctors');
  }
};

export default adminService;


