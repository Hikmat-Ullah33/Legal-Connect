import { useState } from "react";
import { Link } from "react-router-dom";

const menuItems = [
  { label: "Dashboard", icon: "▦", id: "dashboard" },
  { label: "My Profile", icon: "👤", id: "profile" },
  { label: "Find Lawyers", icon: "⚖", href: "/lawyers" },
  { label: "My Appointments", icon: "▣", id: "appointments" },
  { label: "My Cases", icon: "📁", id: "cases" },
  { label: "Messages", icon: "💬", id: "messages" },
  { label: "Notifications", icon: "🔔", href: "/notifications" },
  { label: "Calendar", icon: "📅", id: "calendar" },
  { label: "Saved Lawyers", icon: "⭐", id: "saved" },
  { label: "Settings", icon: "⚙", id: "settings" },
];

function ClientSidebar({ onLogout, activeScreen, onSelect }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuClass = (active) =>
    `flex w-full min-w-0 items-center gap-4 rounded-xl px-4 py-3.5 text-left text-sm font-bold transition-all duration-300 ${
      active
        ? "bg-[#10213e] text-white shadow-md shadow-[#10213e]/20 scale-[1.02]"
        : "text-slate-600 hover:bg-slate-100/80 hover:text-[#10213e]"
    }`;

  return (
    <div className="w-full min-w-0 	lg:w-70 lg:min-w-70 lg:max-w-70">
      {/* Mobile Menu Button */}
      <div className="mb-4 flex items-center justify-between px-4 pt-4 lg:hidden">
        <p className="font-extrabold text-[#10213e]">Client Portal</p>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-bold text-[#10213e]"
        >
          {mobileOpen ? "Close ✕" : "☰ Menu"}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? "block" : "hidden"
        } relative z-10 w-full min-w-0 bg-white/70 backdrop-blur-xl border-r border-slate-200/60 lg:sticky lg:top-18.25 lg:block lg:h-[calc(100vh-73px)] 	lg:w-70 lg:min-w-70 	lg:max-w-70 lg:overflow-y-auto pt-6 lg:pt-8`}
      >
        {/* Portal Header */}
        <div className="px-5 pb-8">
          <div className="flex items-center gap-4 rounded-2xl bg-linear-to-br from-[#10213e] to-[#1a3157] p-5 text-white shadow-xl shadow-[#10213e]/20 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-amber-400/20 blur-xl group-hover:bg-amber-400/30 transition-all" />
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-2xl text-[#10213e] shadow-inner">
              ⚖
            </div>
            <div className="relative z-10">
              <h2 className="font-extrabold tracking-tight text-lg">Client Portal</h2>
              <p className="text-xs text-slate-300">Manage your cases</p>
            </div>
          </div>
        </div>

        <div className="px-3">
          <p className="mb-3 px-4 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
            Workspace
          </p>
          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              if (item.href) {
                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={menuClass(false)}
                  >
                    <span className={`text-xl text-slate-400`}>{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item.id);
                    setMobileOpen(false);
                  }}
                  className={menuClass(activeScreen === item.id)}
                >
                  <span className={`text-xl ${activeScreen === item.id ? "text-amber-400" : "text-slate-400"}`}>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                  {activeScreen === item.id && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-400"></span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="my-6 border-t border-slate-200/60" />

          <p className="mb-3 px-4 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
            Account
          </p>

          <div className="space-y-1.5">
            <Link to="/" className={menuClass(false)} onClick={() => setMobileOpen(false)}>
              <span className="text-xl text-slate-400">⌂</span>
              <span>Go to Home</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onLogout();
              }}
              className="flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left text-sm font-bold text-red-600 transition-all hover:bg-red-50/80 hover:text-red-700"
            >
              <span className="text-xl">⇥</span>
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Sidebar CTA */}
        <div className="mt-auto p-4 pb-8">
          <div className="rounded-2xl bg-linear-to-br from-amber-50 to-orange-50 border border-amber-100/50 p-5 shadow-sm relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 h-16 w-16 rounded-full bg-amber-200/40 blur-lg" />
            <p className="relative z-10 text-sm font-extrabold text-[#10213e]">Need Legal Help?</p>
            <p className="relative z-10 mt-1 text-xs leading-5 text-slate-600">
              Find a professional lawyer for your consultation.
            </p>
            <Link
              to="/lawyers"
              onClick={() => setMobileOpen(false)}
              className="relative z-10 mt-3 inline-flex text-xs font-extrabold text-amber-700 hover:text-amber-900"
            >
              Browse Lawyers →
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default ClientSidebar;