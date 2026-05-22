import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import authService from '../../services/auth/authService';

function ProtectedRoute() {
    const location = useLocation();
    const isAuthed = authService.isAuthenticated();

    if (!isAuthed) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    return <Outlet />;
}

export default ProtectedRoute;


