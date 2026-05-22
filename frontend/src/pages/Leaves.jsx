import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Header from '../components/Header';
import { Calendar } from 'lucide-react';

export default function Leaves() {
    const { user } = useContext(AuthContext);
    const [leaves, setLeaves] = useState([]);
    const [form, setForm] = useState({ startDate: '', endDate: '', reason: '' });

    useEffect(() => {
        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:5050/api/leaves');
            setLeaves(res.data);
        } catch(err) { console.error('Failed to load leaves', err); }
    };

    const submitLeave = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://127.0.0.1:5050/api/leaves', form);
            setForm({ startDate: '', endDate: '', reason: '' });
            fetchLeaves();
        } catch(err) { alert('Failed to apply for leave'); }
    };

    const updateStatus = async (id, status) => {
        try {
            await axios.put(`http://127.0.0.1:5050/api/leaves/${id}`, { status });
            fetchLeaves();
        } catch(err) { alert('Action failed'); }
    };

    return (
        <div className="animate-up">
            <Header title="Leave Application" subtitle="Manage your time off." />
            
            {user?.role === 'Employee' && (
                <div className="card" style={{ marginBottom: '24px' }}>
                    <div className="section-title"><div style={{display:'flex', gap:'8px'}}><Calendar size={18} /> Request Time Off</div></div>
                    <form onSubmit={submitLeave} style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                        <div style={{ flex: '1 1 200px' }}>
                            <label className="form-label">Start Date</label>
                            <input type="date" className="form-control" required value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} />
                        </div>
                        <div style={{ flex: '1 1 200px' }}>
                            <label className="form-label">End Date</label>
                            <input type="date" className="form-control" required value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} />
                        </div>
                        <div style={{ flex: '2 1 300px' }}>
                            <label className="form-label">Reason</label>
                            <input type="text" className="form-control" placeholder="PTO, Sick leave, etc." required value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ height: '46px' }}>Submit Request</button>
                    </form>
                </div>
            )}

            <div className="card">
                <div className="section-title">Leave History & Requests</div>
                <div className="table-container" style={{ marginTop: 0 }}>
                    <table className="table">
                        <thead>
                            <tr>
                                {(user?.role === 'Admin' || user?.role === 'Manager') && <th>Employee</th>}
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Reason</th>
                                <th>Status</th>
                                {(user?.role === 'Admin' || user?.role === 'Manager') && <th>Action</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {leaves.map(req => (
                                <tr key={req._id}>
                                    {(user?.role === 'Admin' || user?.role === 'Manager') && <td><strong>{req.employee?.firstName} {req.employee?.lastName}</strong></td>}
                                    <td>{new Date(req.startDate).toLocaleDateString()}</td>
                                    <td>{new Date(req.endDate).toLocaleDateString()}</td>
                                    <td>{req.reason}</td>
                                    <td>
                                        <span className={`status-badge status-${req.status.toLowerCase()}`} style={{
                                            background: req.status === 'Approved' ? 'rgba(16, 185, 129, 0.1)' : req.status === 'Rejected' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                            color: req.status === 'Approved' ? 'var(--accent-green)' : req.status === 'Rejected' ? 'var(--accent-red)' : 'var(--accent-yellow)',
                                            display: 'inline-block'
                                        }}>
                                            {req.status}
                                        </span>
                                        {req.actionBy && req.status !== 'Pending' && (
                                            <div style={{fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px'}}>
                                                by {req.actionBy.firstName} {req.actionBy.lastName}
                                            </div>
                                        )}
                                    </td>
                                    {(user?.role === 'Admin' || user?.role === 'Manager') && (
                                        <td>
                                            {req.status === 'Pending' && (
                                                <div style={{display:'flex', gap:'8px'}}>
                                                    <button onClick={() => updateStatus(req._id, 'Approved')} className="btn btn-primary" style={{padding:'4px 8px', fontSize:'0.8rem'}}>Approve</button>
                                                    <button onClick={() => updateStatus(req._id, 'Rejected')} className="btn" style={{padding:'4px 8px', fontSize:'0.8rem', background:'var(--accent-red)', color:'white'}}>Reject</button>
                                                </div>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {leaves.length === 0 && (
                                <tr><td colSpan="6" style={{textAlign: 'center', padding: '32px', color: 'var(--text-muted)'}}>No applications found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
