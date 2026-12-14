import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage, fileUrl } from '../../api';
import Loader from '../../components/Loader';
import { DEPARTMENTS } from '../../utils';

export default function StudentProfile() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    api.get('/students/me').then((res) => {
      setForm({ ...res.data, skills: (res.data.skills || []).join(', ') });
    });
  }, []);

  if (!form) return <Loader />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/students/me', {
        name: form.name,
        phone: form.phone,
        department: form.department,
        cgpa: form.cgpa,
        backlogs: form.backlogs,
        skills: form.skills,
      });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const uploadResume = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const data = new FormData();
    data.append('resume', file);
    setUploading(true);
    try {
      const res = await api.post('/students/resume', data);
      setForm({ ...form, resume: res.data.resume });
      toast.success('Resume uploaded');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
      fileRef.current.value = '';
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Profile</h1>
          <p>Keep these details accurate, they decide which drives you can apply to.</p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form className="card" onSubmit={save}>
          <div className="form-grid">
            <div className="field">
              <label>Full name</label>
              <input name="name" className="input" value={form.name} onChange={handleChange} />
            </div>
            <div className="field">
              <label>Email</label>
              <input className="input" value={form.email} disabled />
            </div>
            <div className="field">
              <label>Roll number</label>
              <input className="input" value={form.rollNo} disabled />
            </div>
            <div className="field">
              <label>Phone</label>
              <input name="phone" className="input" value={form.phone || ''} onChange={handleChange} />
            </div>
            <div className="field">
              <label>Department</label>
              <select name="department" className="input" value={form.department} onChange={handleChange}>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="field">
              <label>CGPA</label>
              <input name="cgpa" type="number" step="0.01" min="0" max="10" className="input" value={form.cgpa} onChange={handleChange} />
            </div>
            <div className="field">
              <label>Active backlogs</label>
              <input name="backlogs" type="number" min="0" className="input" value={form.backlogs} onChange={handleChange} />
            </div>
            <div className="field">
              <label>Skills (comma separated)</label>
              <input name="skills" className="input" value={form.skills} onChange={handleChange} />
            </div>
          </div>
          <div className="modal-actions">
            <button className="btn" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
          </div>
        </form>

        <div className="card">
          <div className="card-head">
            <h2>Resume</h2>
            <p>PDF or Word file, up to 2 MB</p>
          </div>
          {form.resume ? (
            <p style={{ marginBottom: 14 }}>
              Current file: <a href={fileUrl(form.resume)} target="_blank" rel="noreferrer">View resume</a>
            </p>
          ) : (
            <p className="muted" style={{ marginBottom: 14 }}>No resume uploaded yet.</p>
          )}
          <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" onChange={uploadResume} hidden />
          <button className="btn btn-outline" onClick={() => fileRef.current.click()} disabled={uploading}>
            {uploading ? 'Uploading...' : form.resume ? 'Replace resume' : 'Upload resume'}
          </button>
        </div>
      </div>
    </>
  );
}
