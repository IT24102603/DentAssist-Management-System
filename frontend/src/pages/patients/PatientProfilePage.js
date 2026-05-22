import React, { useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';
import './PatientProfilePage.css';

function PatientProfilePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phoneNumber: '', dateOfBirth: '', profileImageDataUrl: '' });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [deleteMsg, setDeleteMsg] = useState('');
  const [deletePassword, setDeletePassword] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const token = authService.getToken();
        if (!token) { navigate('/login'); return; }
        const res = await fetch('http://localhost:8080/api/patient/me', { headers: { 'Authorization': `Bearer ${token}` } });
        const json = await res.json().catch(() => ({}));
        const p = json?.data || {};
        setForm({
          firstName: p.firstName || '',
          lastName: p.lastName || '',
          email: p.email || '',
          phoneNumber: p.phoneNumber || '',
          dateOfBirth: p.dateOfBirth || '',
          profileImageDataUrl: p.profileImageDataUrl || ''
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [navigate]);

  const onChange = (e) => {
    const { name, value } = e.target;
    if (name === 'email') return; // disallow changing email
    setForm(prev => ({ ...prev, [name]: value }));
    setMsg('');
  };

  const onAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm(prev => ({ ...prev, profileImageDataUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = authService.getToken();
      const { email, ...payload } = form; // ignore email on submit
      const res = await fetch('http://localhost:8080/api/patient/me', {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error('Failed');
      setMsg('Profile updated');
    } catch {
      setMsg('Failed to update');
    }
  };

  const onDelete = async (e) => {
    e.preventDefault();
    setDeleteMsg('');
    if (!window.confirm('Are you sure you want to permanently delete your account? This cannot be undone.')) return;
    try {
      const token = authService.getToken();
      const res = await fetch('http://localhost:8080/api/patient/me', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: deletePassword })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || 'Failed');
      // Clear auth and redirect
      authService.logout && authService.logout();
      navigate('/');
    } catch (err) {
      setDeleteMsg('Failed to delete account. Check your password.');
    }
  };

  return (
    <div className="patient-profile-page">
    <Container className="py-4">
      <Row className="mb-3">
        <Col>
          <h3>Edit Profile</h3>
        </Col>
      </Row>
      <Row>
        <Col md={8} lg={6}>
          <Card className="border-0 shadow-sm mb-4">
            <Card.Body>
              {loading ? 'Loading...' : (
                <Form onSubmit={onSubmit}>
                  {msg && <Alert variant={msg.includes('Failed') ? 'danger' : 'success'}>{msg}</Alert>}

                  <div className="d-flex align-items-center mb-3">
                    <div style={{ width: 80, height: 80, borderRadius: '50%', overflow: 'hidden', border: '1px solid #ddd', marginRight: 16 }}>
                      {form.profileImageDataUrl ? (
                        <img src={form.profileImageDataUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div className="d-flex align-items-center justify-content-center bg-light" style={{ width: '100%', height: '100%' }}>👤</div>
                      )}
                    </div>
                    <div>
                      <Form.Label className="mb-1">Profile Picture</Form.Label>
                      <Form.Control type="file" accept="image/*" onChange={onAvatarChange} />
                      <Form.Text className="text-muted">PNG/JPG up to ~1MB recommended</Form.Text>
                    </div>
                  </div>

                  <Row>
                    <Col md={6} className="mb-3">
                      <Form.Label>First Name</Form.Label>
                      <Form.Control name="firstName" value={form.firstName} onChange={onChange} />
                    </Col>
                    <Col md={6} className="mb-3">
                      <Form.Label>Last Name</Form.Label>
                      <Form.Control name="lastName" value={form.lastName} onChange={onChange} />
                    </Col>
                    <Col md={6} className="mb-3">
                      <Form.Label>Email</Form.Label>
                      <Form.Control type="email" name="email" value={form.email} onChange={onChange} disabled />
                    </Col>
                    <Col md={6} className="mb-3">
                      <Form.Label>Phone Number</Form.Label>
                      <Form.Control name="phoneNumber" value={form.phoneNumber} onChange={onChange} />
                    </Col>
                    <Col md={6} className="mb-3">
                      <Form.Label>Date of Birth</Form.Label>
                      <Form.Control type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={onChange} />
                    </Col>
                  </Row>
                  <div className="d-flex justify-content-between">
                    <Button variant="outline-secondary" type="button" onClick={() => navigate('/dashboard')}>Back</Button>
                    <Button type="submit">Save Changes</Button>
                  </div>
                </Form>
              )}
            </Card.Body>
          </Card>

          <Card className="border-0 shadow-sm">
            <Card.Body>
              <h5 className="text-danger">Delete Account</h5>
              {deleteMsg && <Alert variant="danger">{deleteMsg}</Alert>}
              <Form onSubmit={onDelete}>
                <Form.Group className="mb-2">
                  <Form.Label>Confirm Password</Form.Label>
                  <Form.Control type="password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} placeholder="Enter your password" required />
                </Form.Group>
                <Button variant="danger" type="submit">Delete My Account</Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
    </div>
  );
}

export default PatientProfilePage;


