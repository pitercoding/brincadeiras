import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import ActivityFilter from "../components/ActivityFilter";
import GenerateActivityModal from "../components/GenerateActivityModal";
import LoadingMessage from "../components/LoadingMessage";
import { errorToast, infoToast } from "../utils/toast";

function Home() {
  const [activities, setActivities] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const loadActivities = useCallback(() => {
    setLoading(true);
    setLoadFailed(false);
    return api
      .get("/activities")
      .then((res) => {
        setActivities(res.data);
        setFiltered(res.data);
      })
      .catch((err) => {
        console.error(err);
        setLoadFailed(true);
        errorToast("Could not load the activities 😢");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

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

  const renderList = () => {
    if (loading) return <LoadingMessage label="Loading activities..." />;

    if (loadFailed) {
      return (
        <div className="status-message" role="alert">
          <p>Could not load the activities. Check your connection and try again.</p>
          <button type="button" className="filter-btn" onClick={loadActivities}>
            Try again
          </button>
        </div>
      );
    }

    if (activities.length === 0) {
      return (
        <div className="status-message">
          <p>No activities yet. Add one or generate one with AI!</p>
          <Link to="/new" className="status-link">Add an activity</Link>
        </div>
      );
    }

    if (filtered.length === 0) {
      return (
        <div className="status-message">
          <p>No activities found.</p>
        </div>
      );
    }

    return (
      <div className="grid-container">
        {filtered.map((a) => (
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
        ))}
      </div>
    );
  };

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
        onSaved={loadActivities}
      />

      {renderList()}
    </div>
  );
}

export default Home;
