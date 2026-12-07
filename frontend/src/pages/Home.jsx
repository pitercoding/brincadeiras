import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaWandMagicSparkles } from "react-icons/fa6";
import api from "../services/api";
import ActivityCard from "../components/ActivityCard";
import ActivityFilter from "../components/ActivityFilter";
import LoadingMessage from "../components/LoadingMessage";
import { errorToast } from "../utils/toast";
import usePageMeta from "../hooks/usePageMeta";

const NO_FILTERS = { search: "", ageRange: "" };

// An activity matches an age filter when their ranges overlap
function matchesAge(activity, ageRange) {
  if (!ageRange || !activity.ageRange) return true;
  const [min, max] = ageRange.split("-").map(Number);
  const [activityMin, activityMax] = activity.ageRange.split("-").map(Number);
  return activityMax >= min && activityMin <= max;
}

function matchesSearch(activity, search) {
  const term = search.trim().toLowerCase();
  if (!term) return true;
  return (
    activity.title.toLowerCase().includes(term) ||
    (activity.materials ?? []).some((m) => m.toLowerCase().includes(term))
  );
}

/**
 * @param refreshKey changes when the list must be reloaded (e.g. an AI activity was saved)
 * @param onGenerate opens the "generate with AI" dialog owned by the app shell
 */
function Home({ refreshKey = 0, onGenerate = () => {} }) {
  usePageMeta({ path: "/" });

  const [activities, setActivities] = useState([]);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const loadActivities = useCallback(() => {
    setLoading(true);
    setLoadFailed(false);
    return api
      .get("/activities")
      .then((res) => setActivities(res.data))
      .catch((err) => {
        console.error(err);
        setLoadFailed(true);
        errorToast("Could not load the activities");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadActivities();
  }, [loadActivities, refreshKey]);

  const filtered = useMemo(
    () =>
      activities.filter(
        (a) => matchesSearch(a, filters.search) && matchesAge(a, filters.ageRange)
      ),
    [activities, filters]
  );

  const renderList = () => {
    if (loading) return <LoadingMessage label="Loading activities..." />;

    if (loadFailed) {
      return (
        <div className="status-message" role="alert">
          <p>Could not load the activities. Check your connection and try again.</p>
          <button type="button" className="btn btn-primary" onClick={loadActivities}>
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
      <>
        <p className="results-count" aria-live="polite">
          Showing {filtered.length} of {activities.length} activities
        </p>
        <div className="grid-container">
          {filtered.map((a) => (
            <ActivityCard key={a.id} activity={a} />
          ))}
        </div>
      </>
    );
  };

  return (
    <div className="home-container">
      <section className="hero">
        <h1 className="hero-title">Creative play, one idea at a time</h1>
        <p className="hero-subtitle">
          Find simple and fun activities that spark children's creativity, or let AI
          invent a new one for you.
        </p>
        <div className="hero-actions">
          <button type="button" className="btn btn-primary btn-large" onClick={onGenerate}>
            <FaWandMagicSparkles aria-hidden="true" /> Generate an activity with AI
          </button>
          <Link to="/new" className="btn btn-soft btn-large">
            Add your own
          </Link>
        </div>
      </section>

      <ActivityFilter filters={filters} onChange={setFilters} />

      {renderList()}
    </div>
  );
}

export default Home;
