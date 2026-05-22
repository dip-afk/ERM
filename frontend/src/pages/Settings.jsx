import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Header from '../components/Header';
import { Settings as SettingsIcon, AlertCircle } from 'lucide-react';

export default function Settings() {
    const { user } = useContext(AuthContext);
    const [configs, setConfigs] = useState({ taskCategories: [], priorities: [] });
    const [requests, setRequests] = useState([]);
    const [newCat, setNewCat] = useState('');
    const [newPri, setNewPri] = useState('');

    useEffect(() => {
        if(user?.role === 'Admin') {
             fetchConfigs();
             fetchRequests();
        }
    }, [user]);

    const fetchConfigs = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:5050/api/settings');
            setConfigs(res.data);
        } catch(err) { console.error('Failed to load configs', err); }
    };
    
    const fetchRequests = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:5050/api/auth/reset-requests', {
                 headers: { Authorization: `Bearer ${user?.token}` }
            });
            setRequests(res.data);
        } catch(err) { console.error('Failed to load requests'); }
    }

    const saveConfig = async (key, valArray) => {
        try {
            await axios.post(`http://127.0.0.1:5050/api/settings/${key}`, { values: valArray });
            fetchConfigs();
        } catch(err) { alert('Failed to save config'); }
    };
    
    const handleRequest = async (id, status) => {
        try {
            await axios.put(`http://127.0.0.1:5050/api/auth/reset-requests/${id}`, { status }, {
                 headers: { Authorization: `Bearer ${user?.token}` }
            });
            fetchRequests();
        } catch(err) { alert('Failed to process reset request'); }
    }

    if (user?.role !== 'Admin') return <div style={{padding:40, color:'var(--accent-red)'}}>Not Authorized to View System Configurations.</div>;

    return (
        <div className="animate-up">
            <Header title="System Settings" subtitle="Configure dynamic traits for the entire organization. Admin access only." />
            
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '24px' }}>
                <div className="card">
                     <div className="section-title"><div style={{display:'flex', gap:'8px'}}><SettingsIcon size={18} /> Task Categories</div></div>
                     <div style={{ display:'flex', gap:'8px', marginBottom:'16px' }}>
                         <input type="text" className="form-control" value={newCat} onChange={e=>setNewCat(e.target.value)} placeholder="New Category (e.g. Design)" />
                         <button className="btn btn-primary" onClick={() => {
                             if(newCat) { saveConfig('taskCategories', [...configs.taskCategories, newCat]); setNewCat(''); }
                         }}>Add</button>
                     </div>
                     <ul style={{ listStyle: 'none', padding: 0 }}>
                        {configs.taskCategories?.map(cat => (
                            <li key={cat} style={{ background: 'var(--bg-app)', padding: '8px 12px', marginBottom: '8px', borderRadius: '8px', display:'flex', justifyContent:'space-between' }}>
                                {cat}
                                <button className="btn" style={{ background:'transparent', color:'var(--accent-red)', padding:0, fontSize: '0.8rem' }} onClick={() => saveConfig('taskCategories', configs.taskCategories.filter(c=>c!==cat))}>Remove</button>
                            </li>
                        ))}
                     </ul>
                </div>
                
                <div className="card">
                     <div className="section-title"><div style={{display:'flex', gap:'8px'}}><SettingsIcon size={18} /> Task Priorities</div></div>
                     <div style={{ display:'flex', gap:'8px', marginBottom:'16px' }}>
                         <input type="text" className="form-control" value={newPri} onChange={e=>setNewPri(e.target.value)} placeholder="New Priority (e.g. Critical)" />
                         <button className="btn btn-primary" onClick={() => {
                             if(newPri) { saveConfig('priorities', [...configs.priorities, newPri]); setNewPri(''); }
                         }}>Add</button>
                     </div>
                     <ul style={{ listStyle: 'none', padding: 0 }}>
                        {configs.priorities?.map(pri => (
                            <li key={pri} style={{ background: 'var(--bg-app)', padding: '8px 12px', marginBottom: '8px', borderRadius: '8px', display:'flex', justifyContent:'space-between' }}>
                                {pri}
                                <button className="btn" style={{ background:'transparent', color:'var(--accent-red)', padding:0, fontSize: '0.8rem' }} onClick={() => saveConfig('priorities', configs.priorities.filter(p=>p!==pri))}>Remove</button>
                            </li>
                        ))}
                     </ul>
                </div>
            </div>
            
            <div className="card" style={{ marginTop: '24px' }}>
                 <div className="section-title"><div style={{display:'flex', gap:'8px'}}><AlertCircle size={18} color="var(--accent-red)" /> Security - Password Resets</div></div>
                 <div className="table-container" style={{ marginTop: 0 }}>
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map(req => (
                                <tr key={req._id}>
                                    <td><strong>{req.employee?.firstName} {req.employee?.lastName}</strong></td>
                                    <td>{req.employee?.email}</td>
                                    <td>
                                        <div style={{display:'flex', gap:'8px'}}>
                                            <button onClick={() => handleRequest(req._id, 'Approved')} className="btn btn-primary" style={{padding:'4px 8px', fontSize:'0.8rem'}}>Approve & Reset</button>
                                            <button onClick={() => handleRequest(req._id, 'Rejected')} className="btn" style={{padding:'4px 8px', fontSize:'0.8rem', background:'var(--accent-red)', color:'white'}}>Reject</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {requests.length === 0 && (
                                <tr><td colSpan="3" style={{textAlign: 'center', padding: '20px', color: 'var(--text-muted)'}}>No pending password reset requests.</td></tr>
                            )}
                        </tbody>
                    </table>
                 </div>
            </div>
        </div>
    );
}
