import { SosLiveStatus } from "@/components/sos/sos-live-status";

export default async function SosLivePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SosLiveStatus id={id} />;
}
