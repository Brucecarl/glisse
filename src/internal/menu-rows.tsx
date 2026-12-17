import type { JSX, ReactNode, RefObject } from "react";

import { stretches } from "./press";
import { useRefraction } from "./refraction";
import { createSpring } from "./spring";
import { activeElementOf, elementFromPointOf } from "./svg";

export interface MenuItem {
  label: ReactNode;
  /** Drawn ahead of the label. Where any action has one, the labels of all line up past it. */
  icon?: ReactNode;
  /** Drawn at the trailing edge of the row (e.g. a checkmark for a selected option). */
  trailing?: ReactNode;
  onSelect?: () => void;
  destructive?: boolean;
  disabled?: boolean;
  title?: string;
}

export interface MenuLabelEntry {
  kind: "label";
  label: ReactNode;
}

export interface MenuCustomEntry {
  kind: "custom";
  key: string;
  content: ReactNode;
}

export type MenuEntry = MenuItem | "separator" | MenuLabelEntry | MenuCustomEntry;

export function isMenuItem(entry: MenuEntry): entry is MenuItem {
  return entry !== "separator" && !("kind" in entry);
}

/** A menu's glass, separate so it can grow and bend as the menu opens. */
export function Surface({ at }: { at: RefObject<HTMLSpanElement | null> }): JSX.Element {
  useRefraction(at);
  return <span ref={at} className="lg-glass lg-menu-surface" aria-hidden />;
}

/** What a menu's card lists, over the plate that lights the row under the pointer. */
export function Rows({ items, plate }: { items: MenuEntry[]; plate: RefObject<HTMLSpanElement | null> }): JSX.Element {
  const icons = items.some((item) => isMenuItem(item) && item.icon != null);
  return (
    <>
      <span ref={plate} className="lg-menu-plate" aria-hidden />
      {items.map((item, i) => {
        if (item === "separator") {
          return <div key={i} role="separator" className="lg-menu-separator" />;
        }
        if ("kind" in item) {
          if (item.kind === "label") {
            return (
              <div key={i} className="lg-menu-label">
                {item.label}
              </div>
            );
          }
          return (
            <div key={item.key} className="lg-menu-custom">
              {item.content}
            </div>
          );
        }
        return (
          <button
            key={i}
            type="button"
            role="menuitem"
            className="lg-menu-item"
            data-index={i}
            data-destructive={item.destructive ? "" : undefined}
            disabled={item.disabled}
            title={item.title}
          >
            {icons && (
              <span className="lg-menu-icon" aria-hidden>
                {item.icon}
              </span>
            )}
            <span className="lg-menu-text">{item.label}</span>
            {item.trailing != null && <span className="lg-menu-trailing">{item.trailing}</span>}
          </button>
        );
      })}
    </>
  );
}

/** What a row is named for typeahead: its label without any text inside its icon. */
const named = (row: HTMLElement) =>
  [...row.childNodes]
    .filter((node) => !(node instanceof Element && node.classList.contains("lg-menu-icon")))
    .map((node) => node.textContent)
    .join("")
    .trim()
    .toLowerCase();

const TYPING = 1000;

const resistance = (v: number) => Math.sign(v) * 7 * (1 - Math.exp((-Math.abs(v) * 0.12) / 7));

export type Highlight = (row: HTMLButtonElement | null) => void;

/** Moves a card's plate under one row, or hides it. */
export function plateOf(card: HTMLElement, plate: HTMLElement): Highlight {
  let current: HTMLButtonElement | null = null;
  return (row) => {
    if (current === row) return;
    const first = !current;
    current = row;
    if (!row) {
      delete card.dataset.scrubbing;
      plate.style.opacity = "0";
      return;
    }
    card.dataset.scrubbing = "";
    plate.style.width = `${row.offsetWidth}px`;
    plate.style.height = `${row.offsetHeight}px`;
    if (first) plate.style.transition = "none";
    plate.style.transform = `translate(${row.offsetLeft}px, ${row.offsetTop}px)`;
    plate.style.opacity = "1";
    if (first) {
      void plate.offsetWidth;
      plate.style.transition = "";
    }
  };
}

/**
 * Scrubbing, dragging, keyboard navigation and typeahead on a menu's card.
 * `on.choose` takes the chosen row's index in `items`; `on.close` is told
 * whether to return focus to what opened the menu.
 */
export function listen(
  card: HTMLElement,
  highlight: Highlight,
  on: { choose(index: number): void; close(restoreFocus: boolean): void },
): () => void {
  const rows = () => [...card.querySelectorAll<HTMLButtonElement>(".lg-menu-item:not(:disabled)")];
  const offset = { scale: 1, x: 0, y: 0 };
  const paint = () => {
    card.style.scale = String(offset.scale);
    card.style.translate = `${offset.x}px ${offset.y}px`;
  };
  const scale = createSpring(1, 650, 36, (v) => {
    offset.scale = v;
    paint();
  });
  const x = createSpring(0, 600, 30, (v) => {
    offset.x = v;
    paint();
  });
  const y = createSpring(0, 600, 30, (v) => {
    offset.y = v;
    paint();
  });

  let gesture: { id: number; x: number; y: number; stretches: boolean } | null = null;
  let suppressClickUntil = 0;
  let typed = "";
  let typedAt = -Infinity;

  const rowAt = (clientX: number, clientY: number) => {
    const row = elementFromPointOf(card, clientX, clientY)?.closest<HTMLButtonElement>(".lg-menu-item");
    return row && !row.disabled && card.contains(row) ? row : null;
  };

  const down = (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return;
    if ((e.target as Element)?.closest(".lg-menu-custom")) return;
    gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, stretches: stretches(card) };
    card.setPointerCapture?.(e.pointerId);
    card.dataset.pressed = "";
    scale.set(1 + 5 / Math.max(card.offsetWidth, card.offsetHeight, 200));
    highlight(rowAt(e.clientX, e.clientY));
  };

  const move = (e: PointerEvent) => {
    if (!gesture) {
      const row = e.pointerType === "mouse" ? rowAt(e.clientX, e.clientY) : null;
      if (row) highlight(row);
      else if ((e.target as Element)?.closest(".lg-menu-custom")) highlight(null);
      return;
    }
    if (e.pointerId !== gesture.id) return;
    highlight(rowAt(e.clientX, e.clientY));
    if (!gesture.stretches) return;
    x.set(resistance(e.clientX - gesture.x), true);
    y.set(resistance(e.clientY - gesture.y), true);
  };

  const end = (e: PointerEvent) => {
    if (e.pointerId !== gesture?.id) return;
    const chosen = e.type === "pointerup" ? rowAt(e.clientX, e.clientY) : null;
    highlight(null);
    gesture = null;
    delete card.dataset.pressed;
    scale.set(1);
    x.set(0);
    y.set(0);
    if (chosen) {
      suppressClickUntil = performance.now() + 500;
      chosen.click();
    }
  };

  const leave = (e: PointerEvent) => {
    if (!gesture && e.pointerType === "mouse") highlight(null);
  };

  const click = (e: MouseEvent) => {
    const row = (e.target as Element).closest<HTMLButtonElement>(".lg-menu-item");
    if (!row || (e.detail !== 0 && performance.now() < suppressClickUntil)) return;
    on.choose(Number(row.dataset.index));
  };

  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      on.close(true);
    } else if (e.key === "Tab") {
      on.close(false);
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      if (!gesture) highlight(null);
      const list = rows();
      if (!list.length) return;
      const i = list.indexOf(activeElementOf(card) as HTMLButtonElement);
      const next =
        e.key === "Home" || (i < 0 && e.key === "ArrowDown")
          ? 0
          : e.key === "End" || i < 0
            ? list.length - 1
            : (i + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length;
      list[next]?.focus();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = performance.now();
      if (now - typedAt > TYPING) typed = "";
      if (e.key === " " && !typed) return;
      e.preventDefault();
      typed += e.key.toLowerCase();
      typedAt = now;
      const again = [...typed].every((letter) => letter === typed[0]);
      const sought = again ? typed[0]! : typed;
      const list = rows();
      if (!list.length) return;
      const from = list.indexOf(activeElementOf(card) as HTMLButtonElement) + (again ? 1 : 0);
      const found = list.map((_, offset) => list[(from + offset + list.length) % list.length]!).find((row) => named(row).startsWith(sought));
      if (!found) return;
      if (!gesture) highlight(null);
      found.focus();
    }
  };

  card.addEventListener("pointerdown", down);
  card.addEventListener("pointermove", move);
  card.addEventListener("pointerleave", leave);
  card.addEventListener("pointerup", end);
  card.addEventListener("pointercancel", end);
  card.addEventListener("lostpointercapture", end);
  card.addEventListener("click", click);
  card.addEventListener("keydown", key);
  return () => {
    [scale, x, y].forEach((spring) => spring.stop());
    card.removeEventListener("pointerdown", down);
    card.removeEventListener("pointermove", move);
    card.removeEventListener("pointerleave", leave);
    card.removeEventListener("pointerup", end);
    card.removeEventListener("pointercancel", end);
    card.removeEventListener("lostpointercapture", end);
    card.removeEventListener("click", click);
    card.removeEventListener("keydown", key);
  };
}
