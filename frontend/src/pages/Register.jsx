import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth, homePath } from '../context/AuthContext';
import { errorMessage } from '../api';
import { DEPARTMENTS } from '../utils';

const empty = {
  name: '', email: '', password: '',
  rollNo: '', department: 'CSE', cgpa: '', backlogs: 0, phone: '',
  companyName: '', website: '', location: '',
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await register({ ...form, role });
      toast.success(role === 'company' ? 'Registered. Admin approval is pending.' : 'Account created');
      navigate(homePath(user.role));
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-side">
        <div className="brand"><span className="brand-mark"><GraduationCap size={18} /></span>PlaceHub</div>
        <div>
          <h2>Register once, track every opportunity.</h2>
          <p>Companies are reviewed by the placement cell before they can post drives.</p>
        </div>
        <span className="small" style={{ opacity: 0.7 }}>Training &amp; Placement Cell</span>
      </div>

      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={handleSubmit} style={{ maxWidth: 460 }}>
          <h1>Create account</h1>
          <p className="muted">Choose how you will use PlaceHub.</p>

          <div className="role-switch">
            <button type="button" className={role === 'student' ? 'on' : ''} onClick={() => setRole('student')}>Student</button>
            <button type="button" className={role === 'company' ? 'on' : ''} onClick={() => setRole('company')}>Company</button>
          </div>

          <div className="form-grid">
            <div className="field">
              <label>{role === 'student' ? 'Full name' : 'Contact person'}</label>
              <input name="name" className="input" value={form.name} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Email</label>
              <input name="email" type="email" className="input" value={form.email} onChange={handleChange} required />
            </div>
            <div className="field full">
              <label>Password</label>
              <input name="password" type="password" minLength={6} className="input" value={form.password} onChange={handleChange} required />
            </div>

            {role === 'student' ? (
              <>
                <div className="field">
                  <label>Roll number</label>
                  <input name="rollNo" className="input" value={form.rollNo} onChange={handleChange} required />
                </div>
                <div className="field">
                  <label>Department</label>
                  <select name="department" className="input" value={form.department} onChange={handleChange}>
                    {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>CGPA</label>
                  <input name="cgpa" type="number" step="0.01" min="0" max="10" className="input" value={form.cgpa} onChange={handleChange} required />
                </div>
                <div className="field">
                  <label>Active backlogs</label>
                  <input name="backlogs" type="number" min="0" className="input" value={form.backlogs} onChange={handleChange} />
                </div>
              </>
            ) : (
              <>
                <div className="field full">
                  <label>Company name</label>
                  <input name="companyName" className="input" value={form.companyName} onChange={handleChange} required />
                </div>
                <div className="field">
                  <label>Website</label>
                  <input name="website" className="input" value={form.website} onChange={handleChange} />
                </div>
                <div className="field">
                  <label>Location</label>
                  <input name="location" className="input" value={form.location} onChange={handleChange} />
                </div>
              </>
            )}
          </div>

          <button className="btn btn-block" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
          <p className="muted" style={{ marginTop: 16, textAlign: 'center' }}>
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
