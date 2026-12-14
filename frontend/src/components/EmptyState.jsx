export default function EmptyState({ title, text }) {
  return (
    <div className="empty">
      <p className="empty-title">{title}</p>
      {text && <p className="muted">{text}</p>}
    </div>
  );
}
