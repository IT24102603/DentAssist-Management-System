import React from 'react';
import { Route, BrowserRouter as Router, Routes, useLocation } from 'react-router-dom';
import './App.css';
import MultiStepAppointment from './components/appointments/MultiStepAppointment';
import AdminRoute from './components/common/AdminRoute';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminHeader from './components/navigation/AdminHeader';
import NavigationBar from './components/navigation/NavigationBar';
import AboutUsPage from './pages/about/AboutUsPage';
import WhyDentAssistPage from './pages/about/WhyDentAssistPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEditProfilePage from './pages/admin/AdminEditProfilePage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminRoleSignupPage from './pages/admin/AdminRoleSignupPage';
import AdminSignupPage from './pages/admin/AdminSignupPage';
import ClinicManagerAdminDashboard from './pages/admin/ClinicManagerAdminDashboard';
import ClinicManagerReportsPage from './pages/admin/ClinicManagerReportsPage';
import DentistAdminDashboard from './pages/admin/DentistAdminDashboard';
import DentistScheduledAppointmentsPage from './pages/admin/DentistScheduledAppointmentsPage';
import DentistCompletedAppointmentsPage from './pages/admin/DentistCompletedAppointmentsPage';
import DentistAppointmentDetailsPage from './pages/admin/DentistAppointmentDetailsPage';
import ITSupportAdminDashboard from './pages/admin/ITSupportAdminDashboard';
import ITSupportLoginsPage from './pages/admin/ITSupportLoginsPage';
import ITSupportManagePasswordsPage from './pages/admin/ITSupportManagePasswordsPage';
import ITSupportErrorReportsPage from './pages/admin/ITSupportErrorReportsPage';
import ITSupportDatabaseBackupPage from './pages/admin/ITSupportDatabaseBackupPage';
import ManageStaffPage from './pages/admin/ManageStaffPage';
import NurseAdminDashboard from './pages/admin/NurseAdminDashboard';
import NurseManagePage from './pages/admin/NurseManagePage';
import NursePatientDetailsPage from './pages/admin/NursePatientDetailsPage';
import ReceptionistAdminDashboard from './pages/admin/ReceptionistAdminDashboard';
import ReceptionistManageAppointmentsPage from './pages/admin/ReceptionistManageAppointmentsPage';
import ReceptionistBillManagementPage from './pages/admin/ReceptionistBillManagementPage';
import AppointmentsPage from './pages/appointments/AppointmentsPage';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import HomePage from './pages/home/HomePage';
import PatientAppointmentsPage from './pages/patients/PatientAppointmentsPage';
import PatientDashboard from './pages/patients/PatientDashboard';
import PatientProfilePage from './pages/patients/PatientProfilePage';
import PatientTreatmentsPage from './pages/patients/PatientTreatmentsPage';
import PatientBillsReportsPage from './pages/patients/PatientBillsReportsPage';


function AppHeader() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  return isAdmin ? <AdminHeader /> : <NavigationBar />;
}

function App() {
  // Remove forced redirect from home; navigation handled post-login
  const RoleRedirector = () => null;

  return (
    <Router>
      <div className="App">
        <AppHeader />
        <div style={{ paddingTop: '80px' }}>
          <RoleRedirector />
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/about" element={<AboutUsPage />} />
            <Route path="/why-dentassist" element={<WhyDentAssistPage />} />

            {/* Protected patient routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<PatientDashboard />} />
              <Route path="/patient/appointments" element={<PatientAppointmentsPage />} />
              <Route path="/patient/treatments" element={<PatientTreatmentsPage />} />
              <Route path="/patient/bills-reports" element={<PatientBillsReportsPage />} />
              <Route path="/patient/profile" element={<PatientProfilePage />} />
              <Route path="/appointment" element={<MultiStepAppointment />} />
            </Route>

            {/* Other routes */}
            <Route path="/appointments/single-page" element={<AppointmentsPage />} />

            {/* Admin routes */}
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/signup" element={<AdminSignupPage />} />
            <Route path="/admin/signup/:role" element={<AdminRoleSignupPage />} />
            <Route element={<AdminRoute />}>
              <Route path="/admin/dentist" element={<DentistAdminDashboard />} />
              <Route path="/admin/dentist/scheduled" element={<DentistScheduledAppointmentsPage />} />
              <Route path="/admin/dentist/completed" element={<DentistCompletedAppointmentsPage />} />
              <Route path="/admin/dentist/appointment/:id" element={<DentistAppointmentDetailsPage />} />
              <Route path="/admin/nurse" element={<NurseAdminDashboard />} />
              <Route path="/admin/nurse/manage" element={<NurseManagePage />} />
              <Route path="/admin/nurse/patient/:patientId" element={<NursePatientDetailsPage />} />
              <Route path="/admin/clinic-manager" element={<ClinicManagerAdminDashboard />} />
              <Route path="/admin/clinic-manager/reports" element={<ClinicManagerReportsPage />} />
              <Route path="/admin/manage-staff" element={<ManageStaffPage />} />
              <Route path="/admin/receptionist" element={<ReceptionistAdminDashboard />} />
              <Route path="/admin/receptionist/appointments" element={<ReceptionistManageAppointmentsPage />} />
              <Route path="/admin/receptionist/bills" element={<ReceptionistBillManagementPage />} />
              <Route path="/admin/it-support" element={<ITSupportAdminDashboard />} />
              <Route path="/admin/it-support/logins" element={<ITSupportLoginsPage />} />
              <Route path="/admin/it-support/manage-passwords" element={<ITSupportManagePasswordsPage />} />
              <Route path="/admin/it-support/error-reports" element={<ITSupportErrorReportsPage />} />
              <Route path="/admin/it-support/database-backup" element={<ITSupportDatabaseBackupPage />} />
              <Route path="/admin/edit-profile" element={<AdminEditProfilePage />} />
            </Route>
          </Routes>
          <Footer />
        </div>
      </div>
    </Router>
  );
}

export default App;
