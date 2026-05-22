import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Container, Modal, Row, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';
import './PatientTreatmentsPage.css';

function PatientTreatmentsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTreatment, setSelectedTreatment] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const token = authService.getToken();
        if (!token) { navigate('/login'); return; }
        const res = await fetch('http://localhost:8080/api/treatments/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) throw new Error('Failed');
        setItems(Array.isArray(json.data) ? json.data : []);
      } catch (e) {
        setError('Failed to load treatments');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [navigate]);

  const formatDateTime = (dt) => {
    if (!dt) return '-';
    return new Date(dt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dt) => {
    if (!dt) return '-';
    return new Date(dt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleViewDetails = (treatment) => {
    console.log('Treatment data:', treatment); // Debug log
    setSelectedTreatment(treatment);
    setShowModal(true);
  };

  const getStatusBadge = (confirmed) => {
    return confirmed ? (
      <Badge bg="success" className="status-badge" style={{ 
        backgroundColor: '#28a745', 
        color: 'white',
        fontSize: '0.85rem',
        padding: '0.5rem 0.75rem',
        borderRadius: '6px',
        fontWeight: '600'
      }}>
        <i className="fas fa-check-circle me-1"></i>
        Completed
      </Badge>
    ) : (
      <Badge bg="warning" text="dark" className="status-badge" style={{ 
        backgroundColor: '#ffc107', 
        color: '#212529',
        fontSize: '0.85rem',
        padding: '0.5rem 0.75rem',
        borderRadius: '6px',
        fontWeight: '600'
      }}>
        <i className="fas fa-clock me-1"></i>
        In Progress
      </Badge>
    );
  };

  const getTreatmentIcon = (treatmentNotes) => {
    if (treatmentNotes?.toLowerCase().includes('cleaning')) return '🦷';
    if (treatmentNotes?.toLowerCase().includes('filling')) return '🔧';
    if (treatmentNotes?.toLowerCase().includes('extraction')) return '🩺';
    if (treatmentNotes?.toLowerCase().includes('checkup')) return '🔍';
    return '🦷';
  };

  if (loading) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={6} className="text-center">
            <Spinner animation="border" role="status" className="mb-3">
              <span className="visually-hidden">Loading...</span>
            </Spinner>
            <p className="text-muted">Loading your treatment history...</p>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <div className="patient-treatments-page">
      <Container className="py-4">
        {/* Page Header */}
        <Row className="mb-4">
          <Col>
            <div className="page-header">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h2 className="page-title">🩺 My Treatment History</h2>
                  <p className="page-subtitle">View your dental treatment records and notes</p>
                </div>
                <div className="header-stats">
                  <div className="stat-item">
                    <span className="stat-number">{items.length}</span>
                    <span className="stat-label">Total Treatments</span>
                  </div>
                </div>
              </div>
            </div>
          </Col>
        </Row>

        {error && (
          <Row className="mb-4">
            <Col>
              <Alert variant="danger" className="error-alert">
                <i className="fas fa-exclamation-triangle me-2"></i>
                {error}
              </Alert>
            </Col>
          </Row>
        )}

        {items.length === 0 ? (
          <Row>
            <Col>
              <Card className="empty-state-card">
                <Card.Body className="text-center py-5">
                  <div className="empty-icon mb-3">🦷</div>
                  <h4 className="empty-title">No Treatment Records Yet</h4>
                  <p className="empty-subtitle text-muted">
                    Your dental treatment history will appear here after your first visit.
                  </p>
                  <Button 
                    variant="primary" 
                    onClick={() => navigate('/appointment')}
                    className="mt-3"
                  >
                    <i className="fas fa-calendar-plus me-2"></i>
                    Book an Appointment
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        ) : (
          <Row>
            {items.map((treatment, index) => (
              <Col key={treatment.id || index} lg={6} xl={4} className="mb-4">
                <Card className="treatment-card h-100">
                  <Card.Header className="treatment-header">
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="treatment-icon">
                        {getTreatmentIcon(treatment.treatmentNotes)}
                      </div>
                      <div className="treatment-status">
                        {getStatusBadge(treatment.confirmed)}
                      </div>
                    </div>
                  </Card.Header>
                  
                  <Card.Body className="treatment-body">
                    <div className="treatment-info">
                      <div className="info-row">
                        <div className="info-label">
                          <i className="fas fa-calendar-alt me-1"></i>
                          Date
                        </div>
                        <div className="info-value">{formatDate(treatment.createdAt)}</div>
                      </div>
                      
                      <div className="info-row">
                        <div className="info-label">
                          <i className="fas fa-user-md me-1"></i>
                          Dentist
                        </div>
                        <div className="info-value">{treatment.dentistName || 'Not specified'}</div>
                      </div>
                      
                      {treatment.treatmentNotes && (
                        <div className="info-row">
                          <div className="info-label">
                            <i className="fas fa-sticky-note me-1"></i>
                            Notes
                          </div>
                          <div className="info-value treatment-notes">
                            {treatment.treatmentNotes.length > 50 
                              ? treatment.treatmentNotes.substring(0, 50) + '...'
                              : treatment.treatmentNotes
                            }
                          </div>
                        </div>
                      )}
                      
                      {treatment.prescriptions && (
                        <div className="info-row">
                          <div className="info-label">
                            <i className="fas fa-pills me-1"></i>
                            Prescriptions
                          </div>
                          <div className="info-value">
                            {treatment.prescriptions.length > 30 
                              ? treatment.prescriptions.substring(0, 30) + '...'
                              : treatment.prescriptions
                            }
                          </div>
                        </div>
                      )}
                    </div>
                  </Card.Body>
                  
                  <Card.Footer className="treatment-footer">
                    <Button 
                      variant="outline-primary" 
                      size="sm" 
                      className="w-100"
                      onClick={() => handleViewDetails(treatment)}
                    >
                      <i className="fas fa-eye me-2"></i>
                      View Details
                    </Button>
                  </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
        )}

        {/* Back Button */}
        <Row className="mt-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <Button 
                variant="outline-secondary" 
                onClick={() => navigate('/dashboard')}
                className="back-button"
              >
                <i className="fas fa-arrow-left me-2"></i>
                Back to Dashboard
              </Button>
              
              {items.length > 0 && (
                <div className="treatment-summary">
                  <small className="text-muted">
                    Showing {items.length} treatment record{items.length !== 1 ? 's' : ''}
                  </small>
                </div>
              )}
            </div>
          </Col>
        </Row>
      </Container>

      {/* Treatment Details Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-stethoscope me-2"></i>
            Treatment Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTreatment && (
            <div className="treatment-details">
              <div className="detail-section">
                <h6 className="section-title">
                  <i className="fas fa-calendar-alt me-2"></i>
                  Treatment Information
                </h6>
                <div className="detail-grid">
                  <div className="detail-item">
                    <strong>Date:</strong>
                    <span>{formatDateTime(selectedTreatment.createdAt)}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Dentist:</strong>
                    <span>{selectedTreatment.dentistName || 'Dr. Ferdi Fernando'}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Status:</strong>
                    <span>{getStatusBadge(selectedTreatment.confirmed)}</span>
                  </div>
                </div>
              </div>

              {selectedTreatment.treatmentNotes && (
                <div className="detail-section">
                  <h6 className="section-title">
                    <i className="fas fa-sticky-note me-2"></i>
                    Treatment Notes
                  </h6>
                  <div className="detail-content">
                    {selectedTreatment.treatmentNotes}
                  </div>
                </div>
              )}

               <div className="detail-section">
                 <h6 className="section-title">
                   <i className="fas fa-pills me-2"></i>
                   Prescriptions
                 </h6>
                 <div className="detail-content prescriptions-content">
                   {selectedTreatment.prescriptions || 'No prescriptions provided'}
                 </div>
               </div>

               <div className="detail-section">
                 <h6 className="section-title">
                   <i className="fas fa-x-ray me-2"></i>
                   Scans Summary
                 </h6>
                 <div className="detail-content scans-content">
                   {selectedTreatment.scansSummary || 'No scans summary provided'}
                 </div>
               </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default PatientTreatmentsPage;