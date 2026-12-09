export default {
  title: "Banner",
  className: ".kar-banner",
  keywords: ["alert", "callout", "notice", "message"],
  description:
    "Full-width message strip for cookie consent, alerts, and announcements. Sits in the page flow, sticks to the top or bottom of a section, or fixes to the viewport. Tone classes (`.kar-danger` and friends) tint the surface; visibility is driven by `data-state`.",
  // Kept working until 3.0, left out of llms.txt; use the tone classes
  deprecated: [".kar-banner--danger", ".kar-banner--success", ".kar-banner--warning", ".kar-banner--info"],
};
