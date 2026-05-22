import { useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Container, ProgressBar, Row } from 'react-bootstrap';
import authService from '../../services/auth/authService';
import AdditionalInfoStep from './AdditionalInfoStep';
import AppointmentDetailsStep from './AppointmentDetailsStep';
import ConfirmationStep from './ConfirmationStep';
import './MultiStepAppointment.css';
import PatientInfoStep from './PatientInfoStep';

function MultiStepAppointment() {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Combined appointment data
  const [appointmentData, setAppointmentData] = useState({
    // Patient Info
    fullName: '',
    email: '',
    phoneNumber: '',
    emergencyContact: '',

    // Appointment Details
    preferredDate: '',
    preferredTime: '',
    serviceType: '',
    doctorPreference: '',
    dentistId: '',
    dentistShortCode: '',

    // Additional Info
    reasonForVisit: '',
    medicalHistory: '',
    additionalNotes: ''
  });

  const steps = [
    { number: 1, title: 'Patient Information', icon: '👤' },
    { number: 2, title: 'Appointment Details', icon: '📅' },
    { number: 3, title: 'Additional Information', icon: '📝' },
    { number: 4, title: 'Confirmation', icon: '✅' }
  ];

  useEffect(() => {
    // Check authentication and pre-fill user data
    const checkAuth = async () => {
      try {
        const token = authService.getToken();
        if (!token) return;
        const authData = authService.getUser();
        if (authService.isAuthenticated()) {
          setIsAuthenticated(true);
          // Fetch full profile for accurate phone/name
          const res = await fetch('http://localhost:8080/api/patient/me', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const json = await res.json().catch(() => ({}));
          const p = json?.data || {};
          setAppointmentData(prev => ({
            ...prev,
            fullName: `${p.firstName || ''} ${p.lastName || ''}`.trim() || prev.fullName,
            email: p.email || prev.email,
            phoneNumber: p.phoneNumber || prev.phoneNumber
          }));
        }
      } catch (error) {
        // ignore if not authenticated
      }
    };

    checkAuth();
  }, []);

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
      setError('');
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setError('');
    }
  };

  const handleDataChange = (stepData) => {
    setAppointmentData(prev => ({
      ...prev,
      ...stepData
    }));
  };

  const handleSubmitAppointment = async () => {
    setLoading(true);
    setError('');

    try {
      const token = authService.getToken();
      if (!token) {
        setError('You must be logged in to book an appointment.');
        setLoading(false);
        return;
      }

      // Format data for backend
      const submitData = {
        fullName: appointmentData.fullName,
        email: appointmentData.email,
        phoneNumber: appointmentData.phoneNumber,
        emergencyContact: appointmentData.emergencyContact,
        preferredDate: appointmentData.preferredDate,
        preferredTime: appointmentData.preferredTime,
        serviceType: appointmentData.serviceType,
        doctorPreference: appointmentData.doctorPreference,
        dentistId: appointmentData.dentistId || null,
        dentistShortCode: appointmentData.dentistShortCode || null,
        reasonForVisit: appointmentData.reasonForVisit,
        medicalHistory: appointmentData.medicalHistory,
        additionalNotes: appointmentData.additionalNotes
      };

      // Send to backend API
      const response = await fetch('http://localhost:8080/api/appointments/me', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(submitData)
      });

      if (response.ok) {
        setSuccess('Appointment booked successfully! You will receive a confirmation email shortly.');
      } else {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || `Server returned ${response.status}`);
      }

    } catch (error) {
      setError('Failed to book appointment. Please try again.');
      console.error('Appointment booking error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getProgressPercentage = () => {
    return (currentStep / steps.length) * 100;
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <PatientInfoStep
            data={appointmentData}
            onDataChange={handleDataChange}
            isAuthenticated={isAuthenticated}
          />
        );
      case 2:
        return (
          <AppointmentDetailsStep
            data={appointmentData}
            onDataChange={handleDataChange}
          />
        );
      case 3:
        return (
          <AdditionalInfoStep
            data={appointmentData}
            onDataChange={handleDataChange}
          />
        );
      case 4:
        return (
          <ConfirmationStep
            data={appointmentData}
            onSubmit={handleSubmitAppointment}
            loading={loading}
          />
        );
      default:
        return null;
    }
  };

  if (success) {
    return (
      <Container>
        <Row className="justify-content-center py-5">
          <Col md={8}>
            <Card className="text-center shadow-lg">
              <Card.Body className="p-5">
                <div className="text-success mb-4">
                  <i className="bi bi-check-circle-fill" style={{ fontSize: '4rem' }}></i>
                </div>
                <h2 className="text-success mb-3">Appointment Confirmed!</h2>
                <p className="lead">{success}</p>
                <Button
                  variant="primary"
                  onClick={() => window.location.href = '/'}
                  className="mt-3"
                >
                  Return to Home
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <div className="multi-step-appointment">
      <Container>
        <Row className="py-4">
          <Col>
            <div className="text-center mb-4">
              <h1 className="display-5 text-primary mb-3">
                📅 Book Your Appointment
              </h1>
              <p className="lead text-muted">
                Complete the following steps to schedule your dental visit
              </p>
            </div>
          </Col>
        </Row>

        {/* Progress Bar */}
        <Row className="mb-4">
          <Col>
            <Card className="shadow-sm">
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  {steps.map((step) => (
                    <div
                      key={step.number}
                      className={`text-center ${currentStep >= step.number ? 'text-primary' : 'text-muted'}`}
                    >
                      <div
                        className={`rounded-circle d-inline-flex align-items-center justify-content-center mb-2 ${currentStep >= step.number
                            ? 'bg-primary text-white'
                            : 'bg-light text-muted'
                          }`}
                        style={{ width: '50px', height: '50px', fontSize: '1.5rem' }}
                      >
                        {currentStep > step.number ? '✓' : step.icon}
                      </div>
                      <div>
                        <small className="fw-bold">Step {step.number}</small>
                        <br />
                        <small>{step.title}</small>
                      </div>
                    </div>
                  ))}
                </div>
                <ProgressBar
                  now={getProgressPercentage()}
                  className="mb-2"
                  style={{ height: '8px' }}
                />
                <div className="text-center">
                  <small className="text-muted">
                    Step {currentStep} of {steps.length}: {steps[currentStep - 1]?.title}
                  </small>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Error Alert */}
        {error && (
          <Row className="mb-4">
            <Col>
              <Alert variant="danger" dismissible onClose={() => setError('')}>
                {error}
              </Alert>
            </Col>
          </Row>
        )}

        {/* Current Step Content */}
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="shadow-lg">
              <Card.Body className="p-4">
                {renderCurrentStep()}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Navigation Buttons */}
        {currentStep < 4 && (
          <Row className="mt-4">
            <Col className="d-flex justify-content-between">
              <Button
                variant="outline-secondary"
                onClick={handlePrevious}
                disabled={currentStep === 1}
              >
                <i className="bi bi-arrow-left me-2"></i>
                Previous
              </Button>
              <Button
                variant="primary"
                onClick={handleNext}
                disabled={
                  (currentStep === 1 &&
                    (!appointmentData.fullName || !appointmentData.email || !appointmentData.phoneNumber)) ||
                  (currentStep === 2 &&
                    (!appointmentData.preferredDate || !appointmentData.preferredTime || !appointmentData.serviceType)) ||
                  (currentStep === 3 &&
                    (!appointmentData.reasonForVisit && !appointmentData.medicalHistory))
                }
              >
                Next
                <i className="bi bi-arrow-right ms-2"></i>
              </Button>
            </Col>
          </Row>
        )}
      </Container>
    </div>
  );
}

export default MultiStepAppointment;
