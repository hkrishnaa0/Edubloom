export function dedupeById<T extends { id: string }>(arr: T[]): T[] {
  return Array.from(new Map(arr.map((it) => [it.id, it])).values());
}
