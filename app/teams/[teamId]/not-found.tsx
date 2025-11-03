'use client';

import { ErrorPage } from "@/app/components/ui/ErrorPage";

export default function TeamNotFound({ params }: { params: { teamId: string } }) {
  return <ErrorPage type="team" searchTerm={params.teamId} />;
} 