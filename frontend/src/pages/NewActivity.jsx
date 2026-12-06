import { useState } from "react";
import api, { AGE_RANGES } from "../services/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function NewActivity() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [materials, setMaterials] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Validation
  const validateFields = () => {
    if (!title.trim()) {
      toast.error("Please enter a title 📝");
      return false;
    }
    if (!description.trim()) {
      toast.error("The description cannot be empty 💡");
      return false;
    }
    if (!materials.trim()) {
      toast.error("Add at least one material 🎨");
      return false;
    }
    if (!ageRange.trim()) {
      toast.error("Select an age range 🧒");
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

      toast.success("Activity created successfully!");
      setTitle("");
      setDescription("");
      setMaterials("");
      setAgeRange("");

      // Home loads the list from the API, which already includes the new activity
      navigate("/");
    } catch (err) {
      console.error(err.response?.data);
      toast.error(err.response?.data?.message || "Error creating the activity");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h1>New Activity</h1>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Title"
          aria-label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Description"
          aria-label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />

        <input
          placeholder="Materials (comma separated)"
          aria-label="Materials (comma separated)"
          value={materials}
          onChange={(e) => setMaterials(e.target.value)}
        />

        {/* AGE RANGE SELECT */}
        <select
          value={ageRange}
          onChange={(e) => setAgeRange(e.target.value)}
          aria-label="Age range"
        >
          <option value="">Select the age range</option>
          {AGE_RANGES.map((range) => (
            <option key={range} value={range}>
              {range} years
            </option>
          ))}
        </select>

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Create Activity"}
        </button>
      </form>
    </div>
  );
}

export default NewActivity;
