export function isClassExtending(childClass: Function, parentClass: Function) {
  let proto = childClass;

  while (proto) {
    if (proto === parentClass) return true;
    proto = Object.getPrototypeOf(proto);
  }

  return false;
}