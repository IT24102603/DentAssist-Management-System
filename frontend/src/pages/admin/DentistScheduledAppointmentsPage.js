import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import authService from '../../services/auth/authService';
import './DentistScheduledAppointmentsPage.css';

function DentistScheduledAppointmentsPage() {
  const role = authService.getUserRole();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submittingId, setSubmittingId] = useState(null);

  const dentistId = useMemo(() => {
    const user = authService.getUser();
    return user?.id ? String(user.id) : null;
  }, []);

  const dentistName = useMemo(() => {
    const user = authService.getUser();
    return user?.name || user?.email || '';
  }, []);

  const [formState, setFormState] = useState({});

  useEffect(() => {
    loadAppointments();
  }, [dentistId]);

  const loadAppointments = async () => {
    if (!dentistId) return;
    try {
      setLoading(true);
      setError('');
      const token = authService.getToken();
      const url = `http://localhost:8080/api/appointments/for-dentist?dentistId=${dentistId}`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json().catch(() => ({}));

      if (!res.ok || !json.success) throw new Error(json.message || `Server error: ${res.status}`);

      const scheduledAppointments = (Array.isArray(json.data) ? json.data : []).filter(
        apt => apt.status === 'APPROVED' || apt.status === 'CONFIRMED'
      );

      const initialForm = {};
      scheduledAppointments.forEach(apt => {
        initialForm[apt.id] = { notes: '', prescriptions: '', scans: '' };
      });
      setFormState(initialForm);
      setAppointments(scheduledAppointments);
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

  const handleFormChange = (appointmentId, field, value) => {
    setFormState(prev => ({
      ...prev,
      [appointmentId]: { ...prev[appointmentId], [field]: value }
    }));
  };

  const handleAddTreatment = async (appointment) => {
    setSubmittingId(appointment.id);
    try {
      const token = authService.getToken();
      const res = await fetch(`http://localhost:8080/api/treatments/${appointment.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          dentistName: dentistId, // Send dentist ID instead of name for more reliable matching
          notes: formState[appointment.id]?.notes || '',
          prescriptions: formState[appointment.id]?.prescriptions || '',
          scansSummary: formState[appointment.id]?.scans || '',
          confirm: true
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to save treatment');
      }

      alert('Treatment record saved successfully!');
      setFormState(prev => ({ ...prev, [appointment.id]: { notes: '', prescriptions: '', scans: '' } }));
      loadAppointments();
    } catch (err) {
      console.error(err);
      alert('Error: ' + err.message);
    } finally {
      setSubmittingId(null);
    }
  };

  if (loading) {
    return (
      <div>
        <AdminHeader />
        <div className="d-flex" style={{ paddingTop: 64 }}>
          <AdminSidebar role={role} />
          <div className="container py-4 d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
            <Spinner animation="border" role="status" />
            <span className="ms-3 text-muted">Loading your scheduled appointments...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dentist-scheduled-page">
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <div className="container py-4">
          <div className="page-header mb-4 d-flex justify-content-between align-items-center">
            <div>
              <h3 className="mb-1">📅 Scheduled Appointments</h3>
              <p className="text-muted mb-0">Your assigned appointments</p>
            </div>
            <div className="text-end">
              <div className="badge bg-light text-dark border">Dr. {dentistName}</div>
            </div>
          </div>

          {error && <Alert variant="danger">{error}</Alert>}

          {appointments.length === 0 ? (
            <Card className="text-center py-5">
              <Card.Body>
                <div className="fs-1 mb-3">🗓️</div>
                <h5>No Scheduled Appointments</h5>
              </Card.Body>
            </Card>
          ) : (
            <Row>
              {appointments.map(appointment => (
                <Col key={appointment.id} lg={6} xl={4} className="mb-4">
                  <Card className="appointment-card h-100">
                    <Card.Header className="d-flex justify-content-between align-items-center">
                      <span className="fw-bold text-primary">#{appointment.id}</span>
                      {getStatusBadge(appointment.status)}
                    </Card.Header>
                    <Card.Body>
                      <div className="appointment-info">
                        <div className="info-row">
                          <div className="info-label">Patient</div>
                          <div className="info-value">{appointment.contactName || appointment.patientFirstName || '-'}</div>
                        </div>
                        <div className="info-row">
                          <div className="info-label">Service</div>
                          <div className="info-value">{appointment.serviceType || '-'}</div>
                        </div>
                        <div className="info-row">
                          <div className="info-label">Date</div>
                          <div className="info-value">{formatDate(appointment.appointmentDate)}</div>
                        </div>
                        <div className="info-row">
                          <div className="info-label">Time</div>
                          <div className="info-value">{formatTime(appointment.appointmentTime)}</div>
                        </div>
                        {appointment.patientEmail && (
                          <div className="info-row">
                            <div className="info-label">Email</div>
                            <div className="info-value small">{appointment.patientEmail}</div>
                          </div>
                        )}
                        {appointment.patientPhoneNumber && (
                          <div className="info-row">
                            <div className="info-label">Phone</div>
                            <div className="info-value small">{appointment.patientPhoneNumber}</div>
                          </div>
                        )}
                      </div>

                      <Form.Group className="mt-3 mb-2">
                        <Form.Label className="form-label">
                          <i className="fas fa-sticky-note"></i>
                          Treatment Notes
                        </Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={3}
                          placeholder="Enter detailed treatment notes, observations, and procedures performed..."
                          value={formState[appointment.id]?.notes || ''}
                          onChange={(e) => handleFormChange(appointment.id, 'notes', e.target.value)}
                        />
                      </Form.Group>

                      <Form.Group className="mb-2">
                        <Form.Label className="form-label">
                          <i className="fas fa-pills"></i>
                          Prescriptions
                        </Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={2}
                          placeholder="List prescribed medications, dosages, and instructions..."
                          value={formState[appointment.id]?.prescriptions || ''}
                          onChange={(e) => handleFormChange(appointment.id, 'prescriptions', e.target.value)}
                        />
                      </Form.Group>

                      <Form.Group className="mb-3">
                        <Form.Label className="form-label">
                          <i className="fas fa-x-ray"></i>
                          Scans Summary
                        </Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={2}
                          placeholder="Summary of X-rays, scans, or diagnostic images taken..."
                          value={formState[appointment.id]?.scans || ''}
                          onChange={(e) => handleFormChange(appointment.id, 'scans', e.target.value)}
                        />
                      </Form.Group>

                      <Button
                        variant="success"
                        className="w-100 treatment-complete-btn"
                        disabled={submittingId === appointment.id}
                        onClick={() => handleAddTreatment(appointment)}
                      >
                        {submittingId === appointment.id ? (
                          <>
                            <i className="fas fa-spinner fa-spin me-2"></i>
                            Saving Treatment...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-check-circle me-2"></i>
                            Complete Treatment & Update Status
                          </>
                        )}
                      </Button>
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

export default DentistScheduledAppointmentsPage;
