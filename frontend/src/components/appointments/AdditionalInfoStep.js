import { useEffect, useState } from 'react';
import { Badge, Card, Col, Form, Row } from 'react-bootstrap';

function AdditionalInfoStep({ data, onDataChange }) {
  const [formData, setFormData] = useState({
    reasonForVisit: data.reasonForVisit || '',
    medicalHistory: data.medicalHistory || '',
    additionalNotes: data.additionalNotes || ''
  });

  // Common reasons for dental visits
  const commonReasons = [
    { value: 'Regular checkup and cleaning', icon: '🔍' },
    { value: 'Tooth pain or sensitivity', icon: '😣' },
    { value: 'Broken or chipped tooth', icon: '🦷' },
    { value: 'Gum problems or bleeding', icon: '🩸' },
    { value: 'Whitening consultation', icon: '✨' },
    { value: 'Orthodontic consultation', icon: '🦷' },
    { value: 'Emergency dental care', icon: '🚨' },
    { value: 'Follow-up appointment', icon: '📋' },
    { value: 'Other', icon: '💭' }
  ];

  // Medical conditions that might be relevant
  const medicalConditions = [
    'No significant medical history',
    'Diabetes',
    'Heart conditions',
    'High blood pressure',
    'Allergies to medications',
    'Blood clotting disorders',
    'Pregnancy',
    'Recent surgeries',
    'Taking blood thinners',
    'Anxiety about dental procedures'
  ];

  useEffect(() => {
    onDataChange(formData);
  }, [formData, onDataChange]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleReasonSelect = (reason) => {
    setFormData(prev => ({
      ...prev,
      reasonForVisit: reason
    }));
  };

  const handleMedicalConditionToggle = (condition) => {
    const currentConditions = formData.medicalHistory.split(', ').filter(c => c.trim());

    if (currentConditions.includes(condition)) {
      // Remove condition
      const updated = currentConditions.filter(c => c !== condition);
      setFormData(prev => ({
        ...prev,
        medicalHistory: updated.join(', ')
      }));
    } else {
      // Add condition
      if (condition === 'No significant medical history') {
        // If selecting "no history", clear other selections
        setFormData(prev => ({
          ...prev,
          medicalHistory: condition
        }));
      } else {
        // Remove "no history" if selecting a specific condition
        const filtered = currentConditions.filter(c => c !== 'No significant medical history');
        const updated = [...filtered, condition];
        setFormData(prev => ({
          ...prev,
          medicalHistory: updated.join(', ')
        }));
      }
    }
  };

  const isConditionSelected = (condition) => {
    return formData.medicalHistory.includes(condition);
  };

  return (
    <div>
      <div className="text-center mb-4">
        <h3 className="text-primary mb-2">
          <i className="bi bi-clipboard-heart me-2"></i>
          Additional Information
        </h3>
        <p className="text-muted">
          Help us provide the best care by sharing relevant medical information
        </p>
      </div>

      <Form>
        {/* Reason for Visit */}
        <Row className="mb-4">
          <Col>
            <Form.Group>
              <Form.Label className="fw-bold mb-3">
                <i className="bi bi-chat-heart me-2"></i>
                Primary Reason for Visit *
              </Form.Label>
              <Form.Select
                name="reasonForVisit"
                value={formData.reasonForVisit}
                onChange={handleChange}
                className="form-select-lg"
              >
                <option value="">Select a reason</option>
                {commonReasons.map((reason) => (
                  <option key={reason.value} value={reason.value}>{reason.value}</option>
                ))}
              </Form.Select>
            </Form.Group>

            {/* Custom reason input */}
            {formData.reasonForVisit === 'Other' && (
              <Form.Group className="mt-3">
                <Form.Label>Please specify:</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Describe your reason for visit"
                  value={formData.reasonForVisit === 'Other' ? '' : formData.reasonForVisit}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    reasonForVisit: e.target.value
                  }))}
                />
              </Form.Group>
            )}
          </Col>
        </Row>

        {/* Medical History */}
        <Row className="mb-4">
          <Col>
            <Form.Label className="fw-bold mb-3">
              <i className="bi bi-heart-pulse me-2"></i>
              Medical History & Conditions
            </Form.Label>
            <p className="text-muted mb-3">
              Select any conditions that apply to you (this helps us provide safer care):
            </p>
            <Row>
              {medicalConditions.map((condition) => (
                <Col md={6} key={condition} className="mb-2">
                  <Card
                    className={`cursor-pointer border ${isConditionSelected(condition) ? 'border-primary bg-light' : 'border-light'
                      }`}
                    onClick={() => handleMedicalConditionToggle(condition)}
                    style={{ cursor: 'pointer' }}
                  >
                    <Card.Body className="p-2 d-flex justify-content-between align-items-center">
                      <span className="small">{condition}</span>
                      {isConditionSelected(condition) && (
                        <Badge bg="primary">✓</Badge>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>

            {/* Custom medical history input */}
            <Form.Group className="mt-3">
              <Form.Label>Additional Medical Information:</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="medicalHistory"
                value={formData.medicalHistory}
                onChange={handleChange}
                placeholder="Please provide any additional medical information, medications you're taking, or allergies we should know about..."
              />
              <Form.Text className="text-muted">
                Include any medications, allergies, or conditions not listed above
              </Form.Text>
            </Form.Group>
          </Col>
        </Row>

        {/* Additional Notes */}
        <Row className="mb-4">
          <Col>
            <Form.Group>
              <Form.Label className="fw-bold">
                <i className="bi bi-pencil-square me-2"></i>
                Additional Notes or Special Requests
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="additionalNotes"
                value={formData.additionalNotes}
                onChange={handleChange}
                placeholder="Any special accommodations, concerns, or additional information you'd like to share with your dentist..."
              />
              <Form.Text className="text-muted">
                Optional: Share any concerns, questions, or special needs
              </Form.Text>
            </Form.Group>
          </Col>
        </Row>

        {/* Information Cards */}
        {/* Informational blocks removed per requirement (Privacy & tips removed). */}
      </Form>
    </div>
  );
}

export default AdditionalInfoStep;
