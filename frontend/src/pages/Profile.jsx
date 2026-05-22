import { useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Header from '../components/Header';
import { User, Save } from 'lucide-react';

export default function Profile() {
    const { user, setUser } = useContext(AuthContext);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [profilePicture, setProfilePicture] = useState(null);
    const [preview, setPreview] = useState(user?.profilePicture || '');
    const [msg, setMsg] = useState('');

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            if (newPassword) {
                if(!oldPassword) return setMsg('Old password is required.');
                formData.append('newPassword', newPassword);
                formData.append('oldPassword', oldPassword);
            }
            if (profilePicture) {
                formData.append('profilePicture', profilePicture);
            }
            
            const res = await axios.put('http://127.0.0.1:5050/api/auth/profile', formData, {
                 headers: { 'Content-Type': 'multipart/form-data' }
            });
            setUser(res.data);
            localStorage.setItem('user', JSON.stringify(res.data));
            setMsg('Profile updated successfully!');
            setOldPassword('');
            setNewPassword('');
        } catch(err) {
            setMsg(err.response?.data?.message || 'Failed to update profile.');
        }
    };

    return (
        <div className="animate-up">
            <Header title="Account Settings" subtitle="Manage your personal profile and security." />
            
            <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <div className="section-title"><div style={{display:'flex', gap:'8px'}}><User size={18} /> Update Profile</div></div>
                {msg && <div style={{ marginBottom: '16px', color: msg.includes('success') ? 'var(--accent-green)' : 'var(--accent-red)' }}>{msg}</div>}
                
                <form onSubmit={handleSave}>
                    <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                        {preview ? (
                            <img src={preview} alt="Avatar" style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover' }} />
                        ) : (
                            <div style={{ width: 64, height: 64, borderRadius: 8, background: 'var(--bg-app)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
                        )}
                        <div style={{ flex: 1 }}>
                            <label className="form-label">Upload Profile Image</label>
                            <input type="file" accept="image/*" className="form-control" onChange={e => {
                                 if(e.target.files[0]) {
                                      setProfilePicture(e.target.files[0]);
                                      setPreview(URL.createObjectURL(e.target.files[0]));
                                 }
                            }} />
                        </div>
                    </div>
                    
                    <div className="section-title" style={{ marginTop: '32px' }}><div style={{display:'flex', gap:'8px'}}><User size={18} /> Update Security</div></div>
                    
                    <div className="grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
                        <div className="form-group">
                            <label className="form-label">Old Password</label>
                            <input type="password" className="form-control" placeholder="Required if changing" value={oldPassword} onChange={e=>setOldPassword(e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">New Password</label>
                            <input type="password" className="form-control" placeholder="Leave blank to keep current password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} />
                        </div>
                    </div>
                    
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }}><Save size={18} /> Save Changes</button>
                </form>
            </div>
        </div>
    );
}
