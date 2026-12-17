
import { ButtonHTMLAttributes, CSSProperties, ElementType, ForwardRefExoticComponent, HTMLAttributes, InputHTMLAttributes, LiHTMLAttributes, ReactElement, ReactNode, Ref, RefAttributes, RefObject, SelectHTMLAttributes } from "react";
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Shown before the label. On its own, the button is a circle; give it an `aria-label`. */
  icon?: ReactNode;
  /** `glass` is clear; `filled` fills it with the accent colour, for the primary action. */
  variant?: "glass" | "filled";
  /** Marks an action that deletes or can't be undone: red glass, with a white label. */
  destructive?: boolean;
  /** Any CSS colour. Tints a glass button's label, a filled button's fill, or a destructive button's glass. */
  tint?: string;
  /** Whether it's busy with what it was pressed for. A Spinner takes its icon's place; it keeps its look and its focus, and takes no presses. */
  loading?: boolean;
  /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
  size?: "sm" | "md" | "lg";
}
declare const Button: ForwardRefExoticComponent<ButtonProps & RefAttributes<HTMLButtonElement>>;
interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "checked" | "defaultChecked" | "onChange"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Neither on nor off: some of what it stands for is on. */
  indeterminate?: boolean;
}
/** A box that's ticked or not, as a macOS checkbox. It's the browser's own, so it labels and submits as one. */
declare const Checkbox: ForwardRefExoticComponent<CheckboxProps & RefAttributes<HTMLInputElement>>;
interface ComboboxItem {
  value: string;
  /** What it reads as, in the list and in the field. Defaults to its value. */
  label?: string;
  disabled?: boolean;
}
interface ComboboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size"> {
  items: ComboboxItem[];
  /** The chosen item's value, or null with none chosen, when controlled. */
  value?: string | null;
  /** The value it starts with, when uncontrolled. */
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** What's typed in the field, when controlled. */
  inputValue?: string;
  /** Called as what's typed changes, as to fetch the items that match it. */
  onInputValueChange?: (text: string) => void;
  /** Whether an item is listed for what's typed. Defaults to its label holding it, in either case. */
  filter?: (item: ComboboxItem, text: string) => boolean;
  /** Its field's height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
  size?: "sm" | "md" | "lg";
  /** What the list says when nothing matches. */
  empty?: ReactNode;
  /** Shown before the text, such as a magnifying glass. */
  icon?: ReactNode;
  style?: CSSProperties;
}
/**
 * A field of glass that lists what matches as it's typed in, to choose one
 * of: the list is a card of glass under the field, or over it where there's
 * more room.
 */
declare const Combobox: ForwardRefExoticComponent<ComboboxProps & RefAttributes<HTMLInputElement>>;
interface MenuItem {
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
interface MenuLabelEntry {
  kind: "label";
  label: ReactNode;
}
interface MenuCustomEntry {
  kind: "custom";
  key: string;
  content: ReactNode;
}
type MenuEntry = MenuItem | "separator" | MenuLabelEntry | MenuCustomEntry;
interface ContextMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "aria-label"> {
  items: MenuEntry[];
  /** Names the menu for assistive technology. */
  "aria-label": string;
  /** Leaves the area with the browser's own menu. */
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
}
/**
 * An area whose own menu opens where it's right-clicked, or pressed and held
 * by a finger: a card of glass as a menu's, grown out of the point.
 */
declare const ContextMenu: ForwardRefExoticComponent<ContextMenuProps & RefAttributes<HTMLDivElement>>;
interface DialogProps extends Omit<HTMLAttributes<HTMLDialogElement>, "title"> {
  /** Whether it's open, when controlled. */
  open?: boolean;
  /** Whether it starts open, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called as it asks to open or close: Escape and a press outside ask it to close. */
  onOpenChange?: (open: boolean) => void;
  /** What it asks or says, in a line. Names the dialog. */
  title?: ReactNode;
  /** More about it, under the title. */
  description?: ReactNode;
  /** The buttons along its bottom edge, the one to press last. */
  actions?: ReactNode;
  /** Whether Escape or a press outside closes it. An alert that needs an answer isn't. */
  dismissible?: boolean;
  children?: ReactNode;
}
/**
 * A card of glass in the middle of the window that asks or says one thing,
 * as a macOS alert does, and holds the page until it's answered.
 */
declare const Dialog: ForwardRefExoticComponent<DialogProps & RefAttributes<HTMLDialogElement>>;
/** True when rendered inside a `<Glass>` surface. */
declare const useInGlass: () => boolean;
interface GlassProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Which of Apple's two glasses it is. `regular` frosts what's behind it, so
   * what's on it reads over anything. `clear` lets what's behind it through,
   * bent at its rim but hardly softened: for over pictures and video, with
   * bold content on it. Left out, it's the glass every Glisse control is made of.
   */
  variant?: "regular" | "clear";
  /** Whether it answers a press as a control's glass does: it lights up under the pointer, grows, and flexes after a drag. */
  interactive?: boolean;
  /** A colour that tints the glass. */
  tint?: string;
  /** Enables edge refraction on large frames above 80,000 px². */
  refractLarge?: boolean;
}
/**
 * The material itself, as SwiftUI's `glassEffect`: a surface that bends,
 * frosts and lights what's behind it, in the shape its border radius gives it.
 */
declare const Glass: ForwardRefExoticComponent<GlassProps & RefAttributes<HTMLDivElement>>;
interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Shown before the text, such as a person or envelope glyph. */
  icon?: ReactNode;
  /** Shown after the text, at the field's far end: the key that brings the caret to it, a unit, a button. */
  trailing?: ReactNode;
  /** Whether it has a button that clears it, once it has text. A search field does unless this is `false`. */
  clearable?: boolean;
  /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
  size?: "sm" | "md" | "lg";
}
declare const Input: ForwardRefExoticComponent<InputProps & RefAttributes<HTMLInputElement>>;
interface MenuTriggerRenderProps {
  ref: Ref<HTMLButtonElement>;
  "aria-label": string;
  "aria-haspopup": "menu";
  "aria-expanded": boolean;
  onClick: () => void;
}
interface MenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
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
/**
 * A button that opens into a menu of glass, as on iOS 26: the button leaves
 * its corner as a drop of glass and opens into the card of actions.
 */
declare const Menu: ForwardRefExoticComponent<MenuProps & RefAttributes<HTMLDivElement>>;
interface ModalProps extends Omit<HTMLAttributes<HTMLDialogElement>, "title"> {
  /** Whether it's open, when controlled. */
  open?: boolean;
  /** Whether it starts open, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called as it asks to open or close: its close button, Escape and a press outside ask it to close. */
  onOpenChange?: (open: boolean) => void;
  /** What it's for, in its top bar. Names the modal. */
  title?: ReactNode;
  /** A button in its top corner that closes it. Left out with `false`. */
  closeButton?: boolean;
  /** What sits in its top corner, as a Done button does. The close button then takes the other corner. */
  action?: ReactNode;
  /** The buttons along its bottom edge, the one to press last. */
  footer?: ReactNode;
  /** Whether Escape or a press outside closes it. Its close button always does. */
  dismissible?: boolean;
  /** The size of every Button, Input, Select, Stepper and Segmented Control inside that sets none: `sm` 28, `md` 32 or `lg` 40 px. */
  size?: "sm" | "md" | "lg";
  children?: ReactNode;
}
/** The bar across its top, which what it holds scrolls under: a `ModalTitle`, a `ModalClose`, a `ModalAction`. */
declare const ModalHeader: ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>>;
/** What it's for, in the middle of its header. Names the modal. */
declare const ModalTitle: ForwardRefExoticComponent<HTMLAttributes<HTMLHeadingElement> & RefAttributes<HTMLHeadingElement>>;
/** What sits in its header's far corner, as a Done button does. A close button beside it takes the other corner. */
declare const ModalAction: ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>>;
/** A button that closes it. With nothing in it, the cross for its header's corner; with a label, a button as any other. */
declare const ModalClose: ForwardRefExoticComponent<ButtonProps & RefAttributes<HTMLButtonElement>>;
/** What it holds, which scrolls under its header when it's taller than the window. */
declare const ModalBody: ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>>;
/** The buttons along its bottom edge, the one to press last. */
declare const ModalFooter: ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>>;
interface ModalParts {
  Header: typeof ModalHeader;
  Title: typeof ModalTitle;
  Action: typeof ModalAction;
  Close: typeof ModalClose;
  Body: typeof ModalBody;
  Footer: typeof ModalFooter;
}
/**
 * A panel of glass in the middle of the window for whatever a page needs to
 * ask for at length, as a form: it holds the page until it's closed, and
 * what it holds scrolls when it's taller than the window.
 */
declare const Modal: ForwardRefExoticComponent<ModalProps & RefAttributes<HTMLDialogElement>> & ModalParts;
interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** How far along it is, from 0 to `max`. Left out, it isn't known, and the bar keeps moving. */
  value?: number;
  max?: number;
}
/** A bar that fills as something gets done, as a macOS progress bar. */
declare const Progress: ForwardRefExoticComponent<ProgressProps & RefAttributes<HTMLDivElement>>;
interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** How wide it is: 16, 20 or 32 px. */
  size?: "sm" | "md" | "lg";
}
/** Spokes that light in turn while something of unknown length goes on, as a macOS spinning progress indicator. */
declare const Spinner: ForwardRefExoticComponent<SpinnerProps & RefAttributes<HTMLSpanElement>>;
interface RadioGroupItem {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}
interface RadioGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  items: RadioGroupItem[];
  /** The chosen item's `value`, or `null` for none. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** The name its value is submitted under in a form. */
  name?: string;
  disabled?: boolean;
  /** Whether its items run down the page or across it. */
  orientation?: "vertical" | "horizontal";
}
/** A choice of one from a few, as macOS radio buttons. They're the browser's own, so the arrows move the choice and a form submits it. */
declare const RadioGroup: ForwardRefExoticComponent<RadioGroupProps & RefAttributes<HTMLDivElement>>;
interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * How deep the bar that lies over its top is, in px or as a CSS length.
   * What it holds starts under the bar, and softens as it scrolls up behind
   * it. With none, it softens at its top edge alone.
   */
  bar?: number | string;
  /**
   * How deep what lies over its bottom is, such as a sidebar's footer. What
   * it holds ends above it, and softens as it scrolls down behind it.
   */
  foot?: number | string;
}
/**
 * A view that scrolls under a bar, as a window's content does under its
 * toolbar on macOS: what passes behind the bar is blurred and faded down to
 * a line at the bar's foot, and the scroller starts below it. `className`
 * and `style` size the area; everything else, and the ref, is the view's
 * that scrolls.
 */
declare const ScrollArea: ForwardRefExoticComponent<ScrollAreaProps & RefAttributes<HTMLDivElement>>;
type SearchFieldProps = Omit<InputProps, "type">;
/** An `Input` for searching: a magnifier icon, a "Search" placeholder and, once it has text, a button that clears it. */
declare const SearchField: ForwardRefExoticComponent<SearchFieldProps & RefAttributes<HTMLInputElement>>;
interface SegmentedControlItem {
  value: string;
  label: ReactNode;
}
interface SegmentedControlProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  items: SegmentedControlItem[];
  /** The selected segment's `value`, or `null` for none. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
  size?: "sm" | "md" | "lg";
}
/**
 * A choice between a few options, as iOS 26's segmented control: a thumb on a
 * track that, held or dragged, lifts into a lens over the labels.
 */
declare const SegmentedControl: ForwardRefExoticComponent<SegmentedControlProps & RefAttributes<HTMLDivElement>>;
interface SelectItem {
  value: string;
  label: string;
  disabled?: boolean;
}
interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "value" | "defaultValue" | "onChange" | "multiple" | "size"> {
  items: SelectItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  style?: CSSProperties;
  /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
  size?: "sm" | "md" | "lg";
}
/**
 * A button of glass that shows one choice and pops up the rest, as a macOS
 * pop-up button. The list is the browser's own, so it's the system's on a
 * phone, and it labels and submits as a select.
 */
declare const Select: ForwardRefExoticComponent<SelectProps & RefAttributes<HTMLSelectElement>>;
/** A height a sheet rests at: a fraction of the window from 0 to 1, or a length in pixels such as `"320px"`. */
type SheetSnapPoint = number | string;
interface SheetProps extends Omit<HTMLAttributes<HTMLDialogElement>, "title"> {
  /** Whether it's open, when controlled. */
  open?: boolean;
  /** Whether it starts open, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called as it asks to open or close: a drag down, Escape or a press outside ask it to close. */
  onOpenChange?: (open: boolean) => void;
  /** The heights it rests at, least first: its own height, in pixels or as a fraction of the window's. Without any, it's as tall as what it holds. */
  snapPoints?: SheetSnapPoint[];
  /** The snap point it rests at, when controlled. Starts at the first. */
  activeSnapPoint?: SheetSnapPoint | null;
  /** Called with the snap point a drag leaves it at. */
  setActiveSnapPoint?: (snapPoint: SheetSnapPoint | null) => void;
  /** Whether a drag down, Escape or a press outside closes it. */
  dismissible?: boolean;
  /** The snap point, by its place in `snapPoints`, from which the page behind dims: below it the page stays clear. Left out, it dims at the tallest, as an iPad's sheet does; 0 dims it at every height. */
  fadeFromIndex?: number;
  /** Whether it shows a grabber along its top edge. */
  handle?: boolean;
  /** Its name, centred in a bar along its top. It labels the sheet, unless an `aria-label` does. */
  title?: ReactNode;
  /** Whether it has a button to close it, as a pointer wants: at the top's far corner, or its near one when there's an `action`, as iPadOS has it. It closes one that isn't `dismissible` too. */
  closeButton?: boolean;
  /** What sits at the top's far corner: a button that says it's done, say. */
  action?: ReactNode;
  /** Whether it spans the window's bottom edge, as vaul's drawer. Otherwise it's a narrow panel a little in from the edges, rounded all the way round, as iOS 26's. */
  fullWidth?: boolean;
  children?: ReactNode;
}
/**
 * A sheet of glass that slides up over the page from its bottom edge, as
 * iOS 26's does: dragged between the heights it rests at, and down to close.
 */
declare const Sheet: ForwardRefExoticComponent<SheetProps & RefAttributes<HTMLDialogElement>>;
/** How a sidebar gets out of the way: off the edge, down to its icons, or not at all. */
type SidebarCollapsible = "offcanvas" | "icon" | "none";
interface SidebarContextValue {
  /** `open` in a word, for styling. */
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Whether it's shown over the content, where there's no room beside it. */
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  /** Whether there's no room beside the content, and it lies over it instead. */
  isMobile: boolean;
  toggleSidebar: () => void;
}
/** The sidebar's state, and what changes it, anywhere under a `SidebarProvider`. */
declare function useSidebar(): SidebarContextValue;
interface SidebarProviderProps extends HTMLAttributes<HTMLDivElement> {
  /** Whether the sidebar starts open, when uncontrolled. */
  defaultOpen?: boolean;
  /** Whether the sidebar is open, when controlled. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The key that, held with ⌘ or Ctrl, shows and hides it. `false` for none. */
  shortcut?: string | false;
  /** Narrower than this many px, the sidebar lies over the content rather than beside it. */
  breakpoint?: number;
}
/**
 * Holds a sidebar and the content beside it, and whether the sidebar is open:
 * what `SidebarTrigger` and `useSidebar` reach.
 */
declare const SidebarProvider: ForwardRefExoticComponent<SidebarProviderProps & RefAttributes<HTMLDivElement>>;
interface SidebarProps extends Omit<HTMLAttributes<HTMLElement>, "defaultValue" | "onChange"> {
  /** The edge of the content it's on. Put it after the content for `"end"`. */
  side?: "start" | "end";
  /** How it collapses: off the edge, as on macOS, down to a rail of its icons, or not at all. */
  collapsible?: SidebarCollapsible;
  /** The open row's `value`, when controlled. */
  value?: string | null;
  /** The row open to start with, when uncontrolled. */
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
}
/**
 * A column of glass down the side of a window that lists where to go, as a
 * macOS or iPadOS sidebar does. It's put together from its parts: a header, a
 * scrolling `SidebarContent` of groups of rows, and a footer.
 */
declare const Sidebar: ForwardRefExoticComponent<SidebarProps & RefAttributes<HTMLElement>>;
/**
 * A glass button that shows and hides the sidebar. In the sidebar's header it's
 * the window's own: it rides the panel's corner as that slides away and stops
 * at the content's. In the content's toolbar it stays where it is.
 */
declare const SidebarTrigger: ForwardRefExoticComponent<ButtonProps & RefAttributes<HTMLButtonElement>>;
type DivProps = HTMLAttributes<HTMLDivElement>;
type Div = ForwardRefExoticComponent<DivProps & RefAttributes<HTMLDivElement>>;
/** The content beside the sidebar, which takes the room it leaves. */
declare const SidebarInset: ForwardRefExoticComponent<HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement>>;
/** Stays at the sidebar's top: a search field, a title, an account. */
declare const SidebarHeader: Div;
/** Stays at the sidebar's foot. */
declare const SidebarFooter: Div;
/** The sidebar's groups, which scroll between its header and footer. */
declare const SidebarContent: Div;
/** A line between two parts of the sidebar. */
declare const SidebarSeparator: ForwardRefExoticComponent<HTMLAttributes<HTMLHRElement> & RefAttributes<HTMLHRElement>>;
interface Collapses {
  /** Lets what's inside it be shown and hidden. */
  collapsible?: boolean;
  /** Whether what's inside it shows to start with, when uncontrolled. */
  defaultOpen?: boolean;
  /** Whether what's inside it shows, when controlled. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}
interface SidebarGroupProps extends DivProps, Collapses {}
/** A section of the sidebar: a `SidebarGroupLabel` over a `SidebarGroupContent`. With `collapsible`, its label shows and hides its content. */
declare const SidebarGroup: ForwardRefExoticComponent<SidebarGroupProps & RefAttributes<HTMLDivElement>>;
/** A group's heading. In a collapsible group it's the button that shows and hides the group's content. */
declare const SidebarGroupLabel: Div;
type ButtonPart = ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & RefAttributes<HTMLButtonElement>>;
/** A small button in a group's heading, at its far end: to add to the group, say. Give it an `aria-label`. */
declare const SidebarGroupAction: ButtonPart;
/** What a group holds under its label: a `SidebarMenu`, most often. */
declare const SidebarGroupContent: Div;
/** A list of rows. */
declare const SidebarMenu: ForwardRefExoticComponent<HTMLAttributes<HTMLUListElement> & RefAttributes<HTMLUListElement>>;
interface SidebarMenuItemProps extends LiHTMLAttributes<HTMLLIElement>, Collapses {}
/**
 * One row of a menu: a `SidebarMenuButton`, and beside it a badge or an
 * action. With `collapsible`, it gets a chevron that shows and hides the
 * `SidebarMenuSub` under it.
 */
declare const SidebarMenuItem: ForwardRefExoticComponent<SidebarMenuItemProps & RefAttributes<HTMLLIElement>>;
interface Row {
  /** Marks it as the open row. Or give the row a `value`, and the `Sidebar` the open one's. */
  isActive?: boolean;
  /** What it's known by to the `Sidebar`'s `value`, which a press on it sets. */
  value?: string;
  /** An element to draw it as, in place of a button: `<a href="…" />`, or a router's link. */
  render?: ReactElement;
}
interface SidebarMenuButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value">, Row {
  /** `lg` is a taller row that holds anything: a picture beside two lines, as a conversation or a city has. */
  size?: "sm" | "default" | "lg";
  /** Its label, shown beside it once the sidebar is down to its icons. */
  tooltip?: ReactNode;
}
/**
 * A row's button: an icon and a label, or anything else. In a row that holds
 * others, → shows them and ← hides them.
 */
declare const SidebarMenuButton: ForwardRefExoticComponent<SidebarMenuButtonProps & RefAttributes<HTMLButtonElement>>;
interface SidebarMenuActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Shows it only while the pointer or the keyboard is on its row. */
  showOnHover?: boolean;
}
/** A small button at a row's far end, apart from the row's own: to eject a disk, say. Give it an `aria-label`. */
declare const SidebarMenuAction: ForwardRefExoticComponent<SidebarMenuActionProps & RefAttributes<HTMLButtonElement>>;
/** A count at a row's far end: unread messages, say. */
declare const SidebarMenuBadge: Div;
/** The rows under a row, set in from it. Its `SidebarMenuItem` shows and hides it when that's `collapsible`. */
declare const SidebarMenuSub: ForwardRefExoticComponent<HTMLAttributes<HTMLUListElement> & RefAttributes<HTMLUListElement>>;
/** One of the rows under a row. */
declare const SidebarMenuSubItem: ForwardRefExoticComponent<LiHTMLAttributes<HTMLLIElement> & RefAttributes<HTMLLIElement>>;
interface SidebarMenuSubButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value">, Row {}
/** The button of a row under a row. */
declare const SidebarMenuSubButton: ForwardRefExoticComponent<SidebarMenuSubButtonProps & RefAttributes<HTMLButtonElement>>;
interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}
declare const Slider: ForwardRefExoticComponent<SliderProps & RefAttributes<HTMLInputElement>>;
interface StepperProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  /** How much a press adds or takes away. */
  step?: number;
  /** The name its value is submitted under in a form. */
  name?: string;
  disabled?: boolean;
  /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
  size?: "sm" | "md" | "lg";
}
/**
 * Two buttons on one piece of glass that take a number down or up a step.
 * It shows no number itself: put the value beside it.
 */
declare const Stepper: ForwardRefExoticComponent<StepperProps & RefAttributes<HTMLDivElement>>;
interface SwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "defaultChecked" | "onChange"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}
declare const Switch: ForwardRefExoticComponent<SwitchProps & RefAttributes<HTMLButtonElement>>;
interface TabBarItem {
  value: string;
  label: ReactNode;
  /** An icon drawn above the label, as in an iOS tab bar. */
  icon?: ReactNode;
  /** Renders the tab as a link. Clicking it navigates; the bar still tracks selection. */
  href?: string;
}
interface TabBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  items: TabBarItem[];
  /** The selected tab's `value`, or `null` for none. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** The component used for tabs with an `href`, such as Next.js's `Link`. */
  link?: ElementType;
}
/**
 * A row of tabs on glass, as iOS 26's tab bar: the selection springs between
 * them, follows a drag, and lifts into a lens while held. Tabs with an `href`
 * are links, and the bar is then navigation.
 */
declare const TabBar: ForwardRefExoticComponent<TabBarProps & RefAttributes<HTMLDivElement>>;
interface ToolbarItem {
  /** Names the button: shown beside its icon, or read out in its place. */
  label: string;
  icon?: ReactNode;
  onSelect?: () => void;
  /** Makes it a link, which opens as any link does: in a new tab, copied, read out as one. */
  href?: string;
  /** Where the link opens, as an anchor's `target`. */
  target?: string;
  disabled?: boolean;
  /** Marks a button that's switched on, as a view that's showing. */
  pressed?: boolean;
}
/**
 * A group of buttons that share one piece of glass, anything else to sit in
 * the bar as it is (a title, a search field, a segmented control), or
 * `"spacer"`, which pushes what follows to the far end.
 */
type ToolbarEntry = ToolbarItem[] | ReactNode | "spacer";
interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  items: ToolbarEntry[];
}
interface ToolbarTitleProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** What the window shows: a folder, a page, who a conversation is with. */
  title: ReactNode;
  /** A line under it that says more: how many items, where it is. */
  subtitle?: ReactNode;
}
interface ToolbarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Disables whole-capsule press scaling/stretch (e.g. while dragging a floating bar). */
  pressable?: boolean;
}
/**
 * A window's title in its toolbar, as on macOS: a line of bold type, with a
 * smaller line under it if there's more to say. Too long for the room it has,
 * it's cut short.
 */
declare const ToolbarTitle: ForwardRefExoticComponent<ToolbarTitleProps & RefAttributes<HTMLDivElement>>;
/** A single capsule of toolbar glass (`.lg-glass.lg-toolbar-group`). */
declare const ToolbarGroup: ForwardRefExoticComponent<ToolbarGroupProps & RefAttributes<HTMLDivElement>>;
/**
 * The bar across the top of a window, as on macOS: its buttons gathered into
 * groups that each float on their own piece of glass.
 */
declare const Toolbar: ForwardRefExoticComponent<ToolbarProps & RefAttributes<HTMLDivElement>>;
/** `active` turns it off for glass that only sometimes answers a press. */
declare function usePress(ref: RefObject<HTMLElement | null>, active?: boolean): void;
/** Only Chromium applies SVG filters to the live backdrop. */
declare const refractsBackdrop: () => boolean;
interface RefractionOptions {
  selection?: boolean;
  bendsBackdrop?: boolean;
  refractLarge?: boolean;
}
declare function glassUnder(element: HTMLElement): HTMLElement | null;
declare function useRefraction(ref: RefObject<HTMLElement | null>, selectionOrOptions?: boolean | RefractionOptions, bendsBackdropArg?: boolean): void;
/** Returns the CSS tree-scope root (`ShadowRoot` or `Document`) that owns `element`. */
declare function filterRootOf(element?: Element | null): ShadowRoot | Document;
/**
 * The tree scope's hidden `<defs>`, where every filter lives.
 * Inside a ShadowRoot, mounts inside that ShadowRoot so `backdrop-filter: url("#...")`
 * resolves within the same CSS tree scope without touching host `document.body`.
 */
declare function container(element?: Element | null): SVGDefsElement;
export { SidebarTrigger as $, SidebarGroup as A, MenuProps as At, SidebarMenuBadge as B, ContextMenuProps as Bt, Slider as C, ModalBody as Ct, SidebarContent as D, ModalProps as Dt, SidebarCollapsible as E, ModalHeader as Et, SidebarHeader as F, GlassProps as Ft, SidebarMenuSub as G, Combobox as Gt, SidebarMenuButtonProps as H, MenuEntry as Ht, SidebarInset as I, useInGlass as It, SidebarMenuSubItem as J, Checkbox as Jt, SidebarMenuSubButton as K, ComboboxItem as Kt, SidebarMenu as L, Dialog as Lt, SidebarGroupContent as M, Input as Mt, SidebarGroupLabel as N, InputProps as Nt, SidebarContextValue as O, ModalTitle as Ot, SidebarGroupProps as P, Glass as Pt, SidebarSeparator as Q, SidebarMenuAction as R, DialogProps as Rt, StepperProps as S, ModalAction as St, Sidebar as T, ModalFooter as Tt, SidebarMenuItem as U, MenuItem as Ut, SidebarMenuButton as V, MenuCustomEntry as Vt, SidebarMenuItemProps as W, MenuLabelEntry as Wt, SidebarProvider as X, Button as Xt, SidebarProps as Y, CheckboxProps as Yt, SidebarProviderProps as Z, ButtonProps as Zt, TabBarItem as _, Spinner as _t, refractsBackdrop as a, SelectItem as at, SwitchProps as b, ProgressProps as bt, Toolbar as c, SegmentedControlItem as ct, ToolbarGroupProps as d, SearchFieldProps as dt, useSidebar as et, ToolbarItem as f, ScrollArea as ft, TabBar as g, RadioGroupProps as gt, ToolbarTitleProps as h, RadioGroupItem as ht, glassUnder as i, Select as it, SidebarGroupAction as j, MenuTriggerRenderProps as jt, SidebarFooter as k, Menu as kt, ToolbarEntry as l, SegmentedControlProps as lt, ToolbarTitle as m, RadioGroup as mt, filterRootOf as n, SheetProps as nt, useRefraction as o, SelectProps as ot, ToolbarProps as p, ScrollAreaProps as pt, SidebarMenuSubButtonProps as q, ComboboxProps as qt, RefractionOptions as r, SheetSnapPoint as rt, usePress as s, SegmentedControl as st, container as t, Sheet as tt, ToolbarGroup as u, SearchField as ut, TabBarProps as v, SpinnerProps as vt, SliderProps as w, ModalClose as wt, Stepper as x, Modal as xt, Switch as y, Progress as yt, SidebarMenuActionProps as z, ContextMenu as zt };