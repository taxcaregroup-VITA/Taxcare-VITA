import { Link } from "react-router-dom";
import { INCOME_GUIDELINE, SITE_LOCATOR, PHONE, PHONE_HREF } from "../data/site";
import { usesGetYourRefund } from "../config";
import { activeLocations, visitText, visitsFor } from "../data/locations";

const locations = activeLocations();

const faqs = [
  {
    q: "Who can use your service?",
    a: <>VITA sites generally help people who earn about {INCOME_GUIDELINE} or less, people with disabilities, and taxpayers who need help in a language other than English. Everyone on the return needs a valid Social Security number or ITIN.</>,
  },
  {
    q: "Is it really free?",
    a: <>Yes. There are no fees of any kind, and our volunteers may not accept payment or tips.</>,
  },
  {
    q: "What kinds of returns can you prepare?",
    a: <>Our volunteers hold the IRS Basic certification, which covers most wage, retirement, Social Security and unemployment income, and common credits like the earned income and child tax credits. Self-employment, selling stocks or a home, rental income, health savings accounts and Marketplace insurance (Form 1095-A) are outside what we can prepare. We'll let you know before we start.</>,
  },
  {
    q: "What if my return is outside your scope?",
    a: <>Other free IRS volunteer sites may hold more advanced certifications. Find one with the <a href={SITE_LOCATOR} target="_blank" rel="noreferrer" className="underline text-emerald-800">IRS site locator</a>.</>,
  },
  {
    q: "Do I need to visit a location?",
    a: usesGetYourRefund
      ? <>No. You can file online from home through GetYourRefund, our secure filing partner run by Code for America. You upload photos of your documents and sign online, and a volunteer contacts you by phone or secure message with any questions. If you'd rather meet us, you can <Link to="/locations" className="underline text-emerald-800">drop off in person</Link>.</>
      : <>No. You can do everything online: after the online intake, you book a 30-minute Zoom or Google Meet appointment where a volunteer confirms your identity and goes over your answers, then you upload your documents and sign through our secure portal. If you'd rather meet a volunteer, you can also <Link to="/locations" className="underline text-emerald-800">drop off in person</Link>.</>,
  },
  ...(locations.length
    ? [
        {
          q: "Where and when can I get help in person?",
          a: (
            <>
              {locations.map((l) => (
                <span key={l.id} className="block mb-2">
                  <span className="font-medium">{l.name}</span>, {l.address.join(", ")}.{" "}
                  {l.schedule.length
                    ? l.schedule.map((s) => `${s.days}, ${s.hours}`).join("; ") + "."
                    : `Days and hours coming soon (${l.season}).`}
                </span>
              ))}
              See <Link to="/locations" className="underline text-emerald-800">Get Help In Person</Link> for what to expect at your visit.
            </>
          ),
        },
        {
          q: "Do I need an appointment?",
          a: (
            <>
              {visitText[visitsFor(locations[0])] || "Walk-ins are welcome during our hours."}{" "}
              {locations.some((l) => l.queueUrl) &&
                "During our hours, join the line on your phone from home or by scanning the QR code at our table, and we'll let you know when it's your turn."}{" "}
              You can save time by <a href="/intake" className="underline text-emerald-800">filling out your intake form</a> before you come or while you wait.
            </>
          ),
        },
      ]
    : []),
  {
    q: "What should I have ready?",
    a: <>Photo ID, Social Security cards or ITIN letters for everyone on your return, and all your tax forms. If you come in person, bring the originals: we scan them and hand them right back. See the full list on <Link to="/documents" className="underline text-emerald-800">What to Have Ready</Link>.</>,
  },
  {
    q: "How do I reach you?",
    a: <>Email <a href="mailto:info@taxcaregroup.org" className="underline text-emerald-800">info@taxcaregroup.org</a> call or text <a href={PHONE_HREF} className="underline text-emerald-800 whitespace-nowrap">{PHONE}</a>, or use our <Link to="/contact" className="underline text-emerald-800">contact form</Link>. If we miss your call, leave a message. We reply within 1–2 business days, Monday through Friday. Please don't send tax documents or Social Security numbers by email.</>,
  },
  {
    q: "How is my information protected?",
    a: <>See our <Link to="/privacy" className="underline text-emerald-800">privacy policy</Link> and <Link to="/rights" className="underline text-emerald-800">Your Rights</Link>.</>,
  },
];

export default function FAQ() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-8">
      <h1 className="text-3xl md:text-4xl font-extrabold">Frequently Asked Questions</h1>
      <div className="divide-y border-y">
        {faqs.map(({ q, a }) => (
          <details key={q} className="group py-5">
            <summary className="cursor-pointer list-none flex justify-between gap-4 text-lg font-semibold">
              {q}
              <span aria-hidden="true" className="text-emerald-700 group-open:rotate-45 transition">+</span>
            </summary>
            <p className="mt-3 text-gray-700">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
