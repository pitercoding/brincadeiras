import { useState } from "react";
import { infoToast } from "../utils/toast";
import { AGE_RANGES } from "../services/api";

function ActivityFilter({ onFilter, onClear }) {
  const [search, setSearch] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [material, setMaterial] = useState("");

  const [menuOpen, setMenuOpen] = useState(false);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      applyFilters();
    }
  };

  const applyFilters = () => {
    if (!search && !ageRange && !material) {
      infoToast("Add at least one filter to search 😉");
    }
    onFilter({ search, ageRange, material });
  };

  const clearFilters = () => {
    setSearch("");
    setAgeRange("");
    setMaterial("");
    onClear();
  };

  return (
    <div>
      {/* Hamburger button: only visible on mobile */}
      <button
        className="hamburger-btn"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-expanded={menuOpen}
        aria-controls="activity-filters"
      >
        ☰ Filters
      </button>

      {/* Filters container */}
      <div
        id="activity-filters"
        role="search"
        className={`filter-container ${menuOpen ? "show" : ""}`}
      >
        <select
          value={ageRange}
          onChange={(e) => setAgeRange(e.target.value)}
          aria-label="Age range"
          className="filter-select"
        >
          <option value="">All ages</option>
          {AGE_RANGES.map((range) => (
            <option key={range} value={range}>
              {range} years
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Filter by title..."
          aria-label="Filter by title"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          className="filter-input"
        />

        <input
          type="text"
          placeholder="Filter by material..."
          aria-label="Filter by material"
          value={material}
          onChange={(e) => setMaterial(e.target.value)}
          onKeyDown={handleKeyDown}
          className="filter-input"
        />

        <button onClick={applyFilters} className="filter-btn">
          Apply
        </button>

        <button onClick={clearFilters} className="filter-btn clear">
          Clear
        </button>
      </div>
    </div>
  );
}

export default ActivityFilter;
