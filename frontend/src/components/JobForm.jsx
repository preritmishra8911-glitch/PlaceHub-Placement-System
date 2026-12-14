import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api';
import Modal from './Modal';
import { DEPARTMENTS } from '../utils';

const blank = {
  title: '', description: '', location: '', ctc: '', vacancies: 1,
  minCGPA: 6, maxBacklogs: 0, departments: [], deadline: '', company: '',
};

export default function JobForm({ job, companies, onClose, onSaved }) {
  const editing = Boolean(job);
  const [form, setForm] = useState(
    editing ? { ...job, deadline: job.deadline.slice(0, 10), company: job.company?._id || job.company } : blank
  );
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleDept = (d) =>
    setForm({
      ...form,
      departments: form.departments.includes(d)
        ? form.departments.filter((x) => x !== d)
        : [...form.departments, d],
    });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (editing) await api.put(`/jobs/${job._id}`, form);
      else await api.post('/jobs', form);
      toast.success(editing ? 'Job updated' : 'Job posted');
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={editing ? 'Edit job' : 'Post a new job'} onClose={onClose} wide>
      <form onSubmit={submit}>
        <div className="form-grid">
          {companies && !editing && (
            <div className="field full">
              <label>Company</label>
              <select name="company" className="input" value={form.company} onChange={handleChange} required>
                <option value="">Select company</option>
                {companies.filter((c) => c.approved).map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}
          <div className="field">
            <label>Job title</label>
            <input name="title" className="input" value={form.title} onChange={handleChange} required />
          </div>
          <div className="field">
            <label>Location</label>
            <input name="location" className="input" value={form.location} onChange={handleChange} />
          </div>
          <div className="field full">
            <label>Description</label>
            <textarea name="description" className="input" value={form.description} onChange={handleChange} required />
          </div>
          <div className="field">
            <label>CTC (LPA)</label>
            <input name="ctc" type="number" step="0.1" min="0" className="input" value={form.ctc} onChange={handleChange} required />
          </div>
          <div className="field">
            <label>Vacancies</label>
            <input name="vacancies" type="number" min="1" className="input" value={form.vacancies} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Minimum CGPA</label>
            <input name="minCGPA" type="number" step="0.1" min="0" max="10" className="input" value={form.minCGPA} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Max backlogs allowed</label>
            <input name="maxBacklogs" type="number" min="0" className="input" value={form.maxBacklogs} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Last date to apply</label>
            <input name="deadline" type="date" className="input" value={form.deadline} onChange={handleChange} required />
          </div>
          <div className="field full">
            <label>Eligible departments (leave empty for all)</label>
            <div className="chips">
              {DEPARTMENTS.map((d) => (
                <button type="button" key={d} className={`chip ${form.departments.includes(d) ? 'on' : ''}`} onClick={() => toggleDept(d)}>
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Post job'}</button>
        </div>
      </form>
    </Modal>
  );
}
