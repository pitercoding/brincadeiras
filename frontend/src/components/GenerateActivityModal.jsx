import { useState } from "react";
import api, { generateActivity, AGE_RANGES } from "../services/api";
import { errorToast, successToast } from "../utils/toast";

function GenerateActivityModal({ isOpen, onClose, onSaved }) {
  const [ageRange, setAgeRange] = useState("");
  const [userDescription, setUserDescription] = useState("");
  const [generatedActivity, setGeneratedActivity] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post("/activities/ai", {
        title: generatedActivity.title,
        description: generatedActivity.description,
        materials: generatedActivity.materials,
        ageRange: generatedActivity.ageRange,
      });
      setSaved(true);
      successToast("Activity saved!");
      if (onSaved) onSaved();
    } catch (err) {
      console.error(err);
      errorToast(err.response?.data?.message || "Could not save the activity 😢");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setGeneratedActivity(null);
    setSaved(false);

    if (!ageRange) {
      setError("⚠️ Select an age range to continue!");
      return;
    }

    setLoadingAI(true);
    try {
      const activity = await generateActivity({
        ageRange,
        userDescription,
      });
      setGeneratedActivity(activity);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to generate activity with AI 😢");
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>✨ Generate Activity with AI</h2>

        {error && (
          <div className="modal-error-message">
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label>Age range:</label>
          <select value={ageRange} onChange={(e) => setAgeRange(e.target.value)}>
            <option value="">Select...</option>
            {AGE_RANGES.map((range) => (
              <option key={range} value={range}>
                {range} years
              </option>
            ))}
          </select>

          <label>Any extra suggestion (optional):</label>
          <textarea
            value={userDescription}
            onChange={(e) => setUserDescription(e.target.value)}
            placeholder="e.g. something calm, or only with paper and pencil"
            maxLength={300}
          />

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-modal-cancel" disabled={loadingAI}>
              Cancel
            </button>
            <button type="submit" className="btn-generate" disabled={loadingAI}>
              {loadingAI ? "Generating..." : "Generate 🎨"}
            </button>
          </div>
        </form>

        {generatedActivity && (
          <div className="activity-card card-ia" style={{ marginTop: "20px" }}>
            <h3 className="card-title">{generatedActivity.title}</h3>
            <p className="card-desc">{generatedActivity.description}</p>
            <p className="card-meta">🎨 Materials: {generatedActivity.materials.join(", ")}</p>
            <p className="card-meta">👶 Age range: {generatedActivity.ageRange} years</p>
            <button
              type="button"
              className="btn-generate"
              onClick={handleSave}
              disabled={saving || saved}
            >
              {saved ? "Saved ✓" : saving ? "Saving..." : "Save activity 💾"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default GenerateActivityModal;
