'use client';

import { ErrorPage } from "@/app/components/ui/ErrorPage";

export default function MetroNotFound({ params }: { params: { metroId: string } }) {
  return <ErrorPage type="metro" searchTerm={params.metroId} />;
} 