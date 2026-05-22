import React, { useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import authService from '../services/auth/authService';

function ErrorReportingPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    severity: 'medium',
    category: 'bug',
    steps: '',
    browser: navigator.userAgent,
    url: window.location.href
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError('');
      
      const token = authService.getToken();
      const response = await fetch('http://localhost:8080/api/error-reports', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          reportedBy: authService.getUser()?.id || 'anonymous',
          userRole: authService.getUserRole() || 'PATIENT'
        })
      });

      if (response.ok) {
        setSuccess('Error report submitted successfully! Our IT team will review it.');
        setFormData({
          title: '',
          description: '',
          severity: 'medium',
          category: 'bug',
          steps: '',
          browser: navigator.userAgent,
          url: window.location.href
        });
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to submit error report');
      }
    } catch (err) {
      setError('Error submitting report: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={8}>
          <Card>
            <Card.Header className="bg-danger text-white">
              <h4 className="mb-0">🐛 Report an Error</h4>
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}
              
              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Error Title *</Form.Label>
                      <Form.Control
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Brief description of the issue"
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Severity *</Form.Label>
                      <Form.Select
                        name="severity"
                        value={formData.severity}
                        onChange={handleChange}
                        required
                      >
                        <option value="low">Low - Minor issue</option>
                        <option value="medium">Medium - Moderate issue</option>
                        <option value="high">High - Major issue</option>
                        <option value="critical">Critical - System down</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Category *</Form.Label>
                  <Form.Select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="bug">Bug - Something is broken</option>
                    <option value="feature">Feature Request</option>
                    <option value="ui">UI/UX Issue</option>
                    <option value="performance">Performance Issue</option>
                    <option value="security">Security Concern</option>
                    <option value="other">Other</option>
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Description *</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Detailed description of the issue..."
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Steps to Reproduce</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="steps"
                    value={formData.steps}
                    onChange={handleChange}
                    placeholder="1. Go to...&#10;2. Click on...&#10;3. See error..."
                  />
                </Form.Group>

                <div className="d-flex justify-content-between">
                  <Button variant="secondary" onClick={() => navigate(-1)}>
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    variant="danger"
                    disabled={submitting}
                  >
                    {submitting ? 'Submitting...' : 'Submit Report'}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default ErrorReportingPage;
