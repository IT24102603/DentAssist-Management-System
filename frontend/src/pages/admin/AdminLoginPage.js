import { useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';

function AdminLoginPage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await authService.adminLogin({ email: formData.email, password: formData.password });
            if (res.success) {
                const role = authService.getUserRole();
                const adminRoles = ['Dentist','Nurse','ClinicManager','Receptionist','ITSupport'];
                if (!adminRoles.includes(role || '')) {
                    await authService.logout();
                    setError('Access denied. Admin role required.');
                    return;
                }
                const rolePath = role === 'Dentist' ? '/admin/dentist'
                        : role === 'Nurse' ? '/admin/nurse'
                        : role === 'ClinicManager' ? '/admin/clinic-manager'
                            : role === 'Receptionist' ? '/admin/receptionist'
                                : role === 'ITSupport' ? '/admin/it-support'
                                    : '/admin';
                navigate(rolePath, { replace: true });
            } else {
                setError(res.error || 'Invalid email or password');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="py-5">
            <Row className="justify-content-center">
                <Col md={8} lg={6}>
                    <Card className="shadow-lg">
                        <Card.Body className="p-5">
                            <h2 className="mb-4 text-center">Admin Login</h2>
                            {error && <Alert variant="danger">{error}</Alert>}
                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Email</Form.Label>
                                    <Form.Control type="email" name="email" value={formData.email} onChange={handleChange} required />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control type="password" name="password" value={formData.password} onChange={handleChange} required />
                                </Form.Group>
                                <Button type="submit" className="w-100" disabled={loading}>
                                    {loading ? <Spinner animation="border" size="sm" className="me-2" /> : null}
                                    Log In
                                </Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default AdminLoginPage;


