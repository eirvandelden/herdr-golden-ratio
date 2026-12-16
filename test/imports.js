// Import specifiers of a module source: static `import ... from`, `export ... from`, bare side-effect
// `import "x"`, and dynamic `import("x")`. A static or bare import counts at the start of a line or
// after `;` or `}`, so one that shares a line with an earlier statement is found too.
const STATIC = /(?:^|[;\n}])\s*(?:import|export)\b[^;]*?\bfrom\s*["']([^"']+)["']/g;
const BARE = /(?:^|[;\n}])\s*import\s*["']([^"']+)["']/g;
const DYNAMIC = /\bimport\s*\(\s*["']([^"']+)["']/g;

//: (String) -> Array[String]
export function importSpecifiers(source) {
  return [STATIC, BARE, DYNAMIC].flatMap((pattern) => [...source.matchAll(pattern)].map((match) => match[1]));
}
