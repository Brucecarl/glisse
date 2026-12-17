const SVG = "http://www.w3.org/2000/svg";

const defsByRoot = new WeakMap<Node, SVGDefsElement>();

/** Returns the CSS tree-scope root (`ShadowRoot` or `Document`) that owns `element`. */
export function filterRootOf(element?: Element | null): ShadowRoot | Document {
  const root = element?.getRootNode();
  return root instanceof ShadowRoot ? root : (element?.ownerDocument ?? document);
}

/** Returns the active element inside `element`'s tree scope (ShadowRoot-safe). */
export function activeElementOf(element?: Element | null): Element | null {
  const scope = filterRootOf(element);
  return "activeElement" in scope ? scope.activeElement : document.activeElement;
}

/** Returns the element at viewport `(x, y)` inside `element`'s tree scope (ShadowRoot-safe). */
export function elementFromPointOf(element: Element | null, x: number, y: number): Element | null {
  const scope = filterRootOf(element);
  if ("elementFromPoint" in scope && typeof scope.elementFromPoint === "function") {
    return scope.elementFromPoint(x, y);
  }
  return document.elementFromPoint?.(x, y) ?? null;
}

/** Resolves the nearest themed ancestor, ShadowRoot, or `document.body` for portaled overlays. */
export function portalContainerOf(element: Element | null): HTMLElement | ShadowRoot | null {
  if (!element) return null;
  const themed = element.closest<HTMLElement>("[data-theme]");
  if (themed) return themed;
  const root = element.getRootNode();
  return root instanceof ShadowRoot ? root : (element.ownerDocument?.body ?? document.body);
}

export function svg(name: string, attributes: Record<string, string | number>): SVGElement {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}

/**
 * The tree scope's hidden `<defs>`, where every filter lives.
 * Inside a ShadowRoot, mounts inside that ShadowRoot so `backdrop-filter: url("#...")`
 * resolves within the same CSS tree scope without touching host `document.body`.
 */
export function container(element?: Element | null): SVGDefsElement {
  const scope = filterRootOf(element);
  const existing = defsByRoot.get(scope);
  if (existing?.isConnected) return existing;

  const root = svg("svg", { width: 0, height: 0, "aria-hidden": "true" });
  root.setAttribute("data-glisse-defs", "");
  root.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
  const defs = svg("defs", {}) as SVGDefsElement;
  root.append(defs);

  const host = scope instanceof ShadowRoot ? scope : (scope.body ?? scope.documentElement);
  host.append(root);
  defsByRoot.set(scope, defs);
  return defs;
}
