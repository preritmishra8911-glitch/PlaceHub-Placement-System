import { useEffect, useState } from 'react';
import api from '../../api';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils';

const steps = ['applied', 'shortlisted', 'selected'];

function Tracker({ status }) {
  if (status === 'rejected') return <span className="muted small">Not selected for this drive</span>;
  const idx = steps.indexOf(status);
  return (
    <div style={{ display: 'flex', gap: 4, minWidth: 150 }}>
      {steps.map((s, i) => (
        <div key={s} style={{ flex: 1 }}>
          <div className="progress" style={{ marginTop: 0 }}>
            <div style={{ width: i <= idx ? '100%' : '0%', background: 'var(--primary)' }} />
          </div>
          <div className="small muted capitalize" style={{ marginTop: 3 }}>{s}</div>
        </div>
      ))}
    </div>
  );
}

export default function StudentApplications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/applications/me').then((res) => setApps(res.data)).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>My applications</h1>
          <p>Follow your progress for every drive you applied to.</p>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <Loader />
        ) : apps.length === 0 ? (
          <EmptyState title="No applications yet" text="Your applications will show up here once you apply." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Company</th>
                  <th>CTC</th>
                  <th>Applied on</th>
                  <th>Progress</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {apps.map((a) => (
                  <tr key={a._id}>
                    <td className="cell-title">{a.job.title}</td>
                    <td>{a.job.company.name}</td>
                    <td>{a.job.ctc} LPA</td>
                    <td>{formatDate(a.createdAt)}</td>
                    <td><Tracker status={a.status} /></td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
