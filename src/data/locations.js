// In-person drop-off locations shown on the website (home page, /locations, footer).
//
// To change locations for a new season, edit this list only:
// - Add a location: copy one entry and change its details.
// - Hide a location without deleting it: set active to false.
// - Leave schedule empty ([]) until days and hours are confirmed; the site then shows "Days and hours coming soon."
// - queueUrl: the walk-in line link (for example a Light Queue link). Adds a "Join the line" button.
// - bookingUrl: the link to book a drop-off time (for example a Calendly event). Adds a "Book a drop-off time" button.
//   Leave either one "" and its button is hidden.
// When no location is active, the in-person sections disappear and the site points to the IRS site locator instead.
export const LOCATIONS = [
  {
    id: "clarkston-library",
    active: true,
    name: "Clarkston Library",
    host: "DeKalb County Public Library",
    address: ["951 N. Indian Creek Drive", "Clarkston, GA 30021"],
    season: "Opening February 2027",
    // Our drop-off days and hours at this location. Waiting on the library's final approval; once it's in, replace the
    // empty list with these lines and set season to "February 2 – April 13, 2027":
    //   { days: "Tuesdays", hours: "3:00 – 7:00 p.m." },
    //   { days: "Thursdays and Fridays", hours: "10:00 a.m. – 2:00 p.m." },
    schedule: [],
    // "walk-in", "appointment" or "both"; leave "" until decided and the line is hidden.
    visits: "walk-in",
    queueUrl: "https://track.lightqueue.com/s/1ebe9faa-8a67-4cee-9d95-183ccedba8f7",
    bookingUrl: "",
    // Optional extra line, for example where to find us inside the building.
    note: "",
  },
];

export const activeLocations = () => LOCATIONS.filter((l) => l.active);

export const mapLink = (loc) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([loc.name, ...loc.address].join(", "))}`;

export const visitText = {
  "walk-in": "Walk-ins welcome until 30 minutes before closing. No appointment needed.",
  appointment: "By appointment only.",
  both: "Walk-ins welcome until 30 minutes before closing, or book a drop-off time ahead.",
};

// "both" once a booking link is set, so the visit line matches the buttons.
export const visitsFor = (loc) => (loc.visits === "walk-in" && loc.bookingUrl ? "both" : loc.visits);
