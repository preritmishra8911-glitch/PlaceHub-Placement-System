import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth, homePath } from '../context/AuthContext';
import { errorMessage } from '../api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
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
          <h2>One place for every campus drive, application and offer.</h2>
          <p>Students apply, companies shortlist, and the placement cell tracks it all.</p>
        </div>
        <span className="small" style={{ opacity: 0.7 }}>Training &amp; Placement Cell</span>
      </div>

      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h1>Sign in</h1>
          <p className="muted">Use the email you registered with.</p>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className="input" value={form.email} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" className="input" value={form.password} onChange={handleChange} required />
          </div>

          <button className="btn btn-block" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
          <p className="muted" style={{ marginTop: 16, textAlign: 'center' }}>
            New here? <Link to="/register">Create an account</Link>
          </p>

          <div className="demo-box">
            Demo logins after running the seed script:<br />
            Admin: <code>admin@placement.com</code> / <code>admin123</code><br />
            Company: <code>hr@tcs.com</code> / <code>password123</code><br />
            Student: <code>aarav.sharma0@college.edu</code> / <code>password123</code>
          </div>
        </form>
      </div>
    </div>
  );
}
