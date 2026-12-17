import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  type RefAttributes,
} from "react";
import { createPortal } from "react-dom";

import { Button } from "./button";
import { cx } from "./internal/cx";
import { useLayout } from "./internal/layout";
import { quiet, unseen } from "./internal/lens";
import { isMenuItem, listen, plateOf, Rows, Surface, type MenuEntry, type MenuItem } from "./internal/menu-rows";
import { kindOf, rehearsing } from "./internal/refraction";
import { createSpring, type Spring } from "./internal/spring";
import { portalContainerOf } from "./internal/svg";

export type { MenuCustomEntry, MenuEntry, MenuItem, MenuLabelEntry } from "./internal/menu-rows";

export interface MenuTriggerRenderProps {
  ref: Ref<HTMLButtonElement>;
  "aria-label": string;
  "aria-haspopup": "menu";
  "aria-expanded": boolean;
  onClick: () => void;
}

export interface MenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  items: MenuEntry[];
  /** Names the trigger and the menu for assistive technology. */
  "aria-label": string;
  /** The trigger's icon. Defaults to an ellipsis. */
  icon?: ReactNode;
  /** The trigger button size when using the default Glisse Button trigger. */
  size?: "sm" | "md" | "lg";
  /** The trigger edge the menu lines up with as it opens across it. */
  align?: "start" | "end";
  /** Optional controlled open state. */
  open?: boolean;
  /** Callback when the menu requests opening or closing. */
  onOpenChange?: (open: boolean) => void;
  /** Optional custom trigger renderer that still morphs into the native Glisse menu card. */
  renderTrigger?: (props: MenuTriggerRenderProps) => ReactNode;
  /** Class name applied to the floating `.lg-menu-card`. */
  cardClassName?: string;
  /** Prevents mousedown/focus stealing so host-page text selections remain intact. */
  preserveSelection?: boolean;
  /** Portals `.lg-menu-card` into the nearest themed container / ShadowRoot so it escapes parent Backdrop Roots. */
  portal?: boolean;
}

type Phase = "closed" | "ahead" | "open" | "leaving";

const STEPS = 20;
const LIT = 16;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

const FALL = [0, 0.02, 0.07, 0.13, 0.21, 0.3, 0.38, 0.47, 0.56, 0.65, 0.73, 0.82, 0.89, 0.95, 0.99, 1, 0.98, 0.92, 0.78, 0.5, 0];
const INSET = [0, 0.07, 0.24, 0.46, 0.69, 0.88, 1, 0.98, 0.89, 0.8, 0.72, 0.64, 0.57, 0.52, 0.42, 0.31, 0.21, 0.1, 0, 0, 0];
const TILT = [0, 0.4, 0.8, 4.5, 9.5, 11.1, 10.1, 8.4, 6.8, 4.9, 2.9, 1.9, 1.1, 0.2, 0, 0, 0, 0, 0, 0, 0];
const LEAN = Math.max(...TILT);
const curve = (points: number[], at: number) => {
  const i = Math.min(points.length - 2, Math.floor(at * (points.length - 1)));
  return points[i]! + (points[i + 1]! - points[i]!) * (at * (points.length - 1) - i);
};

const ellipsis = (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <circle cx="3" cy="8" r="1.4" />
    <circle cx="8" cy="8" r="1.4" />
    <circle cx="13" cy="8" r="1.4" />
  </svg>
);

/**
 * A button that opens into a menu of glass, as on iOS 26: the button leaves
 * its corner as a drop of glass and opens into the card of actions.
 */
export const Menu: ForwardRefExoticComponent<MenuProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<HTMLDivElement, MenuProps>(
  function Menu(
    {
      items,
      "aria-label": label,
      icon = ellipsis,
      size,
      align = "end",
      open: controlledOpen,
      onOpenChange,
      renderTrigger,
      cardClassName,
      preserveSelection = false,
      portal = false,
      className,
      ...props
    },
    ref,
  ) {
    const isControlled = controlledOpen !== undefined;
    const [phase, setPhase] = useState<Phase>(controlledOpen ? "open" : "closed");
    const triggerRef = useRef<HTMLButtonElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const surfaceRef = useRef<HTMLSpanElement>(null);
    const glyphRef = useRef<HTMLSpanElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const plateRef = useRef<HTMLSpanElement>(null);
    const morphRef = useRef<Spring | null>(null);
    const latest = useRef({ items, onOpenChange, isControlled, preserveSelection });
    const [portalContainer, setPortalContainer] = useState<HTMLElement | ShadowRoot | null>(null);
    const mounted = phase !== "closed";
    const ahead = phase === "ahead";

    useEffect(() => {
      latest.current = { items, onOpenChange, isControlled, preserveSelection };
    });

    useLayout(() => {
      if (!portal) {
        setPortalContainer(null);
        return;
      }
      setPortalContainer(portalContainerOf(triggerRef.current));
    }, [portal]);

    useEffect(() => {
      if (!isControlled) return;
      setPhase((current) => {
        if (controlledOpen) return "open";
        if (current === "open") return "leaving";
        return current;
      });
    }, [controlledOpen, isControlled]);

    const setOpenState = useCallback(
      (next: boolean) => {
        if (isControlled) {
          latest.current.onOpenChange?.(next);
          if (!next) setPhase((current) => (current === "open" ? "leaving" : current));
          else setPhase("open");
        } else {
          setPhase(next ? "open" : "leaving");
          latest.current.onOpenChange?.(next);
        }
      },
      [isControlled],
    );

    const drawn = useRef<((drew?: boolean) => void) | null>(null);
    const phaseNow = useRef(phase);
    useEffect(() => {
      phaseNow.current = phase;
      if (ahead) return;
      drawn.current?.(true);
      drawn.current = null;
    });

    useEffect(
      () =>
        rehearsing(
          (done) => {
            if (
              quiet() ||
              phaseNow.current !== "closed" ||
              !triggerRef.current ||
              unseen(triggerRef.current) ||
              triggerRef.current.getRootNode() instanceof ShadowRoot
            ) {
              return done();
            }
            drawn.current = done;
            setPhase("ahead");
          },
          () => setPhase((now) => (now === "ahead" ? "closed" : now)),
          () => `menu|${latest.current.items.length}|${triggerRef.current ? kindOf(triggerRef.current) : ""}`,
          triggerRef.current,
        ),
      [],
    );

    useEffect(() => {
      if (phase === "open") morphRef.current?.set(1);
      if (phase === "leaving") {
        const card = cardRef.current;
        const instant = !card || (card.offsetWidth === 0 && card.offsetHeight === 0);
        morphRef.current?.set(0, instant);
      }
    }, [phase]);

    useEffect(() => {
      if (!mounted) return;
      const trigger = triggerRef.current;
      const card = cardRef.current;
      const surface = surfaceRef.current;
      const glyph = glyphRef.current;
      const content = contentRef.current;
      const plate = plateRef.current;
      if (!trigger || !card || !surface || !glyph || !content || !plate) return;

      const from = { w: trigger.offsetWidth, h: trigger.offsetHeight };
      const to = { w: card.offsetWidth, h: card.offsetHeight };
      const radius = parseFloat(getComputedStyle(card).borderTopLeftRadius) || 20;
      const trailing = (card.dataset.align !== "start") !== (getComputedStyle(card).direction === "rtl");
      card.dataset.held = trailing ? "end" : "start";
      const up = !ahead && rises(trigger, to.h, portal);
      card.dataset.side = up ? "top" : "bottom";

      if (portal && !ahead) {
        const rect = trigger.getBoundingClientRect();
        if (up) {
          const bottom = Math.max(8, Math.min(window.innerHeight - rect.bottom, window.innerHeight - to.h - 8));
          card.style.top = "auto";
          card.style.bottom = `${bottom}px`;
        } else {
          const top = Math.max(8, Math.min(rect.top, window.innerHeight - to.h - 8));
          card.style.top = `${top}px`;
          card.style.bottom = "auto";
        }
        if (trailing) {
          const right = Math.max(8, Math.min(window.innerWidth - rect.right, window.innerWidth - to.w - 8));
          card.style.left = "auto";
          card.style.right = `${right}px`;
        } else {
          const left = Math.max(8, Math.min(rect.left, window.innerWidth - to.w - 8));
          card.style.left = `${left}px`;
          card.style.right = "auto";
        }
      }

      const side = (trailing ? 1 : -1) * (up ? -1 : 1);
      const drop = Math.min(1.85 * from.h, 0.3 * Math.max(0, to.h - from.h));
      content.style.transformOrigin = "0 0";
      glyph.style.width = `${from.w}px`;
      glyph.style.height = `${from.h}px`;
      let leaving = false;
      const shape = createSpring(0, 600, 46, (v) => {
        const t = clamp(v);
        const settled = t === 1;
        const dip = t < 0.4 ? Math.sin((Math.PI * t) / 0.4) ** 2 : 0;
        const grown = clamp((t - 0.27) / 0.73) ** 1.45;
        const w = from.w * (1 - 0.32 * dip) + (to.w - from.w) * grown;
        const fall = drop * curve(FALL, t);
        const tall = Math.min(w * (1 + 0.45 * clamp(t / 0.18) * clamp((0.9 - t) / 0.4)), Math.max(0, to.h - fall));
        const h = Math.max(from.h * (1 - 0.2 * dip) + (to.h - from.h) * grown, tall);
        const left = trailing ? to.w - w - 0.41 * from.w * curve(INSET, t) : 0.41 * from.w * curve(INSET, t);
        const top = up ? to.h - fall - h : fall;
        const lean = side * curve(TILT, t);
        const round = Math.min(w, h) / 2;
        const corner = round + (radius - round) * clamp((t - 0.9) / 0.09) ** 2;
        const egg = curve(TILT, t) / LEAN;
        const head = corner + ((up ? 0.38 : 0.62) * h - corner) * egg;
        const foot = corner + ((up ? 0.62 : 0.38) * h - corner) * egg;
        const corners = (by: number) => `${corner / by}px / ${head / by}px ${head / by}px ${foot / by}px ${foot / by}px`;
        const x = left + w / 2;
        const y = top + h / 2;
        if (settled || t === 0) delete card.dataset.morphing;
        else card.dataset.morphing = "";
        surface.style.width = settled ? "" : `${w}px`;
        surface.style.height = settled ? "" : `${h}px`;
        surface.style.transform = settled ? "" : `translate(${left - (trailing ? to.w - w : 0)}px, ${top}px) rotate(${lean}deg)`;
        surface.style.borderRadius = settled ? "" : corners(1);
        surface.style.setProperty("--lg-landed", settled ? "" : String(clamp((t - 0.9) / 0.09) ** 2));
        surface.style.opacity = String(clamp(t / 0.08));
        trigger.style.opacity = t === 0 || ahead ? "" : String(1 - clamp(t / 0.08));
        glyph.style.opacity = String(1 - clamp((t - 0.06) / 0.16));
        glyph.style.transform = `translate(${x - (trailing ? to.w - from.w / 2 : from.w / 2)}px, ${y - from.h / 2}px) rotate(${lean}deg) scale(${from.w ? w / from.w : 1})`;
        glyph.style.filter = t === 0 ? "" : `blur(${5 * clamp(t / 0.2)}px)`;
        const scale = to.w ? Math.min(1, (1.3 * w) / to.w) : 1;
        const across = left + (w - to.w * scale) / 2;
        content.style.opacity = String(leaving ? clamp((t - 0.55) / 0.45) : clamp((t - 0.3) / 0.4));
        const start = up ? top + h - to.h * scale : top;
        const hidden = Math.max(0, to.h - (scale ? h / scale : h));
        content.style.transform = settled ? "" : `translate(${x}px, ${y}px) rotate(${lean}deg) translate(${across - x}px, ${start - y}px) scale(${scale})`;
        content.style.filter = settled || t < 0.3 ? "" : `blur(${6 * (1 - grown)}px)`;
        content.style.clipPath =
          settled || !scale
            ? ""
            : `inset(${up ? hidden : 0}px ${to.w - (left + w - across) / scale}px ${up ? 0 : hidden}px ${(left - across) / scale}px round ${corners(scale)})`;
        if (leaving && v <= 0) setPhase("closed");
      });
      const morph: Spring = {
        ...shape,
        set(target, instant) {
          leaving = target === 0;
          if (leaving) shape.tune(121, 15.4);
          else shape.tune(600, 46);
          shape.set(target, instant);
        },
      };
      shape.paint();

      const highlight = plateOf(card, plate);

      if (ahead) {
        card.inert = true;
        const row = card.querySelector<HTMLButtonElement>(".lg-menu-item:not(:disabled)");
        let step = 0;
        let frame = requestAnimationFrame(function next() {
          if (step === STEPS + LIT) return setPhase((now) => (now === "ahead" ? "closed" : now));
          if (++step === STEPS + 1) highlight(row);
          shape.set(step > STEPS ? 1 - (0.4 * (STEPS + LIT - step)) / LIT : step / STEPS, true);
          frame = requestAnimationFrame(next);
        });
        return () => {
          cancelAnimationFrame(frame);
          shape.stop();
          card.inert = false;
        };
      }

      morphRef.current = morph;
      const noLayout = from.w === 0 && to.w === 0;
      morph.set(1, noLayout);
      if (!latest.current.preserveSelection) {
        card.querySelector<HTMLButtonElement>(".lg-menu-item:not(:disabled)")?.focus({ preventScroll: true });
      }

      const close = (restoreFocus = true) => {
        setOpenState(false);
        if (restoreFocus && !latest.current.preserveSelection) triggerRef.current?.focus({ preventScroll: true });
      };
      const unlisten = listen(card, highlight, {
        choose(index) {
          const item = latest.current.items[index];
          if (!item || !isMenuItem(item)) return;
          close();
          item.onSelect?.();
        },
        close,
      });

      const outside = (e: Event) => {
        const path = typeof e.composedPath === "function" ? e.composedPath() : [];
        const target = e.target as Node | null;
        const insideCard = path.includes(card) || (target ? card.contains(target) : false);
        const insideTrigger = path.includes(trigger) || (target ? trigger.contains(target) : false);
        if (!insideCard && !insideTrigger) close(false);
      };
      const onEscape = (e: KeyboardEvent) => {
        if (e.key !== "Escape") return;
        e.preventDefault();
        e.stopPropagation();
        close(true);
      };
      document.addEventListener("pointerdown", outside, true);
      document.addEventListener("mousedown", outside, true);
      window.addEventListener("keydown", onEscape, true);
      return () => {
        shape.stop();
        unlisten();
        morphRef.current = null;
        trigger.style.opacity = "";
        document.removeEventListener("pointerdown", outside, true);
        document.removeEventListener("mousedown", outside, true);
        window.removeEventListener("keydown", onEscape, true);
      };
    }, [mounted, ahead, portal, portalContainer, setOpenState]);

    const open = phase === "open";
    const triggerProps: MenuTriggerRenderProps = {
      ref: triggerRef,
      "aria-label": label,
      "aria-haspopup": "menu",
      "aria-expanded": open,
      onClick: () => setOpenState(!open),
    };

    const cardNode = mounted ? (
      <div
        ref={cardRef}
        role="menu"
        aria-label={label}
        aria-hidden={ahead || undefined}
        className={cx("lg-menu-card", cardClassName)}
        data-phase={phase}
        data-lg-extent=""
        data-align={align}
        data-portal={portal ? "" : undefined}
        data-lg-portal={portal ? "" : undefined}
        onMouseDown={(event) => {
          if (preserveSelection) event.preventDefault();
          event.stopPropagation();
        }}
      >
        <Surface at={surfaceRef} />
        <span ref={glyphRef} className="lg-menu-glyph" aria-hidden>
          {icon}
        </span>
        <div ref={contentRef} role="none" className="lg-menu-content">
          <Rows items={items} plate={plateRef} />
        </div>
      </div>
    ) : null;

    return (
      <div ref={ref} className={cx("lg-menu", className)} {...props}>
        {renderTrigger ? renderTrigger(triggerProps) : <Button icon={icon} size={size} {...triggerProps} />}
        {cardNode && (portal ? portalContainer && createPortal(cardNode, portalContainer) : cardNode)}
      </div>
    );
  },
);

function rises(trigger: HTMLElement, height: number, isPortaled: boolean): boolean {
  const at = trigger.getBoundingClientRect();
  let top = 0;
  let bottom = innerHeight;
  if (!isPortaled) {
    for (let around = trigger.parentElement; around; around = around.parentElement) {
      const flow = getComputedStyle(around).overflowY;
      if (!flow || flow === "visible") continue;
      const box = around.getBoundingClientRect();
      top = Math.max(top, box.top);
      bottom = Math.min(bottom, box.bottom);
    }
  }
  const below = bottom - at.top - height;
  const above = at.bottom - height - top;
  return below < 8 && above > below;
}
