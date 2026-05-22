import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import authService from '../../services/auth/authService';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import ReportErrorButton from '../../components/common/ReportErrorButton';
import './NurseAdminDashboard.css';

function NurseAdminDashboard() {
  const role = authService.getUserRole();
  return (
    <div className="nurse-dashboard">
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <Container className="py-4">
          <Row className="justify-content-center">
            <Col md={10} lg={8}>
              <Card className="shadow-lg">
                <Card.Body className="p-5 text-center">
                  <h1 className="mb-3">Welcome</h1>
                  <p className="text-muted mb-0">This is the new simplified dashboard for the Nurse role.</p>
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

export default NurseAdminDashboard;