import { useEffect, useState } from 'react';
import { Button, Container, Nav, Navbar } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';

function NavigationBar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isAuthenticated, setIsAuthenticated] = useState(authService.isAuthenticated());
  const [userName, setUserName] = useState(authService.getUserName());
  const [role, setRole] = useState(authService.getUserRole() || '');

  useEffect(() => {
    const updateAuth = () => {
      setIsAuthenticated(authService.isAuthenticated());
      setUserName(authService.getUserName());
      setRole(authService.getUserRole() || '');
    };

    updateAuth();
    window.addEventListener("authChanged", updateAuth);

    return () => window.removeEventListener("authChanged", updateAuth);
  }, []);

  const handleLogout = async () => {
    await authService.logout();
    navigate('/');
  };

  const adminRoles = ['Dentist','MedicalStaff','ClinicManager','Receptionist','ITSupport'];
  const isAdmin = adminRoles.includes(role);
  const onHome = location.pathname === '/';
  const onAbout = location.pathname === '/about';
  const onWhy = location.pathname === '/why-dentassist';
  const onLogin = location.pathname === '/login';
  const onSignup = location.pathname === '/signup';

  return (
    <Navbar expand="lg" className="navbar-custom fixed-top">
      <Container>
        <Navbar.Brand as={Link} to="/" className="navbar-brand-custom">
          DentAssist
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            <Button variant="link" className="nav-link-btn me-3" onClick={() => navigate('/about')}>
              About Us
            </Button>
            <Button variant="link" className="nav-link-btn me-3" onClick={() => navigate('/why-dentassist')}>
              Why DentAssist
            </Button>

            {/* Home page behavior for logged-in admins: show limited nav like guests */}
            {(onHome || onAbout || onWhy || onLogin || onSignup) && isAdmin ? (
              <>
                <Button className="dental-primary me-2" onClick={() => navigate('/login')}>
                  🔐 Login
                </Button>
                <Button className="dental-secondary" onClick={() => navigate('/signup')}>
                  ✨ Sign Up
                </Button>
              </>
            ) : (
            !isAuthenticated ? (
              <>
                <Button className="dental-primary me-2" onClick={() => navigate('/login')}>
                  🔐 Login
                </Button>
                <Button className="dental-secondary" onClick={() => navigate('/signup')}>
                  ✨ Sign Up
                </Button>
              </>
            ) : (
              <>
                <Button variant="link" className="nav-link-btn me-3" onClick={() => navigate('/dashboard')}>
                  👤 {userName || 'Profile'}
                </Button>
                <Button className="dental-secondary" onClick={handleLogout}>
                  🚪 Sign Out
                </Button>
              </>
            ))}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavigationBar;
