import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api, { ADMIN_KEY_STORAGE } from "../services/api";
import { errorToast, infoToast, successToast } from "../utils/toast";

function ActivityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activity, setActivity] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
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
      errorToast("Admin key missing or invalid 🔑");
    } else {
      errorToast(fallbackMsg);
    }
  };

  useEffect(() => {
    api
      .get(`/activities/${id}`)
      .then((res) => {
        setActivity(res.data);
        setForm(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching activity:", err);
        errorToast("Could not load the activity 😢");
        setLoading(false);
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const saveEdit = async () => {
    // Required fields validation
    if (!form.title?.trim()) {
      errorToast("The title cannot be empty 📝");
      return;
    }

    if (!form.description?.trim()) {
      errorToast("The description is required 💡");
      return;
    }

    if (!form.ageRange?.trim()) {
      errorToast("Enter the age range 🧒");
      return;
    }

    if (
      !Array.isArray(form.materials) ||
      form.materials.length === 0 ||
      !form.materials[0].trim()
    ) {
      errorToast("Add at least one material 🎨");
      return;
    }

    try {
      const res = await api.put(`/activities/${id}`, form);
      setActivity(res.data);
      setEditing(false);
      successToast("Activity updated successfully! 🎉");
    } catch (err) {
      handleWriteError(err, "Error updating the activity 😢");
    }
  };

  const deleteActivity = async () => {
    try {
      await api.delete(`/activities/${id}`);
      successToast("Activity deleted successfully!");
      navigate("/");
    } catch (err) {
      handleWriteError(err, "Error deleting the activity 😢");
    } finally {
      setShowConfirm(false);
    }
  };

  if (loading) return <p>Loading details...</p>;
  if (!activity) {
    infoToast("Activity not found.");
    return <p>Activity not found.</p>;
  }

  return (
    <div className="detail-container">
      <div className="detail-card">
        {editing ? (
          <>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Title"
              className="form-input"
            />
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Description"
              className="form-textarea"
            />
            <input
              type="text"
              name="materials"
              value={form.materials.join(", ")}
              onChange={(e) =>
                setForm({ ...form, materials: e.target.value.split(",") })
              }
              placeholder="Materials (comma separated)"
              className="form-input"
            />
            <input
              type="text"
              name="ageRange"
              value={form.ageRange}
              onChange={handleChange}
              placeholder="Age range (e.g. 4-6)"
              className="form-input"
            />
            <input
              type="password"
              value={adminKey}
              onChange={handleAdminKeyChange}
              placeholder="Admin key"
              autoComplete="off"
              className="form-input"
            />

            <div className="detail-actions">
              <button className="btn-back" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <button className="btn-edit" onClick={saveEdit}>
                💾 Save
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="detail-title">{activity.title}</h2>
            <p className="detail-description">{activity.description}</p>

            {activity.materials?.length > 0 && (
              <div className="detail-materials">
                <h4>🧺 Required materials:</h4>
                <ul>
                  {activity.materials.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            )}

            {activity.ageRange && (
              <p className="detail-age-range">
                👶 Age range: {activity.ageRange} years
              </p>
            )}

            <div className="detail-actions">
              <button className="btn-back" onClick={() => navigate(-1)}>
                ⬅️ Back
              </button>
              <button className="btn-edit" onClick={() => setEditing(true)}>
                ✏️ Edit
              </button>
              <button
                className="btn-delete"
                onClick={() => setShowConfirm(true)}
              >
                🗑️ Delete
              </button>
            </div>
          </>
        )}
      </div>

      {/* Confirmation modal */}
      {showConfirm && (
        <div className="modal-overlay">
          <div className="modal">
            <p>Do you really want to delete this activity?</p>
            <input
              type="password"
              value={adminKey}
              onChange={handleAdminKeyChange}
              placeholder="Admin key"
              autoComplete="off"
              className="form-input"
            />
            <div className="modal-actions">
              <button className="btn-confirm" onClick={deleteActivity}>
                Yes, delete
              </button>
              <button
                className="btn-cancel"
                onClick={() => setShowConfirm(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ActivityDetail;
