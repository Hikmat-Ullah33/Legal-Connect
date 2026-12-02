import { useEffect, useState, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "./ThemeContext"; // NAYA
import { Sun, Moon, Bell, Menu, X, LogOut, Camera, LayoutDashboard } from "lucide-react"; // NAYA: Icons
import toast from "react-hot-toast"; // NAYA

function Navbar() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { theme, toggleTheme } = useTheme(); // NAYA: Theme hook

  const [user, setUser] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profilePic, setProfilePic] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const dashboardPath = {
    client: "/client-dashboard",
    lawyer: "/lawyer-dashboard",
    admin: "/admin-dashboard",
  };

  // Load User & Picture
  useEffect(() => {
    const loadUser = () => {
      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
          const savedPic = localStorage.getItem(`profilePic_${parsedUser.id}`);
          if (savedPic) setProfilePic(savedPic);
          else setProfilePic("");
        } catch { setUser(null); }
      } else { setUser(null); setProfilePic(""); }
    };
    loadUser();
    window.addEventListener("storage", loadUser);
    window.addEventListener("auth-change", loadUser);
    window.addEventListener("profile-pic-update", loadUser);
    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("auth-change", loadUser);
      window.removeEventListener("profile-pic-update", loadUser);
    };
  }, []);

  // Fetch Notifications
  useEffect(() => {
    if (!user || !["client", "lawyer"].includes(user.role)) {
      setUnreadCount(0);
      return;
    }
    let isMounted = true;
    const fetchNotifications = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const response = await fetch("http://localhost:5000/api/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.ok && data.success && isMounted) {
          const unread = data.notifications.filter((n) => !n.is_read).length;
          setUnreadCount(unread);
        }
      } catch (error) { console.error(error); }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => { isMounted = false; clearInterval(interval); };
  }, [user]);

  // Image Upload Handler (with Toast)
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Picture size should be less than 2MB.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      setProfilePic(base64String);
      if (user?.id) {
        localStorage.setItem(`profilePic_${user.id}`, base64String);
        window.dispatchEvent(new Event("profile-pic-update"));
        toast.success("Profile picture updated!");
      }
    };
    reader.readAsDataURL(file);
  };

  // Logout Handler (with Toast)
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-change"));
    toast.success("Logged out successfully!");
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `block rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
      isActive
        ? "bg-amber-400/15 text-amber-700 dark:bg-amber-400/10 dark:text-amber-400"
        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-[#101f3c] dark:hover:text-white"
    }`;

  const closeMenu = () => setMenuOpen(false);

  const renderAvatar = (size = "h-10 w-10 text-sm") => {
    if (profilePic) {
      return <img src={profilePic} alt="Profile" className={`${size} rounded-full object-cover shadow-sm border-2 border-white dark:border-slate-700`} />;
    }
    return (
      <div className={`flex items-center justify-center rounded-full bg-[#101f3c] dark:bg-amber-500 font-bold text-white dark:text-[#101f3c] uppercase shadow-sm ${size}`}>
        {user?.fullName?.charAt(0) || user?.full_name?.charAt(0) || "U"}
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0B132B]/90 shadow-sm backdrop-blur-md transition-colors duration-300">
      <nav className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 md:px-8">
        
        {/* Logo */}
        <Link to="/" onClick={closeMenu} className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#101f3c] dark:bg-amber-500 text-2xl text-amber-400 dark:text-[#101f3c] shadow-md transition-colors">
            ⚖
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#101f3c] dark:text-white sm:text-2xl transition-colors">
              Legal <span className="text-amber-600 dark:text-amber-400">Connect</span>
            </h1>
            <p className="text-[10px] font-bold tracking-[2px] text-slate-500 dark:text-slate-400">
              YOUR TRUSTED LEGAL PARTNER
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-2 lg:flex">
          <NavLink to="/" end className={navLinkClass}>Home</NavLink>
          <NavLink to="/lawyers" className={navLinkClass}>Find Lawyers</NavLink>
          <NavLink to="/about" className={navLinkClass}>About Us</NavLink>
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          
          {/* NAYA: Theme Toggle Button */}
          <button 
            onClick={toggleTheme}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 transition hover:bg-amber-50 dark:hover:bg-white/10"
            title="Toggle Theme"
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {user ? (
            <>
              {/* Notifications */}
              {["client", "lawyer"].includes(user.role) && (
                <Link to="/notifications" className="relative flex h-11 w-11 items-center justify-center rounded-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 transition hover:bg-amber-50 dark:hover:bg-white/10">
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white border-2 border-white dark:border-[#0B132B]">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </Link>
              )}
              
              {/* Avatar Dropdown */}
              <div className="relative">
                <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center gap-2 rounded-full transition hover:opacity-80 focus:outline-none">
                  {renderAvatar()}
                </button>

                {dropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)}></div>
                    <div className="absolute right-0 mt-3 w-72 origin-top-right rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#10213e] p-5 shadow-xl z-50">
                      <div className="flex flex-col items-center text-center pb-4 border-b border-slate-100 dark:border-white/10">
                        <div className="relative group mb-3">
                          {renderAvatar("h-20 w-20 text-2xl")}
                          <button onClick={() => fileInputRef.current?.click()} className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera size={24} />
                          </button>
                          <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                        </div>
                        <h3 className="font-extrabold text-[#101f3c] dark:text-white text-lg truncate w-full px-2">{user.fullName || user.full_name}</h3>
                        <p className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 mt-1">{user.role}</p>
                      </div>

                      <div className="py-3 space-y-1">
                        <Link to={dashboardPath[user.role] || "/"} onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition">
                          <LayoutDashboard size={18} /> Dashboard
                        </Link>
                        <button onClick={() => fileInputRef.current?.click()} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition">
                          <Camera size={18} /> Change Picture
                        </button>
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-white/10">
                        <button onClick={() => { setDropdownOpen(false); handleLogout(); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition">
                          <LogOut size={18} /> Logout
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="rounded-lg px-4 py-2.5 text-sm font-bold text-[#101f3c] dark:text-white transition hover:bg-slate-100 dark:hover:bg-white/5">Login</Link>
              <Link to="/register" className="rounded-lg bg-[#101f3c] dark:bg-amber-500 px-5 py-2.5 text-sm font-bold text-white dark:text-[#101f3c] shadow-sm transition hover:bg-blue-900 dark:hover:bg-amber-400">Get Started →</Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 text-[#101f3c] dark:text-white transition hover:bg-slate-100 dark:hover:bg-white/5 lg:hidden">
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B132B] px-5 py-5 shadow-lg lg:hidden">
          <div className="flex flex-col gap-2">
            <NavLink to="/" end className={navLinkClass} onClick={closeMenu}>Home</NavLink>
            <NavLink to="/lawyers" className={navLinkClass} onClick={closeMenu}>Find Lawyers</NavLink>
            <NavLink to="/about" className={navLinkClass} onClick={closeMenu}>About Us</NavLink>

            <div className="my-2 border-t border-slate-200 dark:border-white/10" />

            <button onClick={toggleTheme} className="flex items-center gap-3 rounded-lg px-4 py-3 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5">
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />} {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </button>

            {user ? (
              <div className="flex flex-col gap-3 mt-2">
                <div className="rounded-xl bg-slate-50 dark:bg-white/5 p-4 flex items-center gap-3">
                  {renderAvatar("h-12 w-12 text-base")}
                  <div className="flex-1">
                    <p className="font-bold text-[#101f3c] dark:text-white">{user.fullName || user.full_name}</p>
                    <p className="mt-1 text-xs capitalize text-slate-500 dark:text-slate-400">{user.role}</p>
                  </div>
                  <Link to="/notifications" className="relative" onClick={closeMenu}>
                    <Bell size={24} className="text-slate-600 dark:text-slate-300" />
                    {unreadCount > 0 && <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[8px] text-white">{unreadCount}</span>}
                  </Link>
                </div>
                <button onClick={() => { closeMenu(); fileInputRef.current?.click(); }} className="w-full rounded-lg bg-slate-100 dark:bg-white/5 px-4 py-3 text-left font-bold text-[#101f3c] dark:text-white flex items-center gap-3">
                  <Camera size={18} /> Change Picture
                </button>
                <Link to={dashboardPath[user.role] || "/"} onClick={closeMenu} className="w-full rounded-lg bg-[#101f3c] dark:bg-amber-500 px-4 py-3 text-center font-bold text-white dark:text-[#101f3c]">
                  Dashboard
                </Link>
                <button onClick={() => { closeMenu(); handleLogout(); }} className="w-full rounded-lg bg-red-50 dark:bg-red-500/10 px-4 py-3 text-left font-bold text-red-600 dark:text-red-400 flex items-center gap-3">
                  <LogOut size={18} /> Logout
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" onClick={closeMenu} className="rounded-lg px-4 py-3 font-bold text-[#101f3c] dark:text-white hover:bg-slate-100 dark:hover:bg-white/5">Login</Link>
                <Link to="/register" onClick={closeMenu} className="rounded-lg bg-[#101f3c] dark:bg-amber-500 px-4 py-3 text-center font-bold text-white dark:text-[#101f3c]">Get Started →</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;