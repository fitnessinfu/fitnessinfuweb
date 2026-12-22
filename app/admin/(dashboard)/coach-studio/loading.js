export default function CoachStudioLoading() {
  return (
    <div className="admin-content">
      <div className="admin-stats-grid">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="cs-skeleton" style={{ height: 132 }} />
        ))}
      </div>
      <div className="cs-quick-grid">
        {[1, 2, 3].map((n) => (
          <div key={n} className="cs-skeleton" style={{ height: 180 }} />
        ))}
      </div>
      <div className="cs-skeleton" style={{ height: 320 }} />
    </div>
  );
}
