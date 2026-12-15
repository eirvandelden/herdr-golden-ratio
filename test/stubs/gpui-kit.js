// Stub of the gpui-kit host module: `View` loads as a base class but cannot be constructed.
export class View {
  constructor() {
    throw new Error("host module gpui-kit.View called in a node test");
  }
}

export const div = () => {
  throw new Error("host module gpui-kit.div called in a node test");
};
