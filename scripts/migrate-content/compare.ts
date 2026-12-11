// Idempotency check: is everything the migration wants to write already stored?
//
// Objects match when every key we set is equal in the stored document (the database adds
// `id`, `createdAt` and so on). Arrays match element by element. `id` keys are ignored
// because Payload generates them, for example on Lexical link nodes and array rows, so they
// differ on every run.

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const differences = (desired: unknown, stored: unknown, path = ''): string[] => {
  if (desired === undefined) return [];
  if (Array.isArray(desired)) {
    // A missing stored array is the same as an empty one.
    if (desired.length === 0 && (stored === null || stored === undefined)) return [];
    if (!Array.isArray(stored)) return [path || '(root)'];
    if (stored.length !== desired.length) return [`${path}[length]`];
    return desired.flatMap((item, index) => differences(item, stored[index], `${path}[${index}]`));
  }
  if (isPlainObject(desired)) {
    if (!isPlainObject(stored)) return [path || '(root)'];
    return Object.entries(desired)
      .filter(([key]) => key !== 'id')
      .flatMap(([key, value]) => differences(value, stored[key], path ? `${path}.${key}` : key));
  }
  // null and undefined both mean "empty" once stored.
  if ((desired ?? null) === (stored ?? null)) return [];
  return [path || '(root)'];
};
