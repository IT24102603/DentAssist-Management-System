import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Modal, Spinner, Alert, Form } from 'react-bootstrap';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import authService from '../../services/auth/authService';

function ClinicManagerReportsPage() {
  const role = authService.getUserRole();
  const [dailySales, setDailySales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Monthly report states
  const [showMonthlyReport, setShowMonthlyReport] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [monthlyBills, setMonthlyBills] = useState([]);
  const [downloading, setDownloading] = useState(false);
  
  // Daily details states
  const [showDailyDetails, setShowDailyDetails] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [dailyBills, setDailyBills] = useState([]);

  useEffect(() => {
    loadDailySales();
  }, []);

  const loadDailySales = async () => {
    try {
      setLoading(true);
      setError('');
      const token = authService.getToken();
      const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
      };

      const response = await fetch('http://localhost:8080/api/bills/daily-sales', { headers });
      const result = await response.json();

      if (result.success) {
        setDailySales(result.data || []);
      } else {
        setError(result.message || 'Failed to load daily sales');
      }
    } catch (err) {
      setError('Error loading daily sales: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const loadMonthlyBills = async () => {
    try {
      setError('');
      const token = authService.getToken();
      const response = await fetch(`http://localhost:8080/api/bills/monthly?month=${selectedMonth}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setMonthlyBills(data.data || []);
        setSuccess(`Found ${data.data?.length || 0} bills for ${selectedMonth}`);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to load monthly bills');
      }
    } catch (err) {
      setError('Error loading monthly bills: ' + err.message);
    }
  };

  const downloadMonthlyBills = async () => {
    try {
      setDownloading(true);
      setError('');
      const token = authService.getToken();
      console.log('Downloading monthly bills for:', selectedMonth);
      
      const response = await fetch(`http://localhost:8080/api/bills/monthly/download?month=${selectedMonth}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (response.ok) {
        const blob = await response.blob();
        console.log('Blob size:', blob.size);
        console.log('Blob type:', blob.type);
        
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `monthly-bills-${selectedMonth}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        setSuccess('Monthly bills downloaded successfully!');
      } else {
        const errorText = await response.text();
        console.error('Download failed:', errorText);
        setError('Failed to download monthly bills: ' + response.status);
      }
    } catch (err) {
      console.error('Download error:', err);
      setError('Error downloading monthly bills: ' + err.message);
    } finally {
      setDownloading(false);
    }
  };

  const getMaxAmount = () => {
    return Math.max(...dailySales.map(day => day.totalAmount), 0);
  };

  const getBarHeight = (amount) => {
    const max = getMaxAmount();
    return max > 0 ? (amount / max) * 100 : 0;
  };

  const loadDailyBills = async (date) => {
    try {
      setError('');
      const token = authService.getToken();
      const response = await fetch(`http://localhost:8080/api/bills/daily?date=${date}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setDailyBills(data.data || []);
        setSelectedDate(date);
        setShowDailyDetails(true);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to load daily bills');
      }
    } catch (err) {
      setError('Error loading daily bills: ' + err.message);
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
        <Container className="py-4">
          <Row className="mb-4">
            <Col>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h2>📊 Sales Reports</h2>
                  <p className="text-muted">Daily sales analytics and monthly bill downloads</p>
                </div>
                <Button 
                  variant="success" 
                  onClick={() => setShowMonthlyReport(true)}
                >
                  📄 Download Monthly Bills
                </Button>
              </div>
            </Col>
          </Row>

          {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
          {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

          {/* Daily Sales Chart */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">📈 Daily Sales Chart</h5>
                </Card.Header>
                <Card.Body>
                  {dailySales.length === 0 ? (
                    <div className="text-center py-5">
                      <i className="bi bi-graph-up" style={{ fontSize: '3rem', color: '#6c757d' }}></i>
                      <h5 className="mt-3 text-muted">No Sales Data</h5>
                      <p className="text-muted">No paid bills found for the selected period.</p>
                    </div>
                  ) : (
                    <div className="chart-container" style={{ height: '400px', overflowX: 'auto' }}>
                      <div className="d-flex align-items-end justify-content-between h-100" style={{ minWidth: '800px' }}>
                        {dailySales.map((day, index) => (
                          <div key={index} className="d-flex flex-column align-items-center me-2" style={{ minWidth: '80px' }}>
                            <div 
                              className="bg-primary rounded-top" 
                              style={{ 
                                width: '60px', 
                                height: `${getBarHeight(day.totalAmount)}px`,
                                minHeight: '20px',
                                transition: 'height 0.3s ease',
                                cursor: 'pointer'
                              }}
                              title={`${day.date}: ${formatCurrency(day.totalAmount)} - Click to view details`}
                              onClick={() => loadDailyBills(day.date)}
                            ></div>
                            <div className="mt-2 text-center">
                              <div className="fw-bold text-primary">{formatCurrency(day.totalAmount)}</div>
                              <div className="small text-muted">{day.date}</div>
                              <div className="small text-muted">{day.billCount} bills</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Sales Summary */}
          <Row>
            <Col md={4}>
              <Card className="text-center">
                <Card.Body>
                  <h3 className="text-primary">
                    {formatCurrency(dailySales.reduce((sum, day) => sum + day.totalAmount, 0))}
                  </h3>
                  <p className="mb-0">Total Revenue</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="text-center">
                <Card.Body>
                  <h3 className="text-success">
                    {dailySales.reduce((sum, day) => sum + day.billCount, 0)}
                  </h3>
                  <p className="mb-0">Total Bills</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="text-center">
                <Card.Body>
                  <h3 className="text-info">
                    {dailySales.length > 0 ? formatCurrency(dailySales.reduce((sum, day) => sum + day.totalAmount, 0) / dailySales.length) : 'LKR 0.00'}
                  </h3>
                  <p className="mb-0">Average Daily</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Monthly Bills Modal */}
          <Modal show={showMonthlyReport} onHide={() => setShowMonthlyReport(false)} size="lg">
            <Modal.Header closeButton>
              <Modal.Title>📄 Download Monthly Bills</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Select Month</Form.Label>
                  <Form.Control
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                  />
                </Form.Group>
                
                <div className="d-flex gap-2 mb-3">
                  <Button 
                    variant="primary" 
                    onClick={loadMonthlyBills}
                  >
                    🔍 Load Bills
                  </Button>
                  {monthlyBills.length > 0 && (
                    <Button 
                      variant="success" 
                      onClick={downloadMonthlyBills}
                      disabled={downloading}
                    >
                      {downloading ? (
                        <>
                          <Spinner size="sm" className="me-2" />
                          Downloading...
                        </>
                      ) : (
                        '📄 Download PDF'
                      )}
                    </Button>
                  )}
                </div>

                {monthlyBills.length > 0 && (
                  <Card>
                    <Card.Header>
                      <h5 className="mb-0">📋 Monthly Bills Summary</h5>
                    </Card.Header>
                    <Card.Body>
                      <Row>
                        <Col md={6}>
                          <div className="text-center p-3 bg-light rounded">
                            <h3 className="text-primary">{monthlyBills.length}</h3>
                            <p className="mb-0">Total Bills</p>
                          </div>
                        </Col>
                        <Col md={6}>
                          <div className="text-center p-3 bg-light rounded">
                            <h3 className="text-success">
                              {formatCurrency(monthlyBills.reduce((sum, bill) => sum + bill.totalAmount, 0))}
                            </h3>
                            <p className="mb-0">Total Amount</p>
                          </div>
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>
                )}
              </Form>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowMonthlyReport(false)}>
                Close
              </Button>
            </Modal.Footer>
          </Modal>

          {/* Daily Bills Details Modal */}
          <Modal show={showDailyDetails} onHide={() => setShowDailyDetails(false)} size="lg">
            <Modal.Header closeButton>
              <Modal.Title>📊 Daily Bills - {selectedDate}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {dailyBills.length === 0 ? (
                <div className="text-center py-4">
                  <i className="bi bi-receipt" style={{ fontSize: '3rem', color: '#6c757d' }}></i>
                  <h5 className="mt-3 text-muted">No Bills Found</h5>
                  <p className="text-muted">No bills found for {selectedDate}</p>
                </div>
              ) : (
                <div>
                  <div className="mb-3">
                    <h6>Total Bills: {dailyBills.length}</h6>
                    <h6>Total Amount: {formatCurrency(dailyBills.reduce((sum, bill) => sum + bill.totalAmount, 0))}</h6>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-striped">
                      <thead>
                        <tr>
                          <th>Bill ID</th>
                          <th>Patient</th>
                          <th>Service</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dailyBills.map((bill) => (
                          <tr key={bill.id}>
                            <td>#{bill.id}</td>
                            <td>{bill.patientName}</td>
                            <td>{bill.serviceType}</td>
                            <td>{formatCurrency(bill.totalAmount)}</td>
                            <td>
                              <span className={`badge ${bill.paid ? 'bg-success' : 'bg-warning'}`}>
                                {bill.paid ? 'Paid' : 'Unpaid'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowDailyDetails(false)}>
                Close
              </Button>
            </Modal.Footer>
          </Modal>
        </Container>
      </div>
    </div>
  );
}

export default ClinicManagerReportsPage;