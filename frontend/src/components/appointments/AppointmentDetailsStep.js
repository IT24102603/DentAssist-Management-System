import React, { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Form, Row } from 'react-bootstrap';

function AppointmentDetailsStep({ data, onDataChange }) {
  const [formData, setFormData] = useState({
    preferredDate: data.preferredDate || '',
    preferredTime: data.preferredTime || '',
    serviceType: data.serviceType || '',
    doctorPreference: data.doctorPreference || '',
    dentistId: data.dentistId || '',
    dentistShortCode: data.dentistShortCode || ''
  });

  const [selectedDate, setSelectedDate] = useState(null);
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [errors, setErrors] = useState({});
  const [currentCalendarMonth, setCurrentCalendarMonth] = useState(new Date().getMonth());
  const [currentCalendarYear, setCurrentCalendarYear] = useState(new Date().getFullYear());
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  // Service types
  const serviceTypes = [
    { value: 'General Checkup', label: 'General Checkup', icon: '🔍', duration: '30 min' },
    { value: 'Teeth Cleaning', label: 'Teeth Cleaning', icon: '🦷', duration: '45 min' },
    { value: 'Dental Filling', label: 'Dental Filling', icon: '⚕️', duration: '60 min' },
    { value: 'Root Canal', label: 'Root Canal Treatment', icon: '🩺', duration: '90 min' },
    { value: 'Tooth Extraction', label: 'Tooth Extraction', icon: '🔧', duration: '45 min' },
    { value: 'Dental Crown', label: 'Dental Crown', icon: '👑', duration: '120 min' },
    { value: 'Teeth Whitening', label: 'Teeth Whitening', icon: '✨', duration: '60 min' },
    { value: 'Orthodontic Consultation', label: 'Orthodontic Consultation', icon: '🦷', duration: '45 min' },
    { value: 'Emergency Care', label: 'Emergency Care', icon: '🚨', duration: '30 min' },
    { value: 'Other', label: 'Other Services', icon: '📋', duration: 'Varies' }
  ];

  // Fetch doctors from API
  useEffect(() => {
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      try {
        // Use public endpoint that doesn't require authentication
        const res = await fetch('http://localhost:8080/api/public/doctors');
        const json = await res.json();
        if (res.ok && json.success) {
          const doctorList = json.data.map(doctor => ({
            value: `${doctor.firstName} ${doctor.lastName}`,
            label: `Dr. ${doctor.firstName} ${doctor.lastName}`,
            id: doctor.id,
            shortCode: doctor.shortCode,
            specialty: 'Dentist',
            rating: '4.8'
          }));
          // Add "Any Available Doctor" option
          doctorList.push({
            value: 'Any Available Doctor',
            label: 'Any Available Doctor',
            specialty: 'Best Match',
            rating: '4.8'
          });
          setDoctors(doctorList);
        } else {
          throw new Error('Failed to fetch doctors');
        }
      } catch (error) {
        console.error('Failed to fetch doctors:', error);
        // Fallback to hardcoded doctors if API fails
        setDoctors([
          { value: 'Dr. Sarah Johnson', label: 'Dr. Sarah Johnson', id: null, shortCode: null, specialty: 'General Dentist', rating: '4.9' },
          { value: 'Dr. Michael Chen', label: 'Dr. Michael Chen', id: null, shortCode: null, specialty: 'Orthodontist', rating: '4.8' },
          { value: 'Dr. Emily Rodriguez', label: 'Dr. Emily Rodriguez', id: null, shortCode: null, specialty: 'Oral Surgeon', rating: '4.9' },
          { value: 'Dr. David Kim', label: 'Dr. David Kim', id: null, shortCode: null, specialty: 'Periodontist', rating: '4.7' },
          { value: 'Any Available Doctor', label: 'Any Available Doctor', id: null, shortCode: null, specialty: 'Best Match', rating: '4.8' }
        ]);
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
  }, []);

  // Time slots (you could make this dynamic based on selected date)
  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
  ];

  useEffect(() => {
    onDataChange(formData);
  }, [formData, onDataChange]);

  useEffect(() => {
    // Simulate fetching available time slots based on selected date
    if (selectedDate) {
      setAvailableTimeSlots(timeSlots);
    }
  }, [selectedDate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setFormData(prev => ({
      ...prev,
      preferredDate: date
    }));
  };

  const handleTimeSelect = (time) => {
    setFormData(prev => ({
      ...prev,
      preferredTime: time
    }));
  };

  // Generate calendar for the selected month
  const generateCalendarDates = () => {
    const today = new Date();
    const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    // Get days in the selected month
    const daysInMonth = new Date(currentCalendarYear, currentCalendarMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentCalendarYear, currentCalendarMonth, 1).getDay();
    
    const dates = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      dates.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentCalendarYear, currentCalendarMonth, day);
      const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const isPast = dateOnly < todayDateOnly;
      const isSunday = date.getDay() === 0;
      const isToday = dateOnly.getTime() === todayDateOnly.getTime();
      
      dates.push({
        date: new Date(date),
        isPast,
        isSunday,
        isToday,
        isSelectable: !isPast && !isSunday
      });
    }
    
    return dates;
  };

  // Navigation functions
  const goToPreviousMonth = () => {
    if (currentCalendarMonth === 0) {
      setCurrentCalendarMonth(11);
      setCurrentCalendarYear(currentCalendarYear - 1);
    } else {
      setCurrentCalendarMonth(currentCalendarMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (currentCalendarMonth === 11) {
      setCurrentCalendarMonth(0);
      setCurrentCalendarYear(currentCalendarYear + 1);
    } else {
      setCurrentCalendarMonth(currentCalendarMonth + 1);
    }
  };

  const getCurrentMonthName = () => {
    return new Date(currentCalendarYear, currentCalendarMonth).toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const goToCurrentMonth = () => {
    const today = new Date();
    setCurrentCalendarMonth(today.getMonth());
    setCurrentCalendarYear(today.getFullYear());
  };

  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const formatDisplayDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const calendarDates = generateCalendarDates();

  return (
    <div>
      <div className="text-center mb-4">
        <h3 className="text-primary mb-2">
          <i className="bi bi-calendar-event me-2"></i>
          Appointment Details
        </h3>
        <p className="text-muted">
          Choose your preferred date, time, and type of service
        </p>
      </div>

      <Form>
        {/* Service Type Selection */}
        <Row className="mb-4">
          <Col>
            <Form.Group>
              <Form.Label className="fw-bold mb-3">
                <i className="bi bi-tools me-2"></i>
                Service Type *
              </Form.Label>
              <Form.Select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                className="form-select-lg"
              >
                <option value="">Select a service</option>
                {serviceTypes.map((service) => (
                  <option key={service.value} value={service.value}>
                    {service.label} {service.duration ? `(${service.duration})` : ''}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>

        {/* Doctor Preference */}
        <Row className="mb-4">
          <Col>
            <Form.Label className="fw-bold mb-3">
              <i className="bi bi-person-badge me-2"></i>
              Doctor Preference
            </Form.Label>
            {loadingDoctors ? (
              <div className="text-center py-4">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading doctors...</span>
                </div>
                <p className="mt-2 text-muted">Loading available doctors...</p>
              </div>
            ) : (
              <Row>
                {doctors.map((doctor) => (
                <Col md={6} key={doctor.value} className="mb-3">
                  <Card 
                    className={`cursor-pointer border ${
                      formData.doctorPreference === doctor.value ? 'border-primary bg-light' : 'border-light'
                    }`}
                    onClick={() => {
                      handleChange({ target: { name: 'doctorPreference', value: doctor.value } });
                      handleChange({ target: { name: 'dentistId', value: doctor.id || '' } });
                      handleChange({ target: { name: 'dentistShortCode', value: doctor.shortCode || '' } });
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <Card.Body className="p-3">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <h6 className="card-title mb-1">{doctor.label}</h6>
                          <small className="text-muted">{doctor.specialty}{doctor.shortCode ? ` • Code: ${doctor.shortCode}` : ''}</small>
                        </div>
                        <div className="text-end">
                          <Badge bg="warning" text="dark">
                            ⭐ {doctor.rating}
                          </Badge>
                          {formData.doctorPreference === doctor.value && (
                            <div className="mt-1">
                              <Badge bg="primary">Selected</Badge>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
              </Row>
            )}
          </Col>
        </Row>

        {/* Date Selection - Full Calendar */}
        <Row className="mb-4">
          <Col>
            <Form.Label className="fw-bold mb-3">
              <i className="bi bi-calendar3 me-2"></i>
              Preferred Date *
            </Form.Label>
            
            {/* Calendar Display */}
            <Card className="calendar-card border-0 shadow-sm">
              <Card.Header className="bg-primary text-white">
                <div className="d-flex justify-content-between align-items-center">
                  <Button 
                    variant="outline-light" 
                    size="sm"
                    onClick={goToPreviousMonth}
                    title="Previous Month"
                    className="me-2"
                  >
                    <i className="bi bi-chevron-left me-1"></i>
                    Previous
                  </Button>
                  
                  <h6 className="mb-0 text-center flex-grow-1">
                    <i className="bi bi-calendar3 me-2"></i>
                    {getCurrentMonthName()}
                  </h6>
                  
                  <Button 
                    variant="outline-light" 
                    size="sm"
                    onClick={goToNextMonth}
                    title="Next Month"
                    className="ms-2"
                  >
                    Next
                    <i className="bi bi-chevron-right ms-1"></i>
                  </Button>
                </div>
              </Card.Header>
              <Card.Body className="p-3">
                {/* Calendar Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
                  {/* Day headers */}
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center p-2 fw-bold text-muted small">
                      {day}
                    </div>
                  ))}
                  
                  {/* Calendar dates */}
                  {calendarDates.map((dayInfo, index) => {
                    if (!dayInfo) {
                      // Empty cell for alignment
                      return <div key={`empty-${index}`} className="calendar-day-empty"></div>;
                    }
                    
                    const dateStr = formatDate(dayInfo.date);
                    const isSelected = formData.preferredDate === dateStr;
                    
                    return (
                      <div
                        key={dateStr}
                        className={`calendar-day ${
                          dayInfo.isPast ? 'past-date' : ''
                        } ${
                          dayInfo.isSunday ? 'sunday' : ''
                        } ${
                          dayInfo.isToday ? 'today' : ''
                        } ${
                          isSelected ? 'selected' : ''
                        } ${
                          dayInfo.isSelectable ? 'selectable' : 'disabled'
                        }`}
                        onClick={() => dayInfo.isSelectable ? handleDateSelect(dateStr) : null}
                        style={{
                          aspectRatio: '1',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: dayInfo.isSelectable ? 'pointer' : 'not-allowed',
                          padding: '8px',
                          border: '1px solid #dee2e6',
                          borderRadius: '6px',
                          backgroundColor: isSelected ? '#007bff' : 
                                         dayInfo.isToday ? '#fff3cd' :
                                         dayInfo.isSunday ? '#f8f9fa' :
                                         dayInfo.isPast ? '#f1f3f4' : 'white',
                          color: isSelected ? 'white' :
                                 dayInfo.isPast || dayInfo.isSunday ? '#6c757d' : '#212529',
                          fontWeight: dayInfo.isToday || isSelected ? 'bold' : 'normal',
                          transition: 'all 0.2s ease',
                          fontSize: '0.9rem'
                        }}
                      >
                        <span>{dayInfo.date.getDate()}</span>
                        {dayInfo.isToday && !isSelected && (
                          <small style={{ fontSize: '0.6rem', color: '#ffc107' }}>Today</small>
                        )}
                        {dayInfo.isSunday && (
                          <small style={{ fontSize: '0.6rem' }}>Closed</small>
                        )}
                        {isSelected && (
                          <small style={{ fontSize: '0.6rem' }}>Selected</small>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card.Body>
              
              {/* Additional Navigation Footer */}
              <Card.Footer className="bg-light border-0">
                <div className="d-flex justify-content-center align-items-center">
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={goToPreviousMonth}
                    className="me-2"
                  >
                    <i className="bi bi-arrow-left me-1"></i>
                    Previous Month
                  </Button>
                  
                  <Button 
                    variant="primary" 
                    size="sm"
                    onClick={goToCurrentMonth}
                    className="mx-2"
                  >
                    <i className="bi bi-house me-1"></i>
                    Today
                  </Button>
                  
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={goToNextMonth}
                    className="ms-2"
                  >
                    Next Month
                    <i className="bi bi-arrow-right ms-1"></i>
                  </Button>
                </div>
              </Card.Footer>
            </Card>
            
            <div className="d-flex justify-content-between align-items-center mt-2">
              <Form.Text className="text-muted">
                <i className="bi bi-info-circle me-1"></i>
                Clinic is closed on Sundays
              </Form.Text>
              <div className="d-flex align-items-center">
                <div className="d-flex align-items-center me-3">
                  <div className="calendar-legend today-legend me-1"></div>
                  <small>Today</small>
                </div>
                <div className="d-flex align-items-center me-3">
                  <div className="calendar-legend selected-legend me-1"></div>
                  <small>Selected</small>
                </div>
                <div className="d-flex align-items-center">
                  <div className="calendar-legend closed-legend me-1"></div>
                  <small>Closed</small>
                </div>
              </div>
            </div>
          </Col>
        </Row>

        {/* Time Selection */}
        {formData.preferredDate && (
          <Row className="mb-4">
            <Col>
              <Form.Label className="fw-bold mb-3">
                <i className="bi bi-clock me-2"></i>
                Preferred Time *
              </Form.Label>
              <Row>
                {timeSlots.map((time) => {
                  const displayTime = new Date(`2000-01-01T${time}:00`).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                  });
                  
                  return (
                    <Col xs={6} sm={4} md={3} key={time} className="mb-2">
                      <Button
                        variant={formData.preferredTime === time ? 'primary' : 'outline-primary'}
                        size="sm"
                        className="w-100"
                        onClick={() => handleTimeSelect(time)}
                      >
                        {displayTime}
                      </Button>
                    </Col>
                  );
                })}
              </Row>
            </Col>
          </Row>
        )}

        {/* Information Alert */}
        <Row>
          <Col>
            {/* Appointment duration alert removed as requested */}
          </Col>
        </Row>
      </Form>
    </div>
  );
}

export default AppointmentDetailsStep;
