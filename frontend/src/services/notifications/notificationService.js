const API_BASE_URL = 'http://localhost:8080/api/notifications';
import authService from '../auth/authService';

const notificationService = {
  async getNotifications() {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}`, { headers });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to fetch notifications');
  },

  async getUnreadCount() {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/unread-count`, { headers });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to fetch unread count');
  },

  async markAllAsRead() {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/mark-all-read`, { 
      method: 'POST', 
      headers 
    });
    const data = await res.json();
    if (res.ok && data.success) return true;
    throw new Error(data.message || 'Failed to mark all as read');
  },

  async markAsRead(notificationId) {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/${notificationId}/mark-read`, { 
      method: 'POST', 
      headers 
    });
    const data = await res.json();
    if (res.ok && data.success) return true;
    throw new Error(data.message || 'Failed to mark as read');
  }
};

export default notificationService;
