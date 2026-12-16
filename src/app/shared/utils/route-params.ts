/**
 * Values in the URL are always text. Use this to turn an optional id from the URL into a number:
 *
 *   readonly projectId = input(undefined, { transform: optionalNumber });
 *
 * It stays undefined when the URL has no such id, for example on /projects/new.
 */
export function optionalNumber(value: string | undefined): number | undefined {
  return value === undefined ? undefined : Number(value);
}
