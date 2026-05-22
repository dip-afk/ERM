import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Users, UserCheck, UserMinus, Hourglass, Play, Pause, Square } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, PieChart, Pie, Cell, Area, AreaChart, XAxis, YAxis, Tooltip } from 'recharts';
import Header from './Header';
import AuthContext from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [tasks, setTasks] = useState([]);
  
  const COLORS = ['#3b82f6', '#1E293B'];

  useEffect(() => {
     const fetchData = async () => {
         try {
             const res = await axios.get('http://127.0.0.1:5050/api/dashboard/stats');
             setData(res.data);
             
             const taskRes = await axios.get('http://127.0.0.1:5050/api/tasks');
             setTasks(taskRes.data.slice(0, 3)); // show top 3 tasks for tracker
         } catch(err) {
             console.error(err);
         }
     }
     fetchData();
  }, []);

  const updateTaskStatus = async (id, status) => {
      try {
          await axios.put(`http://127.0.0.1:5050/api/tasks/${id}`, { status });
          const taskRes = await axios.get('http://127.0.0.1:5050/api/tasks');
          setTasks(taskRes.data.slice(0, 3));
          
          const res = await axios.get('http://127.0.0.1:5050/api/dashboard/stats');
          setData(res.data);
      } catch (err) {
          console.error(err);
      }
  };

  if (!data) return (
    <div className="animate-up">
      <div style={{ marginBottom: 32 }}>
        <div className="skeleton skeleton-title"></div>
        <div className="skeleton skeleton-text" style={{ width: '40%' }}></div>
      </div>
      <div className="metrics-grid">
         <div className="skeleton skeleton-card"></div>
         <div className="skeleton skeleton-card"></div>
         <div className="skeleton skeleton-card"></div>
         <div className="skeleton skeleton-card"></div>
      </div>
      <div className="middle-grid">
         <div className="skeleton skeleton-chart"></div>
         <div className="skeleton skeleton-chart"></div>
      </div>
    </div>
  );

  return (
    <>
      <Header 
        title="Workspace Overview" 
        subtitle={`Welcome back ${user?.firstName}, here is what's happening today.`} 
      />

      <div className="metrics-grid">
        <div className="card metric-card">
          <div className="metric-header">
            <div className="metric-icon blue"><Users size={20} /></div>
            <div className="metric-badge">+12%</div>
          </div>
          <div className="metric-label">TOTAL EMPLOYEES</div>
          <div className="metric-value">{data.stats.totalEmployees}</div>
        </div>
        
        <div className="card metric-card">
          <div className="metric-header">
            <div className="metric-icon green"><UserCheck size={20} /></div>
          </div>
          <div className="metric-label">ACTIVE WORKERS</div>
          <div className="metric-value">{data.stats.activeWorkers}</div>
        </div>

        <div className="card metric-card">
          <div className="metric-header">
            <div className="metric-icon yellow"><UserMinus size={20} /></div>
          </div>
          <div className="metric-label">ON LEAVE</div>
          <div className="metric-value">{data.stats.onLeave}</div>
        </div>

        <div className="card metric-card">
          <div className="metric-header">
            <div className="metric-icon purple"><Hourglass size={20} /></div>
          </div>
          <div className="metric-label">AVG. PRODUCTIVITY</div>
          <div className="metric-value">{data.stats.avgProductivity}%</div>
        </div>
      </div>

      <div className="middle-grid">
        <div className="card">
          <div className="section-title">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={18} color="var(--accent-blue)" /> Project Progression
            </div>
            <a href="/projects" className="link">View All</a>
          </div>

          {data.projects.map((proj, i) => {
             const colors = ['blue', 'purple', 'green'];
             const c = colors[i % colors.length];
             const pct = proj.progress ?? 0;
             return (
              <div className="project-item" key={proj._id}>
                <div className="project-item-header">
                  <span>{proj.title}</span>
                  <span>{pct}%</span>
                </div>
                <div className="progress-bar-bg">
                  <div className={`progress-bar-fill ${c}`} style={{ width: `${pct}%` }}></div>
                </div>
              </div>
             )
          })}
          {data.projects.length === 0 && (
              <div style={{color: 'var(--text-muted)'}}>No active projects.</div>
          )}
        </div>

        <div className="card">
          <div className="section-title">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Hourglass size={18} color="var(--accent-yellow)" /> Task Tracker
            </div>
            <div className="metric-icon" style={{ padding: '4px', cursor: 'pointer' }}><a href="/tasks" style={{color:'inherit', textDecoration: 'none'}}>+</a></div>
          </div>

          {tasks.map(task => (
             <div className="task-item" key={task._id} style={{ opacity: task.status === 'Done' ? 0.5 : 1 }}>
              <div className="task-item-header">
                <span className="task-title">{task.title}</span>
                <span className={`task-time ${task.status === 'InProgress' ? 'active' : ''}`}>{task.status}</span>
              </div>
              <div className="task-project">{task.project?.title || 'Direct Assignment'}</div>
              <div className="task-actions">
                <div className="task-avatars">
                  {task.assignedTo && <div className="task-avatar ph" style={{borderColor: 'var(--bg-app)', background: 'var(--accent-green)', color: 'white'}}>{task.assignedTo.firstName.charAt(0)}</div>}
                </div>
                <div className="task-controls">
                  {task.status !== 'Done' && task.status !== 'InProgress' && <button onClick={()=>updateTaskStatus(task._id, 'InProgress')} className="control-btn play"><Play size={14} fill="currentColor" /></button>}
                  {task.status === 'InProgress' && <button onClick={()=>updateTaskStatus(task._id, 'Paused')} className="control-btn pause"><Pause size={14} fill="currentColor" /></button>}
                  {task.status !== 'Done' && <button onClick={()=>updateTaskStatus(task._id, 'Done')} className="control-btn stop"><Square size={12} fill="currentColor" /></button>}
                </div>
              </div>
            </div>
          ))}
          {tasks.length === 0 && (
               <div style={{color: 'var(--text-muted)'}}>No tasks tracked.</div>
          )}
        </div>
      </div>

      <div className="bottom-grid">
        <div className="card">
          <div className="section-title">TEAM PRODUCTIVITY</div>
          <div style={{ height: '180px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.productivityData} margin={{ top: 8, right: 4, left: -28, bottom: 0 }}>
                <defs>
                  <linearGradient id="prodGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8, fontSize: '0.8rem' }}
                  cursor={{ stroke: 'var(--border-color)', strokeWidth: 1 }}
                />
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke="var(--accent-blue)"
                  strokeWidth={2}
                  fill="url(#prodGradient)"
                  dot={{ r: 3, fill: 'var(--accent-blue)', strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: 'var(--accent-blue)', strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            {data.productivityData.map(d => <span key={d.name}>{d.name}</span>)}
          </div>
        </div>

        <div className="card">
          <div className="section-title">EFFICIENCY RATIO</div>
          <div style={{ height: '180px', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    {name: 'Done', value: data.efficiencyRatio.done > 0 ? data.efficiencyRatio.done : 0.1},
                    {name: 'Pending', value: data.efficiencyRatio.pending > 0 ? data.efficiencyRatio.pending : 0.1}
                  ]}
                  innerRadius={60}
                  outerRadius={75}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill={COLORS[0]} />
                  <Cell fill={COLORS[1]} />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: '700', color: 'white' }}>{data.efficiencyRatio.percentage}%</div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '12px', fontSize: '0.7rem', color: 'var(--text-main)', fontWeight: '600', textTransform: 'uppercase' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-blue)'}}></span> DONE</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-purple)'}}></span> PENDING</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="section-title">DEADLINES TODAY</div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', paddingBottom: '16px' }}>
            <div className="event-widget">
              <div className="event-date">
                <div className="event-month">OCT</div>
                <div className="event-day">24</div>
              </div>
              <div className="event-details">
                <h4>Client Meeting - Beta Launch</h4>
                <p>02:30 PM • Zoom</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
