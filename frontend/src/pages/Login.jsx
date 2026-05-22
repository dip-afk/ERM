import { useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { LayoutGrid } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isResetting, setIsResetting] = useState(false);
    const [resetMsg, setResetMsg] = useState('');
    const { login } = useContext(AuthContext);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(email, password);
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    const handleResetSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://127.0.0.1:5050/api/auth/reset-request', { email });
            setResetMsg('Reset request submitted. Your Admin will review it shortly.');
            setError('');
        } catch(err) {
            setError(err.response?.data?.message || 'Error sending request');
            setResetMsg('');
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', width: '100vw', flexDirection: 'column', gap: '24px' }}>
            {/* Branding */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <div className="sidebar-logo-icon">
                    <LayoutGrid size={22} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                    <span style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '0.5px', color: 'var(--text-primary)' }}>Tedinfo Tech</span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 400, letterSpacing: '2px', textTransform: 'uppercase' }}>Employee Portal</span>
                </div>
            </div>

            <div className="glass-panel" style={{ width: '440px', padding: '40px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '6px', fontSize: '1.5rem' }}>
                    {isResetting ? 'Forgot Password?' : 'Welcome Back'}
                </h2>
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '28px' }}>
                    {isResetting ? 'Enter your email and an Admin will reset your access.' : 'Sign in to your account to continue.'}
                </p>

                {error && <div style={{ color: 'var(--accent-red)', marginBottom: '16px', background: 'rgba(239,68,68,0.1)', padding: '12px', borderRadius: '8px', fontSize: '0.9rem' }}>{error}</div>}
                {resetMsg && <div style={{ color: 'var(--accent-green)', marginBottom: '16px', background: 'rgba(16,185,129,0.1)', padding: '12px', borderRadius: '8px', fontSize: '0.9rem' }}>{resetMsg}</div>}

                {isResetting ? (
                    <form onSubmit={handleResetSubmit}>
                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <input type="email" className="form-control" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@tedinfo.tech" />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '46px', marginTop: '8px' }}>Request Password Reset</button>
                        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.85rem' }}>
                            <a href="#" style={{ color: 'var(--text-muted)' }} onClick={e => { e.preventDefault(); setIsResetting(false); setError(''); setResetMsg(''); }}>← Back to Login</a>
                        </p>
                    </form>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <input type="email" className="form-control" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@tedinfo.tech" />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <input type="password" className="form-control" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
                            <div style={{ textAlign: 'right', marginTop: '8px' }}>
                                <a href="#" style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }} onClick={e => { e.preventDefault(); setIsResetting(true); setError(''); }}>Forgot Password?</a>
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '46px', marginTop: '8px' }}>Sign In</button>
                    </form>
                )}
            </div>
        </div>
    );
}
