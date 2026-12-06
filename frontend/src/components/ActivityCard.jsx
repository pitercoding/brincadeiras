function ActivityCard({ activity }) {
  return (
    <div className="activity-card">
      <div className="card-header">
        <h2 className="card-title">{activity.title}</h2>
      </div>

      <p className="card-desc">{activity.description}</p>

      <div className="card-info">
        <p className="card-meta">
          <span className="icon">🎨</span>
          {activity.materials.join(", ")}
        </p>
        <p className="card-meta">
          <span className="icon">👶</span>
          {activity.ageRange} years
        </p>
      </div>
    </div>
  );
}

export default ActivityCard;
