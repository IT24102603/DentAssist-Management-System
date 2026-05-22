import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Alert, Spinner, Badge, Tab, Tabs } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import authService from '../../services/auth/authService';

function NurseManagePage() {
  const navigate = useNavigate();
  const role = authService.getUserRole();
  const nurseId = authService.getUser().id;
  
  const [assignedDentists, setAssignedDentists] = useState([]);
  const [dentistPatients, setDentistPatients] = useState({});
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if user has permission
    if (role !== 'Nurse') {
      navigate('/admin');
      return;
    }
    
    loadNurseData();
  }, [role, navigate, nurseId]);

  const loadNurseData = async () => {
    try {
      setLoading(true);
      const token = authService.getToken();
      
      // Load assigned dentists for this nurse
      const dentistsResponse = await fetch(`http://localhost:8080/api/staff/nurse/${nurseId}/dentists`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (dentistsResponse.ok) {
        const dentistsData = await dentistsResponse.json();
        const dentists = dentistsData.data || [];
        setAssignedDentists(dentists);

        // Load patients for each dentist
        const patientsData = {};
        for (const dentist of dentists) {
          try {
            const patientsResponse = await fetch(`http://localhost:8080/api/patient-management/dentist/${dentist.id}/patients`, {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            });
            
            if (patientsResponse.ok) {
              const patientResult = await patientsResponse.json();
              patientsData[dentist.id] = patientResult.data || [];
            } else {
              patientsData[dentist.id] = [];
            }
          } catch (err) {
            patientsData[dentist.id] = [];
          }
        }
        setDentistPatients(patientsData);
        
        // Load appointments for this nurse
        await loadAppointments();
      } else {
        setError('Failed to load assigned dentists');
      }
    } catch (err) {
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const loadAppointments = async () => {
    try {
      const token = authService.getToken();
      const response = await fetch(`http://localhost:8080/api/patient-management/nurse/${nurseId}/appointments`, {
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
    }
  };

  const handleViewPatient = (patientId, dentistId) => {
    // Navigate to appointments tab to ensure appointment-specific workflow
    navigate(`/admin/nurse/patient/${patientId}?dentistId=${dentistId}&showAppointments=true`);
  };

  const handleAddVitals = (appointment) => {
    navigate(`/admin/nurse/patient/${appointment.patientId}?dentistId=${appointment.assignedDentistId}&appointmentId=${appointment.id}`);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'CANCELLED': { bg: 'secondary', text: 'Cancelled' },
      'REJECTED': { bg: 'danger', text: 'Rejected' },
      'COMPLETED': { bg: 'success', text: 'Completed' },
      'CONFIRMED': { bg: 'success', text: 'Confirmed' },
      'APPROVED': { bg: 'info', text: 'Approved' },
      'PENDING': { bg: 'warning', text: 'Pending' }
    };
    const statusInfo = statusMap[status] || { bg: 'primary', text: status };
    return <Badge bg={statusInfo.bg}>{statusInfo.text}</Badge>;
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

  return (
    <div>
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <Container className="py-4">
          <Row>
            <Col>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Patient Management</h2>
                <Badge bg="info" className="fs-6">
                  Assigned to {assignedDentists.length} Dentist{assignedDentists.length !== 1 ? 's' : ''}
                </Badge>
              </div>

              {error && (
                <Alert variant="danger" onClose={() => setError('')} dismissible>
                  {error}
                </Alert>
              )}

              <Tabs defaultActiveKey="patients" className="mb-3">
                <Tab eventKey="patients" title="Patients by Dentist">
                  {assignedDentists.length === 0 ? (
                <Card className="text-center p-4">
                  <Card.Body>
                    <h5>No Dentist Assignments</h5>
                    <p className="text-muted">You are not currently assigned to any dentists. Please contact your clinic manager.</p>
                  </Card.Body>
                </Card>
              ) : (
                assignedDentists.map(dentist => (
                  <Card key={dentist.id} className="mb-4">
                    <Card.Header className="bg-primary text-white">
                      <div className="d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">
                          <span className="me-2">🦷</span>
                          Dr. {dentist.firstName} {dentist.lastName}
                        </h5>
                        <Badge bg="light" text="dark">
                          {(dentistPatients[dentist.id] || []).length} Patient{(dentistPatients[dentist.id] || []).length !== 1 ? 's' : ''}
                        </Badge>
                      </div>
                      <small>{dentist.email} | {dentist.phoneNumber}</small>
                    </Card.Header>
                    <Card.Body>
                      {(dentistPatients[dentist.id] || []).length === 0 ? (
                        <p className="text-muted text-center py-3">No patients assigned to this dentist</p>
                      ) : (
                        <Table responsive hover>
                          <thead>
                            <tr>
                              <th>Patient ID</th>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Phone</th>
                              <th>Date of Birth</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(dentistPatients[dentist.id] || []).map(patient => (
                              <tr key={patient.id}>
                                <td>
                                  <Badge bg="secondary">{patient.id}</Badge>
                                </td>
                                <td>
                                  <strong>{patient.firstName} {patient.lastName}</strong>
                                </td>
                                <td>{patient.email}</td>
                                <td>{patient.phoneNumber}</td>
                                <td>{patient.dateOfBirth}</td>
                                <td>
                                  <Button 
                                    variant="primary" 
                                    size="sm"
                                    onClick={() => handleViewPatient(patient.id, dentist.id)}
                                  >
                                    <span className="me-1">👁️</span>
                                    View Details
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      )}
                    </Card.Body>
                  </Card>
                ))
              )}
                </Tab>

                <Tab eventKey="appointments" title="Appointments">
                  <Card>
                    <Card.Header>
                      <h5 className="mb-0">
                        <span className="me-2">📅</span>
                        Appointments for Assigned Dentists
                      </h5>
                    </Card.Header>
                    <Card.Body>
                      {appointments.length === 0 ? (
                        <p className="text-muted text-center py-3">No appointments found</p>
                      ) : (
                        <Table responsive hover>
                          <thead>
                            <tr>
                              <th>Appointment ID</th>
                              <th>Patient Name</th>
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
                                <td>
                                  <strong>{appointment.patientFirstName} {appointment.patientLastName}</strong>
                                </td>
                                <td>{appointment.appointmentDate}</td>
                                <td>{appointment.appointmentTime}</td>
                                <td>{appointment.serviceType}</td>
                                <td>{getStatusBadge(appointment.status)}</td>
                                <td>
                                  <Button 
                                    variant="success" 
                                    size="sm"
                                    onClick={() => handleAddVitals(appointment)}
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
                </Tab>
              </Tabs>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
}

export default NurseManagePage;