const API_BASE_URL = 'http://localhost:8080/api/auth';

class AuthService {
  // Login user
  async login(credentials) {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok && data.success && data.data?.token) {
        this.setAuthData(data.data);
        return { success: true, data: data.data };
      } else {
        return { success: false, error: data.message || 'Login failed' };
      }
    } catch (error) {
      return { success: false, error: 'Network error occurred' };
    }
  }

  // Admin login
  async adminLogin(credentials) {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok && data.success && data.data?.token) {
        this.setAuthData(data.data);
        return { success: true, data: data.data };
      } else {
        return { success: false, error: data.message || 'Login failed' };
      }
    } catch (error) {
      return { success: false, error: 'Network error occurred' };
    }
  }

  // Register new user (patient)
  async register(userData) {
    if (!userData || Object.keys(userData).length === 0) {
      console.log('Error: userData is empty or invalid');
      return { success: false, error: 'No user data provided' };
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (response.ok && data.success && data.data && data.data.token) {
        this.setAuthData(data.data);
        return { success: true, data: data.data };
      } else {
        return { success: false, error: data.message || data.error || 'Registration failed' };
      }
    } catch (error) {
      return { success: false, error: 'Network error occurred' };
    }
  }

  // Logout user
  async logout() {
    try {
      const token = this.getToken();
      if (token) {
        await fetch(`${API_BASE_URL}/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearAuthData();
    }
  }

  // Store authentication data
  setAuthData(payload) {
    const { token, user } = payload;

    const normalizedRole = this.normalizeRole(user.role);

    localStorage.setItem('token', token);
    localStorage.setItem('userRole', normalizedRole);
    localStorage.setItem('userId', user.id);
    localStorage.setItem('userEmail', user.email);
    localStorage.setItem('userName', `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email);
    if (user.profileImageDataUrl) {
      localStorage.setItem('userAvatar', user.profileImageDataUrl);
    }

    // 🔥 trigger event
    window.dispatchEvent(new Event("authChanged"));
  }

  getToken() {
    return localStorage.getItem('token');
  }

  getUserRole() {
    return localStorage.getItem('userRole');
  }

  getUser() {
    return {
      id: localStorage.getItem('userId'),
      email: localStorage.getItem('userEmail'),
      name: localStorage.getItem('userName'),
      role: localStorage.getItem('userRole'),
      avatar: localStorage.getItem('userAvatar') || null,
    };
  }

  getUserName() {
    return localStorage.getItem('userName') || localStorage.getItem('userEmail') || 'User';
  }

  isAuthenticated() {
    const token = this.getToken();
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp > currentTime;
    } catch {
      return false;
    }
  }

  clearAuthData() {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    localStorage.removeItem('userAvatar');

    // 🔥 trigger event
    window.dispatchEvent(new Event("authChanged"));
  }

  normalizeRole(role) {
    if (!role) return '';
    const r = String(role).toUpperCase();
    switch (r) {
      case 'DENTIST': return 'Dentist';
      case 'NURSE': return 'Nurse';
      case 'CLINIC_MANAGER': return 'ClinicManager';
      case 'RECEPTIONIST': return 'Receptionist';
      case 'IT_SUPPORT': return 'ITSupport';
      case 'PATIENT': return 'Patient';
      default: return role;
    }
  }

  getAuthHeader() {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  setUserAvatar(dataUrl) {
    if (dataUrl) localStorage.setItem('userAvatar', dataUrl);
    window.dispatchEvent(new Event("authChanged"));
  }
}

const authService = new AuthService();
export default authService;
