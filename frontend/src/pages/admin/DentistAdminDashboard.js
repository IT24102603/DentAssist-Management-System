import React, { useEffect } from 'react';
import { Button, Card, Col, Container, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import ReportErrorButton from '../../components/common/ReportErrorButton';
import authService from '../../services/auth/authService';
import './DentistAdminDashboard.css';

function DentistAdminDashboard() {
  const role = authService.getUserRole();
  const navigate = useNavigate();

  useEffect(() => {
    if (role !== 'Dentist') {
      navigate('/admin');
      return;
    }
  }, [role, navigate]);

  const handleViewScheduled = () => {
    navigate('/admin/dentist/scheduled');
  };

  const handleViewCompleted = () => {
    navigate('/admin/dentist/completed');
  };

  return (
    <div className="dentist-dashboard">
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <Container className="py-4">
          <Row className="justify-content-center">
            <Col md={10} lg={8}>
              <Card className="shadow-lg">
                <Card.Body className="p-5 text-center">
                  <div className="mb-4">
                    <div className="fs-1 mb-3">🦷</div>
                    <h1 className="mb-3">Welcome, Doctor!</h1>
                    <p className="text-muted mb-4">Manage your appointments and patient treatments</p>
                  </div>
                  
                  <div className="d-grid gap-3">
                    <Button 
                      variant="primary" 
                      size="lg" 
                      onClick={handleViewScheduled}
                      className="px-4 py-3"
                    >
                      📅 View Scheduled Appointments
                    </Button>
                    <Button 
                      variant="success" 
                      size="lg" 
                      onClick={handleViewCompleted}
                      className="px-4 py-3"
                    >
                      ✅ View Completed Appointments
                    </Button>
                  </div>
                  
                  <div className="mt-4 text-muted">
                    <small>Access your scheduled and completed appointments</small>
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

export default DentistAdminDashboard;
