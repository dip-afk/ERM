import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Edit2, Trash2, UserPlus, Search } from 'lucide-react';
import AuthContext from '../context/AuthContext';

const API_URL = 'http://127.0.0.1:5050/api/employees';

export default function EmployeeList() {
  const { user } = useContext(AuthContext);
  const isAdminOrManager = user?.role === 'Admin' || user?.role === 'Manager';
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get(API_URL);
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        setEmployees(employees.filter(emp => emp._id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const filteredEmployees = employees.filter(emp => 
    `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
    emp.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-up">
      <div className="page-header">
        <div>
          <h1>Employee Directory</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your team members and their information.</p>
        </div>
        {isAdminOrManager && (
          <Link to="/employees/new" className="btn btn-primary">
            <UserPlus size={18} /> New Employee
          </Link>
        )}
      </div>

      <div className="glass-panel">
        <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Search size={20} color="var(--text-secondary)" />
          <input 
            type="text" 
            placeholder="Search by name or department..." 
            className="form-control" 
            style={{ maxWidth: '300px' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map(emp => (
                <tr key={emp._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ 
                        width: '40px', height: '40px', borderRadius: '50%', 
                        background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
                      }}>
                        {emp.firstName.charAt(0)}{emp.lastName.charAt(0)}
                      </div>
                      <strong>{emp.firstName} {emp.lastName}</strong>
                    </div>
                  </td>
                  <td>{emp.email}</td>
                  <td>{emp.department}</td>
                  <td>{emp.designation}</td>
                  <td>
                    <span className={`status-badge status-${emp.status.toLowerCase()}`}>
                      {emp.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {isAdminOrManager && (
                        <>
                          <Link to={`/employees/edit/${emp._id}`} className="btn btn-secondary" style={{ padding: '6px 12px' }}>
                            <Edit2 size={14} />
                          </Link>
                          <button onClick={() => handleDelete(emp._id)} className="btn btn-danger" style={{ padding: '6px 12px' }}>
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                      {!isAdminOrManager && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>View Only</span>}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr><td colSpan="6" style={{textAlign: 'center', padding: '32px', color: 'var(--text-secondary)'}}>No employees matched your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
