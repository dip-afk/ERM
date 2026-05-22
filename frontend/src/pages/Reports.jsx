import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Header from '../components/Header';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';

export default function Reports() {
    const { user } = useContext(AuthContext);
    const [report, setReport] = useState(null);

    useEffect(() => {
        if(user?.role !== 'Employee') fetchReport();
    }, [user]);

    const fetchReport = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:5050/api/reports');
            setReport(res.data);
        } catch(err) { console.error('Failed to load reports', err); }
    };

    if (user?.role === 'Employee') return <div style={{padding:40, color:'var(--accent-red)'}}>Not Authorized. Admin or Manager role required.</div>;
    
    if (!report) return (
        <div className="animate-up">
            <div style={{ marginBottom: 32 }}>
                <div className="skeleton skeleton-title"></div>
                <div className="skeleton skeleton-text" style={{ width: '30%' }}></div>
            </div>
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                <div className="skeleton skeleton-chart" style={{height: 380}}></div>
                <div className="skeleton skeleton-chart" style={{height: 380}}></div>
            </div>
            <div className="skeleton skeleton-chart" style={{height: 250}}></div>
        </div>
    );

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

    return (
        <div className="animate-up">
            <Header title="Analytics & Reports" subtitle="High-level organizational performance." />
            
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                <div className="card">
                    <div className="section-title">Global Task State Dist.</div>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={report.tasksByStatus} innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value" stroke="none">
                                    {report.tasksByStatus.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                </Pie>
                                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card">
                    <div className="section-title">Projects Velocity Index</div>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={report.projectsByStatus}>
                                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                                <Bar dataKey="value" fill="var(--accent-purple)" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="card">
                <div className="section-title">Top 5 Performers (Completed Tasks)</div>
                <div className="table-container" style={{ marginTop: 0 }}>
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Department</th>
                                <th>Completed Tasks</th>
                            </tr>
                        </thead>
                        <tbody>
                            {report.topPerformers.map((emp, i) => (
                                <tr key={i}>
                                    <td><strong>{emp.name}</strong></td>
                                    <td>{emp.department}</td>
                                    <td><span className="metric-badge">{emp.completedTasks}</span></td>
                                </tr>
                            ))}
                            {report.topPerformers.length === 0 && (
                                <tr><td colSpan="3" style={{textAlign:'center', padding:'20px'}}>No completions found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
