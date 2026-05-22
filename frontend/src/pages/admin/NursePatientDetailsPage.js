import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Badge, Tab, Tabs, Table } from 'react-bootstrap';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import authService from '../../services/auth/authService';
import './NursePatientDetailsPage.css';

function NursePatientDetailsPage() {
  const navigate = useNavigate();
  const { patientId } = useParams();
  const [searchParams] = useSearchParams();
  const dentistId = searchParams.get('dentistId');
  const appointmentId = searchParams.get('appointmentId');
  const showAppointments = searchParams.get('showAppointments') === 'true';
  const role = authService.getUserRole();
  
  const [patient, setPatient] = useState(null);
  const [dentistNotes, setDentistNotes] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [vitals, setVitals] = useState({
    bloodPressure: '',
    heartRate: '',
    temperature: '',
    weight: '',
    height: '',
    notes: ''
  });
  const [uploadFile, setUploadFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (role !== 'Nurse') {
      navigate('/admin');
      return;
    }
    
    loadPatientData();
    
    // Load appointments if showAppointments is true
    if (showAppointments) {
      loadPatientAppointments();
    }
  }, [role, navigate, patientId, dentistId, showAppointments]);

  const loadPatientData = async () => {
    try {
      setLoading(true);
      const token = authService.getToken();
      
      // Load patient details
      const patientResponse = await fetch(`http://localhost:8080/api/patient-management/patient/${patientId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (patientResponse.ok) {
        const patientData = await patientResponse.json();
        setPatient(patientData.data);
      }

      // Load dentist notes/treatment records
      const notesResponse = await fetch(`http://localhost:8080/api/treatments/patient/${patientId}/for-nurse`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (notesResponse.ok) {
        const notesData = await notesResponse.json();
        setDentistNotes(notesData.data || []);
      }

      // Load existing vitals if any
      const vitalsResponse = await fetch(`http://localhost:8080/api/patient-management/patient/${patientId}/vitals`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (vitalsResponse.ok) {
        const vitalsData = await vitalsResponse.json();
        if (vitalsData.data) {
          setVitals(vitalsData.data);
        }
      }

    } catch (err) {
      setError('Failed to load patient data');
    } finally {
      setLoading(false);
    }
  };

  const loadPatientAppointments = async () => {
    try {
      const token = authService.getToken();
      
      // Load appointments for this patient
      const response = await fetch(`http://localhost:8080/api/patient-management/patient/${patientId}/appointments`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAppointments(data.data || []);
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
      setError('Failed to load appointments');
    }
  };

  const handleSelectAppointment = (appointment) => {
    // Navigate to the same page but with appointment ID
    navigate(`/admin/nurse/patient/${patientId}?dentistId=${dentistId}&appointmentId=${appointment.id}`);
  };

  const handleVitalsChange = (e) => {
    const { name, value } = e.target;
    setVitals(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveVitals = async () => {
    try {
      setSaving(true);
      setError('');
      const token = authService.getToken();
      const user = authService.getUser();
      
      // Include appointment and nurse information if available
      const vitalsData = {
        ...vitals,
        appointmentId: appointmentId ? parseInt(appointmentId) : null,
        nurseId: user?.id || null
      };
      
      const response = await fetch(`http://localhost:8080/api/patient-management/patient/${patientId}/vitals`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(vitalsData)
      });

      if (response.ok) {
        setSuccess('Patient vitals updated successfully!');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to update vitals');
      }
    } catch (err) {
      setError('Network error occurred');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async () => {
    if (!uploadFile) {
      setError('Please select a file to upload');
      return;
    }

    try {
      setUploading(true);
      setError('');
      const token = authService.getToken();
      
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('patientId', patientId);
      formData.append('uploadedBy', authService.getUser().id);
      if (appointmentId) {
        formData.append('appointmentId', appointmentId);
      }

      const response = await fetch(`http://localhost:8080/api/patient-management/patient/${patientId}/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        setSuccess('File uploaded successfully!');
        setUploadFile(null);
        // Reset file input
        document.getElementById('fileInput').value = '';
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to upload file');
      }
    } catch (err) {
      setError('Network error occurred during upload');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div>
        <AdminHeader />
        <div className="d-flex" style={{ paddingTop: 64 }}>
          <AdminSidebar role={role} />
          <Container className="py-4 text-center">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Loading...</span>
            </Spinner>
          </Container>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div>
        <AdminHeader />
        <div className="d-flex" style={{ paddingTop: 64 }}>
          <AdminSidebar role={role} />
          <Container className="py-4">
            <Alert variant="danger">Patient not found</Alert>
          </Container>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <Container className="py-4">
          <Row>
            <Col>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h2>Patient Details</h2>
                  <p className="text-muted mb-0">Managing care for {patient.firstName} {patient.lastName}</p>
                </div>
                <Button variant="outline-secondary" onClick={() => navigate('/admin/nurse/manage')}>
                  ← Back to Management
                </Button>
              </div>

              {error && (
                <Alert variant="danger" onClose={() => setError('')} dismissible>
                  {error}
                </Alert>
              )}

              {success && (
                <Alert variant="success" onClose={() => setSuccess('')} dismissible>
                  {success}
                </Alert>
              )}

              {/* Show appointments selection if showAppointments is true */}
              {showAppointments && (
                <Card className="mb-4">
                  <Card.Header className="bg-info text-white">
                    <h5 className="mb-0">📅 Select Appointment to Add Vitals</h5>
                  </Card.Header>
                  <Card.Body>
                    {appointments.length === 0 ? (
                      <div className="text-center py-4">
                        <div className="fs-1 mb-3">📅</div>
                        <p className="text-muted">No appointments found for this patient</p>
                      </div>
                    ) : (
                      <Table responsive hover>
                        <thead>
                          <tr>
                            <th>Appointment ID</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Service Type</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {appointments.map(appointment => (
                            <tr key={appointment.id}>
                              <td>
                                <Badge bg="secondary">{appointment.id}</Badge>
                              </td>
                              <td>{appointment.appointmentDate}</td>
                              <td>{appointment.appointmentTime}</td>
                              <td>{appointment.serviceType}</td>
                              <td>
                                <Badge bg={
                                  appointment.status === 'COMPLETED' ? 'success' :
                                  appointment.status === 'APPROVED' ? 'info' :
                                  appointment.status === 'PENDING' ? 'warning' :
                                  appointment.status === 'REJECTED' ? 'danger' : 'secondary'
                                }>
                                  {appointment.status}
                                </Badge>
                              </td>
                              <td>
                                <Button 
                                  variant="success" 
                                  size="sm"
                                  onClick={() => handleSelectAppointment(appointment)}
                                >
                                  <span className="me-1">🩺</span>
                                  Add Vitals
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    )}
                  </Card.Body>
                </Card>
              )}

              {/* Patient Basic Info */}
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">
                    <span className="me-2">👤</span>
                    Patient Information
                  </h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <p><strong>Name:</strong> {patient.firstName} {patient.lastName}</p>
                      <p><strong>Email:</strong> {patient.email}</p>
                      <p><strong>Phone:</strong> {patient.phoneNumber}</p>
                    </Col>
                    <Col md={6}>
                      <p><strong>Patient ID:</strong> <Badge bg="secondary">{patient.id}</Badge></p>
                      <p><strong>Date of Birth:</strong> {patient.dateOfBirth}</p>
                      <p><strong>Status:</strong> <Badge bg={patient.isActive ? 'success' : 'secondary'}>
                        {patient.isActive ? 'Active' : 'Inactive'}
                      </Badge></p>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Tabs for different sections */}
              <Tabs defaultActiveKey="notes" className="mb-3">
                <Tab eventKey="notes" title="Dentist Notes">
                  <Card>
                    <Card.Header>
                      <div className="d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">
                          <span className="me-2">📝</span>
                          Treatment Notes & Records
                        </h5>
                        {dentistNotes.length > 0 && (
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => window.print()}
                          >
                            <span className="me-1">🖨️</span>
                            Print Records
                          </Button>
                        )}
                      </div>
                    </Card.Header>
                    <Card.Body>
                      {dentistNotes.length === 0 ? (
                        <p className="text-muted text-center py-3">No treatment notes available</p>
                      ) : (
                        <div className="treatment-records">
                          {dentistNotes.map(note => (
                            <Card key={note.id} className="mb-3 border-start border-4 border-primary">
                              <Card.Header className="bg-light">
                                <Row className="align-items-center">
                                  <Col md={8}>
                                    <h6 className="mb-0">
                                      <span className="me-2">🦷</span>
                                      Treatment by Dr. {note.dentistName}
                                    </h6>
                                    <small className="text-muted">
                                      {new Date(note.treatmentDate).toLocaleDateString()} at {note.treatmentTime}
                                    </small>
                                  </Col>
                                  <Col md={4} className="text-end">
                                    <Badge bg={note.confirmed ? 'success' : 'warning'}>
                                      {note.confirmed ? 'Confirmed' : 'Pending'}
                                    </Badge>
                                  </Col>
                                </Row>
                              </Card.Header>
                              <Card.Body>
                                <Row>
                                  <Col md={12} className="mb-3">
                                    <h6 className="text-primary">
                                      <span className="me-2">📝</span>
                                      Treatment Notes
                                    </h6>
                                    <div className="p-3 bg-light rounded">
                                      {note.treatmentNotes || 'No treatment notes provided'}
                                    </div>
                                  </Col>
                                </Row>
                                
                                <Row>
                                  <Col md={6} className="mb-3">
                                    <h6 className="text-success">
                                      <span className="me-2">💊</span>
                                      Prescriptions
                                    </h6>
                                    <div className="p-3 bg-light rounded">
                                      {note.prescriptions ? (
                                        <div style={{ whiteSpace: 'pre-wrap' }}>
                                          {note.prescriptions}
                                        </div>
                                      ) : (
                                        <span className="text-muted">No prescriptions provided</span>
                                      )}
                                    </div>
                                  </Col>
                                  
                                  <Col md={6} className="mb-3">
                                    <h6 className="text-info">
                                      <span className="me-2">🔬</span>
                                      Scans & Test Results Summary
                                    </h6>
                                    <div className="p-3 bg-light rounded">
                                      {note.scansSummary ? (
                                        <div style={{ whiteSpace: 'pre-wrap' }}>
                                          {note.scansSummary}
                                        </div>
                                      ) : (
                                        <span className="text-muted">No scans summary provided</span>
                                      )}
                                    </div>
                                  </Col>
                                </Row>
                                
                                <Row>
                                  <Col md={12}>
                                    <h6 className="text-info mb-2">
                                      <span className="me-2">📅</span>
                                      Appointment Information
                                    </h6>
                                    <div className="p-2 bg-light rounded mb-3">
                                      <Row>
                                        {note.appointmentId && (
                                          <Col md={3} className="mb-2">
                                            <strong>Appointment ID:</strong><br />
                                            <Badge bg="primary">{note.appointmentId}</Badge>
                                          </Col>
                                        )}
                                        {note.appointmentType && (
                                          <Col md={3} className="mb-2">
                                            <strong>Appointment Type:</strong><br />
                                            <span className="text-primary">{note.appointmentType}</span>
                                          </Col>
                                        )}
                                        {note.appointmentDate && (
                                          <Col md={3} className="mb-2">
                                            <strong>Appointment Date:</strong><br />
                                            <span>{new Date(note.appointmentDate).toLocaleDateString()}</span>
                                          </Col>
                                        )}
                                        {note.appointmentTime && (
                                          <Col md={3} className="mb-2">
                                            <strong>Appointment Time:</strong><br />
                                            <span>{note.appointmentTime}</span>
                                          </Col>
                                        )}
                                      </Row>
                                      {note.appointmentReason && (
                                        <Row>
                                          <Col md={12} className="mt-2">
                                            <strong>Reason for Visit:</strong><br />
                                            <span className="text-muted">{note.appointmentReason}</span>
                                          </Col>
                                        </Row>
                                      )}
                                    </div>
                                  </Col>
                                </Row>
                                
                                <Row>
                                  <Col md={12}>
                                    <small className="text-muted">
                                      <span className="me-3">
                                        <strong>Record ID:</strong> {note.id}
                                      </span>
                                      <span className="me-3">
                                        <strong>Created:</strong> {new Date(note.createdAt).toLocaleString()}
                                      </span>
                                    </small>
                                  </Col>
                                </Row>
                              </Card.Body>
                            </Card>
                          ))}
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                </Tab>

                {!showAppointments && appointmentId && (
                  <Tab eventKey="vitals" title="Update Vitals">
                  <Card>
                    <Card.Header>
                      <h5 className="mb-0">
                        <span className="me-2">🩺</span>
                        Patient Vitals & Health Information
                      </h5>
                    </Card.Header>
                    <Card.Body>
                      <Form>
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Blood Pressure</Form.Label>
                              <Form.Control
                                type="text"
                                name="bloodPressure"
                                value={vitals.bloodPressure}
                                onChange={handleVitalsChange}
                                placeholder="e.g., 120/80"
                              />
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Heart Rate (bpm)</Form.Label>
                              <Form.Control
                                type="number"
                                name="heartRate"
                                value={vitals.heartRate}
                                onChange={handleVitalsChange}
                                placeholder="e.g., 72"
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Temperature (°F)</Form.Label>
                              <Form.Control
                                type="number"
                                step="0.1"
                                name="temperature"
                                value={vitals.temperature}
                                onChange={handleVitalsChange}
                                placeholder="e.g., 98.6"
                              />
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Weight (lbs)</Form.Label>
                              <Form.Control
                                type="number"
                                name="weight"
                                value={vitals.weight}
                                onChange={handleVitalsChange}
                                placeholder="e.g., 150"
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Height (inches)</Form.Label>
                              <Form.Control
                                type="number"
                                name="height"
                                value={vitals.height}
                                onChange={handleVitalsChange}
                                placeholder="e.g., 68"
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                        <Form.Group className="mb-3">
                          <Form.Label>Additional Notes</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={3}
                            name="notes"
                            value={vitals.notes}
                            onChange={handleVitalsChange}
                            placeholder="Any additional health information or observations..."
                          />
                        </Form.Group>
                        <Button 
                          variant="primary" 
                          onClick={handleSaveVitals}
                          disabled={saving}
                        >
                          {saving ? (
                            <>
                              <Spinner animation="border" size="sm" className="me-2" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <span className="me-2">💾</span>
                              Save Vitals
                            </>
                          )}
                        </Button>
                      </Form>
                    </Card.Body>
                  </Card>
                  </Tab>
                )}

                {!showAppointments && appointmentId && (
                  <Tab eventKey="uploads" title="Upload Files">
                  <Card>
                    <Card.Header>
                      <h5 className="mb-0">
                        <span className="me-2">📎</span>
                        Upload Scans & Test Results
                      </h5>
                    </Card.Header>
                    <Card.Body>
                      <Form>
                        <Form.Group className="mb-3">
                          <Form.Label>Select File</Form.Label>
                          <Form.Control
                            type="file"
                            id="fileInput"
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                            onChange={(e) => setUploadFile(e.target.files[0])}
                          />
                          <Form.Text className="text-muted">
                            Supported formats: PDF, JPG, PNG, DOC, DOCX (Max 10MB)
                          </Form.Text>
                        </Form.Group>
                        
                        {uploadFile && (
                          <Alert variant="info">
                            Selected file: <strong>{uploadFile.name}</strong> ({(uploadFile.size / 1024 / 1024).toFixed(2)} MB)
                          </Alert>
                        )}

                        <Button 
                          variant="success" 
                          onClick={handleFileUpload}
                          disabled={!uploadFile || uploading}
                        >
                          {uploading ? (
                            <>
                              <Spinner animation="border" size="sm" className="me-2" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <span className="me-2">📤</span>
                              Upload File
                            </>
                          )}
                        </Button>
                      </Form>
                    </Card.Body>
                  </Card>
                  </Tab>
                )}
              </Tabs>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
}

export default NursePatientDetailsPage;