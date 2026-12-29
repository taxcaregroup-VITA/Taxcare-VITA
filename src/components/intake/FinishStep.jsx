// Last step: scope result, send TaxCare's copy, and give the taxpayer their own 13614-C.
import { useState, useEffect } from "react";
import { screenScope } from "../../data/scope";
import { bookingUrl } from "../../config";
import { activeLocations } from "../../data/locations";
import LocationCard from "../LocationCard";
// The PDF library is large, so it loads only when a form is actually generated.
const loadFiller = () => import("../../pdf/fill13614C").then((m) => m.fill13614C);
const load14446 = () => import("../../pdf/fill14446").then((m) => m.fill14446);

const LOCATOR = "https://freetaxassistance.for.irs.gov/s/sitelocator";

// Reference like TC-261028-7KQ4M (date + 5 random characters, no look-alike letters).
function newReference() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const rand = crypto.getRandomValues(new Uint8Array(5));
  return `TC-${ymd}-${Array.from(rand, (n) => alphabet[n % alphabet.length]).join("")}`;
}

function saveFile(bytes, filename) {
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export default function FinishStep({ formData, onEdit }) {
  const scope = screenScope(formData);
  const [agree, setAgree] = useState(false);
  const [state, setState] = useState({ phase: "idle" }); // idle | sending | sent | error
  const [downloading, setDownloading] = useState(false);
  const [downloading14446, setDownloading14446] = useState(false);
  const locations = activeLocations();
  // How the taxpayer will finish: "in-person" (drop off at a location) or "online" (video call + portal).
  // Walk-ins can fill out this intake on their phone before they come or while they wait in line, so the end of the
  // intake asks how they'll finish. Set OFFER_IN_PERSON_CHOICE to false to make this intake online-only.
  const OFFER_IN_PERSON_CHOICE = true;
  const askFinishBy = OFFER_IN_PERSON_CHOICE && locations.length > 0;
  const [finishBy, setFinishBy] = useState(askFinishBy ? "" : "online");
  const p = formData.personal || {};
  const name = [p.firstName, p.lastName].filter(Boolean).join(" ");

  // Out of scope: tell staff that a screening happened and why, with no personal details.
  // Sent once per browser session for the same set of reasons, so going back and forth doesn't repeat it.
  const outIds = scope.status === "out" ? scope.hits.filter((h) => h.level === "out").map((h) => h.id).sort() : [];
  const outKey = outIds.join(",");
  useEffect(() => {
    if (!outKey) return;
    const flag = `tc-screened:${outKey}`;
    try {
      if (sessionStorage.getItem(flag)) return;
      sessionStorage.setItem(flag, "1");
    } catch {}
    fetch("/api/screened", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reasons: outKey.split(","), website: "" }),
      keepalive: true,
    }).catch(() => {});
  }, [outKey]);

  const download = async () => {
    setDownloading(true);
    try {
      const fill13614C = await loadFiller();
      const bytes = await fill13614C(formData);
      saveFile(bytes, `Form-13614-C-${(p.lastName || "intake").replace(/[^a-z0-9]/gi, "")}.pdf`);
    } catch (e) {
      alert("Sorry, we couldn't create your form. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const download14446 = async () => {
    setDownloading14446(true);
    try {
      const fill14446 = await load14446();
      const bytes = await fill14446(formData);
      saveFile(bytes, `Form-14446-${(p.lastName || "consent").replace(/[^a-z0-9]/gi, "")}.pdf`);
    } catch (e) {
      alert("Sorry, we couldn't create your form. Please try again.");
    } finally {
      setDownloading14446(false);
    }
  };

  const submit = async () => {
    setState({ phase: "sending" });
    try {
      const submittedAt = new Date().toISOString();
      const reference = newReference();
      const fill13614C = await loadFiller();
      const staffPdf = await fill13614C(formData, { staffSummary: { reference, submittedAt, scope, name } });
      const body = new FormData();
      body.append("pdf", new Blob([staffPdf], { type: "application/pdf" }), "13614-C.pdf");
      body.append("reference", reference);
      body.append("summary", JSON.stringify({ reference, submittedAt, scope, finishBy, formData }));
      body.append("website", ""); // spam trap; real visitors never fill this
      const res = await fetch("/api/submit", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.reference) throw new Error(json.error || "Submit failed");
      setState({ phase: "sent", reference: json.reference });
    } catch (e) {
      setState({ phase: "error", message: e.message });
    }
  };

  const downloadButton = (
    <button
      type="button"
      onClick={download}
      disabled={downloading}
      className="px-6 py-3 rounded-lg border border-emerald-600 text-emerald-800 font-semibold hover:bg-emerald-50 disabled:opacity-50"
    >
      {downloading ? "Preparing your form…" : "Download my Form 13614-C"}
    </button>
  );

  const download14446Button = (
    <button
      type="button"
      onClick={download14446}
      disabled={downloading14446}
      className="px-6 py-3 rounded-lg border border-emerald-600 text-emerald-800 font-semibold hover:bg-emerald-50 disabled:opacity-50"
    >
      {downloading14446 ? "Preparing your form…" : "Download my Form 14446"}
    </button>
  );

  const bookLink = state.phase === "sent" ? bookingUrl(state.reference) : "";
  const bookButton = bookLink ? (
    <a
      href={bookLink}
      target="_blank"
      rel="noreferrer"
      className="inline-flex px-6 py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
    >
      Book my appointment
    </a>
  ) : null;
  const joint = p.maritalStatus === "married";

  if (state.phase === "sent" && finishBy === "in-person") {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-emerald-800">Thank you{p.firstName ? `, ${p.firstName}` : ""}! You're checked in.</h2>
        <p className="text-gray-700">
          Your reference number is <strong className="font-mono">{state.reference}</strong>. Bring it with you, on your phone or written down.
        </p>
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <strong>Already at the library?</strong> Keep your place in line. When it's your turn, show this reference number to the volunteer.
        </p>
        <div className={`grid gap-4 ${locations.length > 1 ? "md:grid-cols-2" : ""}`}>
          {locations.map((loc) => (
            <LocationCard key={loc.id} loc={loc} />
          ))}
        </div>
        <div className="space-y-3 text-gray-700">
          <p><strong>Bring with you:</strong></p>
          <ul className="list-disc ml-6 space-y-1">
            <li>Photo ID{joint ? " for both spouses (both of you should come)" : ""}</li>
            <li>Social Security cards or ITIN letters for everyone on your return</li>
            <li>All your tax forms (W-2s, 1099s and others). <a href="/documents" className="underline text-emerald-800">See the full list</a>.</li>
            <li>Your phone and the email address you check</li>
          </ul>
          <p><strong>What happens next:</strong></p>
          <ol className="list-decimal ml-6 space-y-2">
            <li>At your visit, a volunteer checks your ID, goes over your answers with you, and has you sign Form 14446, the IRS consent form for drop-off service.</li>
            <li>We scan your documents into our secure tax software, and you take all your originals home.</li>
            <li>A volunteer prepares your return, and a second volunteer reviews it.</li>
            <li>We send you an invitation to our secure portal, where you review and sign your return. You can also come back to sign in person. Then we e-file it.</li>
          </ol>
          <p className="text-sm">
            Can't make it in person after all? <a href="/contact" className="underline text-emerald-800">Contact us</a> with your reference number and we'll set up an online appointment instead.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {downloadButton}
          <a href="/" className="px-6 py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700">
            Back to Home
          </a>
        </div>
      </div>
    );
  }

  if (state.phase === "sent") {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-emerald-800">Thank you{p.firstName ? `, ${p.firstName}` : ""}! Your intake was received.</h2>
        <p className="text-gray-700">
          Your reference number is <strong className="font-mono">{state.reference}</strong>. Please keep it for your records.
        </p>
        <div className="space-y-3 text-gray-700">
          <p><strong>What happens next:</strong></p>
          <ol className="list-decimal ml-6 space-y-2">
            <li>
              {bookButton
                ? "Book your 30-minute video appointment (Zoom or Google Meet) with the button below. Your reference number is filled in for you."
                : "A volunteer will contact you, within 1–2 business days to schedule your 30-minute video appointment (Zoom or Google Meet)."}
            </li>
            <li>
              At your appointment, a volunteer confirms your identity, goes over your answers, and explains Form 14446, the IRS consent form for
              virtual tax help. Have your photo ID and the Social Security cards or ITIN letters for everyone on your return
              ready{joint ? ". If you're filing jointly, both spouses need to attend" : ""}.
            </li>
            <li>
              After your appointment, we'll email you an invitation to our secure TaxSlayer portal. Create your login, sign Form 14446
              {joint ? " (both spouses)" : ""}, and upload your tax documents.
            </li>
            <li>A volunteer prepares your return, and a second volunteer reviews it.</li>
            <li>You review and sign your return in the portal, and we e-file it.</li>
          </ol>
          <p>
            See <a href="/documents" className="underline text-emerald-800">what to have ready</a>.
          </p>
        </div>
        <p className="text-gray-700">
          Download your completed Form 13614-C for your records, and your Form 14446 to read before your appointment. We've filled in Form
          14446 for you; you'll sign it in the portal, so there's nothing to print or send back.
        </p>
        <div className="flex flex-wrap gap-3">
          {bookButton}
          {downloadButton}
          {download14446Button}
          <a href="/" className="px-6 py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700">
            Back to Home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-bold">Review and Submit</h2>

      {scope.status === "out" ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 space-y-3">
          <h3 className="text-lg font-semibold text-amber-900">Our volunteers may not be able to prepare your return this year</h3>
          <p className="text-amber-900">
            Our site prepares returns within the IRS's Basic certification. Based on your answers, your return includes:
          </p>
          <ul className="list-disc ml-6 text-amber-900">
            {scope.hits.filter((h) => h.level === "out").map((h) => <li key={h.id}>{h.text}</li>)}
          </ul>
          <p className="text-amber-900">
            Other free IRS volunteer sites may be able to help. Find one near you with the{" "}
            <a href={LOCATOR} target="_blank" rel="noreferrer" className="underline font-semibold text-amber-900">IRS free tax help locator</a>.
            If you think an answer was a mistake, you can go back and change it, or <a href="/contact" className="underline font-semibold text-amber-900">contact us</a>.
          </p>
          <p className="text-sm text-amber-900">Your name and answers have not been sent to anyone. You can still download your completed form below to take to another site.</p>
          <div className="flex flex-wrap gap-3 pt-2">
            {downloadButton}
            <button type="button" onClick={onEdit} className="px-6 py-3 rounded-lg border font-semibold">Go back and change answers</button>
          </div>
        </div>
      ) : (
        <>
          <div className={`rounded-xl border p-5 space-y-2 ${scope.status === "review" ? "border-sky-200 bg-sky-50" : "border-emerald-200 bg-emerald-50"}`}>
            <h3 className="text-lg font-semibold">
              {scope.status === "review" ? "It looks like we can help — a volunteer will confirm a few details" : "Good news — it looks like we can help with your return"}
            </h3>
            {scope.status === "review" && (
              <>
                <p>A volunteer will go over these items with you at your appointment:</p>
                <ul className="list-disc ml-6">{scope.hits.map((h) => <li key={h.id}>{h.text}</li>)}</ul>
              </>
            )}
          </div>

          {askFinishBy ? (
            <fieldset className="space-y-3">
              <legend className="font-semibold text-gray-900 mb-1">How would you like to finish your return?</legend>
              {[
                {
                  value: "in-person",
                  title: `In person at ${locations.map((l) => l.name).join(" or ")}`,
                  text: "Coming in, or already here waiting in line? A volunteer checks your ID, scans your documents, and you take your originals home.",
                },
                {
                  value: "online",
                  title: "Online, with a 30-minute video call",
                  text: "A volunteer checks your ID on Zoom or Google Meet. Then you sign and upload your documents in our secure portal.",
                },
              ].map((o) => (
                <label
                  key={o.value}
                  className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer ${finishBy === o.value ? "border-emerald-500 bg-emerald-50" : "border-gray-200"}`}
                >
                  <input
                    type="radio"
                    name="finishBy"
                    value={o.value}
                    checked={finishBy === o.value}
                    onChange={() => setFinishBy(o.value)}
                    className="mt-1 h-4 w-4 accent-emerald-600"
                  />
                  <span>
                    <span className="block font-medium text-gray-900">{o.title}</span>
                    <span className="block text-sm text-gray-600">{o.text}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          ) : (
            <p className="text-gray-700">
              Next, you'll book a 30-minute video appointment where a volunteer confirms your identity, goes over your answers, and explains
              the IRS consent form for virtual help (Form 14446). After that, you sign the form and upload your documents in our secure portal.
              {locations.length > 0 && (
                <> Prefer to come in person instead? <a href="/locations" className="underline text-emerald-800">See our location</a>.</>
              )}
            </p>
          )}

          <div className="space-y-4">
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 accent-emerald-600" />
              <span className="text-gray-800">
                I confirm my answers are complete and accurate to the best of my knowledge, and I agree to send this information to The TaxCare Group
                so its IRS-certified volunteers can prepare my return. See our <a href="/privacy" className="underline text-emerald-800">privacy policy</a>.
              </span>
            </label>
            {state.phase === "error" && (
              <div role="alert" className="space-y-3">
                <p className="text-red-700">
                  We couldn't send your intake right now. Please try again in a few minutes, or download your form and <a href="/contact" className="underline">contact us</a>.
                </p>
                {downloadButton}
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={submit}
                disabled={!agree || !finishBy || state.phase === "sending"}
                className="px-6 py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {state.phase === "sending" ? "Sending…" : "Submit my intake"}
              </button>
              <button type="button" onClick={onEdit} className="px-6 py-3 rounded-lg border font-semibold">Go back and change answers</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
