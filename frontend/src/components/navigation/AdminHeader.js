import React, { useEffect, useState } from 'react';
import { Container, Navbar, Image, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';

function AdminHeader() {
    const navigate = useNavigate();
    const [name, setName] = useState(authService.getUserName());
    const [avatar, setAvatar] = useState(authService.getUser().avatar);

    useEffect(() => {
        const handler = () => {
            setName(authService.getUserName());
            setAvatar(authService.getUser().avatar);
        };
        window.addEventListener('authChanged', handler);
        return () => window.removeEventListener('authChanged', handler);
    }, []);

    const onSignOut = async () => {
        await authService.logout();
        navigate('/admin', { replace: true });
    };

    return (
        <Navbar expand="lg" className="navbar-custom fixed-top">
            <Container className="d-flex justify-content-between align-items-center">
                <Navbar.Brand as={Link} to="/" className="navbar-brand-custom">
                    DentAssist
                </Navbar.Brand>
                <div className="d-flex align-items-center">
                    <Link to="/admin/edit-profile" className="d-flex align-items-center me-3" style={{ textDecoration: 'none', color: 'inherit' }}>
                        {avatar ? (
                            <Image src={avatar} roundedCircle width={56} height={56} alt="avatar" className="me-2"/>
                        ) : (
                            <div className="me-2" style={{width:44,height:44,borderRadius:'50%',background:'#ddd',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:600}}>
                                {name?.charAt(0) || 'A'}
                            </div>
                        )}
                        <span className="fw-semibold">{name}</span>
                    </Link>
                    <Button variant="primary" onClick={onSignOut}>Sign Out</Button>
                </div>
            </Container>
        </Navbar>
    );
}

export default AdminHeader;


