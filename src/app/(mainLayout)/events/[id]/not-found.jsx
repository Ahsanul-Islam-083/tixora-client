import EventNotFound from "@/components/EventNotFound";

export const metadata = {
  title: "Event Not Found | Tixora",
  description:
    "The event you are looking for does not exist or is no longer available on Tixora.",
};

export default function EventDetailsNotFound() {
  return <EventNotFound />;
}
