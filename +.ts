import snapshot from "./awesome-tuis.json" with { type: "json" };

/** The parsed Awesome TUIs snapshot: `{ revision, groups }` from the pinned upstream revision. */
export default snapshot;
export const { revision, groups } = snapshot;
