import { AGE_RANGES } from "../services/api";
import { ageClass } from "../utils/age";

/**
 * Controlled filter bar: a search box (title or material) and age range chips.
 * The parent owns the state and filters the list as the user types.
 */
function ActivityFilter({ filters, onChange }) {
  const { search, ageRange } = filters;
  const hasFilters = Boolean(search || ageRange);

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
      </div>

      {hasFilters && (
        <button
          type="button"
          className="btn btn-soft"
          onClick={() => onChange({ search: "", ageRange: "" })}
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

export default ActivityFilter;
