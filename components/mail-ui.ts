import { defineComponent, h, type PropType } from "vue";
import { FR_STRINGS } from "~/lib/i18n";

const s = {
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 1.75,
  "stroke-linecap": "square",
  "stroke-linejoin": "miter",
} as const;

function svg(paths: string[], attrs: Record<string, unknown> = {}) {
  return defineComponent({
    name: "SvgIcon",
    render() {
      return h(
        "svg",
        { width: 18, height: 18, viewBox: "0 0 24 24", ...s, ...attrs },
        paths.map((d) =>
          d.startsWith("<") ? h("g", { innerHTML: d }) : h("path", { d }),
        ),
      );
    },
  });
}

const TRAY = ["M3 13h5l1.5 3h5l1.5-3h5", "M5.5 5h13L21 13v6H3v-6z"];
const TRASH = ["M4 7h16", "M9.5 7V4.5h5V7", "M6 7l1 13h10l1-13", "M10 11v5.5M14 11v5.5"];
const OCTAGON = ["M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3z", "M12 7.5v5.5", "M12 16.25v.25"];
const STAR = "M12 3.5l2.6 5.3 5.9.85-4.25 4.15 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.65l5.9-.85z";

export const MenuIcon = svg(["M4 7h16M4 12h16M4 17h16"]);
export const SearchIcon = svg(["<circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\" />", "M15.5 15.5 20 20"]);
export const FilterIcon = svg(["M3.5 5h17l-6.5 8v6l-4 2v-8z"]);
export const SettingsIcon = svg([
  "M4 7h9M17 7h3M4 17h3M11 17h9",
  "<circle cx=\"15\" cy=\"7\" r=\"2\" /><circle cx=\"9\" cy=\"17\" r=\"2\" />",
]);
export const PencilIcon = svg(["M4 20h4L19 9l-4-4L4 16z", "M13 7l4 4"]);
export const PlusIcon = svg(["M12 5v14M5 12h14"]);
export const StarIcon = svg([STAR]);
export const StarFilledIcon = svg([STAR], {
  fill: "#000000",
  stroke: "#000000",
  "stroke-width": 1,
  class: "star-filled",
});
export const TrashIcon = svg(TRASH);
export const SpamIcon = svg(OCTAGON);
export const FolderIcon = svg(["M3 5.5h6.5l2 2.5H21v11.5H3z"]);
export const InboxIcon = svg(TRAY, { width: 72, height: 72, "stroke-width": 1, class: "text-neutral-300" });
export const PaperclipIcon = svg(
  ["M20 11.5l-8.2 8.2a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8"],
  { width: 16, height: 16, "stroke-linecap": "round" },
);
export const ReplyIcon = svg(["M10 9 5 14l5 5", "M5 14h9a6 6 0 0 0 6-6V5"]);
export const CloseIcon = svg(["M6 6l12 12M18 6 6 18"]);
export const ExpandIcon = svg(["M14 4h6v6M10 20H4v-6", "M20 4l-7 7M4 20l7-7"]);
export const ShrinkIcon = svg(["M4 14h6v6M20 10h-6V4", "M10 14l-6 6M14 10l6-6"]);
export const ClockIcon = svg(["<circle cx=\"12\" cy=\"12\" r=\"8.5\" />", "M12 7.5V12l3 2"]);
export const ReloadIcon = svg(["M20 12a8 8 0 1 1-2.35-5.65", "M20 4v5h-5"]);
export const RestoreIcon = svg(["M9 14 4 9l5-5", "M4 9h10.5a5.5 5.5 0 0 1 0 11H11"]);

const BOX_PATHS: Record<string, string[]> = {
  "\\Sent": ["M21 3 3 10.5l7 3 3 7z", "M21 3 10 13.5"],
  "\\Drafts": ["M14 3H5v18h14V8z", "M14 3v5h5", "M8.5 13h7M8.5 17h4"],
  "\\Junk": OCTAGON,
  "\\Trash": TRASH,
  "\\Archive": ["M3 4h18v4H3z", "M5 8v12h14V8", "M10 12h4"],
};

function icon(paths: string[]) {
  return h(
    "svg",
    { width: 18, height: 18, viewBox: "0 0 24 24", ...s },
    paths.map((p) => (p.startsWith("<") ? h("g", { innerHTML: p }) : h("path", { d: p }))),
  );
}

export const BoxIcon = defineComponent({
  name: "BoxIcon",
  props: { kind: { type: String, required: true } },
  render() {
    return icon(BOX_PATHS[this.kind as string] ?? TRAY);
  },
});

export const MailOpenIcon = defineComponent({
  name: "MailOpenIcon",
  props: { seen: { type: Boolean, required: true } },
  render() {
    return icon(
      this.seen
        ? ["M3 5h18v14H3z", "m3 6 9 7 9-7"]
        : ["M14 5H3v14h18v-9", "m3 6 9 7 4-3.1", "<circle cx=\"19.5\" cy=\"5\" r=\"2.5\" fill=\"currentColor\" stroke=\"none\" />"],
    );
  },
});

export const EyeIcon = svg([
  "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z",
  "<circle cx=\"12\" cy=\"12\" r=\"3\" />",
]);
export const EyeClosedIcon = svg([
  "M3 3l18 18",
  "M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16.7 16.7 0 0 1-3.1 3.9",
  "M6.6 6.6C4 8.3 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1",
  "M9.9 9.9a3 3 0 0 0 4.2 4.2",
]);

const AVATAR_COLORS = ["#000000"];

function avatarColor(seed: string): [string, number] {
  let hash = 0;
  for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  const i = hash % AVATAR_COLORS.length;
  return [AVATAR_COLORS[i]!, i];
}

export const Avatar = defineComponent({
  name: "Avatar",
  props: { name: { type: String, required: true }, size: { type: Number, default: 32 } },
  render() {
    const name = this.name as string;
    const size = this.size as number;
    const initial = (name.match(/[A-Za-zÀ-ÿ]/) ?? ["?"])[0].toUpperCase();
    const [bg, shade] = avatarColor(name);
    return h(
      "span",
      {
        "aria-hidden": true,
        "data-shade": shade,
        class: "avatar flex shrink-0 items-center justify-center rounded-full font-medium text-white",
        style: { width: size + "px", height: size + "px", background: bg, fontSize: size * 0.45 + "px" },
      },
      initial,
    );
  },
});

export const Badge = defineComponent({
  name: "Badge",
  props: { count: { type: Number, required: true }, floating: { type: Boolean, default: false } },
  render() {
    return h(
      "span",
      {
        class: (this.floating ? "absolute left-9 top-1 " : "") + "inline-flex min-w-4 items-center justify-center border border-neutral-300 px-1.5 py-0.5 text-[11px] font-medium leading-none",
        style: { fontVariantNumeric: "tabular-nums" },
      },
      String(this.count),
    );
  },
});

export const IconBtn = defineComponent({
  name: "IconBtn",
  props: { label: { type: String, required: true }, onClick: { type: Function as PropType<() => void>, required: true } },
  render() {
    return h(
      "button",
      {
        onClick: (e: Event) => {
          e.stopPropagation();
          (this.onClick as () => void)();
        },
        title: this.label,
        "aria-label": this.label,
        class: "cursor-pointer rounded-full p-2 text-black hover:bg-neutral-100",
      },
      this.$slots.default?.(),
    );
  },
});

export const CheckboxAll = defineComponent({
  name: "CheckboxAll",
  props: {
    count: { type: Number, required: true },
    checkedCount: { type: Number, required: true },
    onToggle: { type: Function as PropType<() => void>, required: true },
    label: { type: String, default: FR_STRINGS.selectAll },
  },
  render() {
    const state = this.count > 0 && this.checkedCount === this.count ? true : this.checkedCount > 0 ? "mixed" : false;
    return h("input", {
      type: "checkbox",
      "aria-label": this.label as string,
      checked: state === true,
      ref: (el: unknown) => {
        if (el && typeof el === "object") (el as HTMLInputElement).indeterminate = state === "mixed";
      },
      onChange: this.onToggle,
      class: "wm-check",
    });
  },
});
