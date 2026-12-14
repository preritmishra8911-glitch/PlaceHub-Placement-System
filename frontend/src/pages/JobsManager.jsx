import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api';
import { useAuth } from '../context/AuthContext';
import JobForm from '../components/JobForm';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { formatDate, daysLeft } from '../utils';

// used by both the admin and company roles
export default function JobsManager() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const base = isAdmin ? '/admin/jobs' : '/company/jobs';

  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    const calls = [api.get('/jobs')];
    if (isAdmin) calls.push(api.get('/companies'));
    const [j, c] = await Promise.all(calls);
    setJobs(j.data);
    if (c) setCompanies(c.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const remove = async (job) => {
    if (!window.confirm(`Delete "${job.title}" and all its applications?`)) return;
    try {
      await api.delete(`/jobs/${job._id}`);
      toast.success('Job deleted');
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const toggleOpen = async (job) => {
    try {
      await api.put(`/jobs/${job._id}`, { isActive: !job.isActive });
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{isAdmin ? 'All jobs' : 'Job postings'}</h1>
          <p>{jobs.length} drive{jobs.length === 1 ? '' : 's'} listed</p>
        </div>
        <button className="btn" onClick={() => setShowForm(true)}>
          <Plus size={15} /> Post job
        </button>
      </div>

      <div className="card">
        {loading ? (
          <Loader />
        ) : jobs.length === 0 ? (
          <EmptyState title="No jobs posted yet" text="Click Post job to create the first drive." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Role</th>
                  {isAdmin && <th>Company</th>}
                  <th>CTC</th>
                  <th>Criteria</th>
                  <th>Deadline</th>
                  <th>Applicants</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => {
                  const expired = daysLeft(job.deadline) < 0;
                  const open = job.isActive && !expired;
                  return (
                    <tr key={job._id}>
                      <td className="cell-title">{job.title}</td>
                      {isAdmin && <td>{job.company?.name}</td>}
                      <td>{job.ctc} LPA</td>
                      <td className="small muted">
                        CGPA {job.minCGPA}+ &middot; {job.maxBacklogs} backlog<br />
                        {job.departments.length ? job.departments.join(', ') : 'All departments'}
                      </td>
                      <td>{formatDate(job.deadline)}</td>
                      <td><Link to={`${base}/${job._id}`}>{job.applicants} view</Link></td>
                      <td>
                        <button className="chip" onClick={() => toggleOpen(job)} title="Click to open or close">
                          <span className={`badge ${open ? 'badge-open' : 'badge-closed'}`}>{open ? 'Open' : 'Closed'}</span>
                        </button>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="icon-btn" onClick={() => setEditing(job)} aria-label="Edit"><Pencil size={15} /></button>
                          <button className="icon-btn" onClick={() => remove(job)} aria-label="Delete"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(showForm || editing) && (
        <JobForm
          job={editing}
          companies={isAdmin ? companies : null}
          onClose={closeForm}
          onSaved={() => { closeForm(); load(); }}
        />
      )}
    </>
  );
}
