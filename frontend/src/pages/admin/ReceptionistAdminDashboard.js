import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import ReportErrorButton from '../../components/common/ReportErrorButton';
import './ReceptionistAdminDashboard.css';

function ReceptionistAdminDashboard() {
  const navigate = useNavigate();
  const role = authService.getUserRole();
  return (
    <div className="receptionist-dashboard">
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <Container className="py-4">
          <Row className="mb-4">
            <Col>
              <div className="d-flex justify-content-between align-items-center">
                <h2 className="mb-0">Receptionist Dashboard</h2>
                <div />
              </div>
            </Col>
          </Row>
          <Row className="justify-content-center">
            <Col md={10} lg={8}>
              <Card className="shadow-lg">
                <Card.Body className="p-5 text-center">
                  <h1 className="mb-3">Welcome</h1>
                  <p className="text-muted mb-0">Use the left navigation to manage appointments or edit your profile.</p>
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

export default ReceptionistAdminDashboard;
