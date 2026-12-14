import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage, fileUrl } from '../api';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { STATUSES, formatDate } from '../utils';

export default function Applicants() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);

  const back = user.role === 'admin' ? '/admin/jobs' : '/company';

  const load = () => api.get(`/applications/job/${id}`).then((res) => setData(res.data));
  useEffect(() => { load(); }, [id]);

  const changeStatus = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      toast.success(`Marked as ${status}`);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  if (!data) return <Loader />;

  return (
    <>
      <Link to={back} className="muted small" style={{ display: 'inline-flex', gap: 4, alignItems: 'center', marginBottom: 10 }}>
        <ArrowLeft size={14} /> Back to jobs
      </Link>
      <div className="page-head">
        <div>
          <h1>{data.job.title}</h1>
          <p>{data.applications.length} applicant{data.applications.length === 1 ? '' : 's'} &middot; {data.job.ctc} LPA</p>
        </div>
      </div>

      <div className="card">
        {data.applications.length === 0 ? (
          <EmptyState title="No applications yet" text="Students who apply will be listed here." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll no</th>
                  <th>Dept</th>
                  <th>CGPA</th>
                  <th>Backlogs</th>
                  <th>Resume</th>
                  <th>Applied</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.applications.map((a) => (
                  <tr key={a._id}>
                    <td>
                      <div className="cell-title">{a.student.user.name}</div>
                      <div className="muted small">{a.student.user.email}</div>
                    </td>
                    <td>{a.student.rollNo}</td>
                    <td>{a.student.department}</td>
                    <td>{a.student.cgpa}</td>
                    <td>{a.student.backlogs}</td>
                    <td>
                      {a.student.resume ? (
                        <a href={fileUrl(a.student.resume)} target="_blank" rel="noreferrer">Open</a>
                      ) : '-'}
                    </td>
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
