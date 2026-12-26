import { Link } from "react-router-dom";
import { Monitor, MapPin, ArrowRight } from "lucide-react";
import FileOnlineLink from "../components/FileOnlineLink";
import LocationCard from "../components/LocationCard";
import { activeLocations } from "../data/locations";
import { usesGetYourRefund } from "../config";
import { SITE_LOCATOR } from "../data/site";

// Choose how to file: online (GetYourRefund, or our own intake as a backup) or in person at a location.
export default function GetStarted() {
  const locations = activeLocations();
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-10">
      <div className="space-y-3 max-w-3xl">
        <h1 className="text-3xl md:text-4xl font-extrabold">How would you like to file?</h1>
        <p className="text-lg text-gray-700">
          Either way, your return is prepared for free by IRS-certified volunteers and checked by a second volunteer before it's filed.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 items-start">
        <section className="rounded-2xl border border-gray-100 shadow-sm p-8 space-y-5 bg-white">
          <div className="h-14 w-14 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Monitor className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold">Online, from home</h2>
          {usesGetYourRefund ? (
            <ul className="list-disc ml-5 space-y-2 text-gray-700">
              <li>Sign up on your phone or computer through GetYourRefund, our secure filing partner run by Code for America.</li>
              <li>Answer a few questions and upload photos of your ID and tax documents.</li>
              <li>A volunteer contacts you by phone or secure message with any questions.</li>
              <li>You review and sign your return online, and we e-file it.</li>
            </ul>
          ) : (
            <ul className="list-disc ml-5 space-y-2 text-gray-700">
              <li>Complete the IRS intake form online. It takes about 15 minutes.</li>
              <li>Meet a volunteer for a 30-minute video call to confirm your identity.</li>
              <li>Upload your documents and sign your return in our secure portal.</li>
            </ul>
          )}
          <FileOnlineLink className="inline-flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-700">
            Start online <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </FileOnlineLink>
          {usesGetYourRefund && <p className="text-sm text-gray-500">Opens GetYourRefund in a new tab.</p>}
        </section>

        <section className="rounded-2xl border border-gray-100 shadow-sm p-8 space-y-5 bg-white">
          <div className="h-14 w-14 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
            <MapPin className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold">In person</h2>
          {locations.length ? (
            <>
              <p className="text-gray-700">
                Bring your ID and tax documents. We scan them on the spot, you take your originals home, and we prepare your return.
              </p>
              {locations.map((loc) => (
                <LocationCard key={loc.id} loc={loc} />
              ))}
              <Link to="/locations" className="inline-block underline text-emerald-800 font-medium">
                What to expect and what to bring
              </Link>
            </>
          ) : (
            <p className="text-gray-700">
              We don't have an in-person location open right now. Find a free IRS tax site near you with the{" "}
              <a href={SITE_LOCATOR} target="_blank" rel="noreferrer" className="underline text-emerald-800">IRS site locator</a>.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
