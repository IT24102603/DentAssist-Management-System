import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Alert, Spinner } from 'react-bootstrap';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import authService from '../../services/auth/authService';

function ITSupportLoginsPage() {
  const role = authService.getUserRole();
  const [loginStats, setLoginStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLoginStats();
  }, []);

  const fetchLoginStats = async () => {
    try {
      setLoading(true);
      const token = authService.getToken();
      const response = await fetch('http://localhost:8080/api/it-support/login-stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch login statistics');
      }

      const data = await response.json();
      if (data.success) {
        setLoginStats(data.data);
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return 'N/A';
    return new Date(dateTime).toLocaleString();
  };

  const getStatusBadge = (status) => {
    return status === 'SUCCESS' ? 
      <Badge bg="success">Success</Badge> : 
      <Badge bg="danger">Failed</Badge>;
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
              <h2>Login Statistics & Monitoring</h2>
              <p className="text-muted">Monitor user login activities and system access patterns</p>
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

          {loginStats && (
            <>
              {/* Statistics Cards */}
              <Row className="mb-4">
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <h3 className="text-success">{loginStats.totalSuccessfulLogins}</h3>
                      <p className="mb-0">Total Successful Logins</p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <h3 className="text-danger">{loginStats.totalFailedLogins}</h3>
                      <p className="mb-0">Total Failed Logins</p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <h3 className="text-info">{loginStats.successfulLoginsToday}</h3>
                      <p className="mb-0">Successful Today</p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <h3 className="text-warning">{loginStats.failedLoginsToday}</h3>
                      <p className="mb-0">Failed Today</p>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* Top Users by Login Count */}
              <Row className="mb-4">
                <Col>
                  <Card>
                    <Card.Header>
                      <h5 className="mb-0">Top Users by Login Activity</h5>
                    </Card.Header>
                    <Card.Body>
                      <Table responsive striped>
                        <thead>
                          <tr>
                            <th>Email</th>
                            <th>Successful Logins</th>
                            <th>Failed Logins</th>
                            <th>Total Attempts</th>
                          </tr>
                        </thead>
                        <tbody>
                          {loginStats.topUsers && loginStats.topUsers.length > 0 ? (
                            loginStats.topUsers.map((user, index) => (
                              <tr key={index}>
                                <td>{user.email}</td>
                                <td>
                                  <Badge bg="success">{user.successfulCount}</Badge>
                                </td>
                                <td>
                                  <Badge bg="danger">{user.failedCount}</Badge>
                                </td>
                                <td>
                                  <Badge bg="primary">{user.successfulCount + user.failedCount}</Badge>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="4" className="text-center text-muted">No login data available</td>
                            </tr>
                          )}
                        </tbody>
                      </Table>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* Recent Login Activity */}
              <Row>
                <Col>
                  <Card>
                    <Card.Header>
                      <h5 className="mb-0">Recent Login Activity</h5>
                    </Card.Header>
                    <Card.Body>
                      <Table responsive striped>
                        <thead>
                          <tr>
                            <th>Email</th>
                            <th>Status</th>
                            <th>Login Time</th>
                            <th>IP Address</th>
                            <th>User Agent</th>
                            <th>Failure Reason</th>
                          </tr>
                        </thead>
                        <tbody>
                          {loginStats.recentLogins && loginStats.recentLogins.length > 0 ? (
                            loginStats.recentLogins.map((login, index) => (
                              <tr key={index}>
                                <td>{login.email}</td>
                                <td>{getStatusBadge(login.status)}</td>
                                <td>{formatDateTime(login.loginTime)}</td>
                                <td>{login.ipAddress || 'N/A'}</td>
                                <td>
                                  <small className="text-muted">
                                    {login.userAgent ? login.userAgent.substring(0, 50) + '...' : 'N/A'}
                                  </small>
                                </td>
                                <td>
                                  {login.failureReason && (
                                    <small className="text-danger">{login.failureReason}</small>
                                  )}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="6" className="text-center text-muted">No recent login activity</td>
                            </tr>
                          )}
                        </tbody>
                      </Table>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </>
          )}
        </Container>
      </div>
    </div>
  );
}

export default ITSupportLoginsPage;

