import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Container, Row, Table } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';
import './PatientAppointmentsPage.css';

function PatientAppointmentsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const token = authService.getToken();
        if (!token) { navigate('/login'); return; }
        const res = await fetch('http://localhost:8080/api/appointments/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) throw new Error('Failed');
        setItems(Array.isArray(json.data) ? json.data : []);
      } catch (e) {
        setError('Failed to load appointments');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [navigate]);

  const formatDate = (d) => d ? new Date(d).toLocaleDateString() : '-';
  const formatTime = (t) => t ? new Date(`2000-01-01T${t}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-';

  const canCancel = (a) => {
    const now = new Date();
    const date = new Date(a.appointmentDate);
    const [hh, mm] = (a.appointmentTime || '00:00').split(':').map(Number);
    date.setHours(hh || 0, mm || 0, 0, 0);
    const diffMs = date - now;
    const diffHours = diffMs / (1000 * 60 * 60);
    return diffHours > 1 && a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && a.status !== 'REJECTED';
  };

  return (
    <div className="patient-appointments-page">
    <Container className="py-4">
      <Row className="mb-3">
        <Col>
          <h3>My Appointments</h3>
        </Col>
      </Row>
      <Row>
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              {loading ? (
                <div>Loading...</div>
              ) : error ? (
                <Alert variant="danger">{error}</Alert>
              ) : items.length === 0 ? (
                <div className="text-muted">No appointments</div>
              ) : (
                <Table responsive hover className="align-middle appointments-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Service</th>
                      <th>Doctor</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(a => (
                      <tr key={a.id}>
                        <td>{formatDate(a.appointmentDate)}</td>
                        <td>{formatTime(a.appointmentTime)}</td>
                        <td>{a.serviceType || '-'}</td>
                        <td>{a.assignedDoctor || a.doctorPreference || '-'}</td>
                        <td>
                          {a.status === 'CANCELLED' && a.cancelledByPatient ? (
                            <Badge bg="secondary">Cancelled by you</Badge>
                          ) : a.status === 'REJECTED' ? (
                            <Badge bg="danger">Rejected</Badge>
                          ) : a.status === 'COMPLETED' ? (
                            <Badge bg="success">Completed</Badge>
                          ) : a.status === 'CONFIRMED' ? (
                            <Badge bg="success">Confirmed</Badge>
                          ) : a.status === 'APPROVED' ? (
                            <Badge bg="success">Approved</Badge>
                          ) : (
                            <Badge bg="primary">Pending</Badge>
                          )}
                        </td>
                        <td>
                          {canCancel(a) && (
                            <Button size="sm" variant="outline-danger" onClick={async () => {
                              try {
                                const token = authService.getToken();
                                const res = await fetch(`http://localhost:8080/api/appointments/${a.id}/cancel`, {
                                  method: 'POST',
                                  headers: { 'Authorization': `Bearer ${token}` }
                                });
                                const json = await res.json().catch(() => ({}));
                                if (!res.ok || !json.success) throw new Error(json.message || 'Cancel failed');
                                setItems(items.map(it => it.id === a.id ? json.data : it));
                              } catch (e) {
                                alert(e.message || 'Cancel failed');
                              }
                            }}>Cancel</Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
              <div className="text-end">
                <Button className="back-btn" variant="outline-secondary" onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
    </div>
  );
}

export default PatientAppointmentsPage;


