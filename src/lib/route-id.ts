/** Parses the ID of a dynamic route. Returns `null` unless it is a positive integer. */
export function parseRouteId(value: string): number | null {
  const id = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(id) && id > 0 ? id : null;
}
