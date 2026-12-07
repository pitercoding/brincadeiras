import { Link } from "react-router-dom";
import { ageClass } from "../utils/age";

const DEFAULT_MAX_MATERIALS = 3;

/** Badge, title, description and material tags shared by the list card and the AI preview. */
export function ActivityCardBody({ activity, maxMaterials = DEFAULT_MAX_MATERIALS }) {
  const materials = activity.materials ?? [];
  const visible = materials.slice(0, maxMaterials);
  const hidden = materials.length - visible.length;

  return (
    <>
      <div className="badge-row">
        <span className="age-badge">Ages {activity.ageRange}</span>
        {activity.type === "AI" && <span className="ai-badge">AI</span>}
      </div>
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
    </>
  );
}

function ActivityCard({ activity }) {
  return (
    <Link
      to={`/activities/${activity.id}`}
      className={`activity-card ${ageClass(activity.ageRange)}`}
    >
      <ActivityCardBody activity={activity} />
    </Link>
  );
}

export default ActivityCard;
