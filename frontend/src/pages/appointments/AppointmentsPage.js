import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Badge, Modal } from 'react-bootstrap';
import authService from '../../services/auth/authService';

function AppointmentsPage() {
  const [appointmentData, setAppointmentData] = useState({
    patientName: '',
    email: '',
    phoneNumber: '',
    appointmentDate: '',
    appointmentTime: '',
    serviceType: '',
    doctorPreference: '',
    reasonForVisit: '',
    emergencyContact: '',
    medicalHistory: '',
    notes: ''
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);

  // Service types
  const serviceTypes = [
    'General Checkup',
    'Teeth Cleaning',
    'Dental Filling',
    'Root Canal',
    'Tooth Extraction',
    'Dental Crown',
    'Teeth Whitening',
    'Orthodontic Consultation',
    'Emergency Care',
    'Other'
  ];

  // Available doctors
  const doctors = [
    'Dr. Sarah Johnson - General Dentist',
    'Dr. Michael Chen - Orthodontist',
    'Dr. Emily Rodriguez - Oral Surgeon',
    'Dr. David Kim - Periodontist',
    'Any Available Doctor'
  ];

  // Time slots
  const timeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '12:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
    '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM'
  ];

  useEffect(() => {
    const checkAuth = async () => {
      if (authService.isAuthenticated()) {
        setIsAuthenticated(true);
        const user = authService.getUser(); // using authService.getUser()
        if (user) {
          setUserInfo(user);
          setAppointmentData(prev => ({
            ...prev,
            patientName: user.name,
            email: user.email,
            phoneNumber: user.phoneNumber || ''
          }));
        }
      }
    };
    checkAuth();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAppointmentData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const validateForm = () => {
    const required = ['patientName', 'email', 'phoneNumber', 'appointmentDate', 'appointmentTime', 'serviceType'];
    for (let field of required) {
      if (!appointmentData[field]) {
        setError(`Please fill in ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
        return false;
      }
    }

    const selectedDate = new Date(appointmentData.appointmentDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      setError('Appointment date cannot be in the past');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      const token = authService.getToken();
      const url = isAuthenticated
        ? 'http://localhost:8080/api/appointments/me'
        : 'http://localhost:8080/api/appointments';

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(appointmentData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSuccess('Appointment booked successfully!');

        if (!isAuthenticated) {
          setAppointmentData({
            patientName: '',
            email: '',
            phoneNumber: '',
            appointmentDate: '',
            appointmentTime: '',
            serviceType: '',
            doctorPreference: '',
            reasonForVisit: '',
            emergencyContact: '',
            medicalHistory: '',
            notes: ''
          });
        } else {
          setAppointmentData(prev => ({
            ...prev,
            appointmentDate: '',
            appointmentTime: '',
            serviceType: '',
            doctorPreference: '',
            reasonForVisit: '',
            emergencyContact: '',
            medicalHistory: '',
            notes: ''
          }));
        }
      } else {
        setError(result.message || 'Failed to book appointment.');
      }
    } catch (err) {
      console.error('Appointment booking error:', err);
      setError('Failed to connect to server.');
    } finally {
      setLoading(false);
    }
  };

  const generateCalendar = () => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

    const calendar = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      calendar.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      const isPast = date < today;
      const isToday = date.toDateString() === today.toDateString();
      const isSelected = appointmentData.appointmentDate === date.toISOString().split('T')[0];

      calendar.push({
        day,
        date: date.toISOString().split('T')[0],
        isPast,
        isToday,
        isSelected
      });
    }

    return calendar;
  };

  const selectDate = (date) => {
    setAppointmentData(prev => ({ ...prev, appointmentDate: date }));
    setShowCalendar(false);
  };

  const isFormValid =
    appointmentData.patientName &&
    appointmentData.email &&
    appointmentData.phoneNumber &&
    appointmentData.appointmentDate &&
    appointmentData.appointmentTime &&
    appointmentData.serviceType;

  return (
    <div className="appointments-page">
      <Container>
        {/* header */}
        {/* ... keep the rest of your JSX as before (unchanged) ... */}
        {/* I only updated handleSubmit and user prefill logic */}
      </Container>
    </div>
  );
}

export default AppointmentsPage;
