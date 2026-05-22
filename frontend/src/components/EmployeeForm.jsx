import { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Save, ArrowLeft } from 'lucide-react';
import AuthContext from '../context/AuthContext';

const API_URL = 'http://127.0.0.1:5050/api/employees';

export default function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const isAdminOrManager = user?.role === 'Admin' || user?.role === 'Manager';
  const isEdit = Boolean(id);

  // Block employees from accessing this page at all
  if (!isAdminOrManager) {
    return (
      <div className="animate-up" style={{ maxWidth: '800px', margin: '0 auto', padding: '60px 0', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔒</div>
        <h2 style={{ marginBottom: '8px' }}>Access Restricted</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Only Admins and Managers can add or edit employees.</p>
        <Link to="/employees" className="btn btn-primary">← Back to Directory</Link>
      </div>
    );
  }

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    department: '',
    designation: '',
    salary: '',
    dateOfJoining: new Date().toISOString().split('T')[0],
    status: 'Active'
  });
  
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEdit) {
      fetchEmployee();
    }
  }, [id]);

  const fetchEmployee = async () => {
    try {
      const res = await axios.get(`${API_URL}/${id}`);
      const data = res.data;
      if (data.dateOfJoining) data.dateOfJoining = data.dateOfJoining.split('T')[0];
      setFormData(data);
    } catch (err) {
      console.error(err);
      setError('Failed to load employee data.');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (isEdit) {
        await axios.put(`${API_URL}/${id}`, formData);
      } else {
        await axios.post(API_URL, formData);
      }
      navigate('/employees');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div className="animate-up" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1>{isEdit ? 'Edit Employee' : 'Add New Employee'}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Fill in the details below to update the directory.</p>
        </div>
        <Link to="/employees" className="btn btn-secondary">
          <ArrowLeft size={18} /> Back
        </Link>
      </div>

      <div className="glass-panel">
        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '12px', borderRadius: '8px', marginBottom: '20px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input type="text" name="firstName" className="form-control" value={formData.firstName} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input type="text" name="lastName" className="form-control" value={formData.lastName} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} required />
            </div>
             <div className="form-group">
              <label className="form-label">Date of Joining</label>
              <input type="date" name="dateOfJoining" className="form-control" value={formData.dateOfJoining} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <input type="text" name="department" className="form-control" value={formData.department} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Designation</label>
              <input type="text" name="designation" className="form-control" value={formData.designation} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Salary</label>
              <input type="number" name="salary" className="form-control" value={formData.salary} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select name="status" className="form-control form-select" value={formData.status} onChange={handleChange}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          
          <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Link to="/employees" className="btn btn-secondary">Cancel</Link>
            <button type="submit" className="btn btn-primary">
              <Save size={18} /> {isEdit ? 'Save Changes' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
