import React from 'react';
import { Badge, Button, Card, Col, Container, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';

function WhyDentAssistPage() {
  const navigate = useNavigate();
  return (
    <div className="why-dentassist-page">
      <Container>
        {/* Hero Section */}
        <Row className="py-5 text-center bg-gradient-primary text-white rounded mb-5">
          <Col>
            <h1 className="display-4 mb-3">
              🦷 Why Choose DentAssist?
            </h1>
            <p className="lead">
              Discover the advantages that make DentAssist the preferred choice 
              for dental practices and patients worldwide
            </p>
          </Col>
        </Row>

        {/* Key Benefits */}
        <Row className="mb-5">
          <Col>
            <h2 className="text-center mb-4">Key Benefits</h2>
            <p className="text-center text-muted mb-5">
              Experience the difference with our comprehensive dental management solution
            </p>
          </Col>
        </Row>

        <Row className="mb-5">
          <Col lg={6} className="mb-4">
            <Card className="h-100 shadow-sm border-0">
              <Card.Body className="p-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-primary text-white rounded-circle p-3 me-3">
                    <i className="bi bi-clock-history fs-4"></i>
                  </div>
                  <h4 className="mb-0">Save Time & Reduce Paperwork</h4>
                </div>
                <p className="text-muted mb-3">
                  Eliminate manual paperwork and streamline your entire workflow. 
                  Our digital system reduces appointment booking time by 75% and 
                  automates routine administrative tasks.
                </p>
                <ul className="list-unstyled">
                  <li><i className="bi bi-check-circle text-success me-2"></i>Automated appointment reminders</li>
                  <li><i className="bi bi-check-circle text-success me-2"></i>Digital patient records</li>
                  <li><i className="bi bi-check-circle text-success me-2"></i>Instant report generation</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
          
          <Col lg={6} className="mb-4">
            <Card className="h-100 shadow-sm border-0">
              <Card.Body className="p-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-success text-white rounded-circle p-3 me-3">
                    <i className="bi bi-shield-check fs-4"></i>
                  </div>
                  <h4 className="mb-0">Enhanced Security & Compliance</h4>
                </div>
                <p className="text-muted mb-3">
                  HIPAA-compliant platform with enterprise-grade security ensures 
                  your patient data is always protected with end-to-end encryption 
                  and regular security audits.
                </p>
                <ul className="list-unstyled">
                  <li><i className="bi bi-check-circle text-success me-2"></i>HIPAA compliant data handling</li>
                  <li><i className="bi bi-check-circle text-success me-2"></i>256-bit SSL encryption</li>
                  <li><i className="bi bi-check-circle text-success me-2"></i>Regular security updates</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row className="mb-5">
          <Col lg={6} className="mb-4">
            <Card className="h-100 shadow-sm border-0">
              <Card.Body className="p-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-info text-white rounded-circle p-3 me-3">
                    <i className="bi bi-graph-up fs-4"></i>
                  </div>
                  <h4 className="mb-0">Improve Patient Experience</h4>
                </div>
                <p className="text-muted mb-3">
                  Provide your patients with a modern, convenient experience from 
                  booking to treatment. Our user-friendly interface increases 
                  patient satisfaction by 90%.
                </p>
                <ul className="list-unstyled">
                  <li><i className="bi bi-check-circle text-success me-2"></i>Easy online booking</li>
                  <li><i className="bi bi-check-circle text-success me-2"></i>Mobile-friendly interface</li>
                  <li><i className="bi bi-check-circle text-success me-2"></i>Real-time appointment updates</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
          
          <Col lg={6} className="mb-4">
            <Card className="h-100 shadow-sm border-0">
              <Card.Body className="p-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-warning text-white rounded-circle p-3 me-3">
                    <i className="bi bi-gear fs-4"></i>
                  </div>
                  <h4 className="mb-0">Comprehensive Practice Management</h4>
                </div>
                <p className="text-muted mb-3">
                  All-in-one solution covering appointments, patient records, 
                  billing, and analytics. Manage your entire practice from 
                  one integrated platform.
                </p>
                <ul className="list-unstyled">
                  <li><i className="bi bi-check-circle text-success me-2"></i>Integrated billing system</li>
                  <li><i className="bi bi-check-circle text-success me-2"></i>Advanced analytics dashboard</li>
                  <li><i className="bi bi-check-circle text-success me-2"></i>Multi-location support</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Feature Comparison */}
        <Row className="mb-5">
          <Col>
            <h2 className="text-center mb-4">DentAssist vs Traditional Methods</h2>
          </Col>
        </Row>
        
        <Row className="mb-5">
          <Col lg={8} className="mx-auto">
            <Card className="shadow-sm">
              <Card.Body className="p-0">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="bg-primary text-white">
                      <tr>
                        <th className="py-3 px-4">Feature</th>
                        <th className="py-3 px-4 text-center">Traditional Methods</th>
                        <th className="py-3 px-4 text-center">DentAssist</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="py-3 px-4"><strong>Appointment Booking</strong></td>
                        <td className="py-3 px-4 text-center">
                          <i className="bi bi-telephone text-warning fs-5"></i>
                          <br /><small>Phone calls only</small>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <i className="bi bi-calendar-check text-success fs-5"></i>
                          <br /><small>24/7 online booking</small>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4"><strong>Patient Records</strong></td>
                        <td className="py-3 px-4 text-center">
                          <i className="bi bi-file-text text-warning fs-5"></i>
                          <br /><small>Paper files</small>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <i className="bi bi-cloud text-success fs-5"></i>
                          <br /><small>Digital cloud storage</small>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4"><strong>Reminders</strong></td>
                        <td className="py-3 px-4 text-center">
                          <i className="bi bi-x-circle text-danger fs-5"></i>
                          <br /><small>Manual calls</small>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <i className="bi bi-bell text-success fs-5"></i>
                          <br /><small>Automated SMS/Email</small>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4"><strong>Billing</strong></td>
                        <td className="py-3 px-4 text-center">
                          <i className="bi bi-calculator text-warning fs-5"></i>
                          <br /><small>Manual calculations</small>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <i className="bi bi-credit-card text-success fs-5"></i>
                          <br /><small>Automated billing</small>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Success Stories */}
        <Row className="mb-5">
          <Col>
            <h2 className="text-center mb-4">Success Stories</h2>
            <p className="text-center text-muted mb-5">
              See how dental practices are transforming with DentAssist
            </p>
          </Col>
        </Row>
        
        <Row className="mb-5">
          <Col lg={4} className="mb-4">
            <Card className="h-100 shadow-sm">
              <Card.Body className="p-4">
                <div className="mb-3">
                  <Badge bg="primary" className="mb-2">Efficiency Boost</Badge>
                  <h5>Dental Care Plus</h5>
                  <p className="text-muted small">Multi-location practice</p>
                </div>
                <blockquote className="blockquote">
                  <p className="mb-3">
                    "DentAssist reduced our appointment booking time by 80% and 
                    eliminated double bookings completely. Our staff can now focus 
                    on patient care instead of administrative tasks."
                  </p>
                  <footer className="blockquote-footer">
                    <cite title="Source Title">Dr. Michael Johnson, DDS</cite>
                  </footer>
                </blockquote>
              </Card.Body>
            </Card>
          </Col>
          
          <Col lg={4} className="mb-4">
            <Card className="h-100 shadow-sm">
              <Card.Body className="p-4">
                <div className="mb-3">
                  <Badge bg="success" className="mb-2">Patient Satisfaction</Badge>
                  <h5>Smile Clinic</h5>
                  <p className="text-muted small">Family dental practice</p>
                </div>
                <blockquote className="blockquote">
                  <p className="mb-3">
                    "Our patients love the online booking system. We've seen a 95% 
                    increase in patient satisfaction scores since implementing 
                    DentAssist."
                  </p>
                  <footer className="blockquote-footer">
                    <cite title="Source Title">Dr. Sarah Williams, DMD</cite>
                  </footer>
                </blockquote>
              </Card.Body>
            </Card>
          </Col>
          
          <Col lg={4} className="mb-4">
            <Card className="h-100 shadow-sm">
              <Card.Body className="p-4">
                <div className="mb-3">
                  <Badge bg="info" className="mb-2">Revenue Growth</Badge>
                  <h5>Downtown Dental</h5>
                  <p className="text-muted small">Cosmetic dentistry</p>
                </div>
                <blockquote className="blockquote">
                  <p className="mb-3">
                    "The automated billing and reporting features helped us identify 
                    revenue opportunities. We increased our monthly revenue by 35% 
                    in just 6 months."
                  </p>
                  <footer className="blockquote-footer">
                    <cite title="Source Title">Dr. Emily Chen, DDS</cite>
                  </footer>
                </blockquote>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Call to Action */}
        <Row className="mb-5">
          <Col>
            <Card className="bg-gradient-primary text-white">
              <Card.Body className="p-5 text-center">
                <h3 className="mb-3">Transform Your Dental Practice Today!</h3>
                <p className="mb-4 fs-5">
                  Experience modern dental management with our comprehensive platform designed for today's dental professionals
                </p>
                <div className="d-flex justify-content-center gap-3 flex-wrap">
                  <Button as={Link} to="/signup" variant="light" size="lg">
                    <i className="bi bi-rocket-takeoff me-2"></i>
                    Get Started Now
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
                      navigate('/appointments');
                    }}
                  >
                    <i className="bi bi-calendar-heart me-2"></i>
                    Schedule Consultation
                  </Button>
                </div>
                <p className="mt-3 mb-0 small">
                  <i className="bi bi-star me-1"></i>
                  Trusted by dental professionals • Secure & reliable • Easy setup
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default WhyDentAssistPage;
