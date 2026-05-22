import React, { useEffect, useState } from 'react';
import { Col, Form, Row } from 'react-bootstrap';

function PatientInfoStep({ data, onDataChange, isAuthenticated }) {
  const [formData, setFormData] = useState({
    fullName: data.fullName || '',
    email: data.email || '',
    phoneNumber: data.phoneNumber || '',
    emergencyContact: data.emergencyContact || ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Update parent component when form data changes
    onDataChange(formData);
  }, [formData, onDataChange]);

  // When parent data (prefilled profile) arrives, populate empty fields
  useEffect(() => {
    setFormData(prev => ({
      fullName: prev.fullName || data.fullName || '',
      email: prev.email || data.email || '',
      phoneNumber: prev.phoneNumber || data.phoneNumber || '',
      emergencyContact: prev.emergencyContact || data.emergencyContact || ''
    }));
  }, [data]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phoneNumber.replace(/\D/g, ''))) {
      newErrors.phoneNumber = 'Phone number must be 10 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Format phone number as user types
  const formatPhoneNumber = (value) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return cleaned;
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    const formatted = formatPhoneNumber(value);
    setFormData(prev => ({
      ...prev,
      phoneNumber: formatted
    }));
  };

  return (
    <div>
      <div className="text-center mb-4">
        <h3 className="text-primary mb-2">
          <i className="bi bi-person-fill me-2"></i>
          Patient Information
        </h3>
        <p className="text-muted">
          Please provide your contact information for the appointment
        </p>
        {/* Authenticated note removed per request */}
      </div>

      <Form>
        <Row>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">
                <i className="bi bi-person me-2"></i>
                Full Name *
              </Form.Label>
              <Form.Control
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                isInvalid={!!errors.fullName}
                className="form-control-lg"
              />
              <Form.Control.Feedback type="invalid">
                {errors.fullName}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">
                <i className="bi bi-envelope me-2"></i>
                Email Address *
              </Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                isInvalid={!!errors.email}
                className="form-control-lg"
              />
              <Form.Control.Feedback type="invalid">
                {errors.email}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>

        <Row>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">
                <i className="bi bi-telephone me-2"></i>
                Phone Number *
              </Form.Label>
              <Form.Control
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handlePhoneChange}
                placeholder="(123) 456-7890"
                isInvalid={!!errors.phoneNumber}
                className="form-control-lg"
                maxLength={14}
              />
              <Form.Control.Feedback type="invalid">
                {errors.phoneNumber}
              </Form.Control.Feedback>
              <Form.Text className="text-muted">
                We'll use this to confirm your appointment
              </Form.Text>
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">
                <i className="bi bi-person-hearts me-2"></i>
                Emergency Contact
              </Form.Label>
              <Form.Control
                type="text"
                name="emergencyContact"
                value={formData.emergencyContact}
                onChange={handleChange}
                placeholder="Name and phone number"
                className="form-control-lg"
              />
              <Form.Text className="text-muted">
                Optional: Someone to contact in case of emergency
              </Form.Text>
            </Form.Group>
          </Col>
        </Row>

        {/* Informational alerts removed as requested */}
      </Form>
    </div>
  );
}

export default PatientInfoStep;
