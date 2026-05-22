import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import './ITSupportAdminDashboard.css';

function ITSupportAdminDashboard() {
  const role = authService.getUserRole();
  const navigate = useNavigate();

  return (
    <div className="it-support-dashboard">
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <Container className="py-4">
          <Row className="mb-4">
            <Col>
              <h2>🛠️ IT Support Dashboard</h2>
              <p className="text-muted">System administration and maintenance tools</p>
            </Col>
          </Row>


          <Row className="justify-content-center">
            <Col md={10} lg={8}>
              <Card className="shadow-lg">
                <Card.Body className="p-5 text-center">
                  <h1 className="mb-3">Welcome</h1>
                  <p className="text-muted mb-4">This is the IT Support dashboard for system administration and maintenance.</p>
                  
                  <div className="d-grid gap-3">
                    <Button 
                      variant="success" 
                      size="lg"
                      onClick={() => navigate('/admin/it-support/database-backup')}
                    >
                      💾 Database Backup
                    </Button>
                    
                    <Button 
                      variant="info" 
                      size="lg"
                      onClick={() => navigate('/admin/it-support/error-reports')}
                    >
                      🐛 View Error Reports
                    </Button>
                    
                    <Button 
                      variant="warning" 
                      size="lg"
                      onClick={() => navigate('/admin/it-support/logins')}
                    >
                      📊 Login Statistics
                    </Button>
                    
                    <Button 
                      variant="secondary" 
                      size="lg"
                      onClick={() => navigate('/admin/it-support/manage-passwords')}
                    >
                      🔐 Password Management
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
}

export default ITSupportAdminDashboard;
