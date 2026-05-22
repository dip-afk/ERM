import { useState, useEffect, useRef, useContext } from 'react';
import axios from 'axios';
import { Search, Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

export default function Header({ title, subtitle }) {
    const { user } = useContext(AuthContext);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const panelRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchNotifications();
        // Poll every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:5050/api/notifications');
            setNotifications(res.data.notifications);
            setUnreadCount(res.data.unreadCount);
        } catch (err) { /* silent fail */ }
    };

    const handleOpen = async () => {
        setOpen(o => !o);
        if (!open) {
            setLoading(true);
            await fetchNotifications();
            setLoading(false);
        }
    };

    const markAllRead = async () => {
        await axios.put('http://127.0.0.1:5050/api/notifications/read-all');
        setUnreadCount(0);
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const handleClick = async (notif) => {
        await axios.put(`http://127.0.0.1:5050/api/notifications/${notif._id}/read`);
        setNotifications(prev => prev.map(n => n._id === notif._id ? { ...n, read: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
        setOpen(false);
        if (notif.link) navigate(notif.link);
    };

    const timeAgo = (date) => {
        const diff = Math.floor((Date.now() - new Date(date)) / 1000);
        if (diff < 60) return `${diff}s ago`;
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return `${Math.floor(diff / 86400)}d ago`;
    };

    const typeColor = { task: 'var(--accent-blue)', leave: 'var(--accent-green)', general: 'var(--text-muted)' };

    return (
        <header className="topbar">
            <div className="topbar-left">
                <h1>{title}</h1>
                <p>{subtitle}</p>
            </div>
            <div className="topbar-right">
                <div className="search-box">
                    <Search size={16} color="var(--text-muted)" />
                    <input type="text" placeholder="Search data..." />
                </div>

                <div ref={panelRef} style={{ position: 'relative' }}>
                    <button className="notification-btn" onClick={handleOpen} style={{ position: 'relative' }}>
                        <Bell size={18} />
                        {unreadCount > 0 && (
                            <span style={{
                                position: 'absolute', top: 2, right: 2,
                                background: 'var(--accent-red, #ef4444)', color: 'white',
                                borderRadius: '50%', width: 16, height: 16,
                                fontSize: '0.6rem', fontWeight: 700,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                lineHeight: 1
                            }}>
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {open && (
                        <div style={{
                            position: 'absolute', right: 0, top: 'calc(100% + 12px)', width: 360,
                            background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                            borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
                            zIndex: 1000, overflow: 'hidden'
                        }}>
                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-color)' }}>
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>Notifications</div>
                                    {unreadCount > 0 && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{unreadCount} unread</div>}
                                </div>
                                {unreadCount > 0 && (
                                    <button onClick={markAllRead} style={{ background: 'transparent', border: 'none', color: 'var(--accent-blue)', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <CheckCheck size={14} /> Mark all read
                                    </button>
                                )}
                            </div>

                            {/* Body */}
                            <div style={{ maxHeight: 380, overflowY: 'auto' }}>
                                {loading ? (
                                    // Skeleton
                                    [1,2,3].map(i => (
                                        <div key={i} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)' }}>
                                            <div className="skeleton skeleton-text" style={{ width: '70%', marginBottom: 6 }}></div>
                                            <div className="skeleton skeleton-text" style={{ width: '30%', height: 10 }}></div>
                                        </div>
                                    ))
                                ) : notifications.length === 0 ? (
                                    <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <Bell size={32} style={{ opacity: 0.3, marginBottom: 8 }} />
                                        <div>No notifications yet</div>
                                    </div>
                                ) : (
                                    notifications.map(n => (
                                        <div key={n._id} onClick={() => handleClick(n)} style={{
                                            padding: '14px 20px', borderBottom: '1px solid var(--border-color)',
                                            cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'flex-start',
                                            background: n.read ? 'transparent' : 'rgba(59,130,246,0.06)',
                                            transition: 'background 0.2s'
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                                        onMouseLeave={e => e.currentTarget.style.background = n.read ? 'transparent' : 'rgba(59,130,246,0.06)'}
                                        >
                                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: n.read ? 'transparent' : typeColor[n.type] || 'var(--accent-blue)', marginTop: 6, flexShrink: 0 }}></div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontSize: '0.85rem', color: n.read ? 'var(--text-muted)' : 'var(--text-primary)', lineHeight: 1.4 }}>{n.message}</div>
                                                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>{timeAgo(n.createdAt)}</div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
