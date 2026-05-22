import { Button, Card, Col, Row, Spinner } from 'react-bootstrap';

function ConfirmationStep({ data, onSubmit, loading }) {

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Not selected';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return 'Not selected';
    const [hours, minutes] = timeStr.split(':');
    const time = new Date();
    time.setHours(parseInt(hours), parseInt(minutes));
    return time.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getServiceIcon = (service) => {
    const icons = {
      'General Checkup': '🔍',
      'Teeth Cleaning': '🦷',
      'Dental Filling': '⚕️',
      'Root Canal': '🩺',
      'Tooth Extraction': '🔧',
      'Dental Crown': '👑',
      'Teeth Whitening': '✨',
      'Orthodontic Consultation': '🦷',
      'Emergency Care': '🚨',
      'Other': '📋'
    };
    return icons[service] || '📋';
  };

  return (
    <div>
      <div className="text-center mb-4">
        <h3 className="text-primary mb-2">
          <i className="bi bi-check-circle me-2"></i>
          Confirm Your Appointment
        </h3>
        <p className="text-muted">
          Please review your appointment details before confirming
        </p>
      </div>

      {/* Patient Information */}
      <Card className="mb-4 border-primary">
        <Card.Header className="bg-primary text-white">
          <h5 className="mb-0">
            <i className="bi bi-person-fill me-2"></i>
            Patient Information
          </h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <div className="mb-3">
                <strong className="text-muted">Full Name:</strong>
                <div className="h5 text-primary">{data.fullName || 'Not provided'}</div>
              </div>
              <div className="mb-3">
                <strong className="text-muted">Email:</strong>
                <div>{data.email || 'Not provided'}</div>
              </div>
            </Col>
            <Col md={6}>
              <div className="mb-3">
                <strong className="text-muted">Phone Number:</strong>
                <div>{data.phoneNumber || 'Not provided'}</div>
              </div>
              <div className="mb-3">
                <strong className="text-muted">Emergency Contact:</strong>
                <div>{data.emergencyContact || 'None provided'}</div>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Appointment Details */}
      <Card className="mb-4 border-success">
        <Card.Header className="bg-success text-white">
          <h5 className="mb-0">
            <i className="bi bi-calendar-event me-2"></i>
            Appointment Details
          </h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <div className="mb-3">
                <strong className="text-muted">Date:</strong>
                <div className="h5 text-success">{formatDate(data.preferredDate)}</div>
              </div>
              <div className="mb-3">
                <strong className="text-muted">Time:</strong>
                <div className="h5 text-success">{formatTime(data.preferredTime)}</div>
              </div>
            </Col>
            <Col md={6}>
              <div className="mb-3">
                <strong className="text-muted">Service Type:</strong>
                <div className="d-flex align-items-center">
                  <span className="me-2" style={{ fontSize: '1.5rem' }}>
                    {getServiceIcon(data.serviceType)}
                  </span>
                  <span className="h6 mb-0">{data.serviceType || 'Not selected'}</span>
                </div>
              </div>
              <div className="mb-3">
                <strong className="text-muted">Doctor Preference:</strong>
                <div>{data.doctorPreference || 'Any available doctor'}</div>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Additional Information */}
      <Card className="mb-4 border-info">
        <Card.Header className="bg-info text-white">
          <h5 className="mb-0">
            <i className="bi bi-clipboard-heart me-2"></i>
            Medical & Additional Information
          </h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <div className="mb-3">
                <strong className="text-muted">Reason for Visit:</strong>
                <div>{data.reasonForVisit || 'Not specified'}</div>
              </div>
            </Col>
            <Col md={6}>
              <div className="mb-3">
                <strong className="text-muted">Medical History:</strong>
                <div>{data.medicalHistory || 'No medical history provided'}</div>
              </div>
            </Col>
          </Row>
          {data.additionalNotes && (
            <Row>
              <Col>
                <div className="mb-0">
                  <strong className="text-muted">Additional Notes:</strong>
                  <div className="mt-1 p-3 bg-light rounded">
                    {data.additionalNotes}
                  </div>
                </div>
              </Col>
            </Row>
          )}
        </Card.Body>
      </Card>

      {/* Important Information */}
      <Card className="mb-4 bg-light border-warning">
        <Card.Body>
          <div className="d-flex align-items-start">
            <i className="bi bi-info-circle-fill text-warning me-3 mt-1" style={{ fontSize: '1.5rem' }}></i>
            <div>
              <h6 className="text-warning mb-2">Important Information:</h6>
              <ul className="mb-0 small">
                <li><strong>Confirmation:</strong> You'll receive an email confirmation within 24 hours</li>
                <li><strong>Arrival:</strong> Please arrive 15 minutes before your appointment</li>
                <li><strong>Cancellation:</strong> Please give at least 24 hours notice for cancellations</li>
                <li><strong>Contact:</strong> Call us at (555) 123-DENT for any questions</li>
              </ul>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Terms and Conditions */}
      <Card className="mb-4 border-secondary">
        <Card.Body className="p-3">
          <div className="form-check">
            <input
              className="form-check-input"
              type="checkbox"
              id="termsCheck"
              required
            />
            <label className="form-check-label small" htmlFor="termsCheck">
              I agree to the <a href="#" className="text-primary">Terms and Conditions</a> and
              <a href="#" className="text-primary ms-1">Privacy Policy</a>.
              I understand that this appointment request is subject to availability and confirmation.
            </label>
          </div>
        </Card.Body>
      </Card>

      {/* Action Buttons */}
      <Row>
        <Col className="text-center">
          <Button
            variant="success"
            size="lg"
            onClick={onSubmit}
            disabled={loading}
            className="px-5"
          >
            {loading ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Booking Appointment...
              </>
            ) : (
              <>
                <i className="bi bi-check-circle me-2"></i>
                Confirm & Book Appointment
              </>
            )}
          </Button>

          <div className="mt-3">
            <small className="text-muted">
              <i className="bi bi-shield-check me-1"></i>
              Your information is secure and protected
            </small>
          </div>
        </Col>
      </Row>

      {/* Contact Information */}
      <Card className="mt-4 border-0 bg-primary text-white">
        <Card.Body className="text-center">
          <h6 className="mb-2">Need Help?</h6>
          <div className="d-flex justify-content-center align-items-center flex-wrap">
            <div className="me-4 mb-2">
              <i className="bi bi-telephone me-2"></i>
              (555) 123-DENT
            </div>
            <div className="me-4 mb-2">
              <i className="bi bi-envelope me-2"></i>
              appointments@dentassist.com
            </div>
            <div className="mb-2">
              <i className="bi bi-clock me-2"></i>
              Mon-Fri: 8AM-6PM
            </div>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

export default ConfirmationStep;
