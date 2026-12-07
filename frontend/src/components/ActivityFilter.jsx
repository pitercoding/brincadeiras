import { FaWandMagicSparkles } from "react-icons/fa6";
import { AGE_RANGES } from "../services/api";
import { ageClass } from "../utils/age";
import { NO_FILTERS } from "../utils/filters";

/**
 * Controlled filter bar: a search box (title or material), age range chips and an
 * "AI generated" toggle. The parent owns the state and filters the list as the user types.
 */
function ActivityFilter({ filters, onChange }) {
  const { search, ageRange, aiOnly } = filters;
  const hasFilters = Boolean(search || ageRange || aiOnly);

  return (
    <div className="filter-card" role="search">
      <input
        type="search"
        placeholder="Search by title or material..."
        aria-label="Search by title or material"
        value={search}
        onChange={(e) => onChange({ ...filters, search: e.target.value })}
        className="filter-input"
      />

      <div className="chip-row" role="group" aria-label="Age range">
        <button
          type="button"
          className={`chip ${ageRange === "" ? "selected" : ""}`}
          aria-pressed={ageRange === ""}
          onClick={() => onChange({ ...filters, ageRange: "" })}
        >
          All ages
        </button>
        {AGE_RANGES.map((range) => (
          <button
            key={range}
            type="button"
            className={`chip ${ageClass(range)} ${ageRange === range ? "selected" : ""}`}
            aria-pressed={ageRange === range}
            onClick={() => onChange({ ...filters, ageRange: range })}
          >
            {range} years
          </button>
        ))}
        <button
          type="button"
          className={`chip chip-ai ${aiOnly ? "selected" : ""}`}
          aria-pressed={aiOnly}
          onClick={() => onChange({ ...filters, aiOnly: !aiOnly })}
        >
          <FaWandMagicSparkles aria-hidden="true" /> AI generated
        </button>
      </div>

      {hasFilters && (
        <button
          type="button"
          className="btn btn-soft"
          onClick={() => onChange(NO_FILTERS)}
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

export default ActivityFilter;
