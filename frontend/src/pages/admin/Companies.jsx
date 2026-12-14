import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../api';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function AdminCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => api.get('/companies').then((res) => setCompanies(res.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const toggle = async (c) => {
    try {
      await api.patch(`/companies/${c._id}/approve`);
      toast.success(c.approved ? 'Approval revoked' : 'Company approved');
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete ${c.name}? Its jobs and applications will be removed too.`)) return;
    try {
      await api.delete(`/companies/${c._id}`);
      toast.success('Company deleted');
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Companies</h1>
          <p>Approve recruiters before they can post drives.</p>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <Loader />
        ) : companies.length === 0 ? (
          <EmptyState title="No companies registered" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Company</th><th>Contact</th><th>Location</th><th>Jobs</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {companies.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <div className="cell-title">{c.name}</div>
                      {c.website && <a className="small" href={c.website} target="_blank" rel="noreferrer">{c.website.replace(/^https?:\/\//, '')}</a>}
                    </td>
                    <td className="muted">{c.user?.email}</td>
                    <td>{c.location || '-'}</td>
                    <td>{c.jobCount}</td>
                    <td>
                      <span className={`badge ${c.approved ? 'badge-open' : 'badge-pending'}`}>
                        {c.approved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className={`btn btn-sm ${c.approved ? 'btn-outline' : ''}`} onClick={() => toggle(c)}>
                          {c.approved ? 'Revoke' : 'Approve'}
                        </button>
                        <button className="icon-btn" onClick={() => remove(c)} aria-label="Delete company"><Trash2 size={15} /></button>
                      </div>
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
