import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert, Spinner, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import authService from '../../services/auth/authService';

function ManageStaffPage() {
  const navigate = useNavigate();
  const role = authService.getUserRole();
  const [dentists, setDentists] = useState([]);
  const [nurses, setNurses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Modal states
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedDentist, setSelectedDentist] = useState('');
  const [selectedNurse, setSelectedNurse] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);

  useEffect(() => {
    // Check if user has permission
    if (role !== 'ClinicManager') {
      navigate('/admin');
      return;
    }
    
    loadStaffData();
  }, [role, navigate]);

  const loadStaffData = async () => {
    try {
      setLoading(true);
      const token = authService.getToken();
      
      // Load dentists
      const dentistsResponse = await fetch('http://localhost:8080/api/staff/dentists', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      // Load nurses
      const nursesResponse = await fetch('http://localhost:8080/api/staff/nurses', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (dentistsResponse.ok && nursesResponse.ok) {
        const dentistsData = await dentistsResponse.json();
        const nursesData = await nursesResponse.json();
        
        setDentists(dentistsData.data || []);
        setNurses(nursesData.data || []);
      } else {
        setError('Failed to load staff data');
      }
    } catch (err) {
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignStaff = async () => {
    if (!selectedDentist || !selectedNurse) {
      setError('Please select both a dentist and a nurse');
      return;
    }

    try {
      setAssignLoading(true);
      const token = authService.getToken();
      
      const response = await fetch('http://localhost:8080/api/staff/assign', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          dentistId: selectedDentist,
          nurseId: selectedNurse
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setSuccess('Staff assigned successfully!');
        setShowAssignModal(false);
        setSelectedDentist('');
        setSelectedNurse('');
        loadStaffData(); // Reload data
      } else {
        setError(data.message || 'Failed to assign staff');
      }
    } catch (err) {
      setError('Network error occurred');
    } finally {
      setAssignLoading(false);
    }
  };

  const handleRemoveAssignment = async (dentistId, nurseId) => {
    if (!window.confirm('Are you sure you want to remove this assignment?')) {
      return;
    }

    try {
      const token = authService.getToken();
      
      const response = await fetch(`http://localhost:8080/api/staff/assign/${dentistId}/${nurseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (response.ok) {
        setSuccess('Assignment removed successfully!');
        loadStaffData(); // Reload data
      } else {
        setError(data.message || 'Failed to remove assignment');
      }
    } catch (err) {
      setError('Network error occurred');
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

  return (
    <div>
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <Container className="py-4">
          <Row>
            <Col>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Staff Management</h2>
                <Button 
                  variant="primary" 
                  onClick={() => setShowAssignModal(true)}
                >
                  <i className="fas fa-plus me-2"></i>
                  Assign Staff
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

              <Row>
                <Col md={6}>
                  <Card className="mb-4">
                    <Card.Header>
                      <h5 className="mb-0">Dentists ({dentists.length})</h5>
                    </Card.Header>
                    <Card.Body>
                      {dentists.length === 0 ? (
                        <p className="text-muted">No dentists found</p>
                      ) : (
                        <Table responsive>
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {dentists.map(dentist => (
                              <tr key={dentist.id}>
                                <td>{dentist.id}</td>
                                <td>{dentist.firstName} {dentist.lastName}</td>
                                <td>{dentist.email}</td>
                                <td>
                                  <Badge bg={dentist.active ? 'success' : 'secondary'}>
                                    {dentist.active ? 'Active' : 'Inactive'}
                                  </Badge>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      )}
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={6}>
                  <Card className="mb-4">
                    <Card.Header>
                      <h5 className="mb-0">Nurses ({nurses.length})</h5>
                    </Card.Header>
                    <Card.Body>
                      {nurses.length === 0 ? (
                        <p className="text-muted">No nurses found</p>
                      ) : (
                        <Table responsive>
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {nurses.map(nurse => (
                              <tr key={nurse.id}>
                                <td>{nurse.id}</td>
                                <td>{nurse.firstName} {nurse.lastName}</td>
                                <td>{nurse.email}</td>
                                <td>
                                  <Badge bg={nurse.active ? 'success' : 'secondary'}>
                                    {nurse.active ? 'Active' : 'Inactive'}
                                  </Badge>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Assign Staff Modal */}
      <Modal show={showAssignModal} onHide={() => setShowAssignModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Assign Nurse to Dentist</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Select Dentist</Form.Label>
              <Form.Select 
                value={selectedDentist} 
                onChange={(e) => setSelectedDentist(e.target.value)}
              >
                <option value="">Choose a dentist...</option>
                {dentists.filter(d => d.active).map(dentist => (
                  <option key={dentist.id} value={dentist.id}>
                    {dentist.firstName} {dentist.lastName} ({dentist.id})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Select Nurse</Form.Label>
              <Form.Select 
                value={selectedNurse} 
                onChange={(e) => setSelectedNurse(e.target.value)}
              >
                <option value="">Choose a nurse...</option>
                {nurses.filter(n => n.active).map(nurse => (
                  <option key={nurse.id} value={nurse.id}>
                    {nurse.firstName} {nurse.lastName} ({nurse.id})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAssignModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleAssignStaff}
            disabled={assignLoading || !selectedDentist || !selectedNurse}
          >
            {assignLoading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Assigning...
              </>
            ) : (
              'Assign Staff'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default ManageStaffPage;