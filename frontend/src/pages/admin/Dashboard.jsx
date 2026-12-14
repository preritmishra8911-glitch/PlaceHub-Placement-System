import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Target, TrendingUp, Building2, Download, Building, FilePlus, ClipboardList, FileDown, Clock, Award, AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import api from '../../api';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import { errorMessage } from '../../api';
import { daysLeft, downloadCSV } from '../../utils';

const STATUS_COLORS = { applied: '#3b82f6', shortlisted: '#f59e0b', selected: '#16a34a', rejected: '#ef4444' };

function AddCompanyModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ companyName: '', email: '', password: '', website: '', location: '' });
  const [busy, setBusy] = useState(false);
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/companies', form);
      toast.success('Company registered');
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Register company" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field"><label>Company name</label>
          <input name="companyName" className="input" value={form.companyName} onChange={handleChange} required /></div>
        <div className="field"><label>Login email</label>
          <input name="email" type="email" className="input" value={form.email} onChange={handleChange} required /></div>
        <div className="field"><label>Temporary password</label>
          <input name="password" type="text" minLength={6} className="input" value={form.password} onChange={handleChange} required /></div>
        <div className="form-grid">
          <div className="field"><label>Website</label>
            <input name="website" className="input" value={form.website} onChange={handleChange} /></div>
          <div className="field"><label>Location</label>
            <input name="location" className="input" value={form.location} onChange={handleChange} /></div>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy}>{busy ? 'Saving...' : 'Register'}</button>
        </div>
      </form>
    </Modal>
  );
}

function Overview({ stats, onAddCompany }) {
  const actions = [
    { label: 'Add company', sub: 'Register a recruiter', icon: Building, color: 'var(--orange)', bg: 'var(--orange-bg)', onClick: onAddCompany },
    { label: 'Post job', sub: 'Create a new drive', icon: FilePlus, color: 'var(--green)', bg: 'var(--green-bg)', to: '/admin/jobs' },
    { label: 'View students', sub: 'Browse all records', icon: Users, color: 'var(--blue)', bg: 'var(--blue-bg)', to: '/admin/students' },
    { label: 'Applications', sub: 'Review and update', icon: ClipboardList, color: 'var(--purple)', bg: 'var(--purple-bg)', to: '/admin/applications' },
    {
      label: 'Export report', sub: 'Department CSV', icon: FileDown, color: 'var(--blue)', bg: 'var(--blue-bg)',
      onClick: () => downloadCSV('department-placement-report.csv', stats.departments),
    },
  ];

  return (
    <div className="stack">
      <div className="grid-4" style={{ marginBottom: 0 }}>
        <StatCard label="TOTAL STUDENTS" value={stats.totalStudents} note={`${stats.departments.length} departments`} icon={Users} tone="blue" />
        <StatCard label="STUDENTS PLACED" value={stats.placedStudents} note={`${stats.totalStudents - stats.placedStudents} still looking`} icon={Target} tone="green" />
        <StatCard label="PLACEMENT RATE" value={`${stats.placementRate}%`} note={`target ${stats.target}%`} icon={TrendingUp} tone="orange" />
        <StatCard label="ACTIVE JOBS" value={stats.activeJobs} note={`${stats.totalCompanies} companies on board`} icon={Building2} tone="purple" />
      </div>

      {stats.pendingCompanies > 0 && (
        <div className="info-banner" style={{ marginBottom: 0 }}>
          {stats.pendingCompanies} company registration{stats.pendingCompanies > 1 ? 's are' : ' is'} waiting for approval.{' '}
          <Link to="/admin/companies">Review now</Link>
        </div>
      )}

      <div className="card">
        <div className="card-head"><h2>Quick actions</h2><p>Common tasks and shortcuts</p></div>
        <div className="quick-actions">
          {actions.map(({ label, sub, icon: Icon, color, bg, to, onClick }) => {
            const inner = (
              <>
                <span className="qa-icon" style={{ background: bg, color }}><Icon size={17} /></span>
                <strong>{label}</strong>
                <span className="small">{sub}</span>
              </>
            );
            return to ? (
              <Link key={label} to={to} className="quick-action">{inner}</Link>
            ) : (
              <button key={label} className="quick-action" onClick={onClick}>{inner}</button>
            );
          })}
        </div>
      </div>

      <div className="grid-3">
        <div className="card">
          <div className="card-head list-row" style={{ justifyContent: 'flex-start', gap: 8 }}>
            <Clock size={16} color="#ef4444" />
            <div><h2>Upcoming deadlines</h2><p>Critical application windows</p></div>
          </div>
          {stats.upcomingDeadlines.length === 0 ? <EmptyState title="No open deadlines" /> :
            stats.upcomingDeadlines.map((j) => {
              const left = daysLeft(j.deadline);
              const urgent = left <= 3;
              return (
                <div key={j._id} className={`list-item ${urgent ? 'red' : 'amber'}`}>
                  <div className="list-row">
                    <div>
                      <div className="cell-title">{j.title}</div>
                      <div className="muted small">{j.company} &middot; {j.applicants} applied</div>
                    </div>
                    <span className="pill" style={{ background: urgent ? 'var(--red-bg)' : 'var(--amber-bg)', color: urgent ? 'var(--red)' : 'var(--amber)' }}>
                      {left}d left
                    </span>
                  </div>
                </div>
              );
            })}
        </div>

        <div className="card">
          <div className="card-head list-row" style={{ justifyContent: 'flex-start', gap: 8 }}>
            <Award size={16} color="#16a34a" />
            <div><h2>Top recruiters</h2><p>Companies with highest placements</p></div>
          </div>
          {stats.topRecruiters.length === 0 ? <EmptyState title="No selections yet" /> :
            stats.topRecruiters.map((r) => (
              <div key={r.name} className="list-item green">
                <div className="list-row">
                  <div>
                    <div className="cell-title">{r.name}</div>
                    <div className="muted small">{r.placements} placement{r.placements > 1 ? 's' : ''}</div>
                  </div>
                  <div className="right">
                    <div className="cell-title" style={{ color: 'var(--green)' }}>{r.avgCTC} LPA</div>
                    <div className="muted small">Avg CTC</div>
                  </div>
                </div>
              </div>
            ))}
        </div>

        <div className="card">
          <div className="card-head list-row" style={{ justifyContent: 'flex-start', gap: 8 }}>
            <AlertTriangle size={16} color="#f59e0b" />
            <div><h2>Needs attention</h2><p>Departments below {stats.target}% placed</p></div>
          </div>
          {stats.needsAttention.length === 0 ? <EmptyState title="All departments on target" /> :
            stats.needsAttention.map((d) => (
              <div key={d.department} className="list-item amber">
                <div className="list-row">
                  <div>
                    <div className="cell-title">{d.department}</div>
                    <div className="muted small">{d.placed} / {d.total} students placed</div>
                  </div>
                  <span className="pill" style={{ background: 'var(--amber-bg)', color: 'var(--amber)' }}>{d.rate}%</span>
                </div>
                <div className="progress"><div style={{ width: `${d.rate}%`, background: '#e0a100' }} /></div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

function Analytics({ stats }) {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/admin/analytics').then((res) => setData(res.data)); }, []);
  if (!data) return <Loader />;

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-head"><h2>Department placements</h2><p>Registered vs placed students</p></div>
        <div className="chart-box">
          <ResponsiveContainer>
            <BarChart data={stats.departments}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="department" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" name="Students" fill="#bfd6fb" radius={[4, 4, 0, 0]} />
              <Bar dataKey="placed" name="Placed" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-head"><h2>Application status</h2><p>Where every application stands</p></div>
        <div className="chart-box">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data.statusBreakdown} dataKey="count" nameKey="status" innerRadius={55} outerRadius={90} paddingAngle={2}>
                {data.statusBreakdown.map((s) => <Cell key={s.status} fill={STATUS_COLORS[s.status]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-head"><h2>Package distribution</h2><p>Selected students by CTC range</p></div>
        <div className="chart-box">
          <ResponsiveContainer>
            <BarChart data={data.packageRanges}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="range" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" name="Students" fill="#16a34a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-head"><h2>Applications by month</h2><p>Volume and selections</p></div>
        <div className="chart-box">
          <ResponsiveContainer>
            <LineChart data={data.monthly}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="applications" name="Applications" stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="selected" name="Selected" stroke="#16a34a" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [tab, setTab] = useState('overview');
  const [showAddCompany, setShowAddCompany] = useState(false);

  const load = () => api.get('/admin/stats').then((res) => setStats(res.data));
  useEffect(() => { load(); }, []);

  if (!stats) return <Loader />;

  return (
    <>
      <div className="page-head">
        <div className="tabs">
          <button className={`tab ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>Overview</button>
          <button className={`tab ${tab === 'analytics' ? 'active' : ''}`} onClick={() => setTab('analytics')}>Analytics</button>
        </div>
        <button className="btn btn-pill" onClick={() => downloadCSV('department-placement-report.csv', stats.departments)}>
          <Download size={14} /> Download
        </button>
      </div>

      {tab === 'overview' ? (
        <Overview stats={stats} onAddCompany={() => setShowAddCompany(true)} />
      ) : (
        <Analytics stats={stats} />
      )}

      {showAddCompany && (
        <AddCompanyModal onClose={() => setShowAddCompany(false)} onSaved={() => { setShowAddCompany(false); load(); }} />
      )}
    </>
  );
}
