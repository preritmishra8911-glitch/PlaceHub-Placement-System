import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../api';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { STATUSES, formatDate } from '../../utils';

export default function AdminApplications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');

  const load = () => api.get('/applications').then((res) => setApps(res.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const changeStatus = async (id, value) => {
    try {
      await api.patch(`/applications/${id}/status`, { status: value });
      toast.success(`Marked as ${value}`);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const visible = status ? apps.filter((a) => a.status === status) : apps;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Applications</h1>
          <p>{visible.length} of {apps.length} shown</p>
        </div>
      </div>

      <div className="toolbar">
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? (
          <Loader />
        ) : visible.length === 0 ? (
          <EmptyState title="No applications found" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Student</th><th>Dept</th><th>Role</th><th>Company</th><th>Applied</th><th>Status</th></tr>
              </thead>
              <tbody>
                {visible.map((a) => (
                  <tr key={a._id}>
                    <td>
                      <div className="cell-title">{a.student.user.name}</div>
                      <div className="muted small">{a.student.rollNo}</div>
                    </td>
                    <td>{a.student.department}</td>
                    <td>{a.job.title}</td>
                    <td>{a.job.company.name}</td>
                    <td>{formatDate(a.createdAt)}</td>
                    <td>
                      <select className="input" style={{ width: 130, padding: '5px 8px' }} value={a.status} onChange={(e) => changeStatus(a._id, e.target.value)}>
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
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
