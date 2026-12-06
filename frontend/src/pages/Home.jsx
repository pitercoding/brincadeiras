import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import api from "../services/api";
import ActivityFilter from "../components/ActivityFilter";
import GenerateActivityModal from "../components/GenerateActivityModal";
import { errorToast, infoToast } from "../utils/toast";

function Home() {
  const [activities, setActivities] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const location = useLocation();

  useEffect(() => {
    api
      .get("/activities")
      .then((res) => {
        let data = res.data;
        if (location.state?.newActivity) {
          data = [location.state.newActivity, ...data];
        }
        setActivities(data);
        setFiltered(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        errorToast("Could not load the activities 😢");
        setLoading(false);
      });
  }, [location.state]);

  const filterActivities = ({ search, ageRange, material }) => {
    const result = activities.filter((a) => {
      const titleMatch = a.title.toLowerCase().includes(search.toLowerCase());
      const materialMatch = material
        ? a.materials?.some((m) =>
            m.toLowerCase().includes(material.toLowerCase())
          )
        : true;

      const ageMatch = ageRange
        ? (() => {
            if (!a.ageRange) return true;
            const [min, max] = ageRange.split("-").map(Number);
            const [activityMin, activityMax] = a.ageRange
              .split("-")
              .map(Number);
            return activityMax >= min && activityMin <= max;
          })()
        : true;

      return titleMatch && materialMatch && ageMatch;
    });

    setFiltered(result);

    if (result.length === 0) {
      infoToast("No activities found with these filters.");
    }
  };

  const clearFilters = () => {
    setFiltered(activities);
  };

  if (loading) return <p>Loading activities...</p>;

  return (
    <div className="home-container content">
      <div className="hero-wrapper">
        <div className="hero-section">
          <h1 className="hero-title">Creative Play Activities</h1>
          <p className="hero-subtitle">
            Find simple and fun activities that spark children's creativity.
          </p>
        </div>

        <button onClick={() => setShowModal(true)} className="btn-generate-ai">
          ✨ Generate Activity with AI
        </button>
      </div>

      <ActivityFilter onFilter={filterActivities} onClear={clearFilters} />

      <GenerateActivityModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />

      <div className="grid-container">
        {filtered.length > 0 ? (
          filtered.map((a) => (
            <Link
              to={`/activities/${a.id}`}
              className="activity-card"
              key={a.id}
            >
              <h2 className="card-title">{a.title}</h2>
              <p className="card-desc">{a.description}</p>
              <p className="card-meta">
                🎨 Materials: {a.materials.join(", ")}
              </p>
              <p className="card-meta">👶 Age range: {a.ageRange} years</p>
            </Link>
          ))
        ) : (
          <p>No activities found.</p>
        )}
      </div>
    </div>
  );
}

export default Home;
