import { describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import { container, filterRootOf, Glass, glassUnder, Menu, ToolbarGroup, useInGlass } from "../src/shadow";

describe("Shadow DOM support (glisse/shadow)", () => {
  it("does not inject a <style> tag into document.head when importing glisse/shadow", () => {
    expect(document.head.querySelector("style[data-glisse]")).toBeNull();
  });

  it("mounts SVG filter <defs> inside the element's ShadowRoot instead of document.body", () => {
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });
    const inner = document.createElement("div");
    shadow.append(inner);
    document.body.append(host);

    try {
      expect(filterRootOf(inner)).toBe(shadow);
      const defs = container(inner);
      expect(shadow.contains(defs)).toBe(true);
      expect(document.body.querySelector("svg[data-glisse-defs]")).toBeNull();
    } finally {
      host.remove();
    }
  });

  it("provides useInGlass() inside <Glass> and stops glassUnder at portal boundaries", () => {
    function Probe() {
      const inGlass = useInGlass();
      return <span data-testid="probe">{String(inGlass)}</span>;
    }

    const { getByTestId } = render(
      <Glass>
        <Probe />
        <div data-lg-portal="">
          <div id="portal-child" className="lg-glass" />
        </div>
      </Glass>,
    );

    expect(getByTestId("probe").textContent).toBe("true");
    const portalChild = document.getElementById("portal-child")!;
    expect(glassUnder(portalChild)).toBeNull();
  });

  it("portals Menu card into the themed ShadowRoot container and supports controlled open + preserveSelection", () => {
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });
    const appRoot = document.createElement("div");
    appRoot.setAttribute("data-theme", "dark");
    shadow.append(appRoot);
    document.body.append(host);

    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    try {
      render(
        <ToolbarGroup>
          <Menu
            aria-label="Actions"
            portal
            open
            preserveSelection
            onOpenChange={onOpenChange}
            items={[
              { kind: "label", label: "Group" },
              { label: "Run", onSelect },
            ]}
          />
        </ToolbarGroup>,
        { container: appRoot },
      );

      const group = appRoot.querySelector(".lg-toolbar-group")!;
      const card = appRoot.querySelector<HTMLElement>(".lg-menu-card")!;
      expect(card).toBeTruthy();
      expect(group.contains(card)).toBe(false);
      expect(appRoot.contains(card)).toBe(true);

      const mouseDown = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
      card.dispatchEvent(mouseDown);
      expect(mouseDown.defaultPrevented).toBe(true);

      fireEvent.click(card.querySelector(".lg-menu-item")!);
      expect(onSelect).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenCalledWith(false);
    } finally {
      host.remove();
    }
  });
});
