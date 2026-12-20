export function omit<T extends object, P extends keyof T>(
  data: T,
  keys: P[],
): Omit<T, P> {
  return Object.entries(data).reduce(
    (result, [key, value]) => {
      if (!keys.includes(key as P)) {
        result[key] = value;
      }

      return result;
    },
    {} as Record<string, unknown>,
  ) as Omit<T, P>;
}

function isObject(data: unknown): data is object {
  return !(data instanceof Date) && !!data && typeof data === 'object';
}

function sortedObj(obj: object): Record<string, unknown> {
  return Object.keys(obj)
    .sort()
    .reduce<Record<string, unknown>>((result, key) => {
      const value = (obj as Record<string, unknown>)[key];

      if (Array.isArray(value)) {
        result[key] = value.map((v) => sortedObj(v));
      } else if (isObject(value)) {
        result[key] = sortedObj(value);
      } else {
        result[key] = value;
      }

      return result;
    }, {});
}

export function normalizePattern(pattern: object): string {
  return JSON.stringify(sortedObj(pattern));
}
