import React, { useEffect, useState } from 'react';
import AdminHeader from '../../components/navigation/AdminHeader';
import AdminSidebar from '../../components/navigation/AdminSidebar';
import appointmentsAdminService from '../../services/appointments/appointmentsAdminService';
import adminService from '../../services/admin/adminService';
import authService from '../../services/auth/authService';

const ReceptionistManageAppointmentsPage = () => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10));
  const [doctors, setDoctors] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const role = authService.getUserRole();

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = showAll 
          ? await appointmentsAdminService.listAll()
          : await appointmentsAdminService.listByDate(date);
        setList(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [date, showAll]);

  useEffect(() => {
    (async () => {
      try {
        const docs = await adminService.listDoctors();
        setDoctors(docs || []);
      } catch (e) {
        // optional: silent
      }
    })();
  }, []);

  const gotoNextDay = () => {
    const d = new Date(date);
    d.setDate(d.getDate() + 1);
    setDate(d.toISOString().slice(0,10));
  };

  const gotoPrevDay = () => {
    const d = new Date(date);
    d.setDate(d.getDate() - 1);
    setDate(d.toISOString().slice(0,10));
  };

  const onApproveTime = async (id, approved) => {
    try {
      const updated = await appointmentsAdminService.approveTime(id, approved);
      setList((prev) => prev.map(a => a.id === id ? updated : a));
    } catch (e) { setError(e.message); }
  };

  const onApproveDoctor = async (id, approved) => {
    try {
      const updated = await appointmentsAdminService.approveDoctor(id, approved);
      setList((prev) => prev.map(a => a.id === id ? updated : a));
    } catch (e) { setError(e.message); }
  };

  const onAssignDoctor = async (id, dentistId, name) => {
    if (!dentistId || !name) return;
    try {
      const updated = await appointmentsAdminService.assignDentist(id, dentistId, name);
      setList((prev) => prev.map(a => a.id === id ? updated : a));
    } catch (e) { setError(e.message); }
  };


  const withinOneHour = (a) => {
    const now = new Date();
    const date = new Date(a.appointmentDate);
    const [hh, mm] = (a.appointmentTime || '00:00').split(':').map(Number);
    date.setHours(hh || 0, mm || 0, 0, 0);
    const diffMs = date - now;
    return diffMs <= 60 * 60 * 1000; // 1 hour
  };

  return (
    <div>
      <AdminHeader />
      <div className="d-flex" style={{ paddingTop: 64 }}>
        <AdminSidebar role={role} />
        <div className="container py-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h3 className="mb-0">Manage Appointments</h3>
            <div className="d-flex align-items-center gap-2">
              <div className="form-check">
                <input 
                  className="form-check-input" 
                  type="checkbox" 
                  id="showAllCheckbox"
                  checked={showAll}
                  onChange={(e) => {
                    setShowAll(e.target.checked);
                    if (e.target.checked) {
                      setDate(new Date().toISOString().slice(0,10));
                    }
                  }}
                />
                <label className="form-check-label" htmlFor="showAllCheckbox">
                  Show All Appointments
                </label>
              </div>
              {!showAll && (
                <>
                  <button className="btn btn-outline-secondary" onClick={gotoPrevDay}>← Prev</button>
                  <input 
                    type="date" 
                    className="form-control" 
                    style={{ width: 180 }} 
                    value={date} 
                    onChange={(e)=>setDate(e.target.value)} 
                  />
                  <button className="btn btn-outline-secondary" onClick={gotoNextDay}>Next →</button>
                </>
              )}
            </div>
          </div>
          {!showAll && (
            <div className="alert alert-info">
              <i className="bi bi-calendar3 me-2"></i>
              Showing appointments for: <strong>{new Date(date).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</strong>
            </div>
          )}
          {showAll && (
            <div className="alert alert-warning">
              <i className="bi bi-list-ul me-2"></i>
              Showing <strong>all appointments</strong> across all dates
            </div>
          )}
          {loading && <div>Loading...</div>}
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          {!loading && (
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Service</th>
                    <th>Patient/Contact</th>
                    <th>Phone</th>
                    <th>Doctor</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((a) => (
                    <tr key={a.id}>
                      <td>{a.id}</td>
                      <td>{a.appointmentDate}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <span>{a.appointmentTime}</span>
                          <select className="form-select form-select-sm" style={{ width: 160 }} value={a.timeApproved === true ? 'approved' : a.timeApproved === false ? 'disapproved' : 'pending'} disabled={a.status === 'CANCELLED'} onChange={(e)=>{
                            const val = e.target.value;
                            if (val === 'approved') onApproveTime(a.id, true);
                            if (val === 'disapproved') onApproveTime(a.id, false);
                          }}>
                            <option value="pending">Pending</option>
                            <option value="approved">Approve time</option>
                            <option value="disapproved">Disapprove time</option>
                          </select>
                        </div>
                      </td>
                      <td>{a.serviceType}</td>
                      <td>{a.contactName}</td>
                      <td>{a.contactPhone}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                           <select className="form-select form-select-sm" style={{ width: 200 }} value={a.assignedDoctor || a.doctorPreference || ''} disabled={a.status === 'CANCELLED'} onChange={async (e)=>{
                            const val = e.target.value;
                            if (val === '') return;
                            const selectedDoctor = doctors.find(d => `${d.firstName} ${d.lastName}` === val);
                            if (selectedDoctor) {
                              await onAssignDoctor(a.id, selectedDoctor.id, val);
                            }
                          }}>
                             <option value="">{a.assignedDoctor || a.doctorPreference || 'Select doctor'}</option>
                            {doctors.map((d)=> (
                              <option key={d.id} value={d.firstName + ' ' + d.lastName}>{d.firstName} {d.lastName}</option>
                            ))}
                          </select>
                          <select className="form-select form-select-sm" style={{ width: 160 }} value={a.doctorApproved === true ? 'approved' : a.doctorApproved === false ? 'disapproved' : 'pending'} disabled={a.status === 'CANCELLED'} onChange={(e)=>{
                            const val = e.target.value;
                            if (val === 'approved') onApproveDoctor(a.id, true);
                            if (val === 'disapproved') onApproveDoctor(a.id, false);
                          }}>
                            <option value="pending">Pending</option>
                            <option value="approved">Approve doctor</option>
                            <option value="disapproved">Disapprove doctor</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReceptionistManageAppointmentsPage;



