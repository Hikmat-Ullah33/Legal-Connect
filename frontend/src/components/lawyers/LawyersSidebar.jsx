import { Link } from "react-router-dom";

export default function LawyersSidebar({ activeScreen, setActiveScreen }) {
  const menuItems = [
    { id: "directory", label: "Lawyer Directory", icon: "⚖️" },
    { id: "appointments", label: "My Appointments", icon: "📅" },
    { id: "cases", label: "My Cases", icon: "📁" },
    { id: "messages", label: "Messages", icon: "💬" },
    { id: "calendar", label: "Calendar", icon: "🗓️" },
    { id: "saved", label: "Saved Lawyers", icon: "⭐" },
  ];

  return (
    <div className="w-full lg:w-72 lg:min-w-[288px] lg:max-w-[288px]">
      <aside className="sticky top-[73px] hidden h-[calc(100vh-73px)] w-full flex-col overflow-y-auto border-r border-slate-200 bg-white pt-6 lg:flex">
        <div className="px-6 pb-6">
          <div className="flex items-center gap-3 rounded-2xl bg-[#0B132B] p-4 text-white shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-xl text-[#0B132B]">
              ⚖️
            </div>
            <div>
              <h2 className="font-extrabold tracking-tight">Legal Connect</h2>
              <p className="text-xs text-slate-300">Find Your Expert</p>
            </div>
          </div>
        </div>

        <div className="px-4">
          <p className="mb-3 px-4 text-xs font-extrabold uppercase tracking-widest text-slate-400">
            Explore
          </p>
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveScreen(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold transition-all ${
                  activeScreen === item.id
                    ? "bg-amber-50 text-amber-700 shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-[#0B132B]"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="my-6 border-t border-slate-200" />

          <p className="mb-3 px-4 text-xs font-extrabold uppercase tracking-widest text-slate-400">
            Other
          </p>
          <div className="space-y-1">
            <button
              onClick={() => setActiveScreen("settings")}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold transition-all ${
                activeScreen === "settings"
                  ? "bg-amber-50 text-amber-700 shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#0B132B]"
              }`}
            >
              <span className="text-lg">⚙️</span>
              <span>Settings</span>
            </button>
            <Link
              to="/"
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold text-slate-600 transition-all hover:bg-slate-100 hover:text-[#0B132B]"
            >
              <span className="text-lg">🏠</span>
              <span>Home</span>
            </Link>
          </div>
        </div>

        <div className="mt-auto p-4 mb-4">
          <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5 text-center">
            <p className="text-sm font-extrabold text-[#0B132B]">Need Legal Advice?</p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Our lawyers are ready to help you.
            </p>
            <Link
              to="/about"
              className="mt-4 inline-block rounded-lg bg-[#0B132B] px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-900"
            >
              Learn More
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}