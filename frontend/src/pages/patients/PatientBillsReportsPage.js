import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Container, Modal, Row, Tab, Tabs } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';
import './PatientBillsReportsPage.css';

function PatientBillsReportsPage() {
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);

  useEffect(() => {
    loadBillsAndReports();
  }, []);

  const loadBillsAndReports = async () => {
    try {
      setLoading(true);
      setError('');

      const token = authService.getToken();
      if (!token) {
        navigate('/login');
        return;
      }

      const res = await fetch('http://localhost:8080/api/patient/bills-and-reports', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          navigate('/login');
          return;
        }
        throw new Error(`Failed to fetch bills and reports (${res.status})`);
      }

      const json = await res.json();
      if (json.success) {
        setBills(json.data.bills || []);
        setReports(json.data.reports || []);
      } else {
        setError(json.message || 'Failed to load bills and reports');
      }
    } catch (err) {
      console.error('Error loading bills and reports:', err);
      setError('Failed to load bills and reports');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    if (!amount) return 'LKR 0.00';
    return `LKR ${parseFloat(amount).toFixed(2)}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleDownloadFile = async (fileId) => {
    try {
      const token = authService.getToken();
      const response = await fetch(`http://localhost:8080/api/patient-management/files/${fileId}/download`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `file-${fileId}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        setError('Failed to download file');
      }
    } catch (err) {
      console.error('Error downloading file:', err);
      setError('Failed to download file');
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return '-';
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const handleViewReport = (billId) => {
    const report = reports.find(r => r.bills && r.bills.some(b => b.id === billId));
    if (report) {
      setSelectedReport(report);
      setShowReportModal(true);
    }
  };

  const handleCloseReport = () => {
    setShowReportModal(false);
    setSelectedReport(null);
  };

  if (loading) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading your bills and reports...</p>
        </div>
      </Container>
    );
  }

  return (
    <div className="patient-bills-reports-page">
    <Container className="py-4">
      <Row className="mb-4">
        <Col>
          <Card className="bg-gradient-primary text-white border-0 shadow-lg">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h2 className="mb-1">💰 My Bills & Reports</h2>
                  <p className="mb-0 opacity-90">
                    View your confirmed bills and appointment reports
                  </p>
                </div>
                <div className="fs-1">📊</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {error && (
        <Row className="mb-4">
          <Col>
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          </Col>
        </Row>
      )}

      {bills.length === 0 ? (
        <Row>
          <Col>
            <Card className="text-center py-5 shadow-sm">
              <Card.Body>
                <div className="mb-3" style={{ fontSize: '4rem' }}>💰</div>
                <h4>No Bills Yet</h4>
                <p className="text-muted">
                  Your confirmed bills will appear here after your appointments are completed and processed.
                </p>
                <Button variant="primary" onClick={() => navigate('/patient/appointments')}>
                  View My Appointments
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      ) : (
        <Row>
          <Col md={12}>
            <Card className="shadow-sm">
              <Card.Header className="bg-white">
                <h5 className="mb-0">💳 Your Bills ({bills.length})</h5>
              </Card.Header>
              <Card.Body className="p-0">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Invoice #</th>
                        <th>Date</th>
                        <th>Service</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th className="text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bills.map((bill) => (
                        <tr key={bill.id}>
                          <td>
                            <strong>#{String(bill.id).padStart(6, '0')}</strong>
                          </td>
                          <td>{formatDate(bill.createdAt)}</td>
                          <td>{bill.serviceType}</td>
                          <td>
                            <strong className="text-primary">{formatCurrency(bill.totalAmount)}</strong>
                          </td>
                          <td>
                            {bill.paid ? (
                              <Badge bg="success">
                                <i className="bi bi-check-circle-fill me-1"></i>
                                PAID
                              </Badge>
                            ) : (
                              <Badge bg="warning" text="dark">
                                <i className="bi bi-clock-fill me-1"></i>
                                PENDING
                              </Badge>
                            )}
                          </td>
                          <td className="text-center">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleViewReport(bill.id)}
                            >
                              <i className="bi bi-file-earmark-text me-1"></i>
                              View Details
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Report Details Modal */}
      <Modal show={showReportModal} onHide={handleCloseReport} size="xl" centered>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>
            <i className="bi bi-file-earmark-medical me-2"></i>
            Appointment Report & Invoice
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '80vh', overflowY: 'auto' }}>
          {selectedReport && (
            <Tabs defaultActiveKey="overview" className="mb-3">
              {/* Overview Tab */}
              <Tab eventKey="overview" title="📋 Overview">
                <Row>
                  <Col md={6}>
                    <Card className="mb-3">
                      <Card.Header className="bg-light">
                        <strong>Appointment Details</strong>
                      </Card.Header>
                      <Card.Body>
                        <p><strong>Date:</strong> {formatDate(selectedReport.appointmentDate)}</p>
                        <p><strong>Time:</strong> {formatTime(selectedReport.appointmentTime)}</p>
                        <p><strong>Service:</strong> {selectedReport.serviceType}</p>
                        <p><strong>Status:</strong> <Badge bg="success">{selectedReport.status}</Badge></p>
                        {selectedReport.reasonForVisit && (
                          <p><strong>Reason:</strong> {selectedReport.reasonForVisit}</p>
                        )}
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={6}>
                    <Card className="mb-3">
                      <Card.Header className="bg-light">
                        <strong>Doctor Information</strong>
                      </Card.Header>
                      <Card.Body>
                        <p><strong>Doctor:</strong> {selectedReport.assignedDentist}</p>
                        <p>
                          <strong>Completion Status:</strong>{' '}
                          {selectedReport.dentistCompleted ? (
                            <Badge bg="success">Completed</Badge>
                          ) : (
                            <Badge bg="secondary">Pending</Badge>
                          )}
                        </p>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                {/* Treatment Notes */}
                {selectedReport.treatments && selectedReport.treatments.length > 0 && (
                  <Card className="mb-3">
                    <Card.Header className="bg-light">
                      <strong>🩺 Treatment Notes from Doctor</strong>
                    </Card.Header>
                    <Card.Body>
                      {selectedReport.treatments.map((treatment, idx) => (
                        <div key={idx} className="mb-3 p-3 border rounded bg-light">
                          <p><strong>Date:</strong> {formatDate(treatment.treatmentDate)}</p>
                          {treatment.treatmentNotes && (
                            <div>
                              <strong>Notes:</strong>
                              <p className="mt-2">{treatment.treatmentNotes}</p>
                            </div>
                          )}
                          {treatment.prescriptions && (
                            <div>
                              <strong>Prescriptions:</strong>
                              <p className="mt-2">{treatment.prescriptions}</p>
                            </div>
                          )}
                          {treatment.scansSummary && (
                            <div>
                              <strong>Scans Summary:</strong>
                              <p className="mt-2">{treatment.scansSummary}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </Card.Body>
                  </Card>
                )}

                {/* Nurse Vitals */}
                {selectedReport.vitals && (
                  <Card className="mb-3">
                    <Card.Header className="bg-light">
                      <strong>💉 Vitals Recorded by Nurse</strong>
                    </Card.Header>
                    <Card.Body>
                      <Row>
                        {selectedReport.vitals.bloodPressure && (
                          <Col md={3} className="mb-2">
                            <div className="p-2 border rounded text-center">
                              <small className="text-muted">Blood Pressure</small>
                              <div className="fw-bold">{selectedReport.vitals.bloodPressure}</div>
                            </div>
                          </Col>
                        )}
                        {selectedReport.vitals.heartRate && (
                          <Col md={3} className="mb-2">
                            <div className="p-2 border rounded text-center">
                              <small className="text-muted">Heart Rate</small>
                              <div className="fw-bold">{selectedReport.vitals.heartRate} bpm</div>
                            </div>
                          </Col>
                        )}
                        {selectedReport.vitals.temperature && (
                          <Col md={3} className="mb-2">
                            <div className="p-2 border rounded text-center">
                              <small className="text-muted">Temperature</small>
                              <div className="fw-bold">{selectedReport.vitals.temperature}°F</div>
                            </div>
                          </Col>
                        )}
                        {selectedReport.vitals.weight && (
                          <Col md={3} className="mb-2">
                            <div className="p-2 border rounded text-center">
                              <small className="text-muted">Weight</small>
                              <div className="fw-bold">{selectedReport.vitals.weight} lbs</div>
                            </div>
                          </Col>
                        )}
                      </Row>
                      {selectedReport.vitals.notes && (
                        <div className="mt-3 p-3 bg-light rounded">
                          <strong>Notes:</strong>
                          <p className="mb-0 mt-2">{selectedReport.vitals.notes}</p>
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                )}
              </Tab>

              {/* Files Tab */}
              <Tab eventKey="files" title="📁 Files">
                <Card>
                  <Card.Header className="bg-light">
                    <strong>Files Uploaded by Nurse</strong>
                  </Card.Header>
                  <Card.Body>
                    {selectedReport.files && selectedReport.files.length > 0 ? (
                      <div className="table-responsive">
                        <table className="table">
                          <thead>
                            <tr>
                              <th>File Name</th>
                              <th>Description</th>
                              <th>Upload Date</th>
                              <th>Size</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedReport.files.map((file, idx) => (
                              <tr key={idx}>
                                <td>
                                  <i className="bi bi-file-earmark me-2"></i>
                                  {file.originalFilename || file.fileName}
                                </td>
                                <td>{file.description || '-'}</td>
                                <td>{formatDate(file.createdAt)}</td>
                                <td>{file.fileSize ? `${(file.fileSize / 1024).toFixed(2)} KB` : '-'}</td>
                                <td>
                                  <Button 
                                    variant="outline-primary" 
                                    size="sm"
                                    onClick={() => handleDownloadFile(file.id)}
                                  >
                                    <i className="bi bi-download me-1"></i>
                                    Download
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-center text-muted py-4">
                        <i className="bi bi-folder2-open" style={{ fontSize: '3rem' }}></i>
                        <p className="mt-3">No files uploaded</p>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Tab>

              {/* Bill Tab */}
              <Tab eventKey="bill" title="💰 Bill">
                {selectedReport.bills && selectedReport.bills.length > 0 ? (
                  <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '2rem', borderRadius: '15px' }}>
                    <div className="bg-white rounded p-4 shadow-lg">
                      <Row className="align-items-center mb-3">
                        <Col md={6}>
                          <div className="d-flex align-items-center">
                            <div style={{ 
                              width: '60px', 
                              height: '60px', 
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              marginRight: '1rem'
                            }}>
                              <span style={{ fontSize: '2rem', color: 'white' }}>🦷</span>
                            </div>
                            <div>
                              <h3 className="mb-0" style={{ fontWeight: '700', color: '#2d3748' }}>DentAssist Clinic</h3>
                              <p className="mb-0 text-muted" style={{ fontSize: '0.9rem' }}>Professional Dental Services</p>
                            </div>
                          </div>
                        </Col>
                        <Col md={6} className="text-end">
                          <h5 className="text-muted mb-1">INVOICE</h5>
                          <h4 className="mb-1" style={{ fontWeight: '700' }}>#{String(selectedReport.bills[0].id).padStart(6, '0')}</h4>
                          {selectedReport.bills[0].paid ? (
                            <Badge bg="success" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
                              <i className="bi bi-check-circle-fill me-1"></i>PAID
                            </Badge>
                          ) : (
                            <Badge bg="warning" text="dark" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
                              <i className="bi bi-clock-fill me-1"></i>PENDING
                            </Badge>
                          )}
                        </Col>
                      </Row>
                      
                      <hr style={{ border: '2px solid #e2e8f0', margin: '1.5rem 0' }} />
                      
                      <Row className="mb-4">
                        <Col md={6}>
                          <div className="p-3" style={{ background: '#f7fafc', borderRadius: '10px' }}>
                            <h6 style={{ color: '#667eea', fontWeight: '600', marginBottom: '0.75rem' }}>BILL TO</h6>
                            <h5 style={{ fontWeight: '600', color: '#2d3748' }}>{selectedReport.patientName}</h5>
                            <p className="mb-1 text-muted">Patient ID: <strong>{selectedReport.patientId}</strong></p>
                            <p className="mb-1 text-muted">{selectedReport.patientEmail}</p>
                            <p className="mb-0 text-muted">{selectedReport.patientPhone}</p>
                          </div>
                        </Col>
                        <Col md={6}>
                          <div className="p-3" style={{ background: '#f7fafc', borderRadius: '10px' }}>
                            <h6 style={{ color: '#667eea', fontWeight: '600', marginBottom: '0.75rem' }}>APPOINTMENT DETAILS</h6>
                            <p className="mb-1"><strong>Date:</strong> {formatDate(selectedReport.appointmentDate)}</p>
                            <p className="mb-1"><strong>Time:</strong> {formatTime(selectedReport.appointmentTime)}</p>
                            <p className="mb-1"><strong>Doctor:</strong> {selectedReport.assignedDentist}</p>
                            <p className="mb-0"><strong>Generated:</strong> {formatDate(selectedReport.bills[0].createdAt)}</p>
                          </div>
                        </Col>
                      </Row>
                      
                      <div style={{ background: 'white', borderRadius: '10px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                        <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '1rem', color: 'white' }}>
                          <Row>
                            <Col md={6}><strong>Description</strong></Col>
                            <Col md={2} className="text-center"><strong>Qty</strong></Col>
                            <Col md={2} className="text-end"><strong>Rate</strong></Col>
                            <Col md={2} className="text-end"><strong>Amount</strong></Col>
                          </Row>
                        </div>
                        
                        <div className="p-3">
                          <Row className="py-3 border-bottom">
                            <Col md={6}>
                              <h6 className="mb-1">{selectedReport.bills[0].serviceType}</h6>
                              <small className="text-muted">Primary dental service</small>
                            </Col>
                            <Col md={2} className="text-center align-self-center">1</Col>
                            <Col md={2} className="text-end align-self-center">{formatCurrency(selectedReport.bills[0].baseAmount)}</Col>
                            <Col md={2} className="text-end align-self-center"><strong>{formatCurrency(selectedReport.bills[0].baseAmount)}</strong></Col>
                          </Row>
                          
                          {selectedReport.bills[0].additionalCharges > 0 && (
                            <Row className="py-3 border-bottom">
                              <Col md={6}>
                                <h6 className="mb-1">Additional Services</h6>
                                <small className="text-muted">Extra charges and materials</small>
                              </Col>
                              <Col md={2} className="text-center align-self-center">1</Col>
                              <Col md={2} className="text-end align-self-center">{formatCurrency(selectedReport.bills[0].additionalCharges)}</Col>
                              <Col md={2} className="text-end align-self-center"><strong>{formatCurrency(selectedReport.bills[0].additionalCharges)}</strong></Col>
                            </Row>
                          )}
                        </div>
                      </div>
                      
                      <Row className="mt-4">
                        <Col md={7}>
                          {selectedReport.bills[0].notes && (
                            <div className="p-3" style={{ background: '#fffaf0', borderRadius: '10px', border: '1px solid #fbd38d' }}>
                              <h6 style={{ color: '#c05621', fontWeight: '600', marginBottom: '0.75rem' }}>
                                <i className="bi bi-sticky-fill me-2"></i>Notes
                              </h6>
                              <p className="mb-0" style={{ fontSize: '0.9rem', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                                {selectedReport.bills[0].notes}
                              </p>
                            </div>
                          )}
                        </Col>
                        <Col md={5}>
                          <div className="p-4" style={{ background: '#f7fafc', borderRadius: '10px' }}>
                            <div className="d-flex justify-content-between mb-3">
                              <span style={{ fontSize: '1rem', color: '#718096' }}>Subtotal:</span>
                              <span style={{ fontSize: '1rem', fontWeight: '600' }}>{formatCurrency(selectedReport.bills[0].baseAmount)}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-3">
                              <span style={{ fontSize: '1rem', color: '#718096' }}>Additional Charges:</span>
                              <span style={{ fontSize: '1rem', fontWeight: '600', color: '#f6ad55' }}>{formatCurrency(selectedReport.bills[0].additionalCharges || 0)}</span>
                            </div>
                            <hr style={{ border: '1px solid #cbd5e0', margin: '1rem 0' }} />
                            <div className="d-flex justify-content-between align-items-center">
                              <span style={{ fontSize: '1.25rem', fontWeight: '700', color: '#2d3748' }}>Total Amount:</span>
                              <span style={{ 
                                fontSize: '2rem', 
                                fontWeight: '700', 
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                backgroundClip: 'text'
                              }}>
                                {formatCurrency(selectedReport.bills[0].totalAmount)}
                              </span>
                            </div>
                          </div>
                        </Col>
                      </Row>

                      {selectedReport.bills[0].paid && (
                        <div className="mt-4">
                          <Alert 
                            variant="success" 
                            className="mb-0 d-flex align-items-center justify-content-between"
                            style={{ 
                              background: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)',
                              border: 'none',
                              color: 'white',
                              fontSize: '1.1rem',
                              padding: '1.5rem'
                            }}
                          >
                            <div>
                              <i className="bi bi-check-circle-fill me-2" style={{ fontSize: '1.5rem' }}></i>
                              <strong>Payment Confirmed</strong>
                              <p className="mb-0 mt-2" style={{ fontSize: '0.9rem', opacity: 0.9 }}>
                                Thank you! Your payment has been confirmed.
                              </p>
                            </div>
                            <div style={{ fontSize: '3rem', opacity: 0.3 }}>
                              <i className="bi bi-patch-check-fill"></i>
                            </div>
                          </Alert>
                        </div>
                      )}

                      {!selectedReport.bills[0].paid && (
                        <div className="mt-4">
                          <Alert variant="warning" className="mb-0" style={{ background: '#fffaf0', borderColor: '#fbd38d' }}>
                            <i className="bi bi-exclamation-triangle-fill me-2"></i>
                            <strong>Payment Pending:</strong> Please visit the clinic to make your payment. Once confirmed by our staff, this status will be updated.
                          </Alert>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <Card>
                    <Card.Body>
                      <div className="text-center text-muted py-5">
                        <div className="mb-3" style={{ fontSize: '3rem' }}>💰</div>
                        <h6>No Bill Generated</h6>
                      </div>
                    </Card.Body>
                  </Card>
                )}
              </Tab>
            </Tabs>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseReport}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
    </div>
  );
}

export default PatientBillsReportsPage;




