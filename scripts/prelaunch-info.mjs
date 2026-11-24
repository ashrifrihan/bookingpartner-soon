import { PHONE, PHONE_INTL } from "./seo-content.mjs";

export const infoPages = [
  {
    slug: "guides/sri-lanka-bus-timetable",
    title: "How to Check a Bus Timetable in Sri Lanka",
    description: "Check bus times, travel dates and boarding points for Colombo, Batticaloa, Jaffna and Kalmunai while BookingPartner.lk prepares to launch.",
    sections: [
      ["Where to check a departure", 'For an SLTB service, open the <a href="https://sltb.eseat.lk/bus/schedules">SLTB timetable</a>, select your departure and destination towns, then set the time range. We checked these search options on 22 November 2026. For a private bus, ask its operator about your exact travel date, pickup point and fare. BookingPartner.lk is currently collecting launch signups.'],
      ["Colombo and Batticaloa", 'Check the departure town and travel date for each leg. The <a href="/bus/colombo-to-batticaloa/">Colombo to Batticaloa guide</a> and <a href="/bus/batticaloa-to-colombo/">Batticaloa to Colombo guide</a> cover opposite directions. Ask where the bus stops before arranging a pickup.'],
      ["Night buses to Jaffna", 'For a <a href="/bus/colombo-to-jaffna/">Colombo to Jaffna journey</a>, check which calendar day the departure falls on. A Saturday 00:15 departure, for example, calls for arriving on Friday night. Confirm the arrival date separately.'],
      ["Highway buses and Kalmunai departures", 'For a highway service, confirm the terminal and whether the bus stops where you intend to board. For a <a href="/bus/kalmunai-to-colombo/">Kalmunai to Colombo bus</a>, ask for the time at your pickup point as well as the departure time at the starting stand.'],
    ],
  },
  {
    slug: "about",
    title: "About BookingPartner.lk",
    description: "Learn about the planned Sri Lankan bus booking service and its first routes.",
    sections: [
      ["Bus booking in Sri Lanka", "BookingPartner.lk is preparing an intercity bus booking service. Passengers will be able to compare departures, choose a seat and receive a digital ticket."],
      ["First routes", 'We are preparing for travel between Colombo and two Eastern Province towns, <a href="/bus/colombo-to-kalmunai/">Kalmunai</a> and <a href="/bus/colombo-to-akkaraipattu/">Akkaraipattu</a>, in both directions. Boarding points, departures and fares depend on confirmation from participating operators.'],
      ["Launch updates", 'Join the <a href="/#early">launch waitlist</a> to hear when booking opens. Bus operators can <a href="/contact/">contact the team</a> about participating.'],
    ],
  },
  {
    slug: "contact",
    title: "Contact BookingPartner.lk",
    description: "Contact the BookingPartner.lk team about launch alerts, initial routes or operator participation.",
    sections: [
      ["Passengers and bus operators", `Call <a href="tel:${PHONE_INTL}">${PHONE}</a>, <a href="https://wa.me/${PHONE_INTL.slice(1)}">message us on WhatsApp</a> or email <a href="mailto:support@bookingpartner.lk">support@bookingpartner.lk</a>.`],
      ["What to include", "For a route question, tell us your departure town, destination and direction of travel. For operator enquiries, include your operator name and the routes you serve."],
      ["Waitlist requests", 'To correct or remove a signup, contact us with the number you registered. See the <a href="/privacy-policy/">pre-launch privacy policy</a> for the information processed by the form.'],
    ],
  },
  {
    slug: "privacy-policy",
    title: "Pre-launch Privacy Policy",
    description: "How BookingPartner.lk handles launch waitlist details and how to request removal.",
    sections: [
      ["When you join the waitlist", "We ask for your mobile number to send a launch notification. The signup service processes your number, language, signup time, signup source and IP address. It supports recording these details in Google Sheets."],
      ["When you browse", "The homepage saves your language preference in your browser. You can clear it by deleting the site’s browser storage. Following a WhatsApp link opens WhatsApp, where its privacy settings apply."],
      ["Questions and removal requests", 'Contact <a href="mailto:support@bookingpartner.lk">support@bookingpartner.lk</a> to ask about your signup, correct your number or request removal from the launch list.'],
    ],
  },
  {
    slug: "terms-of-service",
    title: "Pre-launch Terms of Service",
    description: "How the BookingPartner.lk launch waitlist works and what the published route guides cover.",
    sections: [
      ["Using the launch site", "This site provides information about a planned bus booking service. Joining the waitlist requests a launch alert. It does not reserve a seat, issue a ticket or require payment. Use a mobile number you are authorised to register."],
      ["Planning travel", "Route guides describe planned coverage. Road distances are approximate. Confirm departure times, boarding points and fares with the operator before travelling."],
      ["Questions", 'For help with the launch site or waitlist, <a href="/contact/">contact BookingPartner.lk</a>.'],
    ],
  },
];
