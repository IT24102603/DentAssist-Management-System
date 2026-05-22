import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Table, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth/authService';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';

function ITSupportDatabaseBackupPage() {
  const role = authService.getUserRole();
  const navigate = useNavigate();
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [backupHistory, setBackupHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const downloadDatabaseBackup = async () => {
    try {
      setDownloading(true);
      setError('');
      
      const token = authService.getToken();
      const response = await fetch('http://localhost:8080/api/admin/database-backup', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `database-backup-${new Date().toISOString().slice(0, 10)}.sql`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        setSuccess('Database backup downloaded successfully');
        loadBackupHistory(); // Refresh history
      } else {
        setError('Failed to download database backup');
      }
    } catch (err) {
      setError('Error downloading backup: ' + err.message);
    } finally {
      setDownloading(false);
    }
  };

  const loadBackupHistory = async () => {
    try {
      setLoadingHistory(true);
      const token = authService.getToken();
      const response = await fetch('http://localhost:8080/api/admin/backup-history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setBackupHistory(data.data || []);
        }
      }
    } catch (err) {
      console.error('Error loading backup history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return 'N/A';
    return new Date(dateTime).toLocaleString();
  };

  const getFileSize = (bytes) => {
    if (!bytes) return 'Unknown';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div>
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <Container className="py-4">
          <Row className="mb-4">
            <Col>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h2>💾 Database Backup Management</h2>
                  <p className="text-muted mb-0">Create and manage database backups</p>
                </div>
                <Button 
                  variant="outline-secondary" 
                  onClick={() => navigate('/admin/it-support')}
                >
                  ← Back to Dashboard
                </Button>
              </div>
            </Col>
          </Row>

          {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
          {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

          {/* Backup Actions */}
          <Row className="mb-4">
            <Col>
              <Card className="shadow-sm">
                <Card.Header className="bg-primary text-white">
                  <h5 className="mb-0">🔄 Create New Backup</h5>
                </Card.Header>
                <Card.Body>
                  <div className="text-center">
                    <div className="mb-4">
                      <div className="fs-1 mb-3">💾</div>
                      <h4>Database Backup</h4>
                      <p className="text-muted">
                        Create a complete backup of the DentAssist database including all patient records, 
                        appointments, bills, and system data.
                      </p>
                    </div>
                    
                    <Button 
                      variant="success" 
                      size="lg"
                      onClick={downloadDatabaseBackup}
                      disabled={downloading}
                      className="px-5 py-3"
                    >
                      {downloading ? (
                        <>
                          <Spinner size="sm" className="me-2" />
                          Creating Backup...
                        </>
                      ) : (
                        <>
                          💾 Download Database Backup
                        </>
                      )}
                    </Button>
                    
                    <div className="mt-3">
                      <small className="text-muted">
                        Backup will include: Patients, Appointments, Bills, Staff, Files, and System Settings
                      </small>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>


          {/* Backup History */}
          <Row>
            <Col>
              <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">📊 Backup History</h5>
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={loadBackupHistory}
                    disabled={loadingHistory}
                  >
                    {loadingHistory ? <Spinner size="sm" className="me-1" /> : null}
                    Refresh
                  </Button>
                </Card.Header>
                <Card.Body>
                  {loadingHistory ? (
                    <div className="text-center py-4">
                      <Spinner animation="border" />
                      <p className="mt-2 mb-0">Loading backup history...</p>
                    </div>
                  ) : backupHistory.length > 0 ? (
                    <Table responsive striped>
                      <thead>
                        <tr>
                          <th>Date Created</th>
                          <th>File Size</th>
                          <th>Status</th>
                          <th>Created By</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {backupHistory.map((backup, index) => (
                          <tr key={index}>
                            <td>{formatDateTime(backup.createdAt)}</td>
                            <td>{getFileSize(backup.fileSize)}</td>
                            <td>
                              <Badge bg={backup.status === 'COMPLETED' ? 'success' : 'warning'}>
                                {backup.status}
                              </Badge>
                            </td>
                            <td>{backup.createdBy || 'System'}</td>
                            <td>
                              <Button 
                                variant="outline-primary" 
                                size="sm"
                                onClick={() => {
                                  // Download specific backup
                                  const a = document.createElement('a');
                                  a.href = backup.downloadUrl;
                                  a.download = backup.filename;
                                  a.click();
                                }}
                              >
                                Download
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  ) : (
                    <div className="text-center py-4">
                      <div className="fs-1 mb-3">📁</div>
                      <h6>No Backup History</h6>
                      <p className="text-muted mb-0">Create your first backup to see history here</p>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
}

export default ITSupportDatabaseBackupPage;
