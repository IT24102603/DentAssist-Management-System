import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert, Spinner, Badge } from 'react-bootstrap';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import authService from '../../services/auth/authService';

function ITSupportManagePasswordsPage() {
  const role = authService.getUserRole();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [resetForm, setResetForm] = useState({
    newPassword: '',
    confirmPassword: '',
    reason: ''
  });
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = authService.getToken();
      const response = await fetch('http://localhost:8080/api/it-support/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const data = await response.json();
      if (data.success) {
        setUsers(data.data);
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = (user) => {
    setSelectedUser(user);
    setResetForm({
      newPassword: '',
      confirmPassword: '',
      reason: ''
    });
    setResetError(null);
    setShowResetModal(true);
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    
    if (resetForm.newPassword !== resetForm.confirmPassword) {
      setResetError('Passwords do not match');
      return;
    }

    if (resetForm.newPassword.length < 6) {
      setResetError('Password must be at least 6 characters long');
      return;
    }

    if (!resetForm.reason.trim()) {
      setResetError('Please provide a reason for the password reset');
      return;
    }

    try {
      setResetLoading(true);
      setResetError(null);
      
      const token = authService.getToken();
      const response = await fetch(`http://localhost:8080/api/it-support/users/${selectedUser.id}/reset-password`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(resetForm)
      });

      const data = await response.json();
      
      if (data.success) {
        setShowResetModal(false);
        setSelectedUser(null);
        setResetForm({
          newPassword: '',
          confirmPassword: '',
          reason: ''
        });
        alert('Password reset successfully!');
      } else {
        setResetError(data.message);
      }
    } catch (err) {
      setResetError('Failed to reset password: ' + err.message);
    } finally {
      setResetLoading(false);
    }
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return 'N/A';
    return new Date(dateTime).toLocaleString();
  };

  const getRoleBadge = (role) => {
    const roleColors = {
      'PATIENT': 'secondary',
      'DENTIST': 'primary',
      'NURSE': 'info',
      'RECEPTIONIST': 'warning',
      'CLINIC_MANAGER': 'success',
      'IT_SUPPORT': 'danger'
    };
    return <Badge bg={roleColors[role] || 'secondary'}>{role}</Badge>;
  };

  const canResetPassword = (user) => {
    return user.role !== 'IT_SUPPORT';
  };

  if (loading) {
    return (
      <div>
        <AdminHeader />
        <div className="d-flex" style={{ paddingTop: 64 }}>
          <AdminSidebar role={role} />
          <Container className="py-4 d-flex justify-content-center align-items-center">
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
          <Row className="mb-4">
            <Col>
              <h2>Manage Passwords</h2>
              <p className="text-muted">Reset passwords for admin users (excluding IT Support)</p>
            </Col>
          </Row>

          {error && (
            <Row className="mb-4">
              <Col>
                <Alert variant="danger">
                  <Alert.Heading>Error</Alert.Heading>
                  {error}
                </Alert>
              </Col>
            </Row>
          )}

          <Row>
            <Col>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">System Users</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive striped>
                    <thead>
                      <tr>
                        <th>User ID</th>
                        <th>Email</th>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.length > 0 ? (
                        users.map((user, index) => (
                          <tr key={index}>
                            <td>{user.id}</td>
                            <td>{user.email}</td>
                            <td>
                              {user.firstName && user.lastName ? 
                                `${user.firstName} ${user.lastName}` : 
                                'N/A'
                              }
                            </td>
                            <td>{getRoleBadge(user.role)}</td>
                            <td>
                              <Badge bg={user.isActive ? 'success' : 'danger'}>
                                {user.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </td>
                            <td>{formatDateTime(user.createdAt)}</td>
                            <td>
                              {canResetPassword(user) ? (
                                <Button
                                  variant="warning"
                                  size="sm"
                                  onClick={() => handleResetPassword(user)}
                                >
                                  Reset Password
                                </Button>
                              ) : (
                                <Button variant="secondary" size="sm" disabled>
                                  Cannot Reset
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="text-center text-muted">No users found</td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Reset Password Modal */}
          <Modal show={showResetModal} onHide={() => setShowResetModal(false)}>
            <Modal.Header closeButton>
              <Modal.Title>Reset Password for {selectedUser?.email}</Modal.Title>
            </Modal.Header>
            <Form onSubmit={handleResetSubmit}>
              <Modal.Body>
                {resetError && (
                  <Alert variant="danger">{resetError}</Alert>
                )}
                
                <Form.Group className="mb-3">
                  <Form.Label>New Password</Form.Label>
                  <Form.Control
                    type="password"
                    value={resetForm.newPassword}
                    onChange={(e) => setResetForm({...resetForm, newPassword: e.target.value})}
                    required
                    minLength={6}
                    placeholder="Enter new password (min 6 characters)"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Confirm Password</Form.Label>
                  <Form.Control
                    type="password"
                    value={resetForm.confirmPassword}
                    onChange={(e) => setResetForm({...resetForm, confirmPassword: e.target.value})}
                    required
                    minLength={6}
                    placeholder="Confirm new password"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Reason for Reset</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={resetForm.reason}
                    onChange={(e) => setResetForm({...resetForm, reason: e.target.value})}
                    required
                    placeholder="Please provide a reason for resetting this password"
                  />
                </Form.Group>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="secondary" onClick={() => setShowResetModal(false)}>
                  Cancel
                </Button>
                <Button variant="warning" type="submit" disabled={resetLoading}>
                  {resetLoading ? (
                    <>
                      <Spinner size="sm" className="me-2" />
                      Resetting...
                    </>
                  ) : (
                    'Reset Password'
                  )}
                </Button>
              </Modal.Footer>
            </Form>
          </Modal>
        </Container>
      </div>
    </div>
  );
}

export default ITSupportManagePasswordsPage;

