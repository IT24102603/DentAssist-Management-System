import React, { useEffect, useState } from 'react';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import adminService from '../../services/admin/adminService';
import authService from '../../services/auth/authService';

const AdminEditProfilePage = () => {
  const [form, setForm] = useState({ firstName: '', lastName: '', phoneNumber: '', dateOfBirth: '', profileImageDataUrl: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteMsg, setDeleteMsg] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const role = authService.getUserRole();

  useEffect(() => {
    (async () => {
      try {
        const me = await adminService.getMe();
        setForm({
          firstName: me.firstName || '',
          lastName: me.lastName || '',
          phoneNumber: me.phoneNumber || '',
          dateOfBirth: me.dateOfBirth || '',
          profileImageDataUrl: me.profileImageDataUrl || ''
        });
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const onFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setForm((f) => ({ ...f, profileImageDataUrl: dataUrl }));
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const updated = await adminService.updateMe(form);
      if (updated.profileImageDataUrl) authService.setUserAvatar(updated.profileImageDataUrl);
      window.alert('Profile updated');
    } catch (e) {
      setError(e.message);
    }
  };

  const onDelete = async (e) => {
    e.preventDefault();
    setDeleteMsg('');
    if (!window.confirm('Are you sure you want to permanently delete your account? This cannot be undone.')) return;
    try {
      const res = await fetch('http://localhost:8080/api/admin/me', {
        method: 'DELETE',
        headers: { 
          'Authorization': `Bearer ${authService.getToken()}`, 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ password: deletePassword })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || 'Failed');
      // Clear auth and redirect
      authService.logout && authService.logout();
      window.location.href = '/';
    } catch (err) {
      setDeleteMsg('Failed to delete account. Check your password.');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <div className="container py-4">
          <h3 className="mb-3">Edit My Profile</h3>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={onSubmit} style={{ maxWidth: 640 }}>
            <div className="d-flex align-items-start mb-4">
              <div className="me-4 text-center">
                <div style={{ width: 128, height: 128, borderRadius: '50%', background: '#eef2f7', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {form.profileImageDataUrl ? (
                    <img src={form.profileImageDataUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: 32, color: '#7a8794' }}>{(form.firstName?.charAt(0) || 'A').toUpperCase()}</span>
                  )}
                </div>
                <div className="mt-2" style={{ width: 128 }}>
                  <input type="file" accept="image/*" className="form-control form-control-sm" onChange={onFileChange} />
                </div>
              </div>
              <div className="flex-grow-1" style={{ maxWidth: 480 }}>
                <div className="mb-3">
                  <label className="form-label">First Name</label>
                  <input className="form-control" value={form.firstName} onChange={(e)=>setForm({...form, firstName: e.target.value})} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Last Name</label>
                  <input className="form-control" value={form.lastName} onChange={(e)=>setForm({...form, lastName: e.target.value})} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Phone Number</label>
                  <input className="form-control" value={form.phoneNumber} onChange={(e)=>setForm({...form, phoneNumber: e.target.value})} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Date of Birth</label>
                  <input type="date" className="form-control" value={form.dateOfBirth || ''} onChange={(e)=>setForm({...form, dateOfBirth: e.target.value})} />
                </div>
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Save Changes</button>
          </form>

          {/* Delete Account Section */}
          <div className="mt-5" style={{ maxWidth: 640 }}>
            <div className="card border-danger">
              <div className="card-body">
                <h5 className="card-title text-danger">Delete Account</h5>
                {deleteMsg && <div className="alert alert-danger">{deleteMsg}</div>}
                <form onSubmit={onDelete}>
                  <div className="mb-3">
                    <label className="form-label">Confirm Password</label>
                    <input 
                      type="password" 
                      className="form-control" 
                      value={deletePassword} 
                      onChange={(e) => setDeletePassword(e.target.value)} 
                      placeholder="Enter your password" 
                      required 
                    />
                  </div>
                  <button type="submit" className="btn btn-danger">Delete My Account</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminEditProfilePage;


