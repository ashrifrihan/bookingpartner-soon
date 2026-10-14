import type { Metadata } from "next";
import ComingSoon from "./ComingSoon";

export const metadata: Metadata = {
  title: "BookingPartner.lk | Coming soon to Sri Lanka",
  description:
    "Every bus in Sri Lanka, booked in one place. Search routes, choose your seat and book your next journey online.",
  openGraph: {
    title: "BookingPartner.lk is coming soon",
    description: "Every bus in Sri Lanka, booked in one place.",
    url: "https://bookingpartner.lk",
    siteName: "BookingPartner.lk",
    images: ["/images/premium_luxury_bus.webp"],
  },
};

export default function ComingSoonPage() {
  return <ComingSoon />;
}
