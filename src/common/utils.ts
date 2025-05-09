export function isClassExtending(childClass: Function, parentClass: Function) {
  let proto = childClass;

  while (proto) {
    if (proto === parentClass) return true;
    proto = Object.getPrototypeOf(proto);
  }

  return false;
}
export function mergeDefined<T>(obj: T, partial: Partial<T>): T {
  for (const key of Object.keys(partial)) {
    const value = obj[key];
    if (value !== undefined) {
      obj[key] = value;
    }
  }
  return obj;
}
