// Module-resolve hook: the host modules exist only inside herdr-app, so tests map them to stubs.
const STUBS = {
  herdr: new URL("./stubs/herdr.js", import.meta.url).href,
  "gpui-kit": new URL("./stubs/gpui-kit.js", import.meta.url).href,
};

//: (String, Object, (String, Object) -> Resolved) -> Resolved
export function resolve(specifier, context, nextResolve) {
  if (Object.hasOwn(STUBS, specifier)) return { url: STUBS[specifier], shortCircuit: true };
  return nextResolve(specifier, context);
}
