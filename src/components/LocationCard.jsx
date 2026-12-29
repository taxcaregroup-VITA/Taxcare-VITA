import { MapPin, Clock, CalendarDays } from "lucide-react";
import { mapLink, visitText, visitsFor } from "../data/locations";

export default function LocationCard({ loc }) {
  return (
    <article className="rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4 bg-white">
      <div>
        <h3 className="text-xl font-semibold text-gray-900">{loc.name}</h3>
        {loc.host && <p className="text-sm text-gray-500">{loc.host}</p>}
      </div>
      <div className="flex gap-3 text-gray-700">
        <MapPin className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          {loc.address.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <a href={mapLink(loc)} target="_blank" rel="noreferrer" className="text-sm underline text-emerald-800">
            Get directions
          </a>
        </div>
      </div>
      <div className="flex gap-3 text-gray-700">
        <Clock className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          {loc.schedule.length ? (
            loc.schedule.map((s) => (
              <p key={s.days}>
                <span className="font-medium">{s.days}:</span> {s.hours}
              </p>
            ))
          ) : (
            <p>Days and hours coming soon.</p>
          )}
          {loc.season && <p className="text-sm text-gray-500">{loc.season}</p>}
        </div>
      </div>
      {visitText[visitsFor(loc)] && (
        <div className="flex gap-3 text-gray-700">
          <CalendarDays className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>{visitText[visitsFor(loc)]}</p>
        </div>
      )}
      {loc.note && <p className="text-sm text-gray-600">{loc.note}</p>}
      {/* Buttons: walk-in line, intake form, booking (each hidden until its link is set, except the form) */ (
        <div className="flex flex-wrap gap-3 pt-1">
          {loc.queueUrl && (
            <a href={loc.queueUrl} target="_blank" rel="noreferrer" className="inline-flex bg-emerald-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-emerald-700">
              Join the line
            </a>
          )}
          <a href="/intake" className="inline-flex px-5 py-2.5 rounded-lg border border-emerald-600 text-emerald-800 font-semibold hover:bg-emerald-50">
            Fill out your form
          </a>
          {loc.bookingUrl && (
            <a href={loc.bookingUrl} target="_blank" rel="noreferrer" className="inline-flex px-5 py-2.5 rounded-lg border border-emerald-600 text-emerald-800 font-semibold hover:bg-emerald-50">
              Book a drop-off time
            </a>
          )}
        </div>
      )}
    </article>
  );
}
