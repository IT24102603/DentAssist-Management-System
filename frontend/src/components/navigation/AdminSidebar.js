import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const AdminSidebar = ({ role }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (path) => location.pathname === path;

  const roleToDashboard = {
    'Dentist': '/admin/dentist',
    'Nurse': '/admin/nurse',
    'ClinicManager': '/admin/clinic-manager',
    'Receptionist': '/admin/receptionist',
    'ITSupport': '/admin/it-support'
  };

  const linkBase = 'nav-link d-flex align-items-center px-3 py-2 rounded';
  const linkStyle = (active) => `${linkBase} ${active ? 'active bg-primary text-white' : 'text-dark'} `;

  return (
    <div style={{ width: 280, minHeight: '100vh', paddingTop: 80, background: '#ffffff', borderRight: '1px solid #e6eaef', position: 'sticky', top: 0 }}>
      <div className="p-3 border-bottom" style={{ background: '#f8fafc' }}>
        <button className="btn btn-primary w-100" onClick={() => navigate(roleToDashboard[role] || '/admin')}>← Back to Dashboard</button>
      </div>

      <div className="p-3">
        <div className="text-uppercase text-muted small mb-2">Profile</div>
        <div className="nav flex-column gap-2">
          <Link to="/admin/edit-profile" className={linkStyle(isActive('/admin/edit-profile'))}>
            <span className="me-2">👤</span>
            <span>Edit My Profile</span>
          </Link>
        </div>

        {role === 'Receptionist' && (
          <>
            <div className="text-uppercase text-muted small mt-4 mb-2">Appointments</div>
            <div className="nav flex-column gap-2">
              <Link to="/admin/receptionist/appointments" className={linkStyle(isActive('/admin/receptionist/appointments'))}>
                <span className="me-2">📅</span>
                <span>Manage Appointments</span>
              </Link>
            </div>
            
            <div className="text-uppercase text-muted small mt-4 mb-2">Billing</div>
            <div className="nav flex-column gap-2">
              <Link to="/admin/receptionist/bills" className={linkStyle(isActive('/admin/receptionist/bills'))}>
                <span className="me-2">💰</span>
                <span>Bill Management</span>
              </Link>
            </div>
          </>
        )}

        {role === 'Dentist' && (
          <>
            <div className="text-uppercase text-muted small mt-4 mb-2">Appointments</div>
            <div className="nav flex-column gap-2">
              <Link to="/admin/dentist/scheduled" className={linkStyle(isActive('/admin/dentist/scheduled'))}>
                <span className="me-2">🗓️</span>
                <span>Scheduled Appointments</span>
              </Link>
              <Link to="/admin/dentist/completed" className={linkStyle(isActive('/admin/dentist/completed'))}>
                <span className="me-2">✅</span>
                <span>Completed Appointments</span>
              </Link>
            </div>
          </>
        )}

        {role === 'Nurse' && (
          <>
            <div className="text-uppercase text-muted small mt-4 mb-2">Patient Care</div>
            <div className="nav flex-column gap-2">
              <Link to="/admin/nurse/manage" className={linkStyle(isActive('/admin/nurse/manage'))}>
                <span className="me-2">👩‍⚕️</span>
                <span>Manage</span>
              </Link>
            </div>
          </>
        )}
                                    
        {(role === 'ClinicManager' || role === 'CLINIC_MANAGER') && (
          <>
            <div className="text-uppercase text-muted small mt-4 mb-2">Management</div>
            <div className="nav flex-column gap-2">
              <Link to="/admin/manage-staff" className={linkStyle(isActive('/admin/manage-staff'))}>
                <span className="me-2">👥</span>
                <span>Manage Staff</span>
              </Link>
            </div>
            
            <div className="text-uppercase text-muted small mt-4 mb-2">Reports & Billing</div>
            <div className="nav flex-column gap-2">
              <Link to="/admin/clinic-manager/reports" className={linkStyle(isActive('/admin/clinic-manager/reports'))}>
                <span className="me-2">📊</span>
                <span>Reports & Billing</span>
              </Link>
            </div>
          </>
        )}

        {role === 'ITSupport' && (
          <>
            <div className="text-uppercase text-muted small mt-4 mb-2">System Management</div>
            <div className="nav flex-column gap-2">
              <Link to="/admin/it-support/logins" className={linkStyle(isActive('/admin/it-support/logins'))}>
                <span className="me-2">🔐</span>
                <span>Logins</span>
              </Link>
              <Link to="/admin/it-support/manage-passwords" className={linkStyle(isActive('/admin/it-support/manage-passwords'))}>
                <span className="me-2">🔑</span>
                <span>Manage Passwords</span>
              </Link>
              <Link to="/admin/it-support/error-reports" className={linkStyle(isActive('/admin/it-support/error-reports'))}>
                <span className="me-2">🐛</span>
                <span>Error Reports</span>
              </Link>
              <Link to="/admin/it-support/database-backup" className={linkStyle(isActive('/admin/it-support/database-backup'))}>
                <span className="me-2">💾</span>
                <span>Database Backup</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminSidebar;


