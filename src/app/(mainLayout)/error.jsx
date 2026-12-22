"use client";

import RouteError from "@/components/RouteError";

export default function MainLayoutError({ error, unstable_retry }) {
  return <RouteError error={error} unstable_retry={unstable_retry} />;
}
