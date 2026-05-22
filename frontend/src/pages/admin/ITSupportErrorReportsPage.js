import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert, Spinner, Badge } from 'react-bootstrap';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import authService from '../../services/auth/authService';

function ITSupportErrorReportsPage() {
  const role = authService.getUserRole();
  const [errorReports, setErrorReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [resolveForm, setResolveForm] = useState({
    resolution: '',
    itNotes: ''
  });
  const [resolveLoading, setResolveLoading] = useState(false);
  const [resolveError, setResolveError] = useState(null);

  useEffect(() => {
    fetchErrorReports();
  }, []);

  const fetchErrorReports = async () => {
    try {
      setLoading(true);
      const token = authService.getToken();
      const response = await fetch('http://localhost:8080/api/it-support/error-reports', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch error reports');
      }

      const data = await response.json();
      if (data.success) {
        setErrorReports(data.data);
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (report) => {
    setSelectedReport(report);
    setShowDetailsModal(true);
  };

  const handleResolve = (report) => {
    setSelectedReport(report);
    setResolveForm({
      resolution: '',
      itNotes: ''
    });
    setResolveError(null);
    setShowResolveModal(true);
  };

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    
    if (!resolveForm.resolution.trim()) {
      setResolveError('Please provide a resolution');
      return;
    }

    try {
      setResolveLoading(true);
      setResolveError(null);
      
      const token = authService.getToken();
      const response = await fetch(`http://localhost:8080/api/it-support/error-reports/${selectedReport.id}/resolve?resolution=${encodeURIComponent(resolveForm.resolution)}&itNotes=${encodeURIComponent(resolveForm.itNotes)}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        setShowResolveModal(false);
        setSelectedReport(null);
        setResolveForm({
          resolution: '',
          itNotes: ''
        });
        fetchErrorReports(); // Refresh the list
        alert('Error report resolved successfully!');
      } else {
        setResolveError(data.message);
      }
    } catch (err) {
      setResolveError('Failed to resolve error report: ' + err.message);
    } finally {
      setResolveLoading(false);
    }
  };

  const handleUpdateStatus = async (reportId, newStatus) => {
    try {
      const token = authService.getToken();
      const response = await fetch(`http://localhost:8080/api/it-support/error-reports/${reportId}/status?status=${newStatus}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        fetchErrorReports(); // Refresh the list
        alert(`Status updated to ${newStatus} successfully!`);
      } else {
        alert('Failed to update status: ' + data.message);
      }
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return 'N/A';
    return new Date(dateTime).toLocaleString();
  };

  const getSeverityBadge = (severity) => {
    const severityColors = {
      'LOW': 'secondary',
      'MEDIUM': 'warning',
      'HIGH': 'danger',
      'CRITICAL': 'dark'
    };
    return <Badge bg={severityColors[severity] || 'secondary'}>{severity}</Badge>;
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      'PENDING': 'warning',
      'IN_PROGRESS': 'info',
      'RESOLVED': 'success',
      'CLOSED': 'secondary'
    };
    return <Badge bg={statusColors[status] || 'secondary'}>{status}</Badge>;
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
              <h2>Error Reports Management</h2>
              <p className="text-muted">Manage and resolve error reports from users</p>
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
                  <h5 className="mb-0">All Error Reports</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive striped>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Reporter</th>
                        <th>Severity</th>
                        <th>Status</th>
                        <th>Reported</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {errorReports.length > 0 ? (
                        errorReports.map((report, index) => (
                          <tr key={index}>
                            <td>{report.id}</td>
                            <td>
                              <div>
                                <strong>{report.errorTitle}</strong>
                                <br />
                                <small className="text-muted">
                                  {report.errorDescription.length > 50 ? 
                                    report.errorDescription.substring(0, 50) + '...' : 
                                    report.errorDescription
                                  }
                                </small>
                              </div>
                            </td>
                            <td>
                              <div>
                                {report.reporterEmail}
                                <br />
                                <small className="text-muted">{report.reporterRole}</small>
                              </div>
                            </td>
                            <td>{getSeverityBadge(report.severity)}</td>
                            <td>{getStatusBadge(report.status)}</td>
                            <td>{formatDateTime(report.reportedAt)}</td>
                            <td>
                              <div className="d-flex gap-1">
                                <Button
                                  variant="info"
                                  size="sm"
                                  onClick={() => handleViewDetails(report)}
                                >
                                  View
                                </Button>
                                {report.status === 'PENDING' && (
                                  <Button
                                    variant="warning"
                                    size="sm"
                                    onClick={() => handleUpdateStatus(report.id, 'IN_PROGRESS')}
                                  >
                                    Start
                                  </Button>
                                )}
                                {report.status === 'IN_PROGRESS' && (
                                  <Button
                                    variant="success"
                                    size="sm"
                                    onClick={() => handleResolve(report)}
                                  >
                                    Resolve
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="text-center text-muted">No error reports found</td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Details Modal */}
          <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg">
            <Modal.Header closeButton>
              <Modal.Title>Error Report Details</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {selectedReport && (
                <div>
                  <Row className="mb-3">
                    <Col md={6}>
                      <strong>Report ID:</strong> {selectedReport.id}
                    </Col>
                    <Col md={6}>
                      <strong>Status:</strong> {getStatusBadge(selectedReport.status)}
                    </Col>
                  </Row>
                  <Row className="mb-3">
                    <Col md={6}>
                      <strong>Severity:</strong> {getSeverityBadge(selectedReport.severity)}
                    </Col>
                    <Col md={6}>
                      <strong>Reported:</strong> {formatDateTime(selectedReport.reportedAt)}
                    </Col>
                  </Row>
                  <Row className="mb-3">
                    <Col md={6}>
                      <strong>Reporter:</strong> {selectedReport.reporterEmail}
                    </Col>
                    <Col md={6}>
                      <strong>Role:</strong> {selectedReport.reporterRole}
                    </Col>
                  </Row>
                  <Row className="mb-3">
                    <Col>
                      <strong>Title:</strong>
                      <p>{selectedReport.errorTitle}</p>
                    </Col>
                  </Row>
                  <Row className="mb-3">
                    <Col>
                      <strong>Description:</strong>
                      <p>{selectedReport.errorDescription}</p>
                    </Col>
                  </Row>
                  {selectedReport.errorLocation && (
                    <Row className="mb-3">
                      <Col>
                        <strong>Location:</strong>
                        <p>{selectedReport.errorLocation}</p>
                      </Col>
                    </Row>
                  )}
                  {selectedReport.stepsToReproduce && (
                    <Row className="mb-3">
                      <Col>
                        <strong>Steps to Reproduce:</strong>
                        <p>{selectedReport.stepsToReproduce}</p>
                      </Col>
                    </Row>
                  )}
                  {selectedReport.browserInfo && (
                    <Row className="mb-3">
                      <Col>
                        <strong>Browser Info:</strong>
                        <p>{selectedReport.browserInfo}</p>
                      </Col>
                    </Row>
                  )}
                  {selectedReport.resolution && (
                    <Row className="mb-3">
                      <Col>
                        <strong>Resolution:</strong>
                        <p className="text-success">{selectedReport.resolution}</p>
                      </Col>
                    </Row>
                  )}
                  {selectedReport.itNotes && (
                    <Row className="mb-3">
                      <Col>
                        <strong>IT Notes:</strong>
                        <p>{selectedReport.itNotes}</p>
                      </Col>
                    </Row>
                  )}
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
                Close
              </Button>
            </Modal.Footer>
          </Modal>

          {/* Resolve Modal */}
          <Modal show={showResolveModal} onHide={() => setShowResolveModal(false)}>
            <Modal.Header closeButton>
              <Modal.Title>Resolve Error Report</Modal.Title>
            </Modal.Header>
            <Form onSubmit={handleResolveSubmit}>
              <Modal.Body>
                {resolveError && (
                  <Alert variant="danger">{resolveError}</Alert>
                )}
                
                <Form.Group className="mb-3">
                  <Form.Label>Resolution</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={resolveForm.resolution}
                    onChange={(e) => setResolveForm({...resolveForm, resolution: e.target.value})}
                    required
                    placeholder="Describe how the error was resolved"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>IT Notes (Optional)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={resolveForm.itNotes}
                    onChange={(e) => setResolveForm({...resolveForm, itNotes: e.target.value})}
                    placeholder="Additional notes for future reference"
                  />
                </Form.Group>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="secondary" onClick={() => setShowResolveModal(false)}>
                  Cancel
                </Button>
                <Button variant="success" type="submit" disabled={resolveLoading}>
                  {resolveLoading ? (
                    <>
                      <Spinner size="sm" className="me-2" />
                      Resolving...
                    </>
                  ) : (
                    'Resolve Report'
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

export default ITSupportErrorReportsPage;

