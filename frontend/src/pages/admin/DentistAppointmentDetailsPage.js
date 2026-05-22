import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Card, Form, Modal, Spinner } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import ReportErrorButton from '../../components/common/ReportErrorButton';
import authService from '../../services/auth/authService';
import './DentistAppointmentDetailsPage.css';

function DentistAppointmentDetailsPage() {
  const role = authService.getUserRole();
  const { id } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [previousNotes, setPreviousNotes] = useState([]);
  const [nurseVitals, setNurseVitals] = useState(null);
  const [nurseFiles, setNurseFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notesLoading, setNotesLoading] = useState(false);
  const [vitalsLoading, setVitalsLoading] = useState(false);
  const [filesLoading, setFilesLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Form states
  const [notes, setNotes] = useState('');
  const [prescriptions, setPrescriptions] = useState('');
  const [scans, setScans] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Modal states
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);

  const dentistId = useMemo(() => {
    const user = authService.getUser();
    const id = user?.id;
    return id ? String(id) : null;
  }, []);

  const dentistName = useMemo(() => {
    const user = authService.getUser();
    return user?.name || user?.email || '';
  }, []);

  useEffect(() => {
    loadAppointmentDetails();
  }, [id, dentistId]);

  // Load nurse vitals and files when appointment data is available
  useEffect(() => {
    if (appointment && appointment.patientId && !vitalsLoading && !filesLoading) {
      console.log('Appointment data loaded, loading nurse vitals and files...');
      loadNurseVitals();
      loadNurseFiles();
    }
  }, [appointment]);

  // Retry loading vitals if they fail to load
  useEffect(() => {
    if (appointment && appointment.patientId && nurseVitals === null && !vitalsLoading) {
      console.log('Retrying vitals load...');
      setTimeout(() => {
        loadNurseVitals();
      }, 1000);
    }
  }, [appointment, nurseVitals, vitalsLoading]);

  // Removed auto-refresh debug visibility listener

  const loadAppointmentDetails = async () => {
    if (!dentistId) {
      console.log('No dentistId available');
      setError('No dentist ID found');
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      const token = authService.getToken();
      if (!token) {
        setError('No authentication token found');
        return;
      }
      
      const headers = { 'Authorization': `Bearer ${token}` };
      const url = `http://localhost:8080/api/appointments/${id}/for-dentist?dentistId=${dentistId}`;
      console.log('Fetching appointment details from:', url);
      
      // Load appointment details
      const res = await fetch(url, { headers });
      const json = await res.json().catch(() => ({}));
      
      console.log('Response status:', res.status);
      console.log('Response data:', json);
      
      if (!res.ok || !json.success) {
        throw new Error(json.message || `Server error: ${res.status}`);
      }
      
      setAppointment(json.data);
      console.log('Appointment loaded:', json.data);
      console.log('Appointment ID for nurse data:', id);
      
      // Load previous treatment notes
      await loadPreviousNotes();
      
      // Load nurse vitals and files will be triggered by useEffect when appointment is set
      
    } catch (e) {
      console.error('Error loading appointment details:', e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const loadPreviousNotes = async () => {
    try {
      setNotesLoading(true);
      const headers = { 'Authorization': `Bearer ${authService.getToken()}` };
      const res = await fetch(`http://localhost:8080/api/treatments/by-appointment/${id}`, { headers });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setPreviousNotes(Array.isArray(json.data) ? json.data : []);
      }
    } catch (e) {
      console.error('Failed to load previous notes:', e);
    } finally {
      setNotesLoading(false);
    }
  };

    const loadNurseVitals = async () => {
      if (vitalsLoading) {
        console.log('Vitals already loading, skipping...');
        return;
      }
      
      try {
        setVitalsLoading(true);
        console.log('=== LOADING NURSE VITALS ===');
        console.log('Appointment ID:', id);
        console.log('Appointment object:', appointment);
        console.log('Patient ID from appointment:', appointment?.patientId);
        
        const token = authService.getToken();
        const headers = { 'Authorization': `Bearer ${token}` };
        const url = `http://localhost:8080/api/patient-management/appointment/${id}/vitals`;
        console.log('Loading nurse vitals from:', url);
        console.log('Using token:', token ? 'Token present' : 'No token');
        const res = await fetch(url, { headers });
        const json = await res.json().catch(() => ({}));
        console.log('Nurse vitals response status:', res.status);
        console.log('Nurse vitals response data:', json);
        if (res.ok && json.success && json.data) {
          // Check if vitals have any meaningful data
          const hasVitalsData = json.data.bloodPressure || json.data.heartRate || json.data.temperature || 
                                json.data.weight || json.data.height || json.data.notes;
          
          if (hasVitalsData) {
            setNurseVitals(json.data);
            console.log('Nurse vitals loaded successfully:', json.data);
            console.log('Nurse vitals data type:', typeof json.data);
            console.log('Nurse vitals keys:', json.data ? Object.keys(json.data) : 'No data');
            console.log('Blood pressure:', json.data?.bloodPressure);
            console.log('Heart rate:', json.data?.heartRate);
            console.log('Temperature:', json.data?.temperature);
            console.log('Weight:', json.data?.weight);
            console.log('Height:', json.data?.height);
            console.log('Notes:', json.data?.notes);
          } else {
            console.log('Appointment vitals found but no data:', json.data);
            // Fallback: try patient-level vitals when appointment-specific vitals are empty
            if (appointment?.patientId) {
              const fallbackUrl = `http://localhost:8080/api/patient-management/patient/${appointment.patientId}/vitals`;
              console.log('Falling back to patient-level vitals:', fallbackUrl);
              const res2 = await fetch(fallbackUrl, { headers });
              const json2 = await res2.json().catch(() => ({}));
              if (res2.ok && json2.success && json2.data) {
                const hasPatientVitalsData = json2.data.bloodPressure || json2.data.heartRate || json2.data.temperature || 
                                           json2.data.weight || json2.data.height || json2.data.notes;
                if (hasPatientVitalsData) {
                  setNurseVitals(json2.data);
                  console.log('Patient-level vitals loaded:', json2.data);
                } else {
                  console.log('No vitals data found in patient-level response:', json2.data);
                  setNurseVitals(null);
                }
              } else {
                console.log('No nurse vitals found or error:', json2.message);
                setNurseVitals(null);
              }
            } else {
              console.log('No nurse vitals found or error:', json.message);
              setNurseVitals(null);
            }
          }
        } else {
          // Fallback: try patient-level vitals when appointment-specific vitals are missing
          if (appointment?.patientId) {
            const fallbackUrl = `http://localhost:8080/api/patient-management/patient/${appointment.patientId}/vitals`;
            console.log('Falling back to patient-level vitals:', fallbackUrl);
            const res2 = await fetch(fallbackUrl, { headers });
            const json2 = await res2.json().catch(() => ({}));
            if (res2.ok && json2.success && json2.data) {
              const hasPatientVitalsData = json2.data.bloodPressure || json2.data.heartRate || json2.data.temperature || 
                                         json2.data.weight || json2.data.height || json2.data.notes;
              if (hasPatientVitalsData) {
                setNurseVitals(json2.data);
                console.log('Patient-level vitals loaded:', json2.data);
              } else {
                console.log('No vitals data found in patient-level response:', json2.data);
                setNurseVitals(null);
              }
            } else {
              console.log('No nurse vitals found or error:', json2.message);
              setNurseVitals(null);
            }
          } else {
            console.log('No nurse vitals found or error:', json.message);
            setNurseVitals(null);
          }
        }
      } catch (e) {
        console.error('Failed to load nurse vitals:', e);
        setNurseVitals(null);
      } finally {
        setVitalsLoading(false);
      }
    };

  const loadNurseFiles = async () => {
    if (filesLoading) {
      console.log('Files already loading, skipping...');
      return;
    }
    
    try {
      setFilesLoading(true);
      const token = authService.getToken();
      const headers = { 'Authorization': `Bearer ${token}` };
      const url = `http://localhost:8080/api/patient-management/appointment/${id}/files`;
      console.log('Loading nurse files from:', url);
      console.log('Using token:', token ? 'Token present' : 'No token');
      const res = await fetch(url, { headers });
      const json = await res.json().catch(() => ({}));
      console.log('Nurse files response status:', res.status);
      console.log('Nurse files response data:', json);
      if (res.ok && json.success && Array.isArray(json.data)) {
        setNurseFiles(json.data);
        console.log('Nurse files loaded successfully:', json.data);
        console.log('Nurse files data type:', typeof json.data);
        console.log('Nurse files is array:', Array.isArray(json.data));
        console.log('Nurse files length:', json.data ? json.data.length : 'No data');
        if (json.data && json.data.length > 0) {
          console.log('First file:', json.data[0]);
        }
      } else {
        // Fallback: try patient-level files
        if (appointment?.patientId) {
          const fallbackUrl = `http://localhost:8080/api/patient-management/patient/${appointment.patientId}/files`;
          console.log('Falling back to patient-level files:', fallbackUrl);
          const res2 = await fetch(fallbackUrl, { headers });
          const json2 = await res2.json().catch(() => ({}));
          if (res2.ok && json2.success && Array.isArray(json2.data)) {
            setNurseFiles(json2.data);
          } else {
            console.log('No nurse files found or error:', json.message);
            setNurseFiles([]);
          }
        } else {
          console.log('No nurse files found or error:', json.message);
          setNurseFiles([]);
        }
      }
    } catch (e) {
      console.error('Failed to load nurse files:', e);
      setNurseFiles([]);
    } finally {
      setFilesLoading(false);
    }
  };

  const onSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');
      
      const headers = { 'Authorization': `Bearer ${authService.getToken()}`, 'Content-Type': 'application/json' };
      const res = await fetch(`http://localhost:8080/api/treatments/${id}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ 
          dentistName: dentistId || dentistName, // Send dentist ID if available, otherwise name
          notes, 
          prescriptions, 
          scansSummary: scans, 
          confirm 
        })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || 'Failed to save');
      
      setSuccess('Treatment notes saved successfully!');
      setNotes('');
      setPrescriptions('');
      setScans('');
      setConfirm(false);
      
      // Reload previous notes to show the new one
      await loadPreviousNotes();
      
      // Auto-generate bill for completed treatment
      try {
        console.log('Auto-generating bill for appointment:', id);
        const billRes = await fetch(`http://localhost:8080/api/bills/auto-generate/${id}`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${authService.getToken()}` }
        });
        const billJson = await billRes.json().catch(() => ({}));
        if (billRes.ok && billJson.success) {
          console.log('Bill generated successfully:', billJson.data);
          setSuccess('Treatment notes saved and bill generated successfully!');
        } else {
          console.log('Bill generation failed:', billJson.message);
          setSuccess('Treatment notes saved! (Bill generation failed - receptionist can generate manually)');
        }
      } catch (billError) {
        console.error('Error generating bill:', billError);
        setSuccess('Treatment notes saved! (Bill generation failed - receptionist can generate manually)');
      }
      
    } catch (e) {
      setError(e.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const openNotesModal = (note) => {
    setSelectedNote(note);
    setShowNotesModal(true);
  };

  // Removed manual refresh handler

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'CANCELLED': { bg: 'secondary', text: 'Cancelled', className: 'text-white' },
      'REJECTED': { bg: 'danger', text: 'Rejected', className: 'text-white' },
      'COMPLETED': { bg: 'success', text: 'Completed', className: 'text-white' },
      'CONFIRMED': { bg: 'success', text: 'Confirmed', className: 'text-white' },
      'APPROVED': { bg: 'info', text: 'Approved', className: 'text-white' },
      'PENDING': { bg: 'warning', text: 'Pending', className: 'text-dark' }
    };
    const statusInfo = statusMap[status] || { bg: 'primary', text: status, className: 'text-white' };
    return (
      <Badge 
        bg={statusInfo.bg} 
        className={`${statusInfo.className} px-3 py-2 status-badge`}
        style={{ 
          fontSize: '0.9rem', 
          fontWeight: '600',
          borderRadius: '6px',
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}
      >
        {statusInfo.text}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div>
        <AdminHeader />
        <div className="d-flex" style={{ paddingTop: 64 }}>
          <AdminSidebar role={role} />
          <div className="container py-4 d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Loading...</span>
            </Spinner>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dentist-appointment-details-page">
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <div className="container py-4">
          <div className="page-header d-flex align-items-center justify-content-between mb-4">
            <div>
              <h3 className="mb-1">Appointment Details</h3>
              <p className="text-muted mb-0">Manage patient treatment and notes</p>
            </div>
            {appointment && (
              <div className="d-flex align-items-center gap-3">
                <span className="badge bg-light text-dark border">
                  Assigned to: {appointment.assignedDoctor || dentistName}
                </span>
                {getStatusBadge(appointment.status)}
              </div>
            )}
          </div>

          {error && <Alert variant="danger" className="mb-4">{error}</Alert>}
          {success && <Alert variant="success" className="mb-4">{success}</Alert>}

          {appointment && (
            <div className="row">
              {/* Patient Information */}
              <div className="col-lg-3 mb-4">
                <Card className="h-100 shadow-sm">
                  <Card.Header className="bg-primary text-white">
                    <h5 className="mb-0">👤 Patient Information</h5>
                  </Card.Header>
                  <Card.Body>
                    <div className="patient-info">
                      <div className="info-item">
                        <strong>Name:</strong>
                        <span>{appointment.patientFirstName || appointment.contactName || '-'} {appointment.patientLastName || ''}</span>
                      </div>
                      <div className="info-item">
                        <strong>Email:</strong>
                        <span>{appointment.patientEmail || appointment.contactEmail || '-'}</span>
                      </div>
                      <div className="info-item">
                        <strong>Phone:</strong>
                        <span>{appointment.patientPhoneNumber || appointment.contactPhone || '-'}</span>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </div>

              {/* Appointment Details */}
              <div className="col-lg-3 mb-4">
                <Card className="h-100 shadow-sm">
                  <Card.Header className="bg-info text-white">
                    <h5 className="mb-0">📅 Appointment Details</h5>
                  </Card.Header>
                  <Card.Body>
                    <div className="appointment-info">
                      <div className="info-item">
                        <strong>Service:</strong>
                        <span>{appointment.serviceType || '-'}</span>
                      </div>
                      <div className="info-item">
                        <strong>Date:</strong>
                        <span>{appointment.appointmentDate}</span>
                      </div>
                      <div className="info-item">
                        <strong>Time:</strong>
                        <span>{appointment.appointmentTime}</span>
                      </div>
                      <div className="info-item">
                        <strong>Status:</strong>
                        <span>{getStatusBadge(appointment.status)}</span>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </div>

              {/* Nurse Vitals */}
              <div className="col-lg-3 mb-4">
                <Card className="h-100 shadow-sm">
                  <Card.Header className="bg-success text-white d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">🩺 Nurse Vitals & Health Info</h5>
                    <div className="d-flex align-items-center gap-2">
                      <small className="text-light">
                        {nurseVitals && (nurseVitals.bloodPressure || nurseVitals.heartRate || nurseVitals.temperature || nurseVitals.weight || nurseVitals.height || nurseVitals.notes) ? '✅ Data Available' : '❌ No Data'}
                      </small>
                    </div>
                  </Card.Header>
                  <Card.Body>
                    {nurseVitals && (nurseVitals.bloodPressure || nurseVitals.heartRate || nurseVitals.temperature || nurseVitals.weight || nurseVitals.height || nurseVitals.notes) ? (
                      <div className="vitals-info">
                        {nurseVitals.bloodPressure && (
                          <div className="info-item">
                            <strong>Blood Pressure:</strong>
                            <span>{nurseVitals.bloodPressure}</span>
                          </div>
                        )}
                        {nurseVitals.heartRate && (
                          <div className="info-item">
                            <strong>Heart Rate:</strong>
                            <span>{nurseVitals.heartRate} bpm</span>
                          </div>
                        )}
                        {nurseVitals.temperature && (
                          <div className="info-item">
                            <strong>Temperature:</strong>
                            <span>{nurseVitals.temperature}°F</span>
                          </div>
                        )}
                        {nurseVitals.weight && (
                          <div className="info-item">
                            <strong>Weight:</strong>
                            <span>{nurseVitals.weight} lbs</span>
                          </div>
                        )}
                        {nurseVitals.height && (
                          <div className="info-item">
                            <strong>Height:</strong>
                            <span>{nurseVitals.height}</span>
                          </div>
                        )}
                        {nurseVitals.notes && (
                          <div className="info-item">
                            <strong>Health Notes:</strong>
                            <div className="mt-1 p-2 bg-light rounded">
                              <small>{nurseVitals.notes}</small>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center text-muted py-3">
                        <p className="mb-0">No vitals recorded by nurse yet</p>
                        <small>Nurse will add patient vitals and health information</small>
                        {nurseVitals && (
                          <div className="mt-2">
                            <small className="text-info">Debug: Vitals object exists but is empty</small>
                          </div>
                        )}
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </div>

              {/* Nurse Files - Full Width Card */}
              <div className="col-12 mb-4">
                <Card className="shadow-sm">
                  <Card.Header className="bg-secondary text-white d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">📁 Files Uploaded by Nurse</h5>
                    <div className="d-flex align-items-center gap-2">
                      <small className="text-light">
                        {nurseFiles.length > 0 ? `✅ ${nurseFiles.length} Files` : '❌ No Files'}
                      </small>
                    </div>
                  </Card.Header>
                  <Card.Body>
                    {nurseFiles.length > 0 ? (
                      <div className="files-list">
                        {nurseFiles.map((file, index) => {
                          console.log('Rendering file:', file.id, file.originalFilename);
                          return (
                          <div key={file.id || index} className="file-item d-flex align-items-center justify-content-between p-3 bg-light rounded mb-3">
                            <div className="file-info flex-grow-1 me-3">
                              <div className="file-name fw-bold mb-1">
                                <span className="me-2">📄</span>
                                {file.originalFilename}
                              </div>
                              <div className="file-details">
                                <small className="text-muted d-block">
                                  <strong>Size:</strong> {file.fileSize ? `${(file.fileSize / 1024).toFixed(1)} KB` : 'Unknown size'}
                                </small>
                                <small className="text-muted d-block">
                                  <strong>Uploaded:</strong> {new Date(file.createdAt).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </small>
                                <small className="text-muted d-block">
                                  <strong>By:</strong> {file.uploadedByName || file.uploadedBy || 'Nurse'}
                                </small>
                                {file.description && (
                                  <div className="file-description small text-muted mt-2">
                                    <strong>Description:</strong> {file.description}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="file-actions" style={{ minWidth: '100px', flexShrink: 0 }}>
                              <Button 
                                variant="outline-primary" 
                                size="sm"
                                className="btn-sm w-100"
                                onClick={() => {
                                  const token = authService.getToken();
                                  const url = `http://localhost:8080/api/patient-management/files/${file.id}/view`;
                                  
                                  // Fetch the image with authentication
                                  fetch(url, {
                                    headers: {
                                      'Authorization': `Bearer ${token}`
                                    }
                                  }).then(response => {
                                    if (response.ok) {
                                      return response.blob();
                                    } else {
                                      throw new Error('Failed to load image');
                                    }
                                  }).then(blob => {
                                    // Create object URL and open in new window
                                    const imageUrl = URL.createObjectURL(blob);
                                    const newWindow = window.open(imageUrl, '_blank');
                                    if (newWindow) {
                                      // Clean up the object URL after a delay
                                      setTimeout(() => URL.revokeObjectURL(imageUrl), 10000);
                                    }
                                  }).catch(error => {
                                    console.error('Error loading image:', error);
                                    alert('Failed to load image. Please try again.');
                                  });
                                }}
                              >
                                <span className="me-1">👁️</span>
                                View File
                              </Button>
                            </div>
                          </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center text-muted py-3">
                        <p className="mb-0">No files uploaded by nurse yet</p>
                        <small>Nurse can upload scans and test results</small>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </div>
            </div>
          )}


          {/* Previous Notes Summary - Full Width Row */}
          {appointment && (
            <div className="row">
              <div className="col-12 mb-4">
                <Card className="shadow-sm">
                  <Card.Header className="bg-warning text-dark">
                    <h5 className="mb-0">📝 Previous Treatment Notes</h5>
                  </Card.Header>
                  <Card.Body>
                    {notesLoading ? (
                      <div className="text-center">
                        <Spinner size="sm" animation="border" />
                        <div className="mt-2">Loading notes...</div>
                      </div>
                    ) : previousNotes.length > 0 ? (
                      <div className="notes-summary">
                        <div className="mb-2">
                          <strong>{previousNotes.length} note(s) found</strong>
                        </div>
                        <div className="notes-list">
                          {previousNotes.slice(0, 3).map((note, index) => (
                            <div key={note.id} className="note-preview" onClick={() => openNotesModal(note)}>
                              <div className="note-date">{formatDate(note.createdAt)}</div>
                              <div className="note-preview-text">
                                {note.treatmentNotes ? note.treatmentNotes.substring(0, 50) + '...' : 'No notes'}
                              </div>
                            </div>
                          ))}
                        </div>
                        {previousNotes.length > 3 && (
                          <Button variant="outline-primary" size="sm" className="mt-2" onClick={() => setShowNotesModal(true)}>
                            View All Notes
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className="text-center text-muted">
                        <div className="fs-1 mb-2">📝</div>
                        <p className="mb-0">No previous notes</p>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </div>
            </div>
          )}

          {/* Treatment Form */}
          {appointment && (
            <Card className="shadow-sm mb-4">
              <Card.Header className="bg-success text-white">
                <h5 className="mb-0">🩺 Add Treatment Notes</h5>
              </Card.Header>
              <Card.Body>
                <Form>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <Form.Group>
                        <Form.Label className="fw-bold">Treatment Notes</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={4}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Enter detailed treatment notes..."
                          className="form-control-modern"
                        />
                      </Form.Group>
                    </div>
                    <div className="col-md-6 mb-3">
                      <Form.Group>
                        <Form.Label className="fw-bold">Prescriptions</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={4}
                          value={prescriptions}
                          onChange={(e) => setPrescriptions(e.target.value)}
                          placeholder="Enter prescribed medications..."
                          className="form-control-modern"
                        />
                      </Form.Group>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <Form.Group>
                        <Form.Label className="fw-bold">Scans Summary</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={3}
                          value={scans}
                          onChange={(e) => setScans(e.target.value)}
                          placeholder="Enter scan results summary..."
                          className="form-control-modern"
                        />
                      </Form.Group>
                    </div>
                    <div className="col-md-6 mb-3 d-flex align-items-end">
                      <Form.Group className="w-100">
                        <Form.Check
                          type="checkbox"
                          id="confirm"
                          label="Confirm and complete appointment"
                          checked={confirm}
                          onChange={(e) => setConfirm(e.target.checked)}
                          className="form-check-modern"
                        />
                      </Form.Group>
                    </div>
                  </div>
                  <div className="d-flex justify-content-end gap-2">
                    <Button variant="outline-secondary" onClick={() => {
                      setNotes('');
                      setPrescriptions('');
                      setScans('');
                      setConfirm(false);
                    }}>
                      Clear Form
                    </Button>
                    <Button 
                      variant="primary" 
                      onClick={onSave} 
                      disabled={saving}
                      className="px-4"
                    >
                      {saving ? (
                        <>
                          <Spinner size="sm" animation="border" className="me-2" />
                          Saving...
                        </>
                      ) : (
                        'Save Treatment Notes'
                      )}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          )}

          {/* Notes Modal */}
          <Modal show={showNotesModal} onHide={() => setShowNotesModal(false)} size="lg">
            <Modal.Header closeButton>
              <Modal.Title>📝 Previous Treatment Notes</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {selectedNote ? (
                <div className="note-detail">
                  <div className="note-header mb-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <h6 className="mb-0">Note from {selectedNote.dentistName}</h6>
                      <small className="text-muted">{formatDate(selectedNote.createdAt)}</small>
                    </div>
                  </div>
                  
                  {selectedNote.treatmentNotes && (
                    <div className="mb-3">
                      <h6 className="text-primary">Treatment Notes:</h6>
                      <div className="note-content">{selectedNote.treatmentNotes}</div>
                    </div>
                  )}
                  
                  {selectedNote.prescriptions && (
                    <div className="mb-3">
                      <h6 className="text-success">Prescriptions:</h6>
                      <div className="note-content">{selectedNote.prescriptions}</div>
                    </div>
                  )}
                  
                  {selectedNote.scansSummary && (
                    <div className="mb-3">
                      <h6 className="text-info">Scans Summary:</h6>
                      <div className="note-content">{selectedNote.scansSummary}</div>
                    </div>
                  )}
                  
                  <div className="d-flex align-items-center">
                    <span className="me-2">Status:</span>
                    {selectedNote.confirmed ? (
                      <Badge bg="success">Completed</Badge>
                    ) : (
                      <Badge bg="warning">Draft</Badge>
                    )}
                  </div>
                </div>
              ) : (
                <div className="notes-list">
                  {previousNotes.map((note, index) => (
                    <div key={note.id} className="note-item mb-3 p-3 border rounded">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="mb-0">{note.dentistName}</h6>
                        <small className="text-muted">{formatDate(note.createdAt)}</small>
                      </div>
                      <div className="note-preview-text mb-2">
                        {note.treatmentNotes ? note.treatmentNotes.substring(0, 100) + '...' : 'No notes'}
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => setSelectedNote(note)}
                        >
                          View Details
                        </Button>
                        {note.confirmed ? (
                          <Badge bg="success">Completed</Badge>
                        ) : (
                          <Badge bg="warning">Draft</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowNotesModal(false)}>
                Close
              </Button>
            </Modal.Footer>
          </Modal>
        </div>
      </div>
      <ReportErrorButton />
    </div>
  );
}

export default DentistAppointmentDetailsPage;
