import { Link } from "react-router-dom";
import FileOnlineLink from "../components/FileOnlineLink";
import { Check } from "lucide-react";
import LocationCard from "../components/LocationCard";
import { activeLocations } from "../data/locations";
import { SITE_LOCATOR } from "../data/site";

const checkIn = (locs) => {
  const line = locs.some((l) => l.queueUrl);
  const booking = locs.some((l) => l.bookingUrl);
  if (line && booking) return "Check in: join the line on your phone (from home during our hours, or by scanning the QR code at our table), or give us your name if you booked a time. We'll let you know when it's your turn.";
  if (line) return "Check in: join the line on your phone (from home during our hours, or by scanning the QR code at our table), or ask a volunteer to add you. We'll let you know when it's your turn.";
  if (booking) return "Check in at our table. If you booked a time, just give us your name.";
  return "Check in at our table when you arrive.";
};

const visitSteps = (locs) => [
  checkIn(locs),
  "A volunteer checks your photo ID and the Social Security cards or ITIN letters for everyone on your return.",
  "Save time by filling out the IRS intake form on your phone before you come or while you wait. You can also fill it out on paper. A volunteer goes over your answers with you, and you sign the IRS consent form for drop-off service.",
  "We scan your tax documents into our secure system, and you take all your originals home. We don't keep any paper.",
  "An IRS-certified volunteer prepares your return and a second volunteer checks it. We contact you to review and sign, then we e-file it.",
];

export default function Locations() {
  const locations = activeLocations();
  const visit = visitSteps(locations);
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-12">
      <div className="space-y-3">
        <h1 className="text-3xl md:text-4xl font-extrabold">Get Help In Person</h1>
        <p className="text-lg text-gray-700">
          Prefer to meet a volunteer? Drop off with us in person. We scan your documents on the spot, and you can finish the rest from home.
        </p>
      </div>

      {locations.length ? (
        <div className="grid gap-6 md:grid-cols-2">
          {locations.map((loc) => (
            <LocationCard key={loc.id} loc={loc} />
          ))}
        </div>
      ) : (
        <p className="text-gray-700">
          We don't have an in-person location open right now. You can file with us online, or find a free IRS tax site near you with the{" "}
          <a href={SITE_LOCATOR} target="_blank" rel="noreferrer" className="underline text-emerald-800">IRS site locator</a>.
        </p>
      )}

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">What happens at your visit</h2>
        <ol className="space-y-3">
          {visit.map((v, i) => (
            <li key={v} className="flex gap-3 text-gray-700">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white text-sm font-bold">{i + 1}</span>
              <span>{v}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-2xl bg-emerald-50 border border-emerald-100 p-6 space-y-3">
        <h2 className="text-lg font-semibold text-emerald-900">Bring with you</h2>
        <ul className="space-y-2 text-emerald-900">
          {[
            "Photo ID (for both spouses if filing jointly; both should come)",
            "Social Security cards or ITIN letters for everyone on your return",
            "All your tax forms (W-2s, 1099s and others)",
            "Your phone and the email address you check",
          ].map((item) => (
            <li key={item} className="flex gap-2">
              <Check className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
        <Link to="/documents" className="inline-block text-sm underline text-emerald-800">See the full list of what to have ready</Link>
      </section>

      <div className="flex flex-wrap gap-3">
        <FileOnlineLink className="inline-flex bg-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-700">
          File online instead
        </FileOnlineLink>
        <Link to="/" className="inline-flex px-6 py-3 rounded-lg border border-gray-300 font-semibold hover:bg-gray-50">
          Go Home
        </Link>
      </div>
    </div>
  );
}
