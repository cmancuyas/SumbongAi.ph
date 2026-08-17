import { notFound } from "next/navigation";

import { IncidentDetails } from "@/components/incident-details";
import { getIncident, incidents } from "@/lib/data";

export function generateStaticParams() {
  return incidents.map((incident) => ({ id: incident.id }));
}

export default async function IncidentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const incident = getIncident(id);

  if (!incident) {
    notFound();
  }

  return <IncidentDetails incident={incident} />;
}
