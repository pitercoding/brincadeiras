import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api, { ADMIN_KEY_STORAGE, AGE_RANGES } from "../services/api";
import { errorToast, successToast } from "../utils/toast";
import LoadingMessage from "../components/LoadingMessage";
import Modal from "../components/Modal";
import { FaArrowLeft, FaPen, FaTrash, FaFloppyDisk } from "react-icons/fa6";
import { ageClass } from "../utils/age";
import usePageMeta from "../hooks/usePageMeta";

function ActivityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activity, setActivity] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  usePageMeta({
    title: activity?.title ?? "Activity",
    description: activity?.description,
    path: `/activities/${id}`,
  });
  const [loadError, setLoadError] = useState(null); // "not-found" | "failed" | null
  const [showConfirm, setShowConfirm] = useState(false);
  const [adminKey, setAdminKey] = useState(
    () => sessionStorage.getItem(ADMIN_KEY_STORAGE) || ""
  );

  const handleAdminKeyChange = (e) => {
    setAdminKey(e.target.value);
    sessionStorage.setItem(ADMIN_KEY_STORAGE, e.target.value);
  };

  const handleWriteError = (err, fallbackMsg) => {
    console.error(err);
    if (err.response?.status === 401) {
      errorToast("Admin key missing or invalid");
    } else {
      errorToast(fallbackMsg);
    }
  };

  const loadActivity = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    return api
      .get(`/activities/${id}`)
      .then((res) => {
        setActivity(res.data);
        setForm(res.data);
      })
      .catch((err) => {
        console.error("Error fetching activity:", err);
        setLoadError(err.response?.status === 404 ? "not-found" : "failed");
        errorToast("Could not load the activity");
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const saveEdit = async () => {
    // Required fields validation
    if (!form.title?.trim()) {
      errorToast("The title cannot be empty");
      return;
    }

    if (!form.description?.trim()) {
      errorToast("The description is required");
      return;
    }

    if (!form.ageRange?.trim()) {
      errorToast("Select the age range");
      return;
    }

    if (
      !Array.isArray(form.materials) ||
      form.materials.length === 0 ||
      !form.materials[0].trim()
    ) {
      errorToast("Add at least one material");
      return;
    }

    try {
      const res = await api.put(`/activities/${id}`, form);
      setActivity(res.data);
      setEditing(false);
      successToast("Activity updated successfully!");
    } catch (err) {
      handleWriteError(err, "Error updating the activity");
    }
  };

  const deleteActivity = async () => {
    try {
      await api.delete(`/activities/${id}`);
      successToast("Activity deleted successfully!");
      navigate("/");
    } catch (err) {
      handleWriteError(err, "Error deleting the activity");
    } finally {
      setShowConfirm(false);
    }
  };

  if (loading) return <LoadingMessage label="Loading details..." />;

  if (!activity) {
    return (
      <div className="status-message" role="alert">
        <p>
          {loadError === "not-found"
            ? "Activity not found."
            : "Could not load the activity. Check your connection and try again."}
        </p>
        {loadError === "failed" && (
          <button type="button" className="btn btn-primary" onClick={loadActivity}>
            Try again
          </button>
        )}
        <Link to="/" className="status-link">Back to activities</Link>
      </div>
    );
  }

  // Keep an unknown legacy value selectable instead of silently changing it
  const ageOptions = AGE_RANGES.includes(form.ageRange) || !form.ageRange
    ? AGE_RANGES
    : [form.ageRange, ...AGE_RANGES];

  return (
    <div className="detail-container">
      <div className={`detail-card ${ageClass(activity.ageRange)}`}>
        {editing ? (
          <>
            <h2 className="detail-title">Edit activity</h2>

            <div className="form-stack">
              <label htmlFor="edit-title">Title</label>
              <input
                id="edit-title"
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Title"
              />

              <label htmlFor="edit-description">Description</label>
              <textarea
                id="edit-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Description"
              />

              <label htmlFor="edit-materials">Materials</label>
              <input
                id="edit-materials"
                type="text"
                name="materials"
                value={form.materials.join(", ")}
                onChange={(e) =>
                  setForm({ ...form, materials: e.target.value.split(",") })
                }
                placeholder="Materials (comma separated)"
              />

              <label htmlFor="edit-age-range">Age range</label>
              <select
                id="edit-age-range"
                name="ageRange"
                value={form.ageRange}
                onChange={handleChange}
              >
                {ageOptions.map((range) => (
                  <option key={range} value={range}>
                    {range} years
                  </option>
                ))}
              </select>

              <label htmlFor="edit-admin-key">Admin key</label>
              <input
                id="edit-admin-key"
                type="password"
                value={adminKey}
                onChange={handleAdminKeyChange}
                placeholder="Admin key"
                autoComplete="off"
              />
            </div>

            <div className="detail-actions">
              <button type="button" className="btn btn-soft" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={saveEdit}>
                <FaFloppyDisk aria-hidden="true" /> Save
              </button>
            </div>
          </>
        ) : (
          <>
            {activity.ageRange && <span className="age-badge">Ages {activity.ageRange}</span>}
            <h2 className="detail-title">{activity.title}</h2>
            <p className="detail-description">{activity.description}</p>

            {activity.materials?.length > 0 && (
              <div className="detail-materials">
                <h3 className="detail-section-title">What you need</h3>
                <ul className="material-tags large">
                  {activity.materials.map((m, i) => (
                    <li key={i} className="material-tag">
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="detail-actions">
              <button type="button" className="btn btn-soft" onClick={() => navigate(-1)}>
                <FaArrowLeft aria-hidden="true" /> Back
              </button>
              <div className="detail-actions-main">
                <button type="button" className="btn btn-soft" onClick={() => setEditing(true)}>
                  <FaPen aria-hidden="true" /> Edit
                </button>
                <button type="button" className="btn btn-danger" onClick={() => setShowConfirm(true)}>
                  <FaTrash aria-hidden="true" /> Delete
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Confirmation modal */}
      {showConfirm && (
        <Modal
          titleId="confirm-delete-title"
          className="modal"
          onClose={() => setShowConfirm(false)}
        >
          <p id="confirm-delete-title">Do you really want to delete this activity?</p>
          <input
            type="password"
            value={adminKey}
            onChange={handleAdminKeyChange}
            placeholder="Admin key"
            aria-label="Admin key"
            autoComplete="off"
          />
          <div className="modal-actions">
            <button type="button" className="btn btn-danger" onClick={deleteActivity}>
              Yes, delete
            </button>
            <button type="button" className="btn btn-soft" onClick={() => setShowConfirm(false)}>
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default ActivityDetail;
