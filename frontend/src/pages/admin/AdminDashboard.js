import React, { useEffect } from 'react';
import { Button, Card, Col, Container, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';
import './AdminDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    // If already authenticated, route directly based on role
    if (authService.isAuthenticated()) {
      const role = authService.getUserRole();
      const roleToPath = {
        'Dentist': '/admin/dentist',
        'Nurse': '/admin/nurse',
        'ClinicManager': '/admin/clinic-manager',
        'Receptionist': '/admin/receptionist',
        'ITSupport': '/admin/it-support'
      };
      if (role && roleToPath[role]) {
        navigate(roleToPath[role], { replace: true });
      }
    }
  }, [navigate]);

  return (
    <div className="admin-dashboard">
      <Container className="py-4">
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="text-center">
              <h1 className="display-4 text-primary mb-3">
                <i className="bi bi-person-gear me-2"></i>
                DentAssist Admin Portal
              </h1>
              <p className="lead text-muted mb-4">
                Select your role to access the appropriate admin dashboard
              </p>
            </div>
          </Col>
        </Row>


        {/* Simple CTA Buttons */}
        <Row className="justify-content-center">
          <Col lg={6}>
            <Card className="shadow-lg text-center">
              <Card.Body className="p-5">
                <h3 className="mb-4">Admin Access</h3>
                <p className="text-muted mb-4">Choose an action to continue</p>
                <div className="d-flex justify-content-center gap-3 flex-wrap">
                  <Button size="lg" className="dental-primary" onClick={() => navigate('/admin/login')}>
                    🔐 Admin Login
                  </Button>
                  <Button size="lg" className="dental-secondary" onClick={() => navigate('/admin/signup')}>
                    ✨ Admin Sign Up
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

      </Container>
    </div>
  );
}

export default AdminDashboard;
