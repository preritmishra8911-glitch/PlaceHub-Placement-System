import { useEffect, useState } from 'react';
import { MapPin, IndianRupee, CalendarDays, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../api';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { formatDate, daysLeft } from '../../utils';

export default function StudentJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('eligible');
  const [applyingId, setApplyingId] = useState(null);

  const load = () =>
    api.get('/jobs').then((res) => setJobs(res.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const apply = async (job) => {
    setApplyingId(job._id);
    try {
      await api.post(`/jobs/${job._id}/apply`);
      toast.success(`Applied to ${job.company.name}`);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setApplyingId(null);
    }
  };

  const visible = jobs.filter((j) => {
    if (filter === 'eligible') return j.eligibility.eligible || j.applied;
    if (filter === 'applied') return j.applied;
    return true;
  });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Job openings</h1>
          <p>Eligibility is checked against your CGPA, backlogs and department.</p>
        </div>
        <div className="tabs">
          {[['eligible', 'Eligible'], ['all', 'All drives'], ['applied', 'Applied']].map(([key, label]) => (
            <button key={key} className={`tab ${filter === key ? 'active' : ''}`} onClick={() => setFilter(key)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : visible.length === 0 ? (
        <div className="card"><EmptyState title="No drives to show" text="Try the All drives tab to see what you are missing out on." /></div>
      ) : (
        <div className="job-grid">
          {visible.map((job) => {
            const left = daysLeft(job.deadline);
            return (
              <div key={job._id} className="card job-card">
                <div className="list-row" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <h3>{job.title}</h3>
                    <div className="muted">{job.company.name}</div>
                  </div>
                  <span className="cell-title" style={{ color: 'var(--green)' }}>{job.ctc} LPA</span>
                </div>

                <p className="desc">{job.description}</p>

                <div className="meta">
                  <span><MapPin size={12} /> {job.location}</span>
                  <span><Users size={12} /> {job.vacancies} openings</span>
                  <span><CalendarDays size={12} /> {formatDate(job.deadline)} ({left > 0 ? `${left}d left` : 'closed'})</span>
                </div>
                <div className="meta">
                  <span><IndianRupee size={12} /> Min CGPA {job.minCGPA}</span>
                  <span>Backlogs &le; {job.maxBacklogs}</span>
                  <span>{job.departments.length ? job.departments.join(', ') : 'All departments'}</span>
                </div>

                <div className="foot">
                  <div>
                    {!job.eligibility.eligible && !job.applied && (
                      <span className="reason">{job.eligibility.reasons[0]}</span>
                    )}
                  </div>
                  {job.applied ? (
                    <span className="badge badge-applied">Applied</span>
                  ) : (
                    <button
                      className="btn btn-sm"
                      disabled={!job.eligibility.eligible || applyingId === job._id}
                      onClick={() => apply(job)}
                    >
                      {applyingId === job._id ? 'Applying...' : 'Apply now'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
