import { AGE_RANGES } from "../services/api";

/**
 * CSS class that carries the colour of an age range (see the .age-* rules in index.css).
 * Unknown ranges fall back to a neutral colour.
 */
export function ageClass(ageRange) {
  return AGE_RANGES.includes(ageRange) ? `age-${ageRange}` : "age-other";
}
