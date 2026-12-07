import { useState } from "react";
import api, { AGE_RANGES } from "../services/api";
import { useNavigate } from "react-router-dom";
import { errorToast, successToast } from "../utils/toast";
import usePageMeta from "../hooks/usePageMeta";

function NewActivity() {
  usePageMeta({
    title: "Add an activity",
    description: "Share a play idea: add a new activity with its materials and age range.",
    path: "/new",
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [materials, setMaterials] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Validation
  const validateFields = () => {
    if (!title.trim()) {
      errorToast("Please enter a title");
      return false;
    }
    if (!description.trim()) {
      errorToast("The description cannot be empty");
      return false;
    }
    if (!materials.trim()) {
      errorToast("Add at least one material");
      return false;
    }
    if (!ageRange.trim()) {
      errorToast("Select an age range");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateFields()) return;

    setLoading(true);

    try {
      await api.post("/activities", {
        title: title.trim(),
        description: description.trim(),
        materials: materials.split(",").map((m) => m.trim()).filter((m) => m),
        ageRange: ageRange.trim(),
      });

      successToast("Activity created successfully!");
      setTitle("");
      setDescription("");
      setMaterials("");
      setAgeRange("");

      // Home loads the list from the API, which already includes the new activity
      navigate("/");
    } catch (err) {
      console.error(err.response?.data);
      errorToast(err.response?.data?.message || "Error creating the activity");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h1>New Activity</h1>
      <p className="form-intro">Share a play idea. Everyone can see it once it is saved.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="new-title">Title</label>
        <input
          id="new-title"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label htmlFor="new-description">Description</label>
        <textarea
          id="new-description"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />

        <label htmlFor="new-materials">Materials</label>
        <input
          id="new-materials"
          placeholder="Materials (comma separated)"
          value={materials}
          onChange={(e) => setMaterials(e.target.value)}
        />

        <label htmlFor="new-age-range">Age range</label>
        <select
          id="new-age-range"
          value={ageRange}
          onChange={(e) => setAgeRange(e.target.value)}
        >
          <option value="">Select the age range</option>
          {AGE_RANGES.map((range) => (
            <option key={range} value={range}>
              {range} years
            </option>
          ))}
        </select>

        <button type="submit" className="btn btn-primary btn-large" disabled={loading}>
          {loading ? "Saving..." : "Create Activity"}
        </button>
      </form>
    </div>
  );
}

export default NewActivity;
