import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';

function AboutUsPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ registeredUsers: 0, appointmentsManaged: 0, dentalPractices: 1, uptimePercent: 99.9 });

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
            appointmentsManaged: data.appointmentsManaged ?? 0,
            dentalPractices: data.dentalPractices ?? 1,
            uptimePercent: data.uptimePercent ?? 99.9
          });
        }
      } catch (e) {
        // ignore errors for now
      }
    };
    fetchStats();
  }, []);
  return (
    <div className="about-us-page">
      <Container>
        {/* Hero Section */}
        <Row className="py-5 text-center bg-light rounded mb-5">
          <Col>
            <h1 className="display-4 text-primary mb-3">
              🦷 About DentAssist
            </h1>
            <p className="lead">
              Your trusted partner in dental care management and excellence
            </p>
          </Col>
        </Row>

        {/* Mission Section */}
        <Row className="mb-5">
          <Col lg={6}>
            <Card className="h-100 shadow-sm">
              <Card.Body className="p-4">
                <h3 className="text-primary mb-3">
                  <i className="bi bi-heart me-2"></i>
                  Our Mission
                </h3>
                <p className="mb-3">
                  At DentAssist, we are committed to revolutionizing dental care through 
                  innovative technology and exceptional patient experience. Our mission is 
                  to make dental health accessible, efficient, and stress-free for everyone.
                </p>
                <p>
                  We believe that everyone deserves quality dental care, and we're here to 
                  bridge the gap between patients and dental professionals through our 
                  comprehensive management system.
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={6}>
            <Card className="h-100 shadow-sm">
              <Card.Body className="p-4">
                <h3 className="text-primary mb-3">
                  <i className="bi bi-eye me-2"></i>
                  Our Vision
                </h3>
                <p className="mb-3">
                  To become the leading dental management platform that empowers dental 
                  practices and enhances patient care worldwide. We envision a future where 
                  dental appointments are seamless, records are secure, and communication 
                  is effortless.
                </p>
                <p>
                  Through continuous innovation and dedication to excellence, we strive to 
                  set new standards in dental practice management.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Values Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="text-center mb-4">Our Core Values</h2>
          </Col>
        </Row>
        <Row className="mb-5">
          <Col md={4} className="mb-3">
            <Card className="text-center h-100 shadow-sm">
              <Card.Body className="p-4">
                <div className="mb-3">
                  <i className="bi bi-shield-check display-4 text-primary"></i>
                </div>
                <h5>Trust & Security</h5>
                <p className="text-muted">
                  We prioritize the security and privacy of patient data with 
                  enterprise-grade protection and compliance.
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-3">
            <Card className="text-center h-100 shadow-sm">
              <Card.Body className="p-4">
                <div className="mb-3">
                  <i className="bi bi-lightbulb display-4 text-primary"></i>
                </div>
                <h5>Innovation</h5>
                <p className="text-muted">
                  Constantly evolving our platform with cutting-edge technology 
                  to meet the changing needs of dental practices.
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-3">
            <Card className="text-center h-100 shadow-sm">
              <Card.Body className="p-4">
                <div className="mb-3">
                  <i className="bi bi-people display-4 text-primary"></i>
                </div>
                <h5>Patient-Centered</h5>
                <p className="text-muted">
                  Every feature we build is designed with the patient experience 
                  and dental professional efficiency in mind.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Team Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="text-center mb-4">Our Team</h2>
            <p className="text-center text-muted mb-4">
              Meet the passionate professionals behind DentAssist
            </p>
          </Col>
        </Row>
        <Row className="mb-5">
          <Col md={4} className="mb-3">
            <Card className="text-center shadow-sm">
              <Card.Body className="p-4">
                <div className="mb-3">
                  <div className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center" 
                       style={{width: '80px', height: '80px', fontSize: '2rem'}}>
                    👨‍⚕️
                  </div>
                </div>
                <h5>Dr. Sarah Johnson</h5>
                <p className="text-primary mb-2">Chief Dental Officer</p>
                <p className="text-muted small">
                  15+ years of dental practice experience, passionate about improving 
                  patient care through technology.
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-3">
            <Card className="text-center shadow-sm">
              <Card.Body className="p-4">
                <div className="mb-3">
                  <div className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center" 
                       style={{width: '80px', height: '80px', fontSize: '2rem'}}>
                    👨‍💻
                  </div>
                </div>
                <h5>Mike Chen</h5>
                <p className="text-primary mb-2">Lead Developer</p>
                <p className="text-muted small">
                  Full-stack developer specializing in healthcare technology with 
                  expertise in secure, scalable applications.
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-3">
            <Card className="text-center shadow-sm">
              <Card.Body className="p-4">
                <div className="mb-3">
                  <div className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center" 
                       style={{width: '80px', height: '80px', fontSize: '2rem'}}>
                    👩‍💼
                  </div>
                </div>
                <h5>Emma Rodriguez</h5>
                <p className="text-primary mb-2">UX Designer</p>
                <p className="text-muted small">
                  Healthcare UX specialist focused on creating intuitive and 
                  accessible patient experiences.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Contact Section */}
        <Row className="mb-5">
          <Col>
            <Card className="bg-primary text-white">
              <Card.Body className="p-5 text-center">
                <h3 className="mb-3">Ready to Transform Your Dental Practice?</h3>
                <p className="mb-4">
                  Join thousands of dental professionals who trust DentAssist 
                  for their practice management needs.
                </p>
                <div className="d-flex justify-content-center gap-3 flex-wrap">
                  <Button as={Link} to="/signup" variant="light" size="lg">
                    <i className="bi bi-person-plus me-2"></i>
                    Get Started Today
                  </Button>
                  <Button
                    variant="outline-light"
                    size="lg"
                    onClick={() => {
                      const role = authService.getUserRole() || '';
                      if (!authService.isAuthenticated() || ['Dentist','MedicalStaff','ClinicManager','Receptionist','ITSupport'].includes(role)) {
                        navigate('/login');
                        return;
                      }
                      navigate('/appointment');
                    }}
                  >
                    <i className="bi bi-calendar-check me-2"></i>
                    Book Appointment
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Stats Section */}
        <Row className="text-center mb-5">
          <Col md={3} className="mb-3">
            <h2 className="text-primary display-4">{stats.registeredUsers}</h2>
            <p className="text-muted">Registered Users</p>
          </Col>
          <Col md={3} className="mb-3">
            <h2 className="text-primary display-4">{stats.dentalPractices}</h2>
            <p className="text-muted">Dental Practices</p>
          </Col>
          <Col md={3} className="mb-3">
            <h2 className="text-primary display-4">{stats.appointmentsManaged}</h2>
            <p className="text-muted">Appointments Managed</p>
          </Col>
          <Col md={3} className="mb-3">
            <h2 className="text-primary display-4">{stats.uptimePercent}%</h2>
            <p className="text-muted">System Uptime</p>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default AboutUsPage;
