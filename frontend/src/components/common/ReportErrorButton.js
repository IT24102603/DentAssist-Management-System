import React, { useState } from 'react';
import { Button, Modal, Form, Alert, Spinner, Row, Col } from 'react-bootstrap';
import authService from '../../services/auth/authService';

function ReportErrorButton() {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    errorTitle: '',
    errorDescription: '',
    severity: 'MEDIUM',
    errorLocation: '',
    stepsToReproduce: '',
    browserInfo: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.errorTitle.trim() || !formData.errorDescription.trim()) {
      setError('Please fill in the required fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const token = authService.getToken();
      const response = await fetch('http://localhost:8080/api/error-reports', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      
      if (data.success) {
        setSuccess(true);
        setFormData({
          errorTitle: '',
          errorDescription: '',
          severity: 'MEDIUM',
          errorLocation: '',
          stepsToReproduce: '',
          browserInfo: ''
        });
        setTimeout(() => {
          setShowModal(false);
          setSuccess(false);
        }, 2000);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to submit error report: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setError(null);
    setSuccess(false);
    setFormData({
      errorTitle: '',
      errorDescription: '',
      severity: 'MEDIUM',
      errorLocation: '',
      stepsToReproduce: '',
      browserInfo: ''
    });
  };

  return (
    <>
      <Button
        variant="outline-warning"
        size="sm"
        onClick={() => setShowModal(true)}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 1000,
          borderRadius: '50px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}
      >
        🐛 Report Error
      </Button>

      <Modal show={showModal} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Report an Error</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {error && (
              <Alert variant="danger">{error}</Alert>
            )}
            
            {success && (
              <Alert variant="success">
                <Alert.Heading>Success!</Alert.Heading>
                Your error report has been submitted successfully. Our IT team will review it shortly.
              </Alert>
            )}

            <Form.Group className="mb-3">
              <Form.Label>Error Title *</Form.Label>
              <Form.Control
                type="text"
                value={formData.errorTitle}
                onChange={(e) => setFormData({...formData, errorTitle: e.target.value})}
                required
                placeholder="Brief description of the error"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Error Description *</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={formData.errorDescription}
                onChange={(e) => setFormData({...formData, errorDescription: e.target.value})}
                required
                placeholder="Detailed description of what went wrong"
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Severity</Form.Label>
                  <Form.Select
                    value={formData.severity}
                    onChange={(e) => setFormData({...formData, severity: e.target.value})}
                  >
                    <option value="LOW">Low - Minor issue</option>
                    <option value="MEDIUM">Medium - Moderate issue</option>
                    <option value="HIGH">High - Significant issue</option>
                    <option value="CRITICAL">Critical - System breaking</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Error Location</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.errorLocation}
                    onChange={(e) => setFormData({...formData, errorLocation: e.target.value})}
                    placeholder="e.g., Dashboard, Patient Management, etc."
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Steps to Reproduce (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.stepsToReproduce}
                onChange={(e) => setFormData({...formData, stepsToReproduce: e.target.value})}
                placeholder="1. Click on...&#10;2. Navigate to...&#10;3. Error occurs when..."
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Browser Information (Optional)</Form.Label>
              <Form.Control
                type="text"
                value={formData.browserInfo}
                onChange={(e) => setFormData({...formData, browserInfo: e.target.value})}
                placeholder="e.g., Chrome 120.0, Firefox 121.0, Safari 17.0"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button variant="warning" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner size="sm" className="me-2" />
                  Submitting...
                </>
              ) : (
                'Submit Report'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}

export default ReportErrorButton;

