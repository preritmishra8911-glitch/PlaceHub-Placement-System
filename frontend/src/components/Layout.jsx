import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Briefcase, FileText, User, Users, Building2, ClipboardList, LogOut, GraduationCap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { initials } from '../utils';

const menus = {
  student: [
    { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/student/jobs', label: 'Job openings', icon: Briefcase },
    { to: '/student/applications', label: 'My applications', icon: FileText },
    { to: '/student/profile', label: 'Profile', icon: User },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/students', label: 'Students', icon: Users },
    { to: '/admin/companies', label: 'Companies', icon: Building2 },
    { to: '/admin/jobs', label: 'Jobs', icon: Briefcase },
    { to: '/admin/applications', label: 'Applications', icon: ClipboardList },
  ],
  company: [
    { to: '/company', label: 'Job postings', icon: Briefcase, end: true },
    { to: '/company/profile', label: 'Company profile', icon: Building2 },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const items = menus[user.role];
  const current = items.find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><GraduationCap size={18} /></span>
          PlaceHub
        </div>
        <nav>
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="nav-link logout" onClick={handleLogout}>
          <LogOut size={17} />
          <span>Log out</span>
        </button>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="crumbs">
            <span className="muted capitalize">{user.role}</span>
            <span className="muted">/</span>
            <span>{current?.label || 'Page'}</span>
          </div>
          <div className="topbar-user">
            <span className="muted">{user.name}</span>
            <span className="avatar">{initials(user.name)}</span>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
