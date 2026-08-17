export function incidentHref(id: string | null | undefined) {
  if (!id) return "/sos";
  if (id.startsWith("flood-")) return `/flood/${id.slice("flood-".length)}`;
  if (id.startsWith("inc-") || id.startsWith("pin-")) return `/incidents/${id}`;
  return `/sos/${id}`;
}
