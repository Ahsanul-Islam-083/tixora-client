import FeaturedEvents from "@/components/FeaturedEvents";
import Hero from "@/components/Hero";
import Statistics from "@/components/Statistics";
import Testimonials from "@/components/Testimonials";
import TopOrganizers from "@/components/TopOrganizers";
import WhyChoose from "@/components/WhyChoose";
import { fetchFeaturedEvents } from "@/lib/api/events/data";
import { fetchFeaturedOrganizations } from "@/lib/api/organizations/data";
import { fetchPublicStats } from "@/lib/api/stats/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tixora | Discover Premium Events & Book Tickets",
  description:
    "Browse upcoming concerts, conferences, festivals, and community events on Tixora. Book tickets securely with Stripe Checkout or host your own events as an organizer.",
};

const reportUnavailable = (label, result) => {
  if (result.status === "rejected") {
    console.error(
      `Homepage ${label} unavailable:`,
      result.reason?.message || result.reason
    );
  }
};

export default async function HomePage() {
  const [eventsResult, organizationsResult, statsResult] =
    await Promise.allSettled([
      fetchFeaturedEvents(6),
      fetchFeaturedOrganizations(4),
      fetchPublicStats(),
    ]);

  reportUnavailable("featured events", eventsResult);
  reportUnavailable("featured organizations", organizationsResult);
  reportUnavailable("public stats", statsResult);

  const featuredEvents =
    eventsResult.status === "fulfilled" ? eventsResult.value : [];
  const organizations =
    organizationsResult.status === "fulfilled" ? organizationsResult.value : [];
  const stats = statsResult.status === "fulfilled" ? statsResult.value : null;

  return (
    <div className="w-full">
      <Hero />
      <FeaturedEvents
        events={featuredEvents}
        unavailable={eventsResult.status === "rejected"}
      />
      <WhyChoose />
      <Statistics
        stats={stats}
        unavailable={statsResult.status === "rejected"}
      />
      <TopOrganizers
        organizations={organizations}
        unavailable={organizationsResult.status === "rejected"}
      />
      <Testimonials />
    </div>
  );
}
