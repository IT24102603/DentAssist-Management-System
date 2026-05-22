import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import authService from '../../services/auth/authService';

function AdminRoute() {
  const location = useLocation();
  const isAuthed = authService.isAuthenticated();
  const role = authService.getUserRole();
  const isAdmin = ['Dentist','Nurse','ClinicManager','Receptionist','ITSupport'].includes(role || '');

  if (!isAuthed || !isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}

export default AdminRoute;


