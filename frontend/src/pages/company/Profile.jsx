import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../api';
import Loader from '../../components/Loader';

export default function CompanyProfile() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/companies/me').then((res) => setForm(res.data));
  }, []);

  if (!form) return <Loader />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/companies/me', form);
      toast.success('Company details saved');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Company profile</h1>
          <p>
            Status:{' '}
            <span className={`badge ${form.approved ? 'badge-open' : 'badge-pending'}`}>
              {form.approved ? 'Approved' : 'Waiting for approval'}
            </span>
          </p>
        </div>
      </div>

      {!form.approved && (
        <div className="info-banner">
          The placement cell has to approve your company before you can post jobs.
        </div>
      )}

      <form className="card" onSubmit={save} style={{ maxWidth: 640 }}>
        <div className="form-grid">
          <div className="field full">
            <label>Company name</label>
            <input name="name" className="input" value={form.name} onChange={handleChange} required />
          </div>
          <div className="field">
            <label>Website</label>
            <input name="website" className="input" value={form.website || ''} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Location</label>
            <input name="location" className="input" value={form.location || ''} onChange={handleChange} />
          </div>
          <div className="field full">
            <label>About the company</label>
            <textarea name="description" className="input" value={form.description || ''} onChange={handleChange} />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
        </div>
      </form>
    </>
  );
}
