import { useState } from "react";
import api, { generateActivity, AGE_RANGES } from "../services/api";
import { errorToast, successToast } from "../utils/toast";
import Modal from "./Modal";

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
    <Modal
      titleId="generate-modal-title"
      className="modal-content"
      onClose={loadingAI ? undefined : onClose}
    >
      <h2 id="generate-modal-title">✨ Generate Activity with AI</h2>

      {error && (
        <div className="modal-error-message" role="alert">
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="generate-age-range">Age range:</label>
        <select
          id="generate-age-range"
          value={ageRange}
          onChange={(e) => setAgeRange(e.target.value)}
        >
          <option value="">Select...</option>
          {AGE_RANGES.map((range) => (
            <option key={range} value={range}>
              {range} years
            </option>
          ))}
        </select>

        <label htmlFor="generate-suggestion">Any extra suggestion (optional):</label>
        <textarea
          id="generate-suggestion"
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

      <div aria-live="polite">
        {loadingAI && <p className="status-message">Generating your activity, this can take a few seconds...</p>}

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
    </Modal>
  );
}

export default GenerateActivityModal;
