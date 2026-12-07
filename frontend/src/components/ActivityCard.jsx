import { Link } from "react-router-dom";
import { ageClass } from "../utils/age";

const MAX_VISIBLE_MATERIALS = 3;

function ActivityCard({ activity }) {
  const materials = activity.materials ?? [];
  const visible = materials.slice(0, MAX_VISIBLE_MATERIALS);
  const hidden = materials.length - visible.length;

  return (
    <Link
      to={`/activities/${activity.id}`}
      className={`activity-card ${ageClass(activity.ageRange)}`}
    >
      <span className="age-badge">Ages {activity.ageRange}</span>
      <h2 className="card-title">{activity.title}</h2>
      <p className="card-desc">{activity.description}</p>

      <ul className="material-tags" aria-label="Materials">
        {visible.map((material) => (
          <li key={material} className="material-tag">
            {material}
          </li>
        ))}
        {hidden > 0 && <li className="material-tag more">+{hidden} more</li>}
      </ul>
    </Link>
  );
}

export default ActivityCard;
