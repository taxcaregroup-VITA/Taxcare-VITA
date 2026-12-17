// In-person drop-off locations shown on the website (home page, /locations, footer).
//
// To change locations for a new season, edit this list only:
// - Add a location: copy one entry and change its details.
// - Hide a location without deleting it: set active to false.
// - Leave schedule empty ([]) until days and hours are confirmed; the site then shows "Days and hours coming soon."
// When no location is active, the in-person sections disappear and the site points to the IRS site locator instead.
export const LOCATIONS = [
  {
    id: "clarkston-library",
    active: true,
    name: "Clarkston Library",
    host: "DeKalb County Public Library",
    address: ["951 N. Indian Creek Drive", "Clarkston, GA 30021"],
    season: "2027 tax season",
    // Our drop-off days and hours at this location, for example { days: "Tuesdays", hours: "10:00 a.m. – 2:00 p.m." }.
    schedule: [],
    // "walk-in", "appointment" or "both"; leave "" until decided and the line is hidden.
    visits: "",
    // Optional extra line, for example where to find us inside the building.
    note: "",
  },
];

export const activeLocations = () => LOCATIONS.filter((l) => l.active);

export const mapLink = (loc) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([loc.name, ...loc.address].join(", "))}`;

export const visitText = {
  "walk-in": "Walk-ins welcome during our hours. No appointment needed.",
  appointment: "By appointment only.",
  both: "Walk-ins welcome, or book an appointment ahead.",
};
