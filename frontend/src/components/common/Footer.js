import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';

function Footer() {
  return (
    <footer className="footer">
      <Container>
        <Row>
          <Col md={4} className="mb-4">
            <h5 className="footer-brand">🦷 DentAssist</h5>
            <p className="footer-text">
              Empowering dental professionals with innovative practice management solutions 
              for better patient care and business growth.
            </p>
          </Col>
          
          <Col md={2} className="mb-4">
            <h6 className="footer-heading">Services</h6>
            <ul className="list-unstyled">
              <li><a href="#" className="footer-link">📅 Appointments</a></li>
              <li><a href="#" className="footer-link">👤 Patient Records</a></li>
              <li><a href="#" className="footer-link">💰 Billing</a></li>
              <li><a href="#" className="footer-link">📊 Reports</a></li>
            </ul>
          </Col>
          
          <Col md={2} className="mb-4">
            <h6 className="footer-heading">Support</h6>
            <ul className="list-unstyled">
              <li><a href="#" className="footer-link">❓ Help Center</a></li>
              <li><a href="#" className="footer-link">📖 Documentation</a></li>
              <li><a href="#" className="footer-link">🎓 Training</a></li>
              <li><a href="#" className="footer-link">📞 Contact Us</a></li>
            </ul>
          </Col>
          
          <Col md={2} className="mb-4">
            <h6 className="footer-heading">Company</h6>
            <ul className="list-unstyled">
              <li><a href="#" className="footer-link">🏢 About Us</a></li>
              <li><a href="#" className="footer-link">💼 Careers</a></li>
              <li><a href="#" className="footer-link">🔒 Privacy Policy</a></li>
              <li><a href="#" className="footer-link">📋 Terms of Service</a></li>
            </ul>
          </Col>
          
          <Col md={2} className="mb-4">
            <h6 className="footer-heading">Connect</h6>
            <div className="d-flex">
              <span className="footer-social">📧</span>
              <span className="footer-social">📱</span>
              <span className="footer-social">💼</span>
              <span className="footer-social">🐦</span>
            </div>
          </Col>
        </Row>
        
        <div className="footer-bottom">
          <Row>
            <Col className="text-center">
              <p className="footer-copyright">
                © 2024 DentAssist. All rights reserved. | Dental Practice Management Made Simple 🦷✨
              </p>
            </Col>
          </Row>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
