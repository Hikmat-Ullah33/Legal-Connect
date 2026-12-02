import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function StatCard({ title, value, subtitle, icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    red: "bg-red-50 text-red-700 ring-red-100",
    purple: "bg-purple-50 text-purple-700 ring-purple-100",
    navy: "bg-slate-100 text-slate-800 ring-slate-200",
  };

  return (
    <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#10213e]">{value}</p>
          <p className="mt-2 text-xs font-semibold text-slate-400">{subtitle}</p>
        </div>
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ring-1 ${colors[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    inactive: "bg-slate-100 text-slate-600 ring-slate-200",
    rejected: "bg-red-50 text-red-700 ring-red-200",
    blocked: "bg-red-50 text-red-700 ring-red-200",
  };

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider ring-1 ${styles[status] || "bg-slate-100 text-slate-600 ring-slate-200"}`}>
      {status || "Unknown"}
    </span>
  );
}

function SectionHeading({ eyebrow, title, description, count }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-600">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#10213e]">{title}</h2>
        <p className="mt-1 text-sm font-medium text-slate-500">{description}</p>
      </div>
      {count !== undefined && (
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">{count} records</span>
      )}
    </div>
  );
}

// ---------------------------------------------------------
// ADMIN SIDEBAR
// ---------------------------------------------------------
function AdminSidebar({ onLogout, activeScreen, setActiveScreen }) {
  const menuItems = [
    { id: "overview", label: "Dashboard Overview", icon: "▦" },
    { id: "users", label: "User Management", icon: "👥" },
    { id: "verification", label: "Lawyer Verification", icon: "✓" },
    { id: "settings", label: "System Settings", icon: "⚙" },
  ];

  return (
    <div className="w-full lg:w-[300px] lg:min-w-[300px] lg:max-w-[300px]">
      <aside className="sticky top-[73px] hidden h-[calc(100vh-73px)] w-full flex-col overflow-y-auto border-r border-slate-200/60 bg-white/70 backdrop-blur-xl pt-8 lg:flex">
        
        <div className="px-6 pb-8">
          <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white shadow-xl shadow-slate-900/20 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-amber-400/20 blur-xl group-hover:bg-amber-400/30 transition-all" />
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-2xl text-slate-900 shadow-inner">
              🛡️
            </div>
            <div className="relative z-10">
              <h2 className="font-extrabold tracking-tight text-lg">Admin Portal</h2>
              <p className="text-xs text-slate-300">System Control</p>
            </div>
          </div>
        </div>

        <div className="px-4">
          <p className="mb-3 px-4 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
            Menu
          </p>
          <nav className="space-y-1.5">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveScreen(item.id)}
                className={`flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left text-sm font-bold transition-all duration-300 ${
                  activeScreen === item.id
                    ? "bg-slate-900 text-white shadow-md shadow-slate-900/20 scale-[1.02]"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <span className={`text-xl ${activeScreen === item.id ? "text-amber-400" : "text-slate-400"}`}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
                {activeScreen === item.id && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-400"></span>
                )}
              </button>
            ))}
          </nav>

          <div className="my-6 border-t border-slate-200/60" />

          <p className="mb-3 px-4 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
            Account
          </p>
          <div className="space-y-1.5">
            <Link
              to="/"
              className="flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left text-sm font-bold text-slate-600 transition-all hover:bg-slate-100/80 hover:text-slate-900"
            >
              <span className="text-xl text-slate-400">⌂</span>
              <span>Go to Home</span>
            </Link>
            <button
              onClick={onLogout}
              className="flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left text-sm font-bold text-red-600 transition-all hover:bg-red-50/80 hover:text-red-700"
            >
              <span className="text-xl">⇥</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const [activeScreen, setActiveScreen] = useState("overview");

  const [admin, setAdmin] = useState(null);
  const [lawyers, setLawyers] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [userFilter, setUserFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");
  const [lawyerFilter, setLawyerFilter] = useState("all");
  const [lawyerSearch, setLawyerSearch] = useState("");

  // LOAD ADMIN DATA
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    async function loadDashboard() {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        
        const profileResponse = await fetch(`${API_URL}/profile`, { headers });
        const profileData = await profileResponse.json();
        if (!profileResponse.ok) throw new Error(profileData.message || "Unable to load profile.");
        if (profileData.user?.role !== "admin") return navigate("/login");
        setAdmin(profileData.user);

        const lawyersResponse = await fetch(`${API_URL}/admin/lawyers`, { headers });
        const lawyersData = await lawyersResponse.json();
        if (!lawyersResponse.ok) throw new Error(lawyersData.message || "Unable to load lawyers.");
        setLawyers(lawyersData.lawyers || []);

        const usersResponse = await fetch(`${API_URL}/admin/users`, { headers });
        const usersData = await usersResponse.json();
        if (!usersResponse.ok) throw new Error(usersData.message || "Unable to load users.");
        setUsers(usersData.users || []);

      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, [navigate]);

  // ACTIONS
  async function updateVerification(lawyerId, status) {
    const token = localStorage.getItem("token");
    if (!window.confirm(`Are you sure you want to ${status} this lawyer?`)) return;
    try {
      setUpdatingId(lawyerId); setError(""); setMessage("");
      const response = await fetch(`${API_URL}/admin/lawyers/${lawyerId}/verification`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ verificationStatus: status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to update lawyer.");
      
      setLawyers((prev) => prev.map((l) => l.lawyer_profile_id === lawyerId ? { ...l, verification_status: status } : l));
      setMessage(data.message || `Lawyer ${status} successfully.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  async function updateUserStatus(userId, status) {
    const token = localStorage.getItem("token");
    if (!window.confirm(`Change account status to ${status}?`)) return;
    try {
      setUpdatingUserId(userId); setError(""); setMessage("");
      const response = await fetch(`${API_URL}/admin/users/${userId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ accountStatus: status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to update user status.");

      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, account_status: status } : u));
      setMessage(data.message || `Account status changed to ${status}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingUserId(null);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-change"));
    navigate("/login");
  }

  // STATS CALCULATION
  const approvedCount = lawyers.filter((l) => l.verification_status === "approved").length;
  const pendingCount = lawyers.filter((l) => l.verification_status === "pending").length;
  const rejectedCount = lawyers.filter((l) => l.verification_status === "rejected").length;
  const clientCount = users.filter((u) => u.role === "client").length;
  const userLawyerCount = users.filter((u) => u.role === "lawyer").length;
  const activeCount = users.filter((u) => u.account_status === "active").length;

  // FILTERS
  const filteredUsers = useMemo(() => {
    const search = userSearch.trim().toLowerCase();
    return users.filter((user) => {
      const matchesRole = userFilter === "all" || user.role === userFilter;
      const matchesSearch = !search || [user.full_name, user.email, user.phone, user.city, String(user.id)].filter(Boolean).some((val) => String(val).toLowerCase().includes(search));
      return matchesRole && matchesSearch;
    });
  }, [users, userFilter, userSearch]);

  const filteredLawyers = useMemo(() => {
    const search = lawyerSearch.trim().toLowerCase();
    return lawyers.filter((l) => {
      const matchesStatus = lawyerFilter === "all" || l.verification_status === lawyerFilter;
      const matchesSearch = !search || [l.full_name, l.email, l.license_number, l.city, l.specializations].filter(Boolean).some((val) => String(val).toLowerCase().includes(search));
      return matchesStatus && matchesSearch;
    });
  }, [lawyers, lawyerFilter, lawyerSearch]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-amber-500" />
          <p className="mt-4 font-bold text-slate-700">Loading Admin Portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <div className="w-full pt-0">
        <div className="grid grid-cols-1 items-stretch gap-0 lg:grid-cols-[300px_minmax(0,1fr)]">
          
          <AdminSidebar onLogout={handleLogout} activeScreen={activeScreen} setActiveScreen={setActiveScreen} />

          <main className="relative z-0 min-w-0 w-full p-0 bg-[#f5f7fb]">
            <div className="p-4 sm:p-6 lg:p-8">
              
              {message && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-800">
                  <span className="text-lg">✓</span><p>{message}</p>
                  <button onClick={() => setMessage("")} className="ml-auto font-bold">✕</button>
                </div>
              )}
              {error && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800">
                  <span className="text-lg">!</span><p>{error}</p>
                  <button onClick={() => setError("")} className="ml-auto font-bold">✕</button>
                </div>
              )}

              {/* 1. OVERVIEW TAB */}
              {activeScreen === "overview" && (
                <div className="space-y-8">
                  <section className="relative overflow-hidden rounded-[2rem] bg-slate-900 p-8 shadow-2xl sm:p-12">
                    <div className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full bg-amber-400/10 blur-[100px]" />
                    <div className="pointer-events-none absolute -bottom-40 right-1/3 h-80 w-80 rounded-full bg-blue-500/10 blur-[80px]" />

                    <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
                      <div className="max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-[11px] font-extrabold tracking-[0.2em] text-amber-300 backdrop-blur-sm">
                          <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                          ADMINISTRATOR PORTAL
                        </span>
                        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                          Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500">{admin?.full_name || admin?.fullName || "Admin"}</span>
                        </h1>
                        <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                          Manage your platform, review lawyer applications, and keep Legal Connect running smoothly.
                        </p>
                      </div>
                      <div className="hidden h-32 w-32 shrink-0 items-center justify-center rounded-[2rem] border border-white/10 bg-white/5 text-7xl text-amber-300 shadow-2xl backdrop-blur-sm md:flex">
                        🛡️
                      </div>
                    </div>
                  </section>

                  <section>
                    <SectionHeading eyebrow="Platform overview" title="Dashboard Statistics" description="A quick overview of users and activity." />
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <StatCard title="Total Users" value={users.length} subtitle="All accounts" icon="👥" color="navy" />
                      <StatCard title="Clients" value={clientCount} subtitle="Registered clients" icon="🙋" color="blue" />
                      <StatCard title="Lawyers" value={userLawyerCount} subtitle="Registered lawyers" icon="⚖️" color="purple" />
                      <StatCard title="Active Accounts" value={activeCount} subtitle="Currently active" icon="✓" color="green" />
                    </div>
                  </section>

                  <section>
                    <SectionHeading eyebrow="Verification overview" title="Lawyer Statistics" description="Monitor applications and decisions." />
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <StatCard title="Total Lawyers" value={lawyers.length} subtitle="Profiles received" icon="⚖️" color="navy" />
                      <StatCard title="Pending" value={pendingCount} subtitle="Waiting for review" icon="⌛" color="amber" />
                      <StatCard title="Approved" value={approvedCount} subtitle="Verified lawyers" icon="✓" color="green" />
                      <StatCard title="Rejected" value={rejectedCount} subtitle="Not approved" icon="✕" color="red" />
                    </div>
                  </section>
                </div>
              )}

              {/* 2. USERS TAB */}
              {activeScreen === "users" && (
                <section className="overflow-hidden rounded-[2rem] border border-slate-200/60 bg-white shadow-sm">
                  <div className="border-b border-slate-200/60 p-6 sm:p-8">
                    <SectionHeading eyebrow="Account administration" title="User Management" description="Search users and manage their account status." count={filteredUsers.length} />
                    <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Search users</label>
                        <input type="search" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Name, email, phone..." className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10" />
                      </div>
                      <div>
                        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Filter by role</label>
                        <select value={userFilter} onChange={(e) => setUserFilter(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10">
                          <option value="all">All Users</option>
                          <option value="client">Clients Only</option>
                          <option value="lawyer">Lawyers Only</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {filteredUsers.length === 0 ? (
                    <div className="p-12 text-center"><div className="text-4xl">🔎</div><p className="mt-3 font-bold text-slate-800">No users found</p></div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[800px] text-left text-sm">
                        <thead className="bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="px-6 py-4">User</th>
                            <th className="px-6 py-4">Contact</th>
                            <th className="px-6 py-4">Role</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredUsers.map((user) => (
                            <tr key={user.id} className="transition hover:bg-slate-50/50">
                              <td className="px-6 py-4">
                                <p className="font-bold text-[#10213e]">{user.full_name}</p>
                                <p className="mt-1 text-xs font-medium text-slate-500">ID: {user.id}</p>
                              </td>
                              <td className="px-6 py-4">
                                <p className="text-slate-800">{user.email}</p>
                                <p className="mt-1 text-slate-500">{user.phone || "No phone"}</p>
                              </td>
                              <td className="px-6 py-4">
                                <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-extrabold uppercase text-blue-700">{user.role}</span>
                              </td>
                              <td className="px-6 py-4"><StatusBadge status={user.account_status} /></td>
                              <td className="px-6 py-4">
                                <div className="flex min-w-[120px] flex-col gap-2">
                                  <button onClick={() => updateUserStatus(user.id, "active")} disabled={updatingUserId === user.id || user.account_status === "active"} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400">
                                    {updatingUserId === user.id ? "..." : "Activate"}
                                  </button>
                                  <button onClick={() => updateUserStatus(user.id, "blocked")} disabled={updatingUserId === user.id || user.account_status === "blocked"} className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700 disabled:bg-slate-200 disabled:text-slate-400">
                                    Block
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {/* 3. VERIFICATION TAB */}
              {activeScreen === "verification" && (
                <section className="overflow-hidden rounded-[2rem] border border-slate-200/60 bg-white shadow-sm">
                  <div className="border-b border-slate-200/60 p-6 sm:p-8">
                    <SectionHeading eyebrow="Professional verification" title="Lawyer Verification" description="Review lawyer credentials and approve or reject applications." count={filteredLawyers.length} />
                    <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Search lawyers</label>
                        <input type="search" value={lawyerSearch} onChange={(e) => setLawyerSearch(e.target.value)} placeholder="Name, license, city..." className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10" />
                      </div>
                      <div>
                        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Verification status</label>
                        <select value={lawyerFilter} onChange={(e) => setLawyerFilter(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10">
                          <option value="all">All Applications</option>
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {filteredLawyers.length === 0 ? (
                    <div className="p-12 text-center"><div className="text-4xl">⚖️</div><p className="mt-3 font-bold text-slate-800">No lawyer applications found</p></div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[1000px] text-left text-sm">
                        <thead className="bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="px-6 py-4">Lawyer</th>
                            <th className="px-6 py-4">Contact</th>
                            <th className="px-6 py-4">License</th>
                            <th className="px-6 py-4">Specialization</th>
                            <th className="px-6 py-4">Exp</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredLawyers.map((lawyer) => (
                            <tr key={lawyer.lawyer_profile_id} className="transition hover:bg-slate-50/50">
                              <td className="px-6 py-4"><p className="font-bold text-[#10213e]">{lawyer.full_name}</p></td>
                              <td className="px-6 py-4"><p>{lawyer.email}</p><p className="mt-1 text-slate-500">{lawyer.phone}</p></td>
                              <td className="px-6 py-4 font-medium text-slate-700">{lawyer.license_number || "N/A"}</td>
                              <td className="max-w-[180px] px-6 py-4 text-slate-600 truncate">{lawyer.specializations || "N/A"}</td>
                              <td className="px-6 py-4 text-slate-700">{lawyer.experience_years ?? 0} yrs</td>
                              <td className="px-6 py-4"><StatusBadge status={lawyer.verification_status} /></td>
                              <td className="px-6 py-4">
                                <div className="flex min-w-[100px] flex-col gap-2">
                                  <button onClick={() => updateVerification(lawyer.lawyer_profile_id, "approved")} disabled={updatingId === lawyer.lawyer_profile_id || lawyer.verification_status === "approved"} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400">
                                    {updatingId === lawyer.lawyer_profile_id ? "..." : "Approve"}
                                  </button>
                                  <button onClick={() => updateVerification(lawyer.lawyer_profile_id, "rejected")} disabled={updatingId === lawyer.lawyer_profile_id || lawyer.verification_status === "rejected"} className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700 disabled:bg-slate-200 disabled:text-slate-400">
                                    Reject
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {/* 4. SETTINGS TAB (Placeholder) */}
                            {/* 4. SETTINGS TAB (Professional Settings Page) */}
              {activeScreen === "settings" && (
                <div className="space-y-8">
                  <section className="rounded-[2rem] border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
                    <SectionHeading eyebrow="System Configuration" title="Platform Settings" description="Manage global settings and platform preferences." />
                    
                    <div className="mt-8 space-y-6">
                      
                      {/* Platform Preferences */}
                      <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-6">
                        <h3 className="text-lg font-extrabold text-[#10213e]">General Preferences</h3>
                        <div className="mt-4 space-y-4">
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="font-bold text-slate-800">Maintenance Mode</p>
                              <p className="text-sm text-slate-500">Temporarily disable the platform for all non-admin users.</p>
                            </div>
                            <button className="relative h-6 w-11 rounded-full bg-slate-200 transition hover:bg-slate-300">
                              <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition"></span>
                            </button>
                          </div>
                          <div className="flex items-center justify-between gap-4 border-t border-slate-200/60 pt-4">
                            <div>
                              <p className="font-bold text-slate-800">Allow New Registrations</p>
                              <p className="text-sm text-slate-500">Let new clients and lawyers create accounts.</p>
                            </div>
                            <button className="relative h-6 w-11 rounded-full bg-emerald-500 transition hover:bg-emerald-600">
                              <span className="absolute right-1 top-1 h-4 w-4 rounded-full bg-white transition"></span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Notification Settings */}
                      <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-6">
                        <h3 className="text-lg font-extrabold text-[#10213e]">Notification Settings</h3>
                        <div className="mt-4 space-y-4">
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="font-bold text-slate-800">Email Notifications</p>
                              <p className="text-sm text-slate-500">Send emails for appointment updates and account activity.</p>
                            </div>
                            <button className="relative h-6 w-11 rounded-full bg-emerald-500 transition hover:bg-emerald-600">
                              <span className="absolute right-1 top-1 h-4 w-4 rounded-full bg-white transition"></span>
                            </button>
                          </div>
                          <div className="flex items-center justify-between gap-4 border-t border-slate-200/60 pt-4">
                            <div>
                              <p className="font-bold text-slate-800">Push Notifications</p>
                              <p className="text-sm text-slate-500">Enable browser push notifications for real-time alerts.</p>
                            </div>
                            <button className="relative h-6 w-11 rounded-full bg-slate-200 transition hover:bg-slate-300">
                              <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition"></span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Save Button */}
                      <div className="flex justify-end pt-2">
                        <button className="rounded-xl bg-[#10213e] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#1a3157] shadow-sm">
                          Save Settings
                        </button>
                      </div>

                    </div>
                  </section>
                </div>
              )}

              {/* FOOTER - Har Tab ke Neeche Perfect */}
              <footer className="mt-12 border-t border-slate-200/60 pt-8 pb-4 text-center">
                <p className="text-sm font-bold tracking-wider text-slate-400">
                  © {new Date().getFullYear()} LEGAL CONNECT. ALL RIGHTS RESERVED.
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-500">
                  Secure Administration Portal
                </p>
              </footer>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;