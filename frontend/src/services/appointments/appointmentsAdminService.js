const API_BASE_URL = 'http://localhost:8080/api/appointments';
import authService from '../auth/authService';

const appointmentsAdminService = {
  async listAll() {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/all`, { headers });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to fetch appointments');
  },

  async listByDate(dateStr) {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/by-date?date=${encodeURIComponent(dateStr)}`, { headers });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to fetch appointments by date');
  },

  async approveTime(id, approved) {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/${id}/approve-time?approved=${approved}`, { method: 'PUT', headers });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to update time approval');
  },

  async approveDoctor(id, approved) {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/${id}/approve-doctor?approved=${approved}`, { method: 'PUT', headers });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to update doctor approval');
  },

  async assignDoctor(id, name) {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/${id}/assign-doctor?name=${encodeURIComponent(name)}`, { method: 'PUT', headers });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to assign doctor');
  },

  async assignDentist(id, dentistId, name) {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/${id}/assign-dentist?dentistId=${dentistId}&name=${encodeURIComponent(name)}`, { method: 'PUT', headers });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to assign dentist');
  },

  async reject(id, reason) {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/${id}/reject?reason=${encodeURIComponent(reason || '')}`, { method: 'PUT', headers });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to reject appointment');
  },

  async updateDentistAssignment(id, dentistId, doctorName) {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const url = `${API_BASE_URL}/${id}/update-dentist?dentistId=${encodeURIComponent(dentistId)}${doctorName ? `&name=${encodeURIComponent(doctorName)}` : ''}`;
    const res = await fetch(url, { 
      method: 'PUT', 
      headers 
    });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to update dentist assignment');
  },

  async getPendingAppointments() {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/pending`, { headers });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to fetch pending appointments');
  },

  async confirmAppointment(id, dentistId) {
    const headers = { 'Content-Type': 'application/json', ...authService.getAuthHeader() };
    const res = await fetch(`${API_BASE_URL}/${id}/confirm?dentistId=${encodeURIComponent(dentistId)}`, { 
      method: 'PUT', 
      headers 
    });
    const data = await res.json();
    if (res.ok && data.success) return data.data;
    throw new Error(data.message || 'Failed to confirm appointment');
  }
};

export default appointmentsAdminService;


