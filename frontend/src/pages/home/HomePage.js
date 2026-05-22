import React, { useEffect, useState } from 'react';
import { Button, Card, Col, Container, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';

function HomePage() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState('');
  const [stats, setStats] = useState({ registeredUsers: 0, scheduledAppointments: 0 });

  useEffect(() => {
    const updateAuth = () => {
      setIsAuthenticated(authService.isAuthenticated());
      setRole(authService.getUserRole() || '');
    };
    updateAuth();
    window.addEventListener('authChanged', updateAuth);
    return () => window.removeEventListener('authChanged', updateAuth);
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('http://localhost:8080/api/stats/summary', {
          headers: {
            'Content-Type': 'application/json',
            ...authService.getAuthHeader()
          }
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setStats({
            registeredUsers: data.registeredUsers ?? 0,
            scheduledAppointments: data.scheduledAppointments ?? 0
          });
        }
      } catch (e) {
        // ignore errors for now
      }
    };
    fetchStats();
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="hero-section">
        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="fade-in-up">
              <h1 className="hero-title">
                {role === 'Patient' ? `Welcome back to DentAssist` : 'Welcome to DentAssist'}
              </h1>
              <p className="hero-subtitle">
                Digital management system for our dental clinic. Streamline appointments,
                manage patient records, and enhance healthcare administration with our
                university-developed solution.
              </p>
               <Button
                 size="lg"
                 className="appointment-btn"
                 onClick={() => {
                   // Admin users behave like guests on home for appointments CTA
                   const r = authService.getUserRole() || '';
                   if (!authService.isAuthenticated() || ['Dentist','MedicalStaff','ClinicManager','Receptionist','ITSupport'].includes(r)) {
                     navigate('/login');
                     return;
                   }
                   // Patients → go to appointment booking
                   navigate('/appointment');
                 }}
               >
                 {role === 'Patient' ? '🦷 Appointments' : '🦷 Make an Appointment'}
               </Button>
            </Col>
            <Col lg={6} className="text-center">
              <div className="hero-icon">
                🦷
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">Core System Features</h2>
              <p className="section-subtitle">
                Essential tools for modern dental clinic management and patient care
              </p>
            </Col>
          </Row>

          <Row>
            <Col md={4} className="mb-4">
              <Card className="feature-card h-100 text-center">
                <Card.Body>
                  <div className="feature-icon" style={{ color: '#2563eb' }}>
                    📅
                  </div>
                  <Card.Title className="feature-title">Easy Scheduling</Card.Title>
                  <Card.Text className="feature-description">
                    Streamlined appointment booking system that makes scheduling simple
                    for both patients and staff.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>

            <Col md={4} className="mb-4">
              <Card className="feature-card h-100 text-center">
                <Card.Body>
                  <div className="feature-icon" style={{ color: '#0891b2' }}>
                    👨‍⚕️
                  </div>
                  <Card.Title className="feature-title">Patient Management</Card.Title>
                  <Card.Text className="feature-description">
                    Comprehensive patient records, treatment history, and personalized
                    care plans all in one place.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>

            <Col md={4} className="mb-4">
              <Card className="feature-card h-100 text-center">
                <Card.Body>
                  <div className="feature-icon" style={{ color: '#059669' }}>
                    📊
                  </div>
                  <Card.Title className="feature-title">Practice Analytics</Card.Title>
                  <Card.Text className="feature-description">
                    Detailed insights and reports to help you make informed decisions
                    and grow your practice.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Statistics Section */}
      <section className="stats-section">
        <Container>
          <Row className="text-center">
            <Col md={3} className="mb-4">
              <div className="stat-card">
                <div className="stat-number">{stats.registeredUsers}</div>
                <div className="stat-label">Registered Users</div>
              </div>
            </Col>
            <Col md={3} className="mb-4">
              <div className="stat-card">
                <div className="stat-number">{stats.scheduledAppointments}</div>
                <div className="stat-label">Appointments Scheduled</div>
              </div>
            </Col>
            <Col md={3} className="mb-4">
              <div className="stat-card">
                <div className="stat-number">24/7</div>
                <div className="stat-label">System Availability</div>
              </div>
            </Col>
            <Col md={3} className="mb-4">
              <div className="stat-card">
                <div className="stat-number">100%</div>
                <div className="stat-label">Digital Solution</div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Additional Features Section */}
      <section className="additional-features">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">Digital Clinic Management</h2>
              <p className="section-subtitle">
                University project for modern dental clinic administration
              </p>
            </Col>
          </Row>

          <Row>
            <Col md={6} className="mb-4">
              <Card className="feature-card h-100">
                <Card.Body className="d-flex">
                  <div className="feature-icon me-3" style={{ color: '#dc2626' }}>
                    💻
                  </div>
                  <div>
                    <Card.Title className="feature-title">Digital Record Keeping</Card.Title>
                    <Card.Text className="feature-description">
                      Maintain comprehensive digital patient records with treatment history,
                      notes, and medical information in an organized database system.
                    </Card.Text>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col md={6} className="mb-4">
              <Card className="feature-card h-100">
                <Card.Body className="d-flex">
                  <div className="feature-icon me-3" style={{ color: '#7c3aed' }}>
                    🩺
                  </div>
                  <div>
                    <Card.Title className="feature-title">Treatment Tracking</Card.Title>
                    <Card.Text className="feature-description">
                      Track patient treatments, procedures, and medical history.
                      Maintain detailed records of dental procedures and follow-up care plans.
                    </Card.Text>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col md={6} className="mb-4">
              <Card className="feature-card h-100">
                <Card.Body className="d-flex">
                  <div className="feature-icon me-3" style={{ color: '#ea580c' }}>
                    🔔
                  </div>
                  <div>
                    <Card.Title className="feature-title">Email Notifications</Card.Title>
                    <Card.Text className="feature-description">
                      Automated email reminders for upcoming appointments and notifications
                      for both patients and clinic staff to stay organized.
                    </Card.Text>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col md={6} className="mb-4">
              <Card className="feature-card h-100">
                <Card.Body className="d-flex">
                  <div className="feature-icon me-3" style={{ color: '#0891b2' }}>
                    📊
                  </div>
                  <div>
                    <Card.Title className="feature-title">Simple Reporting</Card.Title>
                    <Card.Text className="feature-description">
                      Basic reporting features to track appointments, patient visits,
                      and generate simple statistics for clinic management.
                    </Card.Text>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* About Project Section */}
      <section className="testimonials-section">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title text-white">About This Project</h2>
              <p className="section-subtitle text-white opacity-75">
                University project for dental clinic management
              </p>
            </Col>
          </Row>

          <Row>
            <Col md={4} className="mb-4">
              <Card className="testimonial-card">
                <Card.Body className="text-center">
                  <div className="testimonial-stars mb-3">
                    🎓
                  </div>
                  <Card.Text className="testimonial-text">
                    "Academic Excellence: This system demonstrates modern web development
                    techniques and database management for healthcare applications."
                  </Card.Text>
                  <div className="testimonial-author">
                    <strong>University Project</strong><br />
                    <small className="text-muted">Computer Science Department</small>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col md={4} className="mb-4">
              <Card className="testimonial-card">
                <Card.Body className="text-center">
                  <div className="testimonial-stars mb-3">
                    💻
                  </div>
                  <Card.Text className="testimonial-text">
                    "Technology Stack: Built with React.js frontend and Node.js backend,
                    featuring modern UI/UX design and responsive layouts."
                  </Card.Text>
                  <div className="testimonial-author">
                    <strong>Technical Features</strong><br />
                    <small className="text-muted">Full Stack Development</small>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col md={4} className="mb-4">
              <Card className="testimonial-card">
                <Card.Body className="text-center">
                  <div className="testimonial-stars mb-3">
                    🏥
                  </div>
                  <Card.Text className="testimonial-text">
                    "Clinic Focus: Designed specifically for single dental clinic operations
                    with patient management and appointment scheduling features."
                  </Card.Text>
                  <div className="testimonial-author">
                    <strong>Project Scope</strong><br />
                    <small className="text-muted">Healthcare Management</small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Call to Action Section */}
      <section className="cta-section">
        <Container>
          <Row className="text-center">
            <Col>
              <h3 className="cta-title">Ready to Experience Digital Dental Management?</h3>
              <p className="cta-subtitle">
                Join our dental clinic management system and experience modern healthcare administration.
              </p>
              <Button
                size="lg"
                className="dental-secondary me-3"
                onClick={() => navigate('/signup')}
              >
                🎓 Register Now
              </Button>
              <Button
                size="lg"
                className="btn-outline-custom"
                onClick={() => navigate('/login')}
              >
                📖 Learn More
              </Button>
            </Col>
          </Row>
        </Container>
      </section>
    </>
  );
}

export default HomePage;
