import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Header from '../components/Header';
import { Plus, CheckCircle } from 'lucide-react';

export default function Tasks() {
    const { user } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [projects, setProjects] = useState([]);
    const [categories, setCategories] = useState(['General']);
    const [priorities, setPriorities] = useState(['Normal']);
    const [newTask, setNewTask] = useState({ title: '', project: '', category: 'General', priority: 'Normal', assignedTo: '' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const taskRes = await axios.get('http://127.0.0.1:5050/api/tasks');
            setTasks(taskRes.data);

            if (user?.role === 'Admin' || user?.role === 'Manager') {
                const empRes = await axios.get('http://127.0.0.1:5050/api/employees');
                setEmployees(empRes.data);
                
                const projRes = await axios.get('http://127.0.0.1:5050/api/projects');
                if (projRes.data.length === 0) {
                     const defaultProj = await axios.post('http://127.0.0.1:5050/api/projects', { title: 'General Operations' });
                     setProjects([defaultProj.data]);
                     setNewTask((prev) => ({ ...prev, project: defaultProj.data._id }));
                } else {
                     setProjects(projRes.data);
                     setNewTask((prev) => ({ ...prev, project: projRes.data[0]._id }));
                }
                
                const confRes = await axios.get('http://127.0.0.1:5050/api/settings');
                if (confRes.data.taskCategories?.length) {
                     setCategories(confRes.data.taskCategories);
                     setNewTask((prev) => ({ ...prev, category: confRes.data.taskCategories[0] }));
                }
                if (confRes.data.priorities?.length) {
                     setPriorities(confRes.data.priorities);
                     setNewTask((prev) => ({ ...prev, priority: confRes.data.priorities[0] }));
                }
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleAssign = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://127.0.0.1:5050/api/tasks', newTask);
            setNewTask({ ...newTask, title: '' });
            fetchData();
        } catch (err) {
            alert('Failed to assign task');
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await axios.put(`http://127.0.0.1:5050/api/tasks/${id}`, { status });
            fetchData();
        } catch (err) {
            alert('Status update failed');
        }
    };

    return (
        <div className="animate-up">
            <Header title="Task Management" subtitle={user?.role === 'Employee' ? 'Review and manage your assigned tasks.' : 'Assign tasks to your team.'} />
            
            {(user?.role === 'Admin' || user?.role === 'Manager') && (
                <div className="card" style={{ marginBottom: '24px' }}>
                    <div className="section-title">Assign New Task</div>
                    <form onSubmit={handleAssign} style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                        <div style={{ flex: '1 1 300px' }}>
                            <label className="form-label">Task Title</label>
                            <input type="text" className="form-control" required value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} />
                        </div>
                        <div style={{ flex: '1 1 200px' }}>
                            <label className="form-label">Project</label>
                            <select className="form-control form-select" required value={newTask.project} onChange={e => setNewTask({...newTask, project: e.target.value})}>
                                {projects.map(p => <option key={p._id} value={p._id}>{p.title}</option>)}
                            </select>
                        </div>
                        <div style={{ flex: '1 1 200px' }}>
                            <label className="form-label">Assign To</label>
                            <select className="form-control form-select" required value={newTask.assignedTo} onChange={e => setNewTask({...newTask, assignedTo: e.target.value})}>
                                <option value="">Select Employee...</option>
                                {employees.map(emp => <option key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName}</option>)}
                            </select>
                        </div>
                        <div style={{ flex: '1 1 150px' }}>
                            <label className="form-label">Category</label>
                            <select className="form-control form-select" required value={newTask.category} onChange={e => setNewTask({...newTask, category: e.target.value})}>
                                {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div style={{ flex: '1 1 150px' }}>
                            <label className="form-label">Priority</label>
                            <select className="form-control form-select" required value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value})}>
                                {priorities.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ height: '46px' }}><Plus size={18} /> Assign</button>
                    </form>
                </div>
            )}

            <div className="card">
                <div className="section-title">Task List</div>
                <div className="table-container" style={{ marginTop: 0 }}>
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Task Title</th>
                                <th>Project</th>
                                <th>Category / Priority</th>
                                {(user?.role === 'Admin' || user?.role === 'Manager') && <th>Assigned To</th>}
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasks.map(task => (
                                <tr key={task._id}>
                                    <td><strong>{task.title}</strong></td>
                                    <td>{task.project?.title || 'Unknown'}</td>
                                    <td><span style={{color:'var(--text-muted)'}}>{task.category}</span><br/><span style={{fontSize:'0.75rem',color:task.priority==='Critical'||task.priority==='Urgent'?'var(--accent-red)':'var(--accent-blue)'}}>{task.priority}</span></td>
                                    {(user?.role === 'Admin' || user?.role === 'Manager') && (
                                        <td>{task.assignedTo ? `${task.assignedTo.firstName} ${task.assignedTo.lastName}` : 'Unassigned'}</td>
                                    )}
                                    <td>
                                        <span className={`status-badge status-${task.status?.toLowerCase() || 'assigned'}`} style={{
                                            background: task.status === 'Done' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                            color: task.status === 'Done' ? 'var(--accent-green)' : 'var(--accent-yellow)'
                                        }}>
                                            {task.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            {task.status === 'Assigned' && user?.role === 'Employee' && (
                                                <button onClick={() => updateStatus(task._id, 'Accepted')} className="btn btn-primary" style={{ padding: '6px 12px' }}>Accept</button>
                                            )}
                                            {task.status === 'Accepted' && user?.role === 'Employee' && (
                                                <button onClick={() => updateStatus(task._id, 'InProgress')} className="btn" style={{ padding: '6px 12px', background: 'var(--accent-blue)', color: 'white' }}>Start Working</button>
                                            )}
                                            {task.status === 'InProgress' && user?.role === 'Employee' && (
                                                <button onClick={() => updateStatus(task._id, 'Done')} className="btn" style={{ padding: '6px 12px', background: 'var(--accent-green)', color: 'white' }}><CheckCircle size={14}/> Mark Done</button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {tasks.length === 0 && (
                                <tr><td colSpan="5" style={{textAlign: 'center', padding: '32px', color: 'var(--text-muted)'}}>No tasks found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
