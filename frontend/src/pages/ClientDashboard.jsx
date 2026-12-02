import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import ClientSidebar from "../components/ClientSidebar";
import CasesScreen from "../components/client/CasesScreen";
import MessagesScreen from "../components/client/MessagesScreen";
import CalendarScreen from "../components/client/CalendarScreen";
import SavedLawyersScreen from "../components/client/SavedLawyersScreen";
import SettingsScreen from "../components/client/SettingsScreen";

const API = "http://localhost:5000/api";

// --- HELPER COMPONENTS ---

function SectionTitle({ eyebrow, title, description }) {
  return (
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-600">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#10213e]">
        {title}
      </h2>
      {description && (
        <p className="mt-1.5 text-sm leading-6 text-slate-500">{description}</p>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    pending: "border-amber-200/60 bg-amber-50 text-amber-700",
    approved: "border-emerald-200/60 bg-emerald-50 text-emerald-700",
    rejected: "border-red-200/60 bg-red-50 text-red-700",
    completed: "border-blue-200/60 bg-blue-50 text-blue-700",
    cancelled: "border-slate-200/60 bg-slate-100 text-slate-700",
  };

  return (
    <span
      className={`rounded-full border px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide ${
        styles[status] || "border-slate-200 bg-slate-100 text-slate-700"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}

function ClientDashboard() {
  const navigate = useNavigate();
  const [activeScreen, setActiveScreen] = useState("dashboard");

  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [error, setError] = useState("");
  const [appointmentError, setAppointmentError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
    city: "",
  });

  // --- API LOGIC ---

  async function fetchAppointments(token) {
    try {
      setAppointmentsLoading(true);
      setAppointmentError("");
      const response = await fetch(`${API}/client/appointments`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Unable to load appointments.");
      setAppointments(data.appointments || []);
    } catch (err) {
      setAppointmentError(err.message);
    } finally {
      setAppointmentsLoading(false);
    }
  }

  async function handleCancelAppointment(appointmentId) {
    if (
      !window.confirm(
        `Are you sure you want to cancel Appointment #${appointmentId}?`
      )
    )
      return;
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    try {
      setCancellingId(appointmentId);
      setAppointmentError("");
      const response = await fetch(
        `${API}/client/appointments/${appointmentId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Unable to cancel appointment.");
      await fetchAppointments(token);
      window.alert("Appointment cancelled successfully!");
    } catch (err) {
      setAppointmentError(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    async function fetchProfile() {
      try {
        const response = await fetch(`${API}/profile`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.message || "Unable to load profile.");
        if (data.user.role !== "client") return navigate("/login");

        setUser(data.user);
        setProfileForm({
          fullName: data.user.full_name || data.user.fullName || "",
          phone: data.user.phone || "",
          city: data.user.city || "",
        });
        await fetchAppointments(token);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [navigate]);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-change"));
    navigate("/login");
  }

  function handleProfileChange(event) {
    const { name, value } = event.target;
    setProfileForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleProfileUpdate(event) {
    event.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    try {
      setSavingProfile(true);
      setProfileError("");
      setProfileMessage("");
      const response = await fetch(`${API}/client/profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: profileForm.fullName,
          phone: profileForm.phone,
          city: profileForm.city,
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Unable to update profile.");

      const updatedUser = data.user;
      setUser(updatedUser);
      setProfileForm({
        fullName: updatedUser.full_name || updatedUser.fullName || "",
        phone: updatedUser.phone || "",
        city: updatedUser.city || "",
      });

      const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...savedUser,
          id: updatedUser.id,
          fullName: updatedUser.full_name || updatedUser.fullName,
          full_name: updatedUser.full_name || updatedUser.fullName,
          email: updatedUser.email,
          phone: updatedUser.phone,
          city: updatedUser.city,
          role: updatedUser.role,
          account_status: updatedUser.account_status,
        })
      );

      window.dispatchEvent(new Event("auth-change"));
      setEditingProfile(false);
      setProfileMessage(data.message || "Profile updated successfully.");
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  // --- FORMATTING ---

  function formatDate(date) {
    if (!date) return "N/A";
    const dateOnly = typeof date === "string" ? date.slice(0, 10) : date;
    const parsedDate = new Date(`${dateOnly}T00:00:00`);
    if (Number.isNaN(parsedDate.getTime())) return "N/A";
    return parsedDate.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatTime(time) {
    if (!time) return "N/A";
    const [hours, minutes] = time.split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);
    return date.toLocaleTimeString("en-PK", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }

  // --- MEMOS ---

  const appointmentStats = useMemo(
    () => ({
      total: appointments.length,
      pending: appointments.filter((a) => a.status === "pending").length,
      approved: appointments.filter((a) => a.status === "approved").length,
      completed: appointments.filter((a) => a.status === "completed").length,
    }),
    [appointments]
  );

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const matchesFilter =
        activeFilter === "all" || appointment.status === activeFilter;
      const search = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !search ||
        String(appointment.id).includes(search) ||
        (appointment.lawyer_name || "").toLowerCase().includes(search);
      return matchesFilter && matchesSearch;
    });
  }, [appointments, activeFilter, searchTerm]);

  const filters = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Completed", value: "completed" },
    { label: "Cancelled", value: "cancelled" },
  ];

  // --- LOADING & ERROR STATES ---

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-amber-500" />
          <p className="mt-4 font-semibold text-slate-600">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f5f7fb] px-5">
        <p className="text-center text-red-600">{error}</p>
        <button
          onClick={handleLogout}
          className="rounded-xl bg-[#10213e] px-6 py-3 font-bold text-white transition hover:bg-[#1a3157]"
        >
          Login Again
        </button>
      </div>
    );
  }

  // --- STAT CARDS CONFIG ---
  const statCards = [
    {
      label: "Total Appointments",
      value: appointmentStats.total,
      icon: "▤",
      color: "text-[#10213e]",
      bg: "bg-slate-100",
    },
    {
      label: "Pending",
      value: appointmentStats.pending,
      icon: "◷",
      color: "text-amber-700",
      bg: "bg-amber-50",
    },
    {
      label: "Approved",
      value: appointmentStats.approved,
      icon: "✓",
      color: "text-emerald-700",
      bg: "bg-emerald-50",
    },
    {
      label: "Completed",
      value: appointmentStats.completed,
      icon: "★",
      color: "text-blue-700",
      bg: "bg-blue-50",
    },
  ];

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <div className="w-full pt-0">
        <div className="grid grid-cols-1 items-stretch gap-0 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* SIDEBAR */}
          <ClientSidebar
            onLogout={handleLogout}
            activeScreen={activeScreen}
            onSelect={setActiveScreen}
          />

          {/* MAIN CONTENT */}
          <main className="relative z-0 min-w-0 w-full p-4 sm:p-6 lg:p-8 bg-[#f5f7fb]">
            {/* 1. DASHBOARD TAB */}
            {activeScreen === "dashboard" && (
              <div className="space-y-8">
                <section className="relative overflow-hidden rounded-4xl bg-[#10213e] p-8 shadow-2xl sm:p-12">
                  <div className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full bg-amber-400/10 blur-[100px]" />
                  <div className="pointer-events-none absolute -bottom-40 right-1/3 h-80 w-80 rounded-full bg-blue-500/10 blur-[80px]" />

                  <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
                    <div className="max-w-2xl">
                      <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-[11px] font-extrabold tracking-[0.2em] text-amber-300 backdrop-blur-sm">
                        <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                        CLIENT WORKSPACE
                      </span>
                      <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                        Welcome,{" "}
                        <span className="text-transparent bg-clip-text bg-linear-to-r from-amber-200 to-amber-500">
                          {user?.full_name || user?.fullName || "Client"}
                        </span>
                      </h1>
                      <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                        Manage your legal consultations, track your cases, and
                        communicate with your lawyer from one secure place.
                      </p>
                      <div className="mt-8 flex flex-wrap gap-4">
                        <Link
                          to="/lawyers"
                          className="rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-extrabold text-[#10213e] shadow-lg shadow-amber-900/20 transition hover:-translate-y-0.5 hover:bg-amber-300"
                        >
                          Find a Lawyer <span className="ml-2">→</span>
                        </Link>
                      </div>
                    </div>
                    <div className="hidden h-40 w-40 shrink-0 items-center justify-center rounded-4xl border border-white/10 bg-white/5 text-7xl text-amber-300 shadow-2xl backdrop-blur-sm md:flex">
                      ⚖️
                    </div>
                  </div>
                </section>

                <section>
                  <SectionTitle
                    eyebrow="Your activity"
                    title="Appointment Overview"
                    description="A quick summary of your legal consultation activity."
                  />
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {statCards.map((item) => (
                      <div
                        key={item.label}
                        className="group relative overflow-hidden rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                      >
                        <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-slate-50 opacity-50 transition-transform group-hover:scale-150" />
                        <div className="relative flex items-center justify-between">
                          <p className="text-sm font-bold text-slate-500">
                            {item.label}
                          </p>
                          <span
                            className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-extrabold ${item.bg} ${item.color}`}
                          >
                            {item.icon}
                          </span>
                        </div>
                        <p
                          className={`relative mt-4 text-4xl font-extrabold ${item.color}`}
                        >
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* 2. PROFILE TAB */}
            {activeScreen === "profile" && (
              <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <div className="rounded-4xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8 xl:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <SectionTitle
                      eyebrow="Personal details"
                      title="My Profile"
                      description="View and manage your personal information."
                    />
                    {!editingProfile && (
                      <button
                        onClick={() => {
                          setProfileMessage("");
                          setProfileError("");
                          setEditingProfile(true);
                        }}
                        className="rounded-xl bg-[#10213e] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1a3157] shadow-sm"
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>

                  {profileMessage && (
                    <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                      {profileMessage}
                    </p>
                  )}
                  {profileError && (
                    <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
                      {profileError}
                    </p>
                  )}

                  {editingProfile ? (
                    <form onSubmit={handleProfileUpdate} className="mt-6 space-y-5">
                      <div>
                        <label className="mb-2 block text-sm font-bold text-slate-700">
                          Full Name
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          value={profileForm.fullName}
                          onChange={handleProfileChange}
                          required
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                        />
                      </div>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-bold text-slate-700">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            name="phone"
                            value={profileForm.phone}
                            onChange={handleProfileChange}
                            required
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                          />
                        </div>
                        <div>
                          <label className="mb-2 block text-sm font-bold text-slate-700">
                            City
                          </label>
                          <input
                            type="text"
                            name="city"
                            value={profileForm.city}
                            onChange={handleProfileChange}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-2 block text-sm font-bold text-slate-700">
                          Email Address (Read Only)
                        </label>
                        <input
                          type="email"
                          value={user?.email || ""}
                          readOnly
                          className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
                        />
                      </div>
                      <div className="flex flex-wrap gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={savingProfile}
                          className="rounded-xl bg-[#10213e] px-6 py-3 font-bold text-white transition hover:bg-[#1a3157] disabled:opacity-50 shadow-sm"
                        >
                          {savingProfile ? "Saving..." : "Save Changes"}
                        </button>
                        <button
                          type="button"
                          disabled={savingProfile}
                          onClick={() => {
                            setProfileForm({
                              fullName:
                                user?.full_name || user?.fullName || "",
                              phone: user?.phone || "",
                              city: user?.city || "",
                            });
                            setProfileError("");
                            setEditingProfile(false);
                          }}
                          className="rounded-xl bg-slate-100 px-6 py-3 font-bold text-slate-700 transition hover:bg-slate-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="mt-8 grid gap-4 sm:grid-cols-2">
                      {[
                        {
                          label: "Full Name",
                          value: user?.full_name || user?.fullName,
                          icon: "👤",
                        },
                        {
                          label: "Email Address",
                          value: user?.email,
                          icon: "✉️",
                        },
                        {
                          label: "Phone Number",
                          value: user?.phone,
                          icon: "☎️",
                        },
                        { label: "City", value: user?.city, icon: "⌖" },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5 transition hover:border-amber-200"
                        >
                          <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                            <span className="text-lg">{item.icon}</span>{" "}
                            {item.label}
                          </div>
                          <p className="mt-2 break-words text-base font-extrabold text-[#10213e]">
                            {item.value || "Not provided"}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-4xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
                  <SectionTitle
                    eyebrow="Account"
                    title="Account Information"
                    description="Your Legal Connect account details."
                  />
                  <div className="mt-7 space-y-6">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Account Status
                      </p>
                      <span className="mt-2 inline-flex rounded-full border border-emerald-100 bg-emerald-50 px-3.5 py-1.5 text-sm font-bold capitalize text-emerald-700">
                        {user?.account_status || "Active"}
                      </span>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Account Role
                      </p>
                      <p className="mt-2 font-extrabold capitalize text-[#10213e]">
                        {user?.role || "Client"}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 3. APPOINTMENTS TAB */}
            {activeScreen === "appointments" && (
              <section className="rounded-4xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center mb-6">
                  <SectionTitle
                    eyebrow="Consultation management"
                    title="My Appointments"
                    description="Search, filter and manage your lawyer consultations."
                  />
                  <button
                    onClick={() => {
                      const token = localStorage.getItem("token");
                      if (token) fetchAppointments(token);
                    }}
                    disabled={appointmentsLoading}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#10213e] transition hover:border-amber-300 hover:bg-amber-50 disabled:opacity-50 shadow-sm"
                  >
                    {appointmentsLoading ? "Refreshing..." : "↻ Refresh"}
                  </button>
                </div>

                {appointmentError && (
                  <p className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {appointmentError}
                  </p>
                )}

                <div className="mb-6">
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by appointment ID or lawyer name..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                  />
                </div>

                <div className="mb-6 flex flex-wrap gap-2">
                  {filters.map((filter) => (
                    <button
                      key={filter.value}
                      onClick={() => setActiveFilter(filter.value)}
                      className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                        activeFilter === filter.value
                          ? "bg-[#10213e] text-white shadow-sm"
                          : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                {appointmentsLoading && appointments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-amber-400" />
                    <p className="mt-4 font-semibold text-slate-500">
                      Loading appointments...
                    </p>
                  </div>
                ) : filteredAppointments.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-5 py-16 text-center">
                    <div className="text-6xl">📅</div>
                    <h3 className="mt-4 text-xl font-extrabold text-[#10213e]">
                      {appointments.length === 0
                        ? "No Appointments Yet"
                        : "No Matching Appointments"}
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      {appointments.length === 0
                        ? "Browse available lawyers and book your first legal consultation."
                        : "Try another search term or choose a different status filter."}
                    </p>
                    {appointments.length === 0 && (
                      <Link
                        to="/lawyers"
                        className="mt-6 inline-flex rounded-xl bg-[#10213e] px-6 py-3 font-bold text-white transition hover:bg-[#1a3157] shadow-sm"
                      >
                        Find a Lawyer →
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {filteredAppointments.map((appointment) => (
                      <article
                        key={appointment.id}
                        className="group relative rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:border-amber-300 hover:shadow-xl hover:-translate-y-1"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                              Appointment ID
                            </p>
                            <h3 className="mt-1 text-2xl font-extrabold text-[#10213e]">
                              #{appointment.id}
                            </h3>
                          </div>
                          <StatusBadge status={appointment.status} />
                        </div>

                        <div className="mt-6 grid grid-cols-2 gap-3">
                          <div className="rounded-xl bg-slate-50/50 p-3 border border-slate-100">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Lawyer
                            </p>
                            <p className="mt-1 truncate text-sm font-bold text-[#10213e]">
                              {appointment.lawyer_name || "Not available"}
                            </p>
                          </div>
                          <div className="rounded-xl bg-slate-50/50 p-3 border border-slate-100">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              City
                            </p>
                            <p className="mt-1 truncate text-sm font-bold text-[#10213e]">
                              {appointment.lawyer_city || "Not provided"}
                            </p>
                          </div>
                          <div className="rounded-xl bg-slate-50/50 p-3 border border-slate-100">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Date
                            </p>
                            <p className="mt-1 text-sm font-bold text-[#10213e]">
                              {formatDate(appointment.appointment_date)}
                            </p>
                          </div>
                          <div className="rounded-xl bg-slate-50/50 p-3 border border-slate-100">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Time
                            </p>
                            <p className="mt-1 text-sm font-bold text-[#10213e]">
                              {formatTime(appointment.appointment_time)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                          <span className="text-sm font-bold text-slate-600">
                            Consultation Fee
                          </span>
                          <span className="text-lg font-extrabold text-[#10213e]">
                            Rs. {appointment.consultation_fee ?? "N/A"}
                          </span>
                        </div>

                        <div className="mt-4 rounded-xl border border-slate-200 p-4 bg-slate-50/30">
                          <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                            Case Description
                          </p>
                          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700 font-medium">
                            {appointment.case_description ||
                              "No description provided."}
                          </p>
                        </div>

                        {(appointment.status === "pending" ||
                          appointment.status === "approved") && (
                          <button
                            onClick={() =>
                              handleCancelAppointment(appointment.id)
                            }
                            disabled={cancellingId === appointment.id}
                            className="mt-6 w-full rounded-xl border border-red-200 bg-red-50 py-3 text-sm font-bold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                          >
                            {cancellingId === appointment.id
                              ? "Cancelling..."
                              : "Cancel Appointment"}
                          </button>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* 4. CASES TAB */}
            {activeScreen === "cases" && <CasesScreen />}

            {/* 5. MESSAGES TAB */}
            {activeScreen === "messages" && <MessagesScreen />}

            {/* 6. CALENDAR TAB */}
            {activeScreen === "calendar" && <CalendarScreen />}

            {/* 7. SAVED LAWYERS TAB */}
            {activeScreen === "saved" && <SavedLawyersScreen />}

            {/* 8. SETTINGS TAB */}
            {activeScreen === "settings" && (
              <SettingsScreen onLogout={handleLogout} />
            )}

            <footer className="border-t border-slate-200/60 py-8 text-center text-xs font-semibold text-slate-400 mt-10 tracking-wider">
              © {new Date().getFullYear()} LEGAL CONNECT. ALL RIGHTS RESERVED.
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}

export default ClientDashboard;