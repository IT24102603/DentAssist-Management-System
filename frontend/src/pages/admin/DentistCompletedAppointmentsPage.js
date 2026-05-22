import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Row, Spinner, Table } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import authService from '../../services/auth/authService';

function DentistCompletedAppointmentsPage() {
  const navigate = useNavigate();
  const role = authService.getUserRole();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const dentistId = useMemo(() => {
    const user = authService.getUser();
    return user?.id ? String(user.id) : null;
  }, []);

  const dentistName = useMemo(() => {
    const user = authService.getUser();
    return user?.name || user?.email || '';
  }, []);

  useEffect(() => {
    if (role !== 'Dentist') {
      navigate('/admin');
      return;
    }
    loadCompletedAppointments();
  }, [role, navigate, dentistId]);

  const loadCompletedAppointments = async () => {
    if (!dentistId) return;
    try {
      setLoading(true);
      setError('');
      const token = authService.getToken();
      const url = `http://localhost:8080/api/appointments/for-dentist?dentistId=${dentistId}`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json().catch(() => ({}));

      if (!res.ok || !json.success) throw new Error(json.message || `Server error: ${res.status}`);

      // Filter for completed appointments
      const completedAppointments = (Array.isArray(json.data) ? json.data : []).filter(
        apt => apt.status === 'COMPLETED'
      );

      setAppointments(completedAppointments);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      CANCELLED: { bg: 'secondary', text: 'Cancelled' },
      REJECTED: { bg: 'danger', text: 'Rejected' },
      COMPLETED: { bg: 'success', text: 'Completed' },
      CONFIRMED: { bg: 'success', text: 'Confirmed' },
      APPROVED: { bg: 'success', text: 'Approved' },
      PENDING: { bg: 'primary', text: 'Pending' }
    };
    const info = statusMap[status] || { bg: 'primary', text: status };
    return <Badge bg={info.bg}>{info.text}</Badge>;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  const formatTime = (timeString) => timeString || '-';

  const handleViewDetails = (appointmentId) => {
    navigate(`/admin/dentist/appointment/${appointmentId}`);
  };

  if (loading) {
    return (
      <div>
        <AdminHeader />
        <div className="d-flex" style={{ paddingTop: 64 }}>
          <AdminSidebar role={role} />
          <div className="container py-4 d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Loading...</span>
            </Spinner>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <div className="container py-4">
          <div className="page-header d-flex align-items-center justify-content-between mb-4">
            <div>
              <h3 className="mb-1">Completed Appointments</h3>
              <p className="text-muted mb-0">View completed appointments and treatment details</p>
            </div>
            <Badge bg="success" className="fs-6">
              {appointments.length} Completed
            </Badge>
          </div>

          {error && <Alert variant="danger" className="mb-4">{error}</Alert>}

          {appointments.length === 0 ? (
            <Card className="text-center p-5">
              <Card.Body>
                <div className="mb-3">
                  <span style={{ fontSize: '4rem' }}>✅</span>
                </div>
                <h5>No Completed Appointments</h5>
                <p className="text-muted">You don't have any completed appointments yet.</p>
                <Button variant="primary" onClick={() => navigate('/admin/dentist/scheduled')}>
                  View Scheduled Appointments
                </Button>
              </Card.Body>
            </Card>
          ) : (
            <Row>
              {appointments.map(appointment => (
                <Col lg={6} xl={4} key={appointment.id} className="mb-4">
                  <Card className="h-100 shadow-sm">
                    <Card.Header className="bg-success text-white">
                      <div className="d-flex justify-content-between align-items-center">
                        <h6 className="mb-0">✅ Completed</h6>
                        <Badge bg="light" text="dark">
                          {appointment.serviceType || 'General'}
                        </Badge>
                      </div>
                    </Card.Header>
                    <Card.Body>
                      <div className="appointment-info mb-3">
                        <div className="info-item mb-2">
                          <strong>Patient:</strong>
                          <div className="text-primary">
                            {appointment.patientFirstName || appointment.contactName || '-'} {appointment.patientLastName || ''}
                          </div>
                        </div>
                        <div className="info-item mb-2">
                          <strong>Date & Time:</strong>
                          <div>
                            {formatDate(appointment.appointmentDate)} at {formatTime(appointment.appointmentTime)}
                          </div>
                        </div>
                        <div className="info-item mb-2">
                          <strong>Service:</strong>
                          <div>{appointment.serviceType || '-'}</div>
                        </div>
                        {appointment.reasonForVisit && (
                          <div className="info-item mb-2">
                            <strong>Reason:</strong>
                            <div className="text-muted small">{appointment.reasonForVisit}</div>
                          </div>
                        )}
                      </div>
                      
                      <div className="d-grid">
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => handleViewDetails(appointment.id)}
                        >
                          <span className="me-1">👁️</span>
                          View Treatment Details
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </div>
      </div>
    </div>
  );
}

export default DentistCompletedAppointmentsPage;