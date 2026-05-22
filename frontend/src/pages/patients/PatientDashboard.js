import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Container, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import NotificationPanel from '../../components/notifications/NotificationPanel';
import ReportErrorButton from '../../components/common/ReportErrorButton';
import authService from '../../services/auth/authService';
import './PatientDashboard.css';

function PatientDashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [unread, setUnread] = useState(0);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      const token = authService.getToken();
      if (!token) {
        navigate('/login');
        return;
      }

      // Load dashboard summary (profile, counts, upcoming/recent)
      const dashRes = await fetch('http://localhost:8080/api/patient/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!dashRes.ok) {
        if (dashRes.status === 401 || dashRes.status === 403) {
          navigate('/login');
          return;
        }
        throw new Error(`Dashboard request failed (${dashRes.status})`);
      }
      const dashJson = await dashRes.json().catch(() => ({}));
      const d = dashJson?.data || null;
      setDashboard(d);
      if (typeof d?.unreadNotifications === 'number') setUnread(d.unreadNotifications);
      setProfile(d?.profile || null);

      // For local rendering of lists if needed: fallback to my appointments
      const apptRes = await fetch('http://localhost:8080/api/appointments/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const apptJson = await apptRes.json().catch(() => ({}));
      setAppointments(Array.isArray(apptJson?.data) ? apptJson.data : []);

      // Load recent notifications
      const notifRes = await fetch('http://localhost:8080/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const notifJson = await notifRes.json().catch(() => ({}));
      setNotifications(Array.isArray(notifJson?.data) ? notifJson.data : []);

    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getUpcomingAppointments = () => {
    if (appointments.length === 0) return [];
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day
    
    return appointments.filter(apt => {
      const aptDate = new Date(apt.appointmentDate);
      aptDate.setHours(0, 0, 0, 0);
      
      // Include only future appointments that are not cancelled, rejected, or completed
      return aptDate >= today && 
             apt.status !== 'CANCELLED' && 
             apt.status !== 'REJECTED' && 
             apt.status !== 'COMPLETED';
    }).sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate));
  };

  const getRecentAppointments = () => {
    if (appointments.length === 0) return [];
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day
    
    return appointments.filter(apt => {
      const aptDate = new Date(apt.appointmentDate);
      aptDate.setHours(0, 0, 0, 0);
      
      // Include past appointments that are completed or confirmed
      return aptDate < today && 
             (apt.status === 'COMPLETED' || apt.status === 'CONFIRMED');
    }).sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate));
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return '-';
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={6} className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Loading your dashboard...</p>
          </Col>
        </Row>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  const upcomingAppointments = getUpcomingAppointments();
  const recentAppointments = getRecentAppointments();

  return (
    <div>
    <Container className="py-4">
      <Row>
        <Col md={3} className="mb-4">
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-light border-0">
              <h5 className="mb-0">Patient Dashboard</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Button variant={'outline-primary'} onClick={() => navigate('/patient/appointments')}>📅 My Appointments</Button>
                <Button variant={'outline-primary'} onClick={() => navigate('/patient/treatments')}>🦷 My Treatments</Button>
                <Button variant={'outline-success'} onClick={() => navigate('/patient/bills-reports')}>
                  💰 My Reports & Bills
                </Button>
                <Button variant={'outline-secondary'} onClick={() => navigate('/patient/profile')}>⚙️ Edit Profile</Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={9}>
      {/* Welcome Header */}
      <Row className="mb-4">
        <Col>
          <Card className="bg-gradient-primary text-white border-0 shadow-lg">
            <Card.Body className="p-4">
              <Row className="align-items-center">
                <Col md={8} className="d-flex align-items-center">
                  <div style={{ width: 56, height: 56, borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.6)', marginRight: 12, background: 'rgba(255,255,255,0.2)' }}>
                    {profile?.profileImageDataUrl ? (
                      <img src={profile.profileImageDataUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div className="d-flex align-items-center justify-content-center" style={{ width: '100%', height: '100%' }}>👤</div>
                    )}
                  </div>
                  <div>
                    <h2 className="mb-1">
                      Welcome back, {profile?.firstName || 'Patient'}! 👋
                    </h2>
                    <p className="mb-0 opacity-90">
                      Here's your dental care overview and upcoming appointments.
                    </p>
                  </div>
                </Col>
                <Col md={4} className="text-end">
                  <div className="d-flex flex-column align-items-end">
                    <div className="fs-4 mb-1">🦷</div>
                    <small className="opacity-75">DentAssist Dashboard</small>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Stats */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card className="text-center h-100 border-0 shadow-sm">
            <Card.Body>
              <div className="text-primary fs-1 mb-2">📅</div>
              <h4 className="text-primary">{dashboard?.upcomingCount ?? upcomingAppointments.length}</h4>
              <p className="text-muted mb-0">Upcoming Appointments</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center h-100 border-0 shadow-sm">
            <Card.Body>
              <div className="text-success fs-1 mb-2">✅</div>
              <h4 className="text-success">{dashboard ? dashboard.pastCount : recentAppointments.length}</h4>
              <p className="text-muted mb-0">Completed Visits</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center h-100 border-0 shadow-sm">
            <Card.Body>
              <div className="text-info fs-1 mb-2">👤</div>
              <h4 className="text-info">1</h4>
              <p className="text-muted mb-0">Active Profile</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center h-100 border-0 shadow-sm">
            <Card.Body>
              <div className="text-warning fs-1 mb-2">🔔</div>
              <h4 className="text-warning">{unread}</h4>
              <p className="text-muted mb-0">Notifications</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={12}>
          <NotificationPanel />
        </Col>
      </Row>

      <Row>
        {/* Upcoming Appointments */}
        <Col lg={6} className="mb-4">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Header className="bg-primary text-white border-0">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">📅 Upcoming Appointments</h5>
                <Button size="sm" variant="outline-light" onClick={() => navigate('/patient/appointments')}>View All</Button>
              </div>
            </Card.Header>
            <Card.Body>
              {upcomingAppointments.length > 0 ? (
                <div className="appointment-list">
                  {upcomingAppointments.slice(0, 3).map((appointment, index) => (
                    <div key={appointment.id || index} className="appointment-item p-3 mb-3 border rounded">
                      <Row className="align-items-center">
                        <Col md={8}>
                          <div className="fw-bold">{formatDate(appointment.appointmentDate)}</div>
                          <div className="text-muted small">
                            {formatTime(appointment.appointmentTime)} • {appointment.dentistName || 'TBD'}
                          </div>
                          {appointment.notes && (
                            <div className="text-muted small mt-1">
                              <em>{appointment.notes}</em>
                            </div>
                          )}
                        </Col>
                        <Col md={4} className="text-end">
                          {appointment.status === 'CANCELLED' && appointment.cancelledByPatient ? (
                            <Badge bg="secondary">Cancelled by you</Badge>
                          ) : appointment.status === 'REJECTED' ? (
                            <Badge bg="danger">Rejected</Badge>
                          ) : appointment.status === 'COMPLETED' ? (
                            <Badge bg="success">Completed</Badge>
                          ) : appointment.status === 'CONFIRMED' ? (
                            <Badge bg="success">Confirmed</Badge>
                          ) : appointment.status === 'APPROVED' ? (
                            <Badge bg="success">Approved</Badge>
                          ) : (
                            <Badge bg="primary">Pending</Badge>
                          )}
                        </Col>
                      </Row>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted py-4">
                  <div className="fs-1 mb-3">📅</div>
                  <p>No upcoming appointments</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Recent Appointments */}
        <Col lg={6} className="mb-4">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Header className="bg-success text-white border-0">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">✅ Recent Visits</h5>
                <Button size="sm" variant="outline-light" onClick={() => navigate('/patient/appointments')}>View All</Button>
              </div>
            </Card.Header>
            <Card.Body>
              {recentAppointments.length > 0 ? (
                <div className="appointment-list">
                  {recentAppointments.slice(0, 3).map((appointment, index) => (
                    <div key={appointment.id || index} className="appointment-item p-3 mb-3 border rounded">
                      <Row className="align-items-center">
                        <Col md={8}>
                          <div className="fw-bold">{formatDate(appointment.appointmentDate)}</div>
                          <div className="text-muted small">
                            {formatTime(appointment.appointmentTime)} • {appointment.dentistName || 'TBD'}
                          </div>
                          {appointment.notes && (
                            <div className="text-muted small mt-1">
                              <em>{appointment.notes}</em>
                            </div>
                          )}
                        </Col>
                        <Col md={4} className="text-end">
                          {appointment.status === 'CANCELLED' && appointment.cancelledByPatient ? (
                            <Badge bg="secondary">Cancelled by you</Badge>
                          ) : appointment.status === 'REJECTED' ? (
                            <Badge bg="danger">Rejected</Badge>
                          ) : appointment.status === 'COMPLETED' ? (
                            <Badge bg="success">Completed</Badge>
                          ) : appointment.status === 'CONFIRMED' ? (
                            <Badge bg="success">Confirmed</Badge>
                          ) : appointment.status === 'APPROVED' ? (
                            <Badge bg="success">Approved</Badge>
                          ) : (
                            <Badge bg="primary">Pending</Badge>
                          )}
                        </Col>
                      </Row>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted py-4">
                  <div className="fs-1 mb-3">✅</div>
                  <p>No recent visits yet</p>
                  <p className="small">Your completed appointments will appear here</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Completed Appointments with Full Details */}
      <Row className="mt-4">
        <Col lg={12}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-info text-white border-0">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">📋 Complete Appointment Details</h5>
                <Button size="sm" variant="outline-light" onClick={() => navigate('/patient/bills-reports')}>View All Details</Button>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="text-center text-muted py-4">
                <div className="fs-1 mb-3">📋</div>
                <p>View your complete appointment details, treatment notes, vitals, files, and bills</p>
                <Button variant="info" onClick={() => navigate('/patient/bills-reports')}>
                  View Complete Details
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      </Col>
    </Row>
    </Container>
    <ReportErrorButton />
    </div>
  );
}

export default PatientDashboard;
