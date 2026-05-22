import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import authService from '../../services/auth/authService';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import ReportErrorButton from '../../components/common/ReportErrorButton';
import './ClinicManagerAdminDashboard.css';

function ClinicManagerAdminDashboard() {
  const role = authService.getUserRole();

  return (                         
    <div className="clinic-manager-dashboard">
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <Container className="py-4">
          <Row className="justify-content-center">
            <Col md={10} lg={8}>
              <Card className="shadow-lg">
                <Card.Body className="p-5 text-center">
                  <div className="mb-4">
                    <div className="fs-1 mb-3">🏥</div>
                    <h1 className="mb-3">Welcome, Clinic Manager!</h1>
                    <p className="text-muted mb-4">Manage your clinic operations and staff assignments using the navigation menu.</p>
                  </div>
                  
                  <div className="mt-4 text-muted">
                    <small>Use the sidebar navigation to access staff management and other administrative functions</small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
      <ReportErrorButton />
    </div>
  );
}

export default ClinicManagerAdminDashboard;
