'use client';

import { ErrorPage } from "@/app/components/ui/ErrorPage";

export default function VenueNotFound({ params }: { params: { venueId: string } }) {
  return <ErrorPage type="venue" searchTerm={params.venueId} />;
} 