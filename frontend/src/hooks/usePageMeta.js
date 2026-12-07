import { useEffect } from "react";

export const SITE_URL = "https://brincadeiras-one.vercel.app";
const SITE_NAME = "Brincadeiras";
const DEFAULT_TITLE = "Brincadeiras - Creative play activities for children";
const DEFAULT_DESCRIPTION =
  "Brincadeiras: simple and fun play activities for children. Browse, filter, add and generate ideas with AI.";
const MAX_DESCRIPTION_LENGTH = 155;

// Updates a tag in <head>, creating it when missing
function setTag(tag, key, keyValue, valueAttr, value) {
  let el = document.head.querySelector(`${tag}[${key}="${keyValue}"]`);
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(key, keyValue);
    document.head.appendChild(el);
  }
  el.setAttribute(valueAttr, value);
}

/** Keeps long descriptions within the length search engines usually show. */
export function toMetaDescription(text) {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (!clean) return DEFAULT_DESCRIPTION;
  return clean.length <= MAX_DESCRIPTION_LENGTH
    ? clean
    : `${clean.slice(0, MAX_DESCRIPTION_LENGTH - 3).trimEnd()}...`;
}

/**
 * Sets the tab title, description, canonical URL and social tags for the current page.
 * The app is a single-page app, so each page updates the tags of the one HTML document.
 *
 * @param title page title; omit it on the home page to use the site title
 * @param description page description; defaults to the site description
 * @param path path of the page (used for the canonical and og:url)
 */
export default function usePageMeta({ title, description, path = "/" }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE;
    const metaDescription = description ? toMetaDescription(description) : DEFAULT_DESCRIPTION;
    const url = `${SITE_URL}${path === "/" ? "/" : path}`;

    document.title = fullTitle;
    setTag("meta", "name", "description", "content", metaDescription);
    setTag("link", "rel", "canonical", "href", url);
    setTag("meta", "property", "og:title", "content", fullTitle);
    setTag("meta", "property", "og:description", "content", metaDescription);
    setTag("meta", "property", "og:url", "content", url);
    setTag("meta", "name", "twitter:title", "content", fullTitle);
    setTag("meta", "name", "twitter:description", "content", metaDescription);
  }, [title, description, path]);
}
