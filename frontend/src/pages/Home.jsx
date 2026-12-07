import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaWandMagicSparkles } from "react-icons/fa6";
import api from "../services/api";
import ActivityCard from "../components/ActivityCard";
import ActivityFilter from "../components/ActivityFilter";
import LoadingMessage from "../components/LoadingMessage";
import { errorToast } from "../utils/toast";
import usePageMeta from "../hooks/usePageMeta";
import { NO_FILTERS } from "../utils/filters";

// Activities revealed at first and by each "Show more" click
const PAGE_SIZE = 12;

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
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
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
        (a) =>
          matchesSearch(a, filters.search) &&
          matchesAge(a, filters.ageRange) &&
          (!filters.aiOnly || a.type === "AI")
      ),
    [activities, filters]
  );

  // A new filter starts again from the first page
  const handleFilterChange = (next) => {
    setFilters(next);
    setVisibleCount(PAGE_SIZE);
  };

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

    const visible = filtered.slice(0, visibleCount);
    const remaining = filtered.length - visible.length;

    return (
      <>
        <p className="results-count" aria-live="polite">
          Showing {visible.length} of {filtered.length} activities
        </p>
        <div className="grid-container">
          {visible.map((a) => (
            <ActivityCard key={a.id} activity={a} />
          ))}
        </div>
        {remaining > 0 && (
          <div className="show-more">
            <button
              type="button"
              className="btn btn-soft btn-large"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            >
              Show more ({remaining} left)
            </button>
          </div>
        )}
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

      <ActivityFilter filters={filters} onChange={handleFilterChange} />

      {renderList()}
    </div>
  );
}

export default Home;
