import {
  Bell,
  ChartPie,
  FileText,
  Gauge,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Settings,
  UserRound,
} from "lucide-react";

interface SharedSidebarProps {
  activeModule?:
    | "Dashboard"
    | "Tracking"
    | "Reports"
    | "Chart"
    | "Settings"
    | "Routes"
    | "DesignSystem";
  activeDashboardKey?: string;
  defaultMenuOpen?: boolean;
}

const NAV_ITEMS = [
  { key: "Dashboard", label: "Dashboard", icon: Gauge },
  { key: "Tracking", label: "Tracking", icon: MapPin },
  { key: "Reports", label: "Reports", icon: FileText },
  { key: "Chart", label: "Chart", icon: ChartPie },
  { key: "Settings", label: "Settings", icon: Settings },
] as const;

export function SharedSidebar({ activeModule = "Dashboard" }: SharedSidebarProps) {
  return (
    <aside
      aria-label="Sidebar preview"
      className="fixed top-0 left-0 bottom-0 w-[86px] bg-[#07163d] text-white flex flex-col justify-between z-40 pointer-events-none select-none shadow-[2px_0_6px_rgba(0,0,0,0.18)]"
      style={{ fontFamily: '"Open Sans", sans-serif' }}
    >
      {/* Top Section: Brand + Quick Icons + Main Navigation */}
      <div className="flex flex-col items-center w-full">
        {/* Uffizio Brand Mark */}
        <div className="w-full h-[54px] flex items-center justify-center border-b border-white/10">
          <span className="text-[17px] font-extrabold tracking-tight text-white flex items-center">
            uffizio
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#009AF0] ml-0.5 mb-2" />
          </span>
        </div>

        {/* User + Bell Row */}
        <div className="w-full py-3 px-3 flex items-center justify-around border-b border-white/10 text-white/85">
          <UserRound className="w-[18px] h-[18px]" strokeWidth={1.8} />
          <div className="relative">
            <Bell className="w-[18px] h-[18px]" strokeWidth={1.8} />
            <span className="absolute -top-1.5 -right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#ff4545] text-white text-[9px] font-bold flex items-center justify-center leading-none">
              1
            </span>
          </div>
        </div>

        {/* Module Navigation Items */}
        <nav className="w-full flex flex-col items-center pt-1">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const isActive = activeModule === key;
            return (
              <div
                key={key}
                className={`w-full py-3.5 px-2 flex flex-col items-center justify-center gap-1.5 transition-colors ${
                  isActive
                    ? "bg-[#1542b7] text-white border-l-[3px] border-[#009AF0]"
                    : "text-white/75"
                }`}
              >
                <Icon className="w-[21px] h-[21px]" strokeWidth={1.75} />
                <span className="text-[11px] font-semibold leading-none tracking-[0.1px]">
                  {label}
                </span>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Utility Icons */}
      <div className="w-full pb-4 pt-3 border-t border-white/10 flex flex-col items-center gap-4 text-white/75">
        <LayoutGrid className="w-[19px] h-[19px]" strokeWidth={1.75} />
        <MessageCircle className="w-[19px] h-[19px]" strokeWidth={1.75} />
      </div>
    </aside>
  );
}
