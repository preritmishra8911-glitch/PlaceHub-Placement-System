export default function StatCard({ label, value, note, icon: Icon, tone = 'blue' }) {
  return (
    <div className={`stat-card tone-${tone}`}>
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
        <p className="stat-note">{note}</p>
      </div>
      <span className="stat-icon">
        <Icon size={18} />
      </span>
    </div>
  );
}
