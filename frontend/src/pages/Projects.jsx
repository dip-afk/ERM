import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Header from '../components/Header';
import { Rocket, Plus } from 'lucide-react';

export default function Projects() {
    const { user } = useContext(AuthContext);
    const [projects, setProjects] = useState([]);
    const [form, setForm] = useState({ title: '', description: '', progress: 0, status: 'Active' });
    
    // Might want categories dynamically
    const [categories, setCategories] = useState(['General Operations']); 

    useEffect(() => {
        fetchProjects();
        fetchConfigs();
    }, []);

    const fetchProjects = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:5050/api/projects');
            setProjects(res.data);
        } catch(err) { console.error('Failed to load projects', err); }
    };

    const fetchConfigs = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:5050/api/settings');
            if(res.data.taskCategories) setCategories(res.data.taskCategories);
        } catch(err) {}
    };

    const submitProject = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://127.0.0.1:5050/api/projects', form);
            setForm({ title: '', description: '', progress: 0, status: 'Active' });
            fetchProjects();
        } catch(err) { alert('Failed to create project'); }
    };

    return (
        <div className="animate-up">
            <Header title="Projects Library" subtitle="High-level project scopes and progression." />
            
            {(user?.role === 'Admin' || user?.role === 'Manager') && (
                <div className="card" style={{ marginBottom: '24px' }}>
                    <div className="section-title"><div style={{display:'flex', gap:'8px'}}><Rocket size={18} /> Create New Project</div></div>
                    <form onSubmit={submitProject} style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                        <div style={{ flex: '2 1 300px' }}>
                            <label className="form-label">Project Title</label>
                            <input type="text" className="form-control" required value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                        </div>
                        <div style={{ flex: '1 1 200px' }}>
                            <label className="form-label">Status</label>
                            <select className="form-control" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                                <option value="Planning">Planning</option>
                                <option value="Active">Active</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ height: '46px' }}><Plus size={18} /> Add Project</button>
                    </form>
                </div>
            )}

            <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                {projects.map((proj, i) => {
                    const colors = ['var(--accent-blue)', 'var(--accent-purple)', 'var(--accent-green)'];
                    const color = colors[i % colors.length];
                    return (
                        <div className="card" key={proj._id} style={{ display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{proj.title}</h3>
                                <span className="status-badge" style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', flexShrink: 0, marginLeft: 8 }}>{proj.status}</span>
                            </div>
                            
                            <div style={{ marginTop: '24px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px', color: 'var(--text-muted)' }}>
                                    <span>Progression</span>
                                    <span>{proj.progress}%</span>
                                </div>
                                <div className="progress-bar-bg">
                                    <div className="progress-bar-fill" style={{ width: `${proj.progress}%`, background: color }}></div>
                                </div>
                            </div>

                            {proj.tasks && proj.tasks.length > 0 && (
                                <div style={{ marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Tasks</div>
                                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        {proj.tasks.map(task => (
                                            <li key={task._id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                                                <span style={{
                                                    width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    background: task.status === 'Done' ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.05)',
                                                    border: `1.5px solid ${task.status === 'Done' ? 'var(--accent-green)' : 'var(--border-color)'}`,
                                                    color: 'var(--accent-green)', fontSize: '10px', fontWeight: 'bold'
                                                }}>
                                                    {task.status === 'Done' ? '✓' : ''}
                                                </span>
                                                <span style={{ color: task.status === 'Done' ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: task.status === 'Done' ? 'line-through' : 'none', flex: 1 }}>
                                                    {task.title}
                                                </span>
                                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                                                    {task.status}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {proj.tasks && proj.tasks.length === 0 && (
                                <div style={{ marginTop: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>No tasks assigned yet.</div>
                            )}
                        </div>
                    )
                })}
            </div>
            {projects.length === 0 && (
                <div style={{textAlign: 'center', padding: '32px', color: 'var(--text-muted)'}}>No active projects.</div>
            )}
        </div>
    );
}
