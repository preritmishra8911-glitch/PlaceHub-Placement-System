import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage, fileUrl } from '../../api';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { DEPARTMENTS, downloadCSV } from '../../utils';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', department: '', placed: '' });

  useEffect(() => {
    const timer = setTimeout(() => {
      api.get('/students', { params: filters })
        .then((res) => setStudents(res.data))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [filters]);

  const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const remove = async (s) => {
    if (!window.confirm(`Remove ${s.user.name} and all their applications?`)) return;
    try {
      await api.delete(`/students/${s._id}`);
      setStudents(students.filter((x) => x._id !== s._id));
      toast.success('Student removed');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const exportList = () =>
    downloadCSV('students.csv', students.map((s) => ({
      Name: s.user.name, Email: s.user.email, RollNo: s.rollNo, Department: s.department,
      CGPA: s.cgpa, Backlogs: s.backlogs, Placed: s.placed ? 'Yes' : 'No', Company: s.placedAt?.name || '',
    })));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Students</h1>
          <p>{students.length} record{students.length === 1 ? '' : 's'}</p>
        </div>
        <button className="btn btn-outline" onClick={exportList}>Export CSV</button>
      </div>

      <div className="toolbar">
        <input name="search" className="input" placeholder="Search by name or roll no" value={filters.search} onChange={handleChange} />
        <select name="department" className="input" value={filters.department} onChange={handleChange}>
          <option value="">All departments</option>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select name="placed" className="input" value={filters.placed} onChange={handleChange}>
          <option value="">Placed and unplaced</option>
          <option value="true">Placed</option>
          <option value="false">Not placed</option>
        </select>
      </div>

      <div className="card">
        {loading ? (
          <Loader />
        ) : students.length === 0 ? (
          <EmptyState title="No students match these filters" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th><th>Roll no</th><th>Dept</th><th>CGPA</th><th>Backlogs</th>
                  <th>Resume</th><th>Placement</th><th />
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <div className="cell-title">{s.user.name}</div>
                      <div className="muted small">{s.user.email}</div>
                    </td>
                    <td>{s.rollNo}</td>
                    <td>{s.department}</td>
                    <td>{s.cgpa}</td>
                    <td>{s.backlogs}</td>
                    <td>{s.resume ? <a href={fileUrl(s.resume)} target="_blank" rel="noreferrer">Open</a> : '-'}</td>
                    <td>
                      {s.placed ? (
                        <span className="badge badge-selected">{s.placedAt?.name || 'Placed'}</span>
                      ) : (
                        <span className="badge badge-closed">Not placed</span>
                      )}
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-btn" onClick={() => remove(s)} aria-label="Remove student"><Trash2 size={15} /></button>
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
