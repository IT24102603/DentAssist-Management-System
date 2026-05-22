import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Modal, Form, Spinner, Alert, Tabs, Tab } from 'react-bootstrap';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import authService from '../../services/auth/authService';

function ReceptionistBillManagementPage() {
  const role = authService.getUserRole();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Modal states
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showBillModal, setShowBillModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [additionalCharges, setAdditionalCharges] = useState('');
  const [chargeNotes, setChargeNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadAllReports();
  }, []);

  const loadAllReports = async () => {
    try {
      setLoading(true);
      setError('');
      const token = authService.getToken();
      const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
      };

      const response = await fetch('http://localhost:8080/api/appointments/reports/all', { headers });
      const result = await response.json();

      if (result.success) {
        setReports(result.data || []);
      } else {
        setError(result.message || 'Failed to load reports');
      }
    } catch (err) {
      setError('Error loading reports: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewReport = (report) => {
    setSelectedReport(report);
    setShowReportModal(true);
  };

  const handleManageBill = (report) => {
    if (report.bills && report.bills.length > 0) {
      setSelectedBill(report.bills[0]);
      setSelectedReport(report);
      setShowBillModal(true);
      setAdditionalCharges('');
      setChargeNotes('');
    }
  };

  const handleAddCharges = async () => {
    if (!additionalCharges || parseFloat(additionalCharges) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    try {
      setProcessing(true);
      setError('');
      const token = authService.getToken();
      const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
      };

      const url = `http://localhost:8080/api/bills/${selectedBill.id}/add-charges?amount=${additionalCharges}${chargeNotes ? `&notes=${encodeURIComponent(chargeNotes)}` : ''}`;
      
      const response = await fetch(url, {
        method: 'PUT',
        headers
      });

      const result = await response.json();

      if (result.success) {
        setSuccess('Additional charges added successfully');
        setShowBillModal(false);
        loadAllReports();
      } else {
        setError(result.message || 'Failed to add charges');
      }
    } catch (err) {
      setError('Error adding charges: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirmBill = async (billId) => {
    if (!window.confirm('Are you sure you want to confirm this bill? It cannot be modified after confirmation.')) {
      return;
    }

    try {
      setProcessing(true);
      setError('');
      const token = authService.getToken();
      const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
      };

      const response = await fetch(`http://localhost:8080/api/bills/${billId}/confirm`, {
        method: 'PUT',
        headers
      });

      const result = await response.json();

      if (result.success) {
        setSuccess('Bill confirmed successfully');
        loadAllReports();
      } else {
        setError(result.message || 'Failed to confirm bill');
      }
    } catch (err) {
      setError('Error confirming bill: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleMarkAsPaid = async (billId) => {
    if (!window.confirm('Are you sure you want to mark this bill as paid? This confirms that the patient has completed payment.')) {
      return;
    }

    try {
      setProcessing(true);
      setError('');
      const token = authService.getToken();
      const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
      };

      const response = await fetch(`http://localhost:8080/api/bills/${billId}/mark-paid`, {
        method: 'PUT',
        headers
      });

      const result = await response.json();

      if (result.success) {
        setSuccess('Bill marked as paid successfully');
        loadAllReports();
        setShowReportModal(false);
      } else {
        setError(result.message || 'Failed to mark bill as paid');
      }
    } catch (err) {
      setError('Error marking bill as paid: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleGenerateBill = async (report) => {
    if (!window.confirm('Are you sure you want to generate a bill for this appointment?')) {
      return;
    }

    try {
      setProcessing(true);
      setError('');
      const token = authService.getToken();
      const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
      };

      const response = await fetch(`http://localhost:8080/api/bills/auto-generate/${report.id}`, {
        method: 'POST',
        headers
      });

      const result = await response.json();

      if (result.success) {
        setSuccess('Bill generated successfully');
        loadAllReports();
      } else {
        setError(result.message || 'Failed to generate bill');
      }
    } catch (err) {
      setError('Error generating bill: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getCompletionStatus = (report) => {
    const dentistCompleted = report.dentistCompleted;
    const nurseCompleted = report.nurseCompleted;
    const billGenerated = report.billGenerated;

    if (billGenerated) {
      return <Badge bg="success">Complete</Badge>;
    } else if (dentistCompleted && nurseCompleted) {
      return <Badge bg="warning">Ready for Bill</Badge>;
    } else if (dentistCompleted || nurseCompleted) {
      return <Badge bg="info">In Progress</Badge>;
    } else {
      return <Badge bg="secondary">Pending</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <div>
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <Container fluid className="py-4">
          <Row className="mb-4">
            <Col>
              <h2>💰 Bill Management</h2>
              <p className="text-muted">Manage bills and payments for completed appointments</p>
            </Col>
          </Row>

          {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
          {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

          <Card>
            <Card.Header>
              <h5 className="mb-0">📋 Appointment Reports & Bills</h5>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <Table striped hover>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Patient</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Dentist</th>
                      <th>Status</th>
                      <th>Completion</th>
                      <th>Bill</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((report) => (
                      <tr key={report.id}>
                        <td>#{report.id}</td>
                        <td>
                          <div>
                            <strong>{report.patientName}</strong>
                            <br />
                            <small className="text-muted">{report.patientEmail}</small>
                          </div>
                        </td>
                        <td>{report.appointmentDate}</td>
                        <td>{report.appointmentTime}</td>
                        <td>{report.assignedDentist || 'Not Assigned'}</td>
                        <td>
                          <Badge bg={
                            report.status === 'APPROVED' ? 'success' :
                            report.status === 'PENDING' ? 'warning' :
                            report.status === 'REJECTED' ? 'danger' :
                            report.status === 'CANCELLED' ? 'secondary' : 'info'
                          }>
                            {report.status}
                          </Badge>
                        </td>
                        <td>{getCompletionStatus(report)}</td>
                        <td>
                          {report.bills && report.bills.length > 0 ? (
                            <div>
                              <div><strong>{formatCurrency(report.bills[0].totalAmount)}</strong></div>
                              {report.bills[0].confirmed ? (
                                <Badge bg="success">Confirmed</Badge>
                              ) : (
                                <Badge bg="warning">Pending</Badge>
                              )}
                            </div>
                          ) : (
                            <Badge bg="secondary">No Bill</Badge>
                          )}
                        </td>
                        <td>
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            className="mb-1"
                            onClick={() => handleViewReport(report)}
                          >
                            View Details
                          </Button>
                          {report.bills && report.bills.length > 0 && !report.bills[0].confirmed && (
                            <Button 
                              variant="success" 
                              size="sm"
                              className="mb-1"
                              onClick={() => handleManageBill(report)}
                            >
                              Manage Bill
                            </Button>
                          )}
                          {(!report.bills || report.bills.length === 0) && (
                            <Button 
                              variant="warning" 
                              size="sm"
                              className="mb-1"
                              onClick={() => handleGenerateBill(report)}
                              disabled={processing}
                            >
                              {processing ? <Spinner size="sm" className="me-1" /> : null}
                              Generate Bill
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>

          {/* Report Details Modal */}
          <Modal show={showReportModal} onHide={() => setShowReportModal(false)} size="xl">
            <Modal.Header closeButton>
              <Modal.Title>📋 Appointment Report - #{selectedReport?.id}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {selectedReport && (
                <Tabs defaultActiveKey="overview" className="mb-3">
                  {/* Overview Tab */}
                  <Tab eventKey="overview" title="📋 Overview">
                    <Card>
                      <Card.Body>
                        <Row>
                          <Col md={6}>
                            <h6>Patient Information</h6>
                            <p><strong>Name:</strong> {selectedReport.patientName}</p>
                            <p><strong>Email:</strong> {selectedReport.patientEmail}</p>
                            <p><strong>Phone:</strong> {selectedReport.patientPhone}</p>
                          </Col>
                          <Col md={6}>
                            <h6>Appointment Details</h6>
                            <p><strong>Date:</strong> {selectedReport.appointmentDate}</p>
                            <p><strong>Time:</strong> {selectedReport.appointmentTime}</p>
                            <p><strong>Service:</strong> {selectedReport.serviceType}</p>
                            <p><strong>Dentist:</strong> {selectedReport.assignedDentist || 'Not Assigned'}</p>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  </Tab>

                  {/* Bill Management Tab */}
                  <Tab eventKey="bill" title="💰 Bill">
                    {selectedReport.bills && selectedReport.bills.length > 0 ? (
                      <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '2rem', borderRadius: '15px' }}>
                        {/* Professional Invoice Header */}
                        <div className="bg-white rounded-top p-4 shadow-lg">
                          <Row className="align-items-center">
                            <Col md={6}>
                              <h3 className="mb-1" style={{ fontWeight: '700', color: '#2d3748' }}>DentAssist Clinic</h3>
                              <p className="text-muted mb-0">Professional Dental Care</p>
                              <p className="mb-0"><strong>Address:</strong> 123 Dental Street, Colombo 07</p>
                              <p className="mb-0"><strong>Phone:</strong> +94 11 234 5678</p>
                            </Col>
                            <Col md={6} className="text-end">
                              <h5 className="text-muted mb-1">INVOICE</h5>
                              <h4 className="mb-1" style={{ fontWeight: '700' }}>#{String(selectedReport.bills[0].id).padStart(6, '0')}</h4>
                              {selectedReport.bills[0].confirmed ? (
                                <Badge bg="success" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
                                  <i className="bi bi-check-circle-fill me-1"></i>PAID
                                </Badge>
                              ) : (
                                <Badge bg="warning" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
                                  <i className="bi bi-clock-fill me-1"></i>PENDING
                                </Badge>
                              )}
                            </Col>
                          </Row>
                        </div>
                        
                        <hr style={{ border: '2px solid #e2e8f0', margin: '1.5rem 0' }} />
                        
                        {/* Bill To Section */}
                        <Row className="mb-4">
                          <Col md={6}>
                            <div className="p-3" style={{ background: '#f7fafc', borderRadius: '10px' }}>
                              <h6 style={{ color: '#4a5568', fontWeight: '600', marginBottom: '1rem' }}>Bill To:</h6>
                              <p className="mb-1"><strong>{selectedReport.patientName}</strong></p>
                              <p className="mb-1">{selectedReport.patientEmail}</p>
                              <p className="mb-0">{selectedReport.patientPhone}</p>
                            </div>
                          </Col>
                          <Col md={6}>
                            <div className="p-3" style={{ background: '#f7fafc', borderRadius: '10px' }}>
                              <h6 style={{ color: '#4a5568', fontWeight: '600', marginBottom: '1rem' }}>Appointment Details:</h6>
                              <p className="mb-1"><strong>Date:</strong> {selectedReport.appointmentDate}</p>
                              <p className="mb-1"><strong>Time:</strong> {selectedReport.appointmentTime}</p>
                              <p className="mb-1"><strong>Doctor:</strong> {selectedReport.assignedDentist}</p>
                              <p className="mb-0"><strong>Generated:</strong> {new Date(selectedReport.bills[0].createdAt).toLocaleDateString()}</p>
                            </div>
                          </Col>
                        </Row>

                        {/* Services Table */}
                        <div className="bg-white rounded p-4 shadow-sm">
                          <Row className="border-bottom pb-2 mb-3" style={{ fontWeight: '600', color: '#4a5568' }}>
                            <Col md={6}>Description</Col>
                            <Col md={2} className="text-center">Qty</Col>
                            <Col md={2} className="text-end">Rate</Col>
                            <Col md={2} className="text-end">Amount</Col>
                          </Row>
                          
                          <div>
                            {/* Main Service */}
                            <Row className="py-3 border-bottom">
                              <Col md={6}>
                                <h6 className="mb-1">{selectedReport.bills[0].serviceType}</h6>
                                <small className="text-muted">Primary dental service</small>
                              </Col>
                              <Col md={2} className="text-center align-self-center">1</Col>
                              <Col md={2} className="text-end align-self-center">{formatCurrency(selectedReport.bills[0].baseAmount)}</Col>
                              <Col md={2} className="text-end align-self-center"><strong>{formatCurrency(selectedReport.bills[0].baseAmount)}</strong></Col>
                            </Row>
                            
                            {/* Additional Charges */}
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

                        {/* Summary Section */}
                        <Row className="mt-4">
                          <Col md={7}>
                            {selectedReport.bills[0].notes && (
                              <div className="p-3" style={{ background: '#fffaf0', borderRadius: '10px', border: '1px solid #fbd38d' }}>
                                <h6 style={{ color: '#c05621', fontWeight: '600', marginBottom: '0.75rem' }}>
                                  <i className="bi bi-info-circle me-2"></i>Notes
                                </h6>
                                <p className="mb-0" style={{ color: '#744210', whiteSpace: 'pre-line' }}>
                                  {selectedReport.bills[0].notes}
                                </p>
                              </div>
                            )}
                          </Col>
                          <Col md={5}>
                            <div className="p-4" style={{ background: '#f7fafc', borderRadius: '10px', border: '2px solid #e2e8f0' }}>
                              <Row className="mb-2">
                                <Col><strong>Subtotal:</strong></Col>
                                <Col className="text-end">{formatCurrency(selectedReport.bills[0].baseAmount)}</Col>
                              </Row>
                              {selectedReport.bills[0].additionalCharges > 0 && (
                                <Row className="mb-2">
                                  <Col><strong>Additional Charges:</strong></Col>
                                  <Col className="text-end">{formatCurrency(selectedReport.bills[0].additionalCharges)}</Col>
                                </Row>
                              )}
                              <hr style={{ border: '1px solid #cbd5e0', margin: '1rem 0' }} />
                              <Row>
                                <Col><h5 className="mb-0"><strong>Total:</strong></h5></Col>
                                <Col className="text-end"><h5 className="mb-0" style={{ color: '#2b6cb0', fontWeight: '700' }}>{formatCurrency(selectedReport.bills[0].totalAmount)}</h5></Col>
                              </Row>
                            </div>
                          </Col>
                        </Row>

                        {/* Action Buttons */}
                        <div className="mt-4 text-center">
                          {!selectedReport.bills[0].confirmed ? (
                            <Button 
                              variant="success" 
                              size="lg"
                              onClick={() => handleConfirmBill(selectedReport.bills[0].id)}
                              disabled={processing}
                              className="me-3"
                            >
                              {processing ? <Spinner size="sm" className="me-2" /> : <i className="bi bi-check-circle me-2"></i>}
                              Confirm Bill
                            </Button>
                          ) : (
                            <Button 
                              variant="primary" 
                              size="lg"
                              onClick={() => handleMarkAsPaid(selectedReport.bills[0].id)}
                              disabled={processing}
                            >
                              {processing ? <Spinner size="sm" className="me-2" /> : <i className="bi bi-credit-card me-2"></i>}
                              Mark as Paid
                            </Button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-5">
                        <i className="bi bi-receipt" style={{ fontSize: '4rem', color: '#6c757d' }}></i>
                        <h5 className="mt-3 text-muted">No Bill Generated</h5>
                        <p className="text-muted">This appointment doesn't have a bill yet.</p>
                      </div>
                    )}
                  </Tab>
                </Tabs>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowReportModal(false)}>
                Close
              </Button>
            </Modal.Footer>
          </Modal>

          {/* Bill Management Modal */}
          <Modal show={showBillModal} onHide={() => setShowBillModal(false)}>
            <Modal.Header closeButton>
              <Modal.Title>💰 Manage Bill - #{selectedBill?.id}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {selectedBill && (
                <div>
                  <div className="mb-3">
                    <h6>Current Bill Details</h6>
                    <p><strong>Service:</strong> {selectedBill.serviceType}</p>
                    <p><strong>Base Amount:</strong> {formatCurrency(selectedBill.baseAmount)}</p>
                    <p><strong>Additional Charges:</strong> {formatCurrency(selectedBill.additionalCharges)}</p>
                    <p><strong>Total:</strong> {formatCurrency(selectedBill.totalAmount)}</p>
                  </div>
                  
                  <hr />
                  
                  <Form>
                    <Form.Group className="mb-3">
                      <Form.Label>Additional Charges Amount (LKR)</Form.Label>
                      <Form.Control
                        type="number"
                        step="0.01"
                        min="0"
                        value={additionalCharges}
                        onChange={(e) => setAdditionalCharges(e.target.value)}
                        placeholder="Enter additional amount"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Notes for Additional Charges</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={chargeNotes}
                        onChange={(e) => setChargeNotes(e.target.value)}
                        placeholder="Enter notes for additional charges (optional)"
                      />
                    </Form.Group>
                  </Form>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowBillModal(false)}>
                Cancel
              </Button>
              <Button 
                variant="primary" 
                onClick={handleAddCharges}
                disabled={processing || !additionalCharges}
              >
                {processing ? <Spinner size="sm" className="me-2" /> : null}
                Add Charges
              </Button>
            </Modal.Footer>
          </Modal>
        </Container>
      </div>
    </div>
  );
}

export default ReceptionistBillManagementPage;
