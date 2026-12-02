import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  FillAlertTriangle,
  FillArrowDownCircle,
  FillArrowUpCircle,
  FillBan,
  FillBus,
  FillCalendarClock,
  FillCheckCircle,
  FillClock,
  FillGauge,
  FillHelpCircle,
  FillMove,
  FillPlayCircle,
  FillRefresh,
  FillRotateCcw,
  FillRoute,
  FillSchool,
  FillShieldAlert,
  FillTablet,
  FillUserCheck,
  FillUserMinus,
  FillUsers,
  FillXCircle,
} from "./components/dashboards/fill-icons";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SharedSidebar } from "./components/routes-master/shared-sidebar";
import {
  RegionKey,
  safePercent,
  TRANSPORT_OPS_DATASETS,
  TripDirectionMetrics,
} from "./components/dashboards/mock-transport-ops-data";

type GridSpan = 1 | 2 | 3 | 4;
type RowSpan = 1 | 2 | 3;

type WidgetKey =
  | "combined"
  | "pickup"
  | "drop"
  | "fleetUtil"
  | "seatUtil"
  | "totalKm"
  | "avgSpeed"
  | "objectAlert"
  | "tabletMessages"
  | "schools"
  | "buses"
  | "students"
  | "attendance"
  | "studentEvents"
  | "cycleGraph"
  | "cancelled";

// Every row sums cleanly to 4/4 on the 4-column grid, with uniform 1H (184px), 2H (380px), 3H (576px) heights:
// Rows 1-2 (2H): combined(2×1) above studentEvents(2×1) on left + pickup(1×2) & drop(1×2) side-by-side on right = 8
// Row 3 (1H): fleetUtil(1×1) + seatUtil(1×1) + totalKm(1×1) + avgSpeed(1×1) = 4
// Row 4 (1H): objectAlert(1×1) + tabletMessages(1×1) + schools(1×1) + buses(1×1) = 4
// Rows 5-7 (3H): cycleGraph(3×3) on left + students(1×1), attendance(1×1), cancelled(1×1) stacked on right = 12
const DEFAULT_SPANS: Record<WidgetKey, GridSpan> = {
  combined: 2,
  pickup: 1,
  drop: 1,
  studentEvents: 2,
  fleetUtil: 1,
  seatUtil: 1,
  totalKm: 1,
  avgSpeed: 1,
  objectAlert: 1,
  tabletMessages: 1,
  schools: 1,
  buses: 1,
  cycleGraph: 3,
  students: 1,
  attendance: 1,
  cancelled: 1,
};

const DEFAULT_ROW_SPANS: Record<WidgetKey, RowSpan> = {
  combined: 1,
  pickup: 2,
  drop: 2,
  studentEvents: 1,
  fleetUtil: 1,
  seatUtil: 1,
  totalKm: 1,
  avgSpeed: 1,
  objectAlert: 1,
  tabletMessages: 1,
  schools: 1,
  buses: 1,
  cycleGraph: 3,
  students: 1,
  attendance: 1,
  cancelled: 1,
};

const DEFAULT_WIDGET_ORDER: WidgetKey[] = [
  "combined",
  "pickup",
  "drop",
  "studentEvents",
  "fleetUtil",
  "seatUtil",
  "totalKm",
  "avgSpeed",
  "objectAlert",
  "tabletMessages",
  "schools",
  "buses",
  "cycleGraph",
  "students",
  "attendance",
  "cancelled",
];

const LAYOUT_STORAGE_KEY = "etsb_transport_ops_v2_layout_v4";

const SPAN_CLASS: Record<GridSpan, string> = {
  1: "xl:col-span-1 md:col-span-1 col-span-1",
  2: "xl:col-span-2 md:col-span-2 col-span-1",
  3: "xl:col-span-3 md:col-span-2 col-span-1",
  4: "xl:col-span-4 md:col-span-2 col-span-1",
};

const ROW_SPAN_CLASS: Record<RowSpan, string> = {
  1: "md:row-span-1",
  2: "md:row-span-2",
  3: "md:row-span-3",
};

const REGION_TABS: Array<{ key: RegionKey; label: string }> = [
  { key: "ALL", label: "All UAE" },
  { key: "ABU_DHABI", label: "Abu Dhabi" },
  { key: "DUBAI", label: "Dubai" },
  { key: "SHARJAH", label: "Sharjah" },
  { key: "NORTHERN", label: "Northern" },
];

function SpanPicker({
  value,
  onChange,
  dark = false,
}: {
  value: GridSpan;
  onChange: (span: GridSpan) => void;
  dark?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center rounded-[2px] border text-[12px] font-bold overflow-hidden ${
        dark ? "border-white/25 bg-[#07163d]/70" : "border-[#d0d5dd] bg-[#f5f7fb]"
      }`}
      title="Resize widget width on 4-column grid"
    >
      {([1, 2, 3, 4] as GridSpan[]).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className={`px-1.5 py-0.5 cursor-pointer transition-colors ${
            value === n
              ? "bg-[#1542b7] text-white"
              : dark
                ? "text-blue-200 hover:bg-white/10"
                : "text-[#4A4A4A] hover:bg-[#e5e9f2]"
          }`}
        >
          {n}/4
        </button>
      ))}
    </div>
  );
}

function ArcGauge({
  percent,
  color,
  trackColor = "#e5e7eb",
  size = 118,
  stroke = 10,
  subtitle,
}: {
  percent: number;
  color: string;
  trackColor?: string;
  size?: number;
  stroke?: number;
  subtitle?: string;
}) {
  const data = [
    { name: "Active", value: Math.max(0, percent) },
    { name: "Remaining", value: Math.max(0, 100 - percent) },
  ];
  const radius = size / 2;
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: Math.round(size * 0.62) }}
    >
      <ResponsiveContainer width="100%" height={size}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            cx="50%"
            cy="50%"
            startAngle={180}
            endAngle={0}
            innerRadius={radius - stroke}
            outerRadius={radius}
            stroke="none"
            isAnimationActive={false}
          >
            <Cell fill={color} />
            <Cell fill={trackColor} />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center">
        <span className="text-[18px] font-bold text-[#111111] leading-none">
          {percent.toFixed(1)}%
        </span>
        {subtitle && (
          <span className="text-[12px] text-[#8A8A8A] mt-0.5 leading-none">{subtitle}</span>
        )}
      </div>
    </div>
  );
}

function RingMeter({
  percent,
  color,
  trackColor = "#e5e7eb",
  textColor = "#111111",
  subColor = "#8A8A8A",
  size = 82,
  stroke = 8,
  label,
}: {
  percent: number;
  color: string;
  trackColor?: string;
  textColor?: string;
  subColor?: string;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const data = [
    { name: "Done", value: Math.max(0, percent) },
    { name: "Left", value: Math.max(0, 100 - percent) },
  ];
  const r = size / 2;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            cx="50%"
            cy="50%"
            innerRadius={r - stroke}
            outerRadius={r}
            startAngle={90}
            endAngle={-270}
            stroke="none"
            isAnimationActive={false}
          >
            <Cell fill={color} />
            <Cell fill={trackColor} />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`${size >= 96 ? "text-[18px]" : "text-[15px]"} font-bold leading-none`}
          style={{ color: textColor }}
        >
          {percent.toFixed(1)}%
        </span>
        {label && (
          <span
            className={`${size >= 96 ? "text-[12px] mt-1" : "text-[12px] mt-0.5"} leading-none`}
            style={{ color: subColor }}
          >
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

function TripTrackCard({
  title,
  shiftTag,
  accentColor,
  metrics,
  percent,
  icon,
  span,
  resizeMode,
  onSpanChange,
  dragProps,
}: {
  title: string;
  shiftTag: string;
  accentColor: string;
  metrics: TripDirectionMetrics;
  percent: number;
  icon: React.ReactNode;
  span: GridSpan;
  resizeMode: boolean;
  onSpanChange: (s: GridSpan) => void;
  dragProps?: React.HTMLAttributes<HTMLElement>;
}) {
  const legendItems = [
    {
      key: "completed",
      label: "Completed",
      value: metrics.completed,
      color: "#1542b7",
      bg: "bg-[#eef4ff]",
      border: "border-[#d6e4ff]",
      text: "text-[#1542b7]",
    },
    {
      key: "active",
      label: "Active",
      value: metrics.active,
      color: "#2e972e",
      bg: "bg-[#edf7f1]",
      border: "border-[#cde8d6]",
      text: "text-[#2e972e]",
    },
    {
      key: "delayed",
      label: "Delayed",
      value: metrics.delayed,
      color: "#eab308",
      bg: "bg-[#fff8e6]",
      border: "border-[#f2dc9b]",
      text: "text-[#b8860b]",
    },
    {
      key: "notStarted",
      label: "Not Started",
      value: metrics.notStarted,
      color: "#009AF0",
      bg: "bg-[#eaf6ff]",
      border: "border-[#cde8ff]",
      text: "text-[#0086d1]",
    },
    {
      key: "incomplete",
      label: "Incomplete",
      value: metrics.incomplete,
      color: "#ef4444",
      bg: "bg-[#ffefef]",
      border: "border-[#f8caca]",
      text: "text-[#ef4444]",
    },
  ];

  const totalSliceValue = legendItems.reduce((sum, item) => sum + item.value, 0);
  const donutData =
    totalSliceValue === 0
      ? [{ key: "empty", label: "No Trips", value: 1, color: "#e5e7eb" }]
      : legendItems.filter((item) => item.value > 0);

  return (
    <section
      {...dragProps}
      className={`${SPAN_CLASS[span]} ${dragProps?.className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between gap-2 overflow-hidden`}
    >

      <span
        title="Drag to move widget"
        className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
      >
        <FillMove className="w-4 h-4" />
      </span>

      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#eeeeee] pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-7 h-7 rounded-[4px] text-white flex items-center justify-center shrink-0"
            style={{ backgroundColor: accentColor }}
          >
            {icon}
          </span>
          <div className="min-w-0">
            <div className="text-[14px] font-bold text-[#111111] leading-tight flex items-center gap-1.5">
              <span className="truncate">{title}</span>
              
            </div>
            <div className="text-[12px] text-[#8A8A8A] truncate">{shiftTag}</div>
          </div>
        </div>

        {resizeMode && (
          <div className="flex items-center gap-2 shrink-0 pr-5">
            <SpanPicker value={span} onChange={onSpanChange} />
          </div>
        )}
      </div>

      {/* Side-by-Side: Left 5 Tinted Status Pills + Right Large Smooth Rounded Donut */}
      <div className="flex-1 flex items-center justify-evenly gap-4 px-1 py-2 min-h-0">
        <div className="flex-1 max-w-[190px] flex flex-col justify-center gap-2 min-w-0">
          {legendItems.map((item) => (
            <div
              key={item.key}
              className={`${item.bg} ${item.border} border rounded-[4px] px-3 py-2 flex items-center justify-between gap-2`}
            >
              <span className="flex items-center gap-2 text-[13px] text-[#333333] font-medium truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate">{item.label}</span>
              </span>
              <strong className={`text-[13px] font-bold ${item.text} tabular-nums shrink-0`}>
                {item.value.toLocaleString("en-US")}
              </strong>
            </div>
          ))}
        </div>

        <div className="relative shrink-0" style={{ width: 216, height: 216 }}>
          <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center text-center px-3">
            <span
              className="text-[24px] font-bold leading-none"
              style={{ color: accentColor }}
            >
              {percent.toFixed(1)}%
            </span>
            <span className="text-[12px] text-[#4A4A4A] mt-1.5 leading-tight">
              <strong className="font-bold text-[#222222]">
                {metrics.completed.toLocaleString("en-US")}
              </strong>{" "}
              / {metrics.planned.toLocaleString("en-US")}
            </span>
            <span className="text-[12px] text-[#8A8A8A] leading-tight mt-0.5">Planned</span>
          </div>
          <div className="relative z-10 w-full h-full">
            <ResponsiveContainer width="100%" height={216}>
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={68}
                  outerRadius={100}
                  cornerRadius={0}
                  paddingAngle={0}
                  minAngle={totalSliceValue === 0 ? 0 : 6}
                  startAngle={90}
                  endAngle={-270}
                  stroke="#ffffff"
                  strokeWidth={totalSliceValue === 0 ? 0 : 2.5}
                  isAnimationActive={false}
                >
                  {donutData.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Pie>
                {totalSliceValue > 0 && (
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      value.toLocaleString("en-US"),
                      name,
                    ]}
                    wrapperStyle={{ zIndex: 30, pointerEvents: "none" }}
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 4,
                      borderColor: "#dddddd",
                      backgroundColor: "#ffffff",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                    }}
                  />
                )}
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [region, setRegion] = useState<RegionKey>("ALL");
  const [cycleDateRange, setCycleDateRange] = useState<"TODAY" | "WEEK" | "MONTH">("TODAY");
  const [resizeMode, setResizeMode] = useState(false);
  const [spans, setSpans] = useState<Record<WidgetKey, GridSpan>>(DEFAULT_SPANS);
  const [rowSpans, setRowSpans] = useState<Record<WidgetKey, RowSpan>>(DEFAULT_ROW_SPANS);
  const [widgetOrder, setWidgetOrder] = useState<WidgetKey[]>(DEFAULT_WIDGET_ORDER);
  const [draggedKey, setDraggedKey] = useState<WidgetKey | null>(null);
  const [dragOverKey, setDragOverKey] = useState<WidgetKey | null>(null);
  const [layoutHydrated, setLayoutHydrated] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState("08:15 AM");

  // Hydrate saved order & spans from localStorage on client only (SSR-safe)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          order?: WidgetKey[];
          spans?: Partial<Record<WidgetKey, GridSpan>>;
          rowSpans?: Partial<Record<WidgetKey, RowSpan>>;
        };
        if (
          Array.isArray(parsed.order) &&
          parsed.order.length === DEFAULT_WIDGET_ORDER.length &&
          DEFAULT_WIDGET_ORDER.every((k) => parsed.order!.includes(k))
        ) {
          setWidgetOrder(parsed.order);
        }
        if (parsed.spans) {
          setSpans((prev) => ({ ...prev, ...parsed.spans }));
        }
        if (parsed.rowSpans) {
          setRowSpans((prev) => ({ ...prev, ...parsed.rowSpans }));
        }
      }
    } catch {
      // ignore storage errors
    }
    setLayoutHydrated(true);
  }, []);

  useEffect(() => {
    if (!layoutHydrated) return;
    try {
      window.localStorage.setItem(
        LAYOUT_STORAGE_KEY,
        JSON.stringify({ order: widgetOrder, spans, rowSpans })
      );
    } catch {
      // ignore storage errors
    }
  }, [widgetOrder, spans, rowSpans, layoutHydrated]);

  const data = TRANSPORT_OPS_DATASETS[region];

  const updateSpan = (key: WidgetKey, span: GridSpan) =>
    setSpans((prev) => ({ ...prev, [key]: span }));

  const gridRef = useRef<HTMLDivElement | null>(null);
  const prevRectsRef = useRef<Map<string, DOMRect> | null>(null);

  const captureWidgetRects = () => {
    const container = gridRef.current;
    if (!container) return;
    const rects = new Map<string, DOMRect>();
    container.querySelectorAll<HTMLElement>("[data-widget-key]").forEach((el) => {
      const k = el.dataset.widgetKey;
      if (k) rects.set(k, el.getBoundingClientRect());
    });
    prevRectsRef.current = rects;
  };

  // Smooth 60fps FLIP glide animation when two widgets swap positions
  useLayoutEffect(() => {
    const prevRects = prevRectsRef.current;
    const container = gridRef.current;
    if (!prevRects || !container) return;
    prevRectsRef.current = null;

    const cleanups: Array<() => void> = [];
    container.querySelectorAll<HTMLElement>("[data-widget-key]").forEach((el) => {
      const k = el.dataset.widgetKey;
      if (!k) return;
      const oldRect = prevRects.get(k);
      if (!oldRect) return;
      const newRect = el.getBoundingClientRect();
      const dx = oldRect.left - newRect.left;
      const dy = oldRect.top - newRect.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

      el.style.transition = "none";
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      el.style.willChange = "transform";
      el.style.zIndex = "25";

      // Force reflow so browser registers the inverted starting point
      void el.offsetWidth;

      el.style.transition = "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.transform = "translate3d(0, 0, 0)";

      const cleanup = () => {
        el.style.transition = "";
        el.style.transform = "";
        el.style.willChange = "";
        el.style.zIndex = "";
      };
      const onEnd = (ev: TransitionEvent) => {
        if (ev.propertyName === "transform") {
          el.removeEventListener("transitionend", onEnd);
          cleanup();
        }
      };
      el.addEventListener("transitionend", onEnd);
      const timer = window.setTimeout(() => {
        el.removeEventListener("transitionend", onEnd);
        cleanup();
      }, 360);
      cleanups.push(() => {
        window.clearTimeout(timer);
        el.removeEventListener("transitionend", onEnd);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, [widgetOrder]);

  const reorderWidgets = (fromKey: WidgetKey, toKey: WidgetKey) => {
    captureWidgetRects();
    setWidgetOrder((prev) => {
      const fromIdx = prev.indexOf(fromKey);
      const toIdx = prev.indexOf(toKey);
      if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return prev;
      const next = [...prev];
      [next[fromIdx], next[toIdx]] = [next[toIdx], next[fromIdx]];
      return next;
    });
  };

  const resetLayout = () => {
    setWidgetOrder(DEFAULT_WIDGET_ORDER);
    setSpans(DEFAULT_SPANS);
    setRowSpans(DEFAULT_ROW_SPANS);
    try {
      window.localStorage.removeItem(LAYOUT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const isCustomLayout = useMemo(() => {
    const orderChanged = widgetOrder.some((k, i) => k !== DEFAULT_WIDGET_ORDER[i]);
    const spanChanged = DEFAULT_WIDGET_ORDER.some(
      (k) => spans[k] !== DEFAULT_SPANS[k] || rowSpans[k] !== DEFAULT_ROW_SPANS[k]
    );
    return orderChanged || spanChanged;
  }, [widgetOrder, spans, rowSpans]);

  const dragStateRef = useRef<{
    key: WidgetKey;
    startX: number;
    startY: number;
    active: boolean;
    sourceEl: HTMLElement;
    ghostEl: HTMLElement | null;
    overKey: WidgetKey | null;
  } | null>(null);

  const startPointerDrag = (key: WidgetKey, e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("button, select, input, a, option")) return;

    const sourceEl = e.currentTarget;
    dragStateRef.current = {
      key,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
      sourceEl,
      ghostEl: null,
      overKey: null,
    };

    const handleMove = (ev: PointerEvent) => {
      const st = dragStateRef.current;
      if (!st) return;
      const dx = ev.clientX - st.startX;
      const dy = ev.clientY - st.startY;

      if (!st.active) {
        if (Math.hypot(dx, dy) < 6) return;
        st.active = true;
        const rect = st.sourceEl.getBoundingClientRect();
        const clone = st.sourceEl.cloneNode(true) as HTMLElement;
        clone.removeAttribute("data-widget-key");
        clone.style.position = "fixed";
        clone.style.left = `${rect.left}px`;
        clone.style.top = `${rect.top}px`;
        clone.style.width = `${rect.width}px`;
        clone.style.height = `${rect.height}px`;
        clone.style.margin = "0";
        clone.style.zIndex = "9999";
        clone.style.pointerEvents = "none";
        clone.style.opacity = "1";
        clone.style.boxShadow = "0 20px 44px rgba(7, 22, 61, 0.24), 0 4px 12px rgba(7, 22, 61, 0.12)";
        clone.style.willChange = "transform";
        clone.style.transition = "box-shadow 180ms ease-out";
        clone.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.02)`;
        document.body.appendChild(clone);
        st.ghostEl = clone;
        document.body.style.userSelect = "none";
        document.body.style.cursor = "grabbing";
        setDraggedKey(st.key);
      } else if (st.ghostEl) {
        st.ghostEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.02)`;
      }

      const under = document
        .elementFromPoint(ev.clientX, ev.clientY)
        ?.closest<HTMLElement>("[data-widget-key]");
      const overKey = (under?.dataset.widgetKey as WidgetKey | undefined) ?? null;
      const nextOver = overKey && overKey !== st.key ? overKey : null;
      if (st.overKey !== nextOver) {
        st.overKey = nextOver;
        setDragOverKey(nextOver);
      }
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";

      const st = dragStateRef.current;
      dragStateRef.current = null;
      if (!st) return;

      if (st.ghostEl) {
        st.ghostEl.remove();
      }
      if (st.active && st.overKey && st.overKey !== st.key) {
        reorderWidgets(st.key, st.overKey);
      }
      setDraggedKey(null);
      setDragOverKey(null);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
  };

  const getDragProps = (
    key: WidgetKey
  ): React.HTMLAttributes<HTMLElement> & { "data-widget-key"?: WidgetKey } => {
    const isDragging = draggedKey === key;
    const isOver = dragOverKey === key && draggedKey !== key;
    return {
      "data-widget-key": key,
      style: { order: widgetOrder.indexOf(key) },
      onPointerDown: (e) => startPointerDrag(key, e),
      className: `${ROW_SPAN_CLASS[rowSpans[key]]} h-full relative group cursor-grab active:cursor-grabbing select-none transition-[box-shadow] duration-150 ease-out ${
        isDragging
          ? "!bg-[#dfe5f2]/75 !bg-none !border-2 !border-dashed !border-[#8fa3cc] !shadow-none [&>*]:opacity-0"
          : ""
      } ${isOver ? "ring-2 ring-[#1542b7] ring-offset-2 ring-offset-[#eceef2] shadow-[0_6px_18px_rgba(21,66,183,0.16)]" : ""}`,
    };
  };

  const calc = useMemo(() => {
    const pickupPct = safePercent(data.pickup.completed, data.pickup.planned);
    const dropPct = safePercent(data.drop.completed, data.drop.planned);

    const totalPlannedTrips = data.pickup.planned + data.drop.planned;
    const totalCompletedTrips = data.pickup.completed + data.drop.completed;
    const totalRunningTrips = data.pickup.active + data.drop.active;
    const totalMissedTrips = data.pickup.incomplete + data.drop.incomplete;
    const totalDelayedTrips = data.pickup.delayed + data.drop.delayed;
    const tripsLeft =
      data.pickup.notStarted +
      data.drop.notStarted +
      data.pickup.incomplete +
      data.drop.incomplete;
    const combinedPct = safePercent(totalCompletedTrips, totalPlannedTrips);

    const fleetUtilPct = safePercent(
      data.fleet.vehiclesCompletedOrPartial,
      data.fleet.vehiclesAssignedToTrips
    );
    const seatUtilPct = safePercent(
      data.seats.studentsOnboard,
      data.seats.assignedVehicleCapacity
    );

    const inactiveBuses = Math.max(0, data.buses.total - data.buses.active);
    const activeBusPct = safePercent(data.buses.active, data.buses.total);
    const operatedBusPct = safePercent(data.buses.operated, data.buses.total);

    const attendanceTotal = data.attendance.present + data.attendance.absent;
    const attendancePct = safePercent(data.attendance.present, attendanceTotal);

    const totalGender = data.studentEvents.male + data.studentEvents.female;
    const malePct = safePercent(data.studentEvents.male, totalGender);
    const femalePct = safePercent(data.studentEvents.female, totalGender);

    const cycleScale = cycleDateRange === "TODAY" ? 1 : cycleDateRange === "WEEK" ? 5 : 22;
    const scaledCycles = data.cycleGraph.map((c) => ({
      ...c,
      male: c.male * cycleScale,
      female: c.female * cycleScale,
      total: (c.male + c.female) * cycleScale,
    }));
    const cycleTotalStudents = scaledCycles.reduce((acc, c) => acc + c.total, 0);

    return {
      pickupPct,
      dropPct,
      totalPlannedTrips,
      totalCompletedTrips,
      totalRunningTrips,
      totalMissedTrips,
      totalDelayedTrips,
      tripsLeft,
      combinedPct,
      fleetUtilPct,
      seatUtilPct,
      inactiveBuses,
      activeBusPct,
      operatedBusPct,
      attendancePct,
      malePct,
      femalePct,
      scaledCycles,
      cycleTotalStudents,
    };
  }, [data, cycleDateRange]);

  const handleRefresh = () => {
    const now = new Date();
    setLastRefreshed(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  };

  return (
    <div
      className="min-h-screen w-full pl-[86px] box-border bg-[#eceef2] text-[#222222]"
      style={{ fontFamily: '"Open Sans", "Open-Sans", sans-serif' }}
    >
      <SharedSidebar activeModule="Dashboard" activeDashboardKey="transport-operations-v2" />

      {/* Uffizio 10px 4-Side Outer Frame */}
      <div className="p-[10px] min-h-screen flex flex-col">
        <div className="bg-[#ffffff] border border-[#e5e5e5] shadow-[0px_1px_2px_#d2d2d2] flex-1 flex flex-col overflow-hidden">
          {/* Top Royal-Blue Command Header (#234292) */}
          <header className="min-h-[44px] bg-[#234292] text-[#ffffff] px-3.5 py-1.5 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-[4px] bg-[#1542b7] flex items-center justify-center shrink-0">
                <FillGauge className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-[16px] font-bold tracking-[0.1px] leading-tight">
                Transport Operations Overview
              </h1>
            </div>

            <div className="relative flex items-center">
              <select
                aria-label="Select Emirate"
                value={region === "ZERO_TEST" ? "ALL" : region}
                onChange={(e) => setRegion(e.target.value as RegionKey)}
                className="appearance-none h-[30px] pl-3 pr-7 bg-[#0d2259] hover:bg-[#132c6b] text-white text-[12px] font-semibold rounded-[4px] border border-white/15 cursor-pointer outline-none transition-colors"
              >
                {REGION_TABS.map((tab) => (
                  <option key={tab.key} value={tab.key} className="bg-[#0d2259] text-white">
                    {tab.label}
                  </option>
                ))}
              </select>
              <svg
                viewBox="0 0 12 12"
                fill="currentColor"
                className="pointer-events-none absolute right-2.5 w-2.5 h-2.5 text-white/90"
              >
                <path d="M2.5 4.25 6 7.75l3.5-3.5H2.5Z" />
              </svg>
            </div>
          </header>

          {/* STRICT 4-COLUMN MODULAR GRID (Row 1 auto when Combined is top 4/4; all other rows 1H = 168px, 2H = 348px) */}
          <div className="p-3 bg-[#eceef2] flex-1 overflow-y-auto">
            <div
              ref={gridRef}
              className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 auto-rows-min md:auto-rows-[184px] md:grid-flow-dense ${
                widgetOrder[0] === "combined" && spans.combined === 4 ? "md:grid-rows-[auto]" : ""
              }`}
            >
              {/* 1. COMBINED DAILY EXECUTION & PLANNED TRIPS (4.2.3 + 4.1.17 · Default 4/4, adapts cleanly to 2/4) */}
              <section
                {...getDragProps("combined")}
                className={`${SPAN_CLASS[spans.combined]} ${getDragProps("combined").className || ""} bg-gradient-to-r from-[#07163d] via-[#132c6b] to-[#234292] text-white rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] ${
                  spans.combined <= 2
                    ? "px-4 py-3 flex items-center justify-between gap-5 overflow-hidden"
                    : "p-3.5 flex flex-wrap items-center justify-between gap-4"
                }`}
              >
                <span title="Drag to move widget" className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-blue-200/75 group-hover:text-white transition-colors">
                  <FillMove className="w-4 h-4" />
                </span>
                <div className={`flex items-center ${spans.combined === 2 ? "gap-4" : "gap-3.5"} min-w-0`}>
                  <RingMeter
                    percent={calc.combinedPct}
                    color="#76bf2c"
                    trackColor="rgba(255,255,255,0.18)"
                    textColor="#ffffff"
                    subColor="rgba(255,255,255,0.75)"
                    size={spans.combined === 2 ? 104 : spans.combined === 1 ? 72 : 84}
                    stroke={spans.combined === 2 ? 10 : 8}
                    label="Combined"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`${
                          spans.combined === 1 ? "text-[12px]" : "text-[12px]"
                        } uppercase tracking-wider text-blue-200 font-semibold truncate`}
                      >
                        Combined Daily Execution &amp; Planned Trips
                      </span>
                      
                    </div>
                    <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                      <span
                        className={`${
                          spans.combined === 1 ? "text-[22px]" : "text-[26px]"
                        } font-bold leading-none`}
                      >
                        {calc.totalCompletedTrips.toLocaleString("en-US")}
                      </span>
                      <span className="text-[13px] text-blue-200">
                        of{" "}
                        <strong className="text-white">
                          {calc.totalPlannedTrips.toLocaleString("en-US")}
                        </strong>{" "}
                        Planned Trips
                      </span>
                    </div>
                    <div
                      className={`flex flex-wrap items-center ${
                        spans.combined === 1 ? "gap-x-2 gap-y-0.5 text-[12px]" : "gap-2.5 text-[12px]"
                      } mt-2 text-blue-100`}
                    >
                      <span>
                        Morning: <strong>{data.pickup.planned.toLocaleString("en-US")}</strong>
                      </span>
                      <span className="opacity-40">|</span>
                      <span>
                        Afternoon: <strong>{data.drop.planned.toLocaleString("en-US")}</strong>
                      </span>
                      <span className="opacity-40">|</span>
                      <span>
                        Trips Left:{" "}
                        <strong className="text-[#ffd54f]">
                          {calc.tripsLeft.toLocaleString("en-US")}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className={`flex ${
                    spans.combined === 2
                      ? "flex-1 max-w-[400px] flex-col items-end justify-center gap-2"
                      : spans.combined === 1
                        ? "shrink-0 flex-col items-end justify-center gap-1.5"
                        : "shrink-0 flex-wrap items-center gap-2.5"
                  }`}
                >
                  {resizeMode && (
                    <SpanPicker
                      value={spans.combined}
                      onChange={(s) => updateSpan("combined", s)}
                      dark
                    />
                  )}
                  <div
                    className={`grid ${
                      spans.combined === 1
                        ? "grid-cols-2 gap-1"
                        : spans.combined === 2
                          ? "w-full grid-cols-2 xl:grid-cols-4 gap-2"
                          : "grid-cols-4 gap-2"
                    }`}
                  >
                    <div
                      className={`bg-white/10 border border-white/15 rounded-[4px] text-center ${
                        spans.combined === 2
                          ? "px-2.5 py-2.5"
                          : spans.combined === 1
                            ? "px-2 py-1.5 min-w-[62px]"
                            : "px-3 py-2 min-w-[72px]"
                      }`}
                    >
                      <div
                        className={`${
                          spans.combined === 1 ? "text-[15px]" : "text-[17px]"
                        } font-bold text-[#76bf2c] leading-none`}
                      >
                        {calc.totalRunningTrips.toLocaleString("en-US")}
                      </div>
                      <div className="text-[12px] text-blue-100 mt-1.5">Running</div>
                    </div>
                    <div
                      className={`bg-white/10 border border-white/15 rounded-[4px] text-center ${
                        spans.combined === 2
                          ? "px-2.5 py-2.5"
                          : spans.combined === 1
                            ? "px-2 py-1.5 min-w-[62px]"
                            : "px-3 py-2 min-w-[72px]"
                      }`}
                    >
                      <div
                        className={`${
                          spans.combined === 1 ? "text-[15px]" : "text-[17px]"
                        } font-bold text-white leading-none`}
                      >
                        {calc.totalCompletedTrips.toLocaleString("en-US")}
                      </div>
                      <div className="text-[12px] text-blue-100 mt-1.5">Completed</div>
                    </div>
                    <div
                      className={`bg-white/10 border border-white/15 rounded-[4px] text-center ${
                        spans.combined === 2
                          ? "px-2.5 py-2.5"
                          : spans.combined === 1
                            ? "px-2 py-1.5 min-w-[62px]"
                            : "px-3 py-2 min-w-[72px]"
                      }`}
                    >
                      <div
                        className={`${
                          spans.combined === 1 ? "text-[15px]" : "text-[17px]"
                        } font-bold text-[#ffd54f] leading-none`}
                      >
                        {calc.totalDelayedTrips.toLocaleString("en-US")}
                      </div>
                      <div className="text-[12px] text-blue-100 mt-1.5">Delayed</div>
                    </div>
                    <div
                      className={`bg-white/10 border border-white/15 rounded-[4px] text-center ${
                        spans.combined === 2
                          ? "px-2.5 py-2.5"
                          : spans.combined === 1
                            ? "px-2 py-1.5 min-w-[62px]"
                            : "px-3 py-2 min-w-[72px]"
                      }`}
                    >
                      <div
                        className={`${
                          spans.combined === 1 ? "text-[15px]" : "text-[17px]"
                        } font-bold text-[#ff7070] leading-none`}
                      >
                        {calc.totalMissedTrips.toLocaleString("en-US")}
                      </div>
                      <div className="text-[12px] text-blue-100 mt-1.5">Missed</div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 2. PICK UP TRIPS (Default 2/4) */}
              <TripTrackCard
                title="Pick Up Trips"
                shiftTag="Morning Shift Execution"
                accentColor="#1761D1"
                metrics={data.pickup}
                percent={calc.pickupPct}
                icon={<FillArrowUpCircle className="w-4 h-4" />}
                span={spans.pickup}
                resizeMode={resizeMode}
                onSpanChange={(s) => updateSpan("pickup", s)}
                dragProps={getDragProps("pickup")}
              />

              {/* 3. DROP TRIPS (Default 2/4) */}
              <TripTrackCard
                title="Drop Trips"
                shiftTag="Afternoon Shift Execution"
                accentColor="#27AE60"
                metrics={data.drop}
                percent={calc.dropPct}
                icon={<FillArrowDownCircle className="w-4 h-4" />}
                span={spans.drop}
                resizeMode={resizeMode}
                onSpanChange={(s) => updateSpan("drop", s)}
                dragProps={getDragProps("drop")}
              />

              {/* 5. FLEET UTILIZATION (4.2.7 · Default 1/4) */}
              <section
                {...getDragProps("fleetUtil")}
                className={`${SPAN_CLASS[spans.fleetUtil]} ${getDragProps("fleetUtil").className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <FillBus className="w-4 h-4 text-[#1542b7] shrink-0" />
                    <h3 className="text-[14px] font-bold text-[#111111] truncate">
                      Fleet Utilization
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {resizeMode && (
                      <SpanPicker
                        value={spans.fleetUtil}
                        onChange={(s) => updateSpan("fleetUtil", s)}
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-evenly gap-4 flex-1 py-1 pl-2">
                  <ArcGauge
                    percent={calc.fleetUtilPct}
                    color="#1542b7"
                    size={128}
                    stroke={10}
                    subtitle="Assigned Fleet"
                  />
                  <div className="w-[148px] max-w-[52%] shrink-0 flex flex-col gap-2 min-w-0">
                    <div className="bg-[#f5f7fb] border border-[#e5e5e5] rounded-[3px] px-2 py-1.5 text-center">
                      <div className="text-[12px] text-[#4A4A4A]">Operated Buses</div>
                      <div className="text-[15px] font-bold text-[#1542b7] leading-tight mt-0.5">
                        {data.fleet.vehiclesCompletedOrPartial.toLocaleString("en-US")}
                      </div>
                    </div>
                    <div className="bg-[#f5f7fb] border border-[#e5e5e5] rounded-[3px] px-2 py-1.5 text-center">
                      <div className="text-[12px] text-[#4A4A4A]">Assigned Buses</div>
                      <div className="text-[15px] font-bold text-[#111111] leading-tight mt-0.5">
                        {data.fleet.vehiclesAssignedToTrips.toLocaleString("en-US")}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 6. SEAT UTILIZED (4.2.8 · Default 1/4) */}
              <section
                {...getDragProps("seatUtil")}
                className={`${SPAN_CLASS[spans.seatUtil]} ${getDragProps("seatUtil").className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <FillUsers className="w-4 h-4 text-[#2e972e] shrink-0" />
                    <h3 className="text-[14px] font-bold text-[#111111] truncate">Seat Utilized</h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {resizeMode && (
                      <SpanPicker
                        value={spans.seatUtil}
                        onChange={(s) => updateSpan("seatUtil", s)}
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-evenly gap-4 flex-1 py-1 pl-2">
                  <ArcGauge
                    percent={calc.seatUtilPct}
                    color="#2e972e"
                    size={128}
                    stroke={10}
                    subtitle="Capacity Used"
                  />
                  <div className="w-[148px] max-w-[52%] shrink-0 flex flex-col gap-2 min-w-0">
                    <div className="bg-[#edf7f1] border border-[#d2eadb] rounded-[3px] px-2 py-1.5 text-center">
                      <div className="text-[12px] text-[#4A4A4A]">Students Onboard</div>
                      <div className="text-[15px] font-bold text-[#2e972e] leading-tight mt-0.5">
                        {data.seats.studentsOnboard.toLocaleString("en-US")}
                      </div>
                    </div>
                    <div className="bg-[#f5f7fb] border border-[#e5e5e5] rounded-[3px] px-2 py-1.5 text-center">
                      <div className="text-[12px] text-[#4A4A4A]">Seat Capacity</div>
                      <div className="text-[15px] font-bold text-[#111111] leading-tight mt-0.5">
                        {data.seats.assignedVehicleCapacity.toLocaleString("en-US")}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 7. TOTAL KM (Separate Card · Default 1/4) */}
              <section
                {...getDragProps("totalKm")}
                className={`${SPAN_CLASS[spans.totalKm]} ${getDragProps("totalKm").className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <FillRoute className="w-4 h-4 text-[#009AF0]" />
                    <h3 className="text-[14px] font-bold text-[#111111]">Total KM</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {resizeMode && (
                      <SpanPicker
                        value={spans.totalKm}
                        onChange={(s) => updateSpan("totalKm", s)}
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 my-auto py-2">
                  <div>
                    <div className="text-[28px] font-bold text-[#111111] leading-none">
                      {data.distanceKm.toLocaleString("en-US")}
                    </div>
                    <div className="text-[13px] font-semibold text-[#009AF0] mt-1">
                      Kilometers Today
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-[6px] bg-[#eaf6ff] border border-[#cde8ff] flex items-center justify-center text-[#009AF0] shrink-0">
                    <FillRoute className="w-6 h-6" />
                  </div>
                </div>

                <div className="text-[12px] text-[#8A8A8A] border-t border-[#eeeeee] pt-1.5">
                  Total distance travelled by all vehicles
                </div>
              </section>

              {/* 8. AVERAGE SPEED (Separate Card · Default 1/4) */}
              <section
                {...getDragProps("avgSpeed")}
                className={`${SPAN_CLASS[spans.avgSpeed]} ${getDragProps("avgSpeed").className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <FillGauge className="w-4 h-4 text-[#234292]" />
                    <h3 className="text-[14px] font-bold text-[#111111]">Average Speed</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {resizeMode && (
                      <SpanPicker
                        value={spans.avgSpeed}
                        onChange={(s) => updateSpan("avgSpeed", s)}
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 my-auto py-2">
                  <div>
                    <div className="text-[28px] font-bold text-[#111111] leading-none">
                      {data.avgSpeedKmh.toFixed(1)}
                    </div>
                    <div className="text-[13px] font-semibold text-[#234292] mt-1">
                      km/h Fleet Avg
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-[6px] bg-[#eef2fb] border border-[#d6e0f5] flex items-center justify-center text-[#234292] shrink-0">
                    <FillGauge className="w-6 h-6" />
                  </div>
                </div>

                <div className="text-[12px] text-[#8A8A8A] border-t border-[#eeeeee] pt-1.5">
                  Completed &amp; partially completed trips
                </div>
              </section>

              {/* 9. OBJECT ALERT (Separate Card · Default 1/4) */}
              <section
                {...getDragProps("objectAlert")}
                className={`${SPAN_CLASS[spans.objectAlert]} ${getDragProps("objectAlert").className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <FillShieldAlert className="w-4 h-4 text-[#ff4545]" />
                    <h3 className="text-[14px] font-bold text-[#111111]">Object Alert</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {resizeMode && (
                      <SpanPicker
                        value={spans.objectAlert}
                        onChange={(s) => updateSpan("objectAlert", s)}
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 my-2">
                  <div>
                    <div className="text-[26px] font-bold text-[#ff4545] leading-none">
                      {data.objectAlerts.total.toLocaleString("en-US")}
                    </div>
                    <div className="text-[12px] text-[#8A8A8A] mt-1">
                      Telematics &amp; IoT alerts today
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-[6px] bg-[#fff0f0] border border-[#f8d0d0] flex items-center justify-center text-[#ff4545] shrink-0">
                    <FillShieldAlert className="w-5 h-5" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[12px] border-t border-[#eeeeee] pt-2">
                  <div className="bg-[#fff2f2] border border-[#f8d0d0] rounded-[2px] px-2 py-1 flex justify-between">
                    <span className="text-[#4A4A4A]">Overspeed</span>
                    <strong className="text-[#ff4545]">
                      {data.objectAlerts.overspeed.toLocaleString("en-US")}
                    </strong>
                  </div>
                  <div className="bg-[#fff2f2] border border-[#f8d0d0] rounded-[2px] px-2 py-1 flex justify-between">
                    <span className="text-[#4A4A4A]">SOS</span>
                    <strong className="text-[#ff4545]">{data.objectAlerts.sos}</strong>
                  </div>
                </div>
              </section>

              {/* 10. TABLET MESSAGES (Separate Card · Default 1/4) */}
              <section
                {...getDragProps("tabletMessages")}
                className={`${SPAN_CLASS[spans.tabletMessages]} ${getDragProps("tabletMessages").className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <FillTablet className="w-4 h-4 text-[#1542b7]" />
                    <h3 className="text-[14px] font-bold text-[#111111]">Tablet Messages</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {resizeMode && (
                      <SpanPicker
                        value={spans.tabletMessages}
                        onChange={(s) => updateSpan("tabletMessages", s)}
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 my-2">
                  <div>
                    <div className="text-[26px] font-bold text-[#234292] leading-none">
                      {data.tabletMessages.nannyToday.toLocaleString("en-US")}
                    </div>
                    <div className="text-[12px] text-[#8A8A8A] mt-1">
                      Nanny messages sent today
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-[6px] bg-[#eef4ff] border border-[#d6e4ff] flex items-center justify-center text-[#1542b7] shrink-0">
                    <FillTablet className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-[#eef4ff] border border-[#d6e4ff] rounded-[2px] px-2.5 py-1.5 flex items-center justify-between text-[12px]">
                  <span className="text-[#4A4A4A]">All Nannies (Day)</span>
                  <strong className="text-[#1542b7]">
                    {data.tabletMessages.allNanniesDay.toLocaleString("en-US")}
                  </strong>
                </div>
              </section>

              {/* 11. SCHOOLS (Default 1/4) */}
              <section
                {...getDragProps("schools")}
                className={`${SPAN_CLASS[spans.schools]} ${getDragProps("schools").className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-[4px] bg-[#1542b7] text-white flex items-center justify-center shrink-0">
                      <FillSchool className="w-3.5 h-3.5" />
                    </span>
                    <h3 className="text-[14px] font-bold text-[#111111] truncate">Schools</h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {resizeMode && (
                      <SpanPicker value={spans.schools} onChange={(s) => updateSpan("schools", s)} />
                    )}
                  </div>
                </div>

                <div className="text-[22px] font-bold text-[#111111] leading-none mb-2">
                  {data.schools.total.toLocaleString("en-US")}{" "}
                  <span className="text-[12px] font-normal text-[#8A8A8A]">Total Schools</span>
                </div>

                <div className="w-full h-2 bg-[#e8eaed] rounded-[2px] overflow-hidden flex gap-[2px] mb-2">
                  {data.schools.live > 0 && (
                    <div
                      style={{ width: `${safePercent(data.schools.live, data.schools.total)}%` }}
                      className="bg-[#2e972e]"
                    />
                  )}
                  {data.schools.notLive > 0 && (
                    <div
                      style={{
                        width: `${safePercent(data.schools.notLive, data.schools.total)}%`,
                      }}
                      className="bg-[#dbb239]"
                    />
                  )}
                  {data.schools.noTransport > 0 && (
                    <div
                      style={{
                        width: `${safePercent(data.schools.noTransport, data.schools.total)}%`,
                      }}
                      className="bg-[#8A8A8A]"
                    />
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div className="bg-[#edf7f1] border border-[#d2eadb] rounded-[3px] py-1">
                    <div className="text-[13px] font-bold text-[#2e972e]">{data.schools.live}</div>
                    <div className="text-[12px] text-[#4A4A4A]">Live</div>
                  </div>
                  <div className="bg-[#fff8e6] border border-[#f2dc9b] rounded-[3px] py-1">
                    <div className="text-[13px] font-bold text-[#ce9a00]">
                      {data.schools.notLive}
                    </div>
                    <div className="text-[12px] text-[#4A4A4A]">Not Live</div>
                  </div>
                  <div className="bg-[#f5f5f5] border border-[#e5e5e5] rounded-[3px] py-1">
                    <div className="text-[13px] font-bold text-[#4A4A4A]">
                      {data.schools.noTransport}
                    </div>
                    <div className="text-[12px] text-[#4A4A4A]">No Transp.</div>
                  </div>
                </div>
              </section>

              {/* 12. BUSES (4.2.16 · Default 1/4) */}
              <section
                {...getDragProps("buses")}
                className={`${SPAN_CLASS[spans.buses]} ${getDragProps("buses").className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-[4px] bg-[#234292] text-white flex items-center justify-center shrink-0">
                      <FillBus className="w-3.5 h-3.5" />
                    </span>
                    <h3 className="text-[14px] font-bold text-[#111111] truncate">Buses</h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {resizeMode && (
                      <SpanPicker value={spans.buses} onChange={(s) => updateSpan("buses", s)} />
                    )}
                  </div>
                </div>

                <div className="text-[22px] font-bold text-[#111111] leading-none mb-2">
                  {data.buses.total.toLocaleString("en-US")}{" "}
                  <span className="text-[12px] font-normal text-[#8A8A8A]">Total Buses</span>
                </div>

                <div className="w-full h-2 bg-[#e8eaed] rounded-[2px] overflow-hidden flex gap-[2px] mb-2">
                  {calc.activeBusPct > 0 && (
                    <div style={{ width: `${calc.activeBusPct}%` }} className="bg-[#2e972e]" />
                  )}
                  {calc.operatedBusPct > calc.activeBusPct && (
                    <div
                      style={{ width: `${calc.operatedBusPct - calc.activeBusPct}%` }}
                      className="bg-[#1542b7]"
                    />
                  )}
                  {data.buses.unexecuted > 0 && (
                    <div
                      style={{ width: `${safePercent(data.buses.unexecuted, data.buses.total)}%` }}
                      className="bg-[#ff4545]"
                    />
                  )}
                </div>

                <div className="grid grid-cols-4 gap-1 text-center">
                  <div className="bg-[#edf7f1] border border-[#d2eadb] rounded-[3px] py-1 px-0.5">
                    <div className="text-[13px] font-bold text-[#2e972e]">
                      {data.buses.active.toLocaleString("en-US")}
                    </div>
                    <div className="text-[12px] text-[#4A4A4A] truncate">Active</div>
                  </div>
                  <div className="bg-[#f5f7fb] border border-[#e5e5e5] rounded-[3px] py-1 px-0.5">
                    <div className="text-[13px] font-bold text-[#3535ff]">
                      {calc.inactiveBuses.toLocaleString("en-US")}
                    </div>
                    <div className="text-[12px] text-[#4A4A4A] truncate">Inactive</div>
                  </div>
                  <div className="bg-[#eef4ff] border border-[#d6e4ff] rounded-[3px] py-1 px-0.5">
                    <div className="text-[13px] font-bold text-[#1542b7]">
                      {data.buses.operated.toLocaleString("en-US")}
                    </div>
                    <div className="text-[12px] text-[#4A4A4A] truncate">Operated</div>
                  </div>
                  <div className="bg-[#ffefef] border border-[#f8d0d0] rounded-[3px] py-1 px-0.5">
                    <div className="text-[13px] font-bold text-[#ff4545]">
                      {data.buses.unexecuted.toLocaleString("en-US")}
                    </div>
                    <div className="text-[12px] text-[#4A4A4A] truncate">Unexecuted</div>
                  </div>
                </div>
              </section>

              {/* 13. STUDENTS (Separate Card · Default 1/4) */}
              <section
                {...getDragProps("students")}
                className={`${SPAN_CLASS[spans.students]} ${getDragProps("students").className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <FillUsers className="w-4 h-4 text-[#1542b7] shrink-0" />
                    <h3 className="text-[14px] font-bold text-[#111111] truncate">Students</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {resizeMode && (
                      <SpanPicker
                        value={spans.students}
                        onChange={(s) => updateSpan("students", s)}
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 my-2">
                  <div>
                    <div className="text-[26px] font-bold text-[#111111] leading-none">
                      {data.students.totalAssignedDistinct.toLocaleString("en-US")}
                    </div>
                    <div className="text-[12px] text-[#8A8A8A] mt-1">
                      Distinct students assigned
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-[6px] bg-[#eef4ff] border border-[#d6e4ff] flex items-center justify-center text-[#1542b7] shrink-0">
                    <FillUsers className="w-5 h-5" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-[#eef4ff] border border-[#d6e4ff] rounded-[3px] p-2 text-center">
                    <div className="text-[12px] text-[#4A4A4A]">Morning</div>
                    <div className="text-[15px] font-bold text-[#1542b7] mt-0.5">
                      {data.students.morningDistinct.toLocaleString("en-US")}
                    </div>
                  </div>
                  <div className="bg-[#fff8e6] border border-[#f2dc9b] rounded-[3px] p-2 text-center">
                    <div className="text-[12px] text-[#4A4A4A]">Afternoon</div>
                    <div className="text-[15px] font-bold text-[#ce9a00] mt-0.5">
                      {data.students.afternoonDistinct.toLocaleString("en-US")}
                    </div>
                  </div>
                </div>
              </section>

              {/* 14. ATTENDANCE (Separate Card · Default 1/4) */}
              <section
                {...getDragProps("attendance")}
                className={`${SPAN_CLASS[spans.attendance]} ${getDragProps("attendance").className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <FillUserCheck className="w-4 h-4 text-[#27AE60] shrink-0" />
                    <h3 className="text-[14px] font-bold text-[#111111] truncate">Attendance</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {resizeMode && (
                      <SpanPicker
                        value={spans.attendance}
                        onChange={(s) => updateSpan("attendance", s)}
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-evenly gap-4 flex-1 py-1 pl-1">
                  <RingMeter
                    percent={calc.attendancePct}
                    color="#27AE60"
                    trackColor="#e5e7eb"
                    textColor="#111111"
                    subColor="#8A8A8A"
                    size={104}
                    stroke={10}
                    label="Present"
                  />
                  <div className="w-[168px] max-w-[54%] shrink-0 flex flex-col gap-2 min-w-0">
                    <div className="bg-[#edf7f1] border border-[#d2eadb] rounded-[3px] px-2.5 py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 text-[12px] text-[#4A4A4A]">
                          <FillCheckCircle className="w-3 h-3 text-[#27AE60] shrink-0" />
                          <span>Present</span>
                        </div>
                        <div className="text-[16px] font-bold text-[#27AE60] leading-tight mt-0.5">
                          {data.attendance.present.toLocaleString("en-US")}
                        </div>
                      </div>
                      <span className="px-1.5 py-0.5 text-[12px] font-bold bg-white/80 text-[#27AE60] border border-[#d2eadb] rounded-[2px] shrink-0">
                        {calc.attendancePct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="bg-[#ffefef] border border-[#f8d0d0] rounded-[3px] px-2.5 py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 text-[12px] text-[#4A4A4A]">
                          <FillUserMinus className="w-3 h-3 text-[#ff4545] shrink-0" />
                          <span>Absent</span>
                        </div>
                        <div className="text-[16px] font-bold text-[#ff4545] leading-tight mt-0.5">
                          {data.attendance.absent.toLocaleString("en-US")}
                        </div>
                      </div>
                      <span className="px-1.5 py-0.5 text-[12px] font-bold bg-white/80 text-[#ff4545] border border-[#f8d0d0] rounded-[2px] shrink-0">
                        {safePercent(
                          data.attendance.absent,
                          data.attendance.present + data.attendance.absent
                        ).toFixed(1)}
                        %
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* 15. STUDENT EVENTS (4.2.4 · Default 3/4) */}
              <section
                {...getDragProps("studentEvents")}
                className={`${SPAN_CLASS[spans.studentEvents]} ${getDragProps("studentEvents").className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3 flex flex-col justify-between gap-2 overflow-hidden`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex items-center justify-between border-b border-[#eeeeee] pb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-[4px] bg-[#234292] text-white flex items-center justify-center shrink-0">
                      <FillUsers className="w-3.5 h-3.5" />
                    </span>
                    <div className="flex items-baseline gap-2 min-w-0">
                      <h2 className="text-[14px] font-bold text-[#111111] leading-tight">
                        Student Events
                      </h2>
                      <span className="text-[12px] text-[#8A8A8A] truncate">
                        Live Boarding &amp; Gender Activity
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {resizeMode && (
                      <SpanPicker
                        value={spans.studentEvents}
                        onChange={(s) => updateSpan("studentEvents", s)}
                      />
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[12px] mb-1">
                    <span className="font-semibold text-[#1761D1]">
                      Male: {data.studentEvents.male.toLocaleString("en-US")} (
                      {calc.malePct.toFixed(1)}%)
                    </span>
                    <span className="font-semibold text-[#c2185b]">
                      Female: {data.studentEvents.female.toLocaleString("en-US")} (
                      {calc.femalePct.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#e8eaed] rounded-[2px] overflow-hidden flex">
                    <div style={{ width: `${calc.malePct}%` }} className="bg-[#1761D1] h-full" />
                    <div style={{ width: `${calc.femalePct}%` }} className="bg-[#d81b60] h-full" />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="bg-[#edf7f1] border border-[#cde8d6] rounded-[3px] px-3 py-1.5 flex items-center justify-between">
                    <div>
                      <div className="text-[12px] text-[#4A4A4A] leading-tight">Picked Up</div>
                      <div className="text-[16px] font-bold text-[#27AE60] leading-tight mt-0.5">
                        {data.studentEvents.pickedUp.toLocaleString("en-US")}
                      </div>
                    </div>
                    <span className="w-7 h-7 rounded-[4px] bg-white/80 border border-[#cde8d6] flex items-center justify-center shrink-0">
                      <FillCheckCircle className="w-4 h-4 text-[#27AE60]" />
                    </span>
                  </div>

                  <div className="bg-[#eef4ff] border border-[#d6e4ff] rounded-[3px] px-3 py-1.5 flex items-center justify-between">
                    <div>
                      <div className="text-[12px] text-[#4A4A4A] leading-tight">Disembarked</div>
                      <div className="text-[16px] font-bold text-[#1542b7] leading-tight mt-0.5">
                        {data.studentEvents.disembarked.toLocaleString("en-US")}
                      </div>
                    </div>
                    <span className="w-7 h-7 rounded-[4px] bg-white/80 border border-[#d6e4ff] flex items-center justify-center shrink-0">
                      <FillArrowDownCircle className="w-4 h-4 text-[#1542b7]" />
                    </span>
                  </div>

                  <div className="bg-[#ffefef] border border-[#f8caca] rounded-[3px] px-3 py-1.5 flex items-center justify-between">
                    <div>
                      <div className="text-[12px] text-[#4A4A4A] leading-tight">Absent</div>
                      <div className="text-[16px] font-bold text-[#ff4545] leading-tight mt-0.5">
                        {data.studentEvents.absent.toLocaleString("en-US")}
                      </div>
                    </div>
                    <span className="w-7 h-7 rounded-[4px] bg-white/80 border border-[#f8caca] flex items-center justify-center shrink-0">
                      <FillUserMinus className="w-4 h-4 text-[#ff4545]" />
                    </span>
                  </div>

                  <div className="bg-[#fff8e6] border border-[#f2dc9b] rounded-[3px] px-3 py-1.5 flex items-center justify-between">
                    <div>
                      <div className="text-[12px] text-[#4A4A4A] leading-tight">Reset</div>
                      <div className="text-[16px] font-bold text-[#ce9a00] leading-tight mt-0.5">
                        {data.studentEvents.attendanceReset.toLocaleString("en-US")}
                      </div>
                    </div>
                    <span className="w-7 h-7 rounded-[4px] bg-white/80 border border-[#f2dc9b] flex items-center justify-center shrink-0">
                      <FillRotateCcw className="w-4 h-4 text-[#ce9a00]" />
                    </span>
                  </div>
                </div>
              </section>

              {/* 16. TRANSPORTED STUDENTS BY CYCLE GRAPH (Default 3/4) */}
              <section
                {...getDragProps("cycleGraph")}
                className={`${SPAN_CLASS[spans.cycleGraph]} ${getDragProps("cycleGraph").className || ""} bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eeeeee] pb-2 mb-2">
                  <div>
                    <h2 className="text-[15px] font-bold text-[#111111] leading-tight">
                      Transported Students by Cycle
                    </h2>
                    <span className="text-[12px] text-[#8A8A8A]">
                      <strong className="text-[#222222]">
                        {calc.cycleTotalStudents.toLocaleString("en-US")}
                      </strong>{" "}
                      total rides across cycles ({data.regionLabel})
                    </span>
                  </div>

                  <div className="flex items-center gap-3 pr-6">
                    <div className="flex items-center gap-2.5 text-[12px]">
                      <span className="flex items-center gap-1 font-semibold text-[#4A4A4A]">
                        <span className="w-2.5 h-2.5 rounded-[2px] bg-[#1761D1]" />
                        Male
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-[#4A4A4A]">
                        <span className="w-2.5 h-2.5 rounded-[2px] bg-[#d81b60]" />
                        Female
                      </span>
                    </div>

                    {resizeMode && (
                      <SpanPicker
                        value={spans.cycleGraph}
                        onChange={(s) => updateSpan("cycleGraph", s)}
                      />
                    )}

                    <div className="inline-flex border border-[#cccccc] rounded-[2px] overflow-hidden text-[12px]">
                      {(["TODAY", "WEEK", "MONTH"] as const).map((range) => (
                        <button
                          key={range}
                          type="button"
                          onClick={() => setCycleDateRange(range)}
                          className={`px-2.5 py-1 font-semibold cursor-pointer transition-colors ${
                            cycleDateRange === range
                              ? "bg-[#234292] text-white"
                              : "bg-white text-[#4A4A4A] hover:bg-[#f5f5f5]"
                          }`}
                        >
                          {range === "TODAY" ? "Today" : range === "WEEK" ? "5 Days" : "Month"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 mb-2">
                  {calc.scaledCycles.map((c) => (
                    <div
                      key={c.cycle}
                      className="bg-[#f8f9fc] border border-[#e5e5e5] rounded-[3px] px-2.5 py-1 flex items-center justify-between"
                    >
                      <span className="text-[12px] font-bold text-[#234292]">{c.cycle}</span>
                      <span className="text-[13px] font-bold text-[#222222]">
                        {c.total.toLocaleString("en-US")}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="h-[436px] min-h-[436px] w-full">
                  <ResponsiveContainer width="100%" height={436}>
                    <BarChart
                      data={calc.scaledCycles}
                      margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                      barGap={8}
                    >
                      <CartesianGrid stroke="#e8eaed" vertical={false} />
                      <XAxis
                        dataKey="cycle"
                        interval={0}
                        tick={{ fill: "#222222", fontSize: 12.5, fontWeight: 600 }}
                        axisLine={{ stroke: "#cccccc" }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "#8A8A8A", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(value: number, name: string) => [
                          `${value.toLocaleString("en-US")} Students`,
                          name === "male" ? "Male" : "Female",
                        ]}
                        contentStyle={{
                          fontSize: 12,
                          borderRadius: 4,
                          borderColor: "#dddddd",
                        }}
                      />
                      <Bar dataKey="male" name="male" fill="#1761D1" radius={[3, 3, 0, 0]} maxBarSize={42} />
                      <Bar dataKey="female" name="female" fill="#d81b60" radius={[3, 3, 0, 0]} maxBarSize={42} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              {/* 17. CANCELLED TRIPS (Default 1/4) */}
              <section
                {...getDragProps("cancelled")}
                className={`${SPAN_CLASS[spans.cancelled]} ${getDragProps("cancelled").className || ""} bg-[#fafafa] border border-dashed border-[#cccccc] rounded-[4px] p-3.5 flex flex-col justify-between`}
              >
                <span
                  title="Drag to move widget"
                  className="pointer-events-none absolute top-2.5 right-2.5 z-10 text-[#8A8A8A] group-hover:text-[#234292] transition-colors"
                >
                  <FillMove className="w-4 h-4" />
                </span>
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <FillBan className="w-4 h-4 text-[#8A8A8A]" />
                    <h3 className="text-[14px] font-bold text-[#4A4A4A]">Cancelled Trips</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {resizeMode && (
                      <SpanPicker
                        value={spans.cancelled}
                        onChange={(s) => updateSpan("cancelled", s)}
                      />
                    )}
                  </div>
                </div>

                <div className="my-auto py-1.5 text-center">
                  <div className="text-[30px] font-bold text-[#8A8A8A] leading-none">0</div>
                  <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-1 text-[12px] font-semibold bg-[#fff8e6] text-[#9a7300] border border-[#f2dc9b] rounded-[2px]">
                    <FillHelpCircle className="w-3.5 h-3.5" />
                    Pending ET Confirmation
                  </span>
                </div>

                <div className="text-[12px] text-[#8A8A8A] border-t border-[#e5e5e5] pt-1.5 text-center">
                  Awaiting ET confirmation
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
