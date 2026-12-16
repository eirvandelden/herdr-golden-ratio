// Stub of the herdr host module: every export throws, so a test never touches the app by accident.
const refuse = (name) => () => {
  throw new Error(`host module herdr.${name} called in a node test`);
};

export const exec = refuse("exec");
export const focused = refuse("focused");
export const panes = refuse("panes");
export const props = refuse("props");
export const run = refuse("run");
