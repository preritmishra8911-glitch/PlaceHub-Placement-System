import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Star, Trophy, Briefcase } from 'lucide-react';
import api from '../../api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { formatDate, daysLeft } from '../../utils';

export default function StudentDashboard() {
  const [apps, setApps] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/applications/me'), api.get('/jobs'), api.get('/students/me')])
      .then(([a, j, p]) => {
        setApps(a.data);
        setJobs(j.data);
        setProfile(p.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const count = (s) => apps.filter((a) => a.status === s).length;
  const openForMe = jobs.filter((j) => j.eligibility.eligible && !j.applied);
  const closingSoon = openForMe.filter((j) => daysLeft(j.deadline) <= 7).slice(0, 4);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Hello, {profile.name.split(' ')[0]}</h1>
          <p>{profile.rollNo} &middot; {profile.department} &middot; CGPA {profile.cgpa}</p>
        </div>
      </div>

      {!profile.resume && (
        <div className="info-banner">
          You have not uploaded a resume yet. <Link to="/student/profile">Upload it now</Link> to start applying.
        </div>
      )}
      {profile.placed && (
        <div className="info-banner" style={{ background: 'var(--green-bg)', color: 'var(--green)' }}>
          Congratulations! You are placed at {profile.placedAt?.name}.
        </div>
      )}

      <div className="grid-4">
        <StatCard label="APPLICATIONS" value={apps.length} note="total submitted" icon={FileText} tone="blue" />
        <StatCard label="SHORTLISTED" value={count('shortlisted')} note="awaiting next round" icon={Star} tone="orange" />
        <StatCard label="OFFERS" value={count('selected')} note="selected" icon={Trophy} tone="green" />
        <StatCard label="OPEN FOR YOU" value={openForMe.length} note="eligible drives" icon={Briefcase} tone="purple" />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-head list-row">
            <h2>Recent applications</h2>
            <Link to="/student/applications" className="small">View all</Link>
          </div>
          {apps.length === 0 ? (
            <EmptyState title="No applications yet" text="Browse job openings and apply to your first drive." />
          ) : (
            apps.slice(0, 5).map((a) => (
              <div key={a._id} className="list-row" style={{ padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div className="cell-title">{a.job.title}</div>
                  <div className="muted small">{a.job.company.name} &middot; {formatDate(a.createdAt)}</div>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))
          )}
        </div>

        <div className="card">
          <div className="card-head">
            <h2>Closing this week</h2>
            <p>Drives you are eligible for</p>
          </div>
          {closingSoon.length === 0 ? (
            <EmptyState title="Nothing closing soon" />
          ) : (
            closingSoon.map((j) => (
              <div key={j._id} className="list-item amber">
                <div className="list-row">
                  <div>
                    <div className="cell-title">{j.title}</div>
                    <div className="muted small">{j.company.name} &middot; {j.ctc} LPA</div>
                  </div>
                  <span className="pill badge-pending">{daysLeft(j.deadline)}d left</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
