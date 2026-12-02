import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10";

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-600">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#10213e]">{title}</h2>
      {description && <p className="mt-1.5 text-sm leading-6 text-slate-500">{description}</p>}
    </div>
  );
}

function InfoCard({ label, value, icon }) {
  return (
    <div className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] transition-all hover:border-amber-200 hover:shadow-md">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-amber-600 transition-colors">
        <span className="text-lg">{icon}</span>{label}
      </div>
      <p className="mt-3 break-words text-base font-extrabold leading-6 text-[#10213e]">{value || "Not provided"}</p>
    </div>
  );
}

function LawyerSidebar({ onLogout, activeScreen, setActiveScreen }) {
  const menuItems = [
    { id: "overview", label: "Dashboard", icon: "▦" },
    { id: "appointments", label: "Appointments", icon: "▣" },
    { id: "documents", label: "My Documents", icon: "📁" },
    { id: "profile", label: "My Profile", icon: "👤" },
    { id: "earnings", label: "Earnings", icon: "₨" },
  ];

  return (
    <div className="w-full lg:w-[300px] lg:min-w-[300px] lg:max-w-[300px]">
      <aside className="sticky top-[73px] hidden h-[calc(100vh-73px)] w-full flex-col overflow-y-auto border-r border-slate-200/60 bg-white/70 backdrop-blur-xl pt-8 lg:flex">
        <div className="px-6 pb-8">
          <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-[#10213e] to-[#1a3157] p-5 text-white shadow-xl shadow-[#10213e]/20 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-amber-400/20 blur-xl group-hover:bg-amber-400/30 transition-all" />
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-2xl text-[#10213e] shadow-inner">⚖</div>
            <div className="relative z-10">
              <h2 className="font-extrabold tracking-tight text-lg">Lawyer Portal</h2>
              <p className="text-xs text-slate-300">Manage your practice</p>
            </div>
          </div>
        </div>

        <div className="px-4">
          <p className="mb-3 px-4 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Workspace</p>
          <nav className="space-y-1.5">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveScreen(item.id)}
                className={`flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left text-sm font-bold transition-all duration-300 ${
                  activeScreen === item.id
                    ? "bg-[#10213e] text-white shadow-md shadow-[#10213e]/20 scale-[1.02]"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-[#10213e]"
                }`}
              >
                <span className={`text-xl ${activeScreen === item.id ? "text-amber-400" : "text-slate-400"}`}>{item.icon}</span>
                <span>{item.label}</span>
                {activeScreen === item.id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-400"></span>}
              </button>
            ))}
          </nav>

          <div className="my-6 border-t border-slate-200/60" />
          <p className="mb-3 px-4 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Account</p>
          <div className="space-y-1.5">
            <Link to="/" className="flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left text-sm font-bold text-slate-600 transition-all hover:bg-slate-100/80 hover:text-[#10213e]">
              <span className="text-xl text-slate-400">⌂</span><span>Go to Home</span>
            </Link>
            <button onClick={onLogout} className="flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left text-sm font-bold text-red-600 transition-all hover:bg-red-50/80 hover:text-red-700">
              <span className="text-xl">⇥</span><span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

function LawyerDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const fileInputRef = useRef(null);
  const docInputRef = useRef(null);

  const [activeScreen, setActiveScreen] = useState("overview");
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [lawyerProfile, setLawyerProfile] = useState(null);
  const [specializations, setSpecializations] = useState([]);
  const [profilePicture, setProfilePicture] = useState("");
  const [documents, setDocuments] = useState([]);
  const [activeDocument, setActiveDocument] = useState(null);
  const [editedText, setEditedText] = useState("");

  // NAYA: Availability state
  const [isAvailable, setIsAvailable] = useState(true);

  const [profileForm, setProfileForm] = useState({
    experienceYears: "0",
    qualification: "",
    bio: "",
    consultationFee: "0",
    specializationIds: [],
  });

  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const fetchAppointments = useCallback(async () => {
    if (!token) return;
    setAppointmentsLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/lawyer/appointments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load appointments.");
      setAppointments(Array.isArray(data) ? data : data.appointments || data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setAppointmentsLoading(false);
    }
  }, [token]);

  const fetchLawyerProfile = useCallback(async () => {
    if (!token) return;
    setProfileLoading(true);
    setProfileError("");
    try {
      const [profileResponse, specializationResponse] = await Promise.all([
        fetch(`${API_URL}/lawyer/profile`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_URL}/specializations`),
      ]);
      const profileData = await profileResponse.json();
      const specializationData = await specializationResponse.json();

      if (!profileResponse.ok) throw new Error(profileData.message || "Unable to load lawyer profile.");
      if (!specializationResponse.ok) throw new Error(specializationData.message || "Unable to load specializations.");

      const profile = profileData.profile;
      setLawyerProfile(profile);
      setSpecializations(specializationData.specializations || []);
      setProfileForm({
        experienceYears: String(profile.experience_years ?? 0),
        qualification: profile.qualification || "",
        bio: profile.bio || "",
        consultationFee: String(profile.consultation_fee ?? 0),
        specializationIds: (profile.specialization_ids || []).map(Number),
      });

      const savedPic = localStorage.getItem(`profilePic_${profile.id || user?.id}`);
      if (savedPic) setProfilePicture(savedPic);

      const savedDocs = localStorage.getItem(`lawyerDocs_${profile.id || user?.id}`);
      if (savedDocs) setDocuments(JSON.parse(savedDocs));

    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  }, [token, user?.id]);

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    let cancelled = false;
    async function loadDashboard() {
      try {
        const response = await fetch(`${API_URL}/profile`, { headers: { Authorization: `Bearer ${token}` } });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to load profile.");
        if (data.user.role !== "lawyer") { navigate("/login"); return; }
        if (cancelled) return;
        setUser(data.user);
        await Promise.all([fetchAppointments(), fetchLawyerProfile()]);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadDashboard();
    return () => { cancelled = true; };
  }, [navigate, token, fetchAppointments, fetchLawyerProfile]);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-change"));
    navigate("/login");
  }

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProfilePicture(reader.result);
      reader.readAsDataURL(file);
    }
  }

  function handleDocumentUpload(e) {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { alert("File size should be less than 5MB"); return; }
      const reader = new FileReader();
      reader.onloadend = () => {
        const newDoc = {
          id: Date.now().toString(),
          name: file.name,
          type: file.type,
          size: (file.size / 1024).toFixed(2) + " KB",
          data: reader.result,
          date: new Date().toLocaleDateString(),
        };
        const updatedDocs = [newDoc, ...documents];
        setDocuments(updatedDocs);
        if (lawyerProfile?.id) localStorage.setItem(`lawyerDocs_${lawyerProfile.id}`, JSON.stringify(updatedDocs));
      };
      reader.readAsDataURL(file);
    }
  }

  function deleteDocument(docId) {
    if (window.confirm("Are you sure you want to delete this document?")) {
      const updatedDocs = documents.filter((doc) => doc.id !== docId);
      setDocuments(updatedDocs);
      if (lawyerProfile?.id) localStorage.setItem(`lawyerDocs_${lawyerProfile.id}`, JSON.stringify(updatedDocs));
    }
  }

  function openDocument(doc) {
    setActiveDocument(doc);
    if (doc.type.includes("text") || doc.type.includes("word") || doc.name.endsWith(".txt")) {
      try {
        const base64Data = doc.data.split(",")[1];
        const decodedText = decodeURIComponent(escape(window.atob(base64Data)));
        setEditedText(decodedText);
      } catch (e) { setEditedText("Could not decode text."); }
    } else { setEditedText(""); }
  }

  function saveEditedDocument() {
    if (!activeDocument) return;
    const updatedData = "data:text/plain;base64," + window.btoa(unescape(encodeURIComponent(editedText)));
    const updatedDocs = documents.map((doc) => doc.id === activeDocument.id ? { ...doc, data: updatedData } : doc);
    setDocuments(updatedDocs);
    if (lawyerProfile?.id) localStorage.setItem(`lawyerDocs_${lawyerProfile.id}`, JSON.stringify(updatedDocs));
    alert("Document saved successfully!");
    setActiveDocument(null);
  }

  function handleProfileChange(event) {
    const { name, value } = event.target;
    setProfileForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleSpecializationChange(specializationId) {
    const id = Number(specializationId);
    setProfileForm((previous) => {
      const alreadySelected = previous.specializationIds.includes(id);
      return {
        ...previous,
        specializationIds: alreadySelected
          ? previous.specializationIds.filter((item) => item !== id)
          : [...previous.specializationIds, id],
      };
    });
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileSaving(true);
    setProfileMessage("");
    setProfileError("");
    try {
      const response = await fetch(`${API_URL}/lawyer/profile`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          experienceYears: Number(profileForm.experienceYears),
          qualification: profileForm.qualification,
          bio: profileForm.bio,
          consultationFee: Number(profileForm.consultationFee),
          specializationIds: profileForm.specializationIds,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to update profile.");
      if (profilePicture && lawyerProfile?.id) localStorage.setItem(`profilePic_${lawyerProfile.id}`, profilePicture);
      setProfileMessage(data.message || "Profile updated successfully.");
      await fetchLawyerProfile();
      setEditProfileOpen(false);
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileSaving(false);
    }
  }

  async function updateAppointmentStatus(appointmentId, status) {
    const confirmed = window.confirm(`Are you sure you want to ${status} this appointment?`);
    if (!confirmed) return;
    setActionLoading(appointmentId);
    try {
      const response = await fetch(`${API_URL}/lawyer/appointments/${appointmentId}/status`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to update appointment.");
      window.alert(data.message || `Appointment ${status} successfully.`);
      await fetchAppointments();
    } catch (err) {
      window.alert(err.message);
    } finally {
      setActionLoading(null);
    }
  }

  const pendingCount = appointments.filter((item) => item.status === "pending").length;
  const approvedCount = appointments.filter((item) => item.status === "approved").length;
  const completedCount = appointments.filter((item) => item.status === "completed").length;

  function formatDate(date) {
    if (!date) return "Not provided";
    const dateOnly = String(date).slice(0, 10);
    const [year, month, day] = dateOnly.split("-");
    if (!year || !month || !day) return dateOnly;
    return `${day}-${month}-${year}`;
  }

  function formatTime(time) {
    if (!time) return "Not provided";
    const [hours, minutes] = String(time).split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);
    return date.toLocaleTimeString("en-PK", { hour: "numeric", minute: "2-digit", hour12: true });
  }

  function getStatusStyle(status) {
    const styles = {
      pending: "border-amber-200/60 bg-amber-50 text-amber-700",
      approved: "border-emerald-200/60 bg-emerald-50 text-emerald-700",
      rejected: "border-red-200/60 bg-red-50 text-red-700",
      completed: "border-blue-200/60 bg-blue-50 text-blue-700",
      cancelled: "border-slate-200/60 bg-slate-100 text-slate-700",
    };
    return styles[status] || "border-slate-200 bg-slate-100 text-slate-700";
  }

  function getVerificationStyle(status) {
    const styles = {
      pending: "bg-amber-50 text-amber-800 border-amber-200",
      approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
      rejected: "bg-red-50 text-red-800 border-red-200",
    };
    return styles[status] || "bg-slate-100 text-slate-700 border-slate-200";
  }

  const statCards = [
    { label: "Total Appointments", value: appointments.length, icon: "▤", color: "text-[#10213e]", iconBg: "bg-slate-100", trend: "+12%" },
    { label: "Pending Requests", value: pendingCount, icon: "◷", color: "text-amber-700", iconBg: "bg-amber-50", trend: "Needs action" },
    { label: "Approved", value: approvedCount, icon: "✓", color: "text-emerald-700", iconBg: "bg-emerald-50", trend: "On track" },
    { label: "Completed", value: completedCount, icon: "★", color: "text-blue-700", iconBg: "bg-blue-50", trend: "All time" },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-amber-400" />
          <p className="mt-4 font-semibold text-slate-600">Loading Premium Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6">
        <div className="max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <p className="font-semibold text-red-600">{error}</p>
          <button onClick={handleLogout} className="mt-5 rounded-xl bg-[#10213e] px-6 py-3 font-bold text-white transition hover:bg-[#1a3157]">Login Again</button>
        </div>
      </div>
    );
  }

  const renderAvatar = () => {
    if (profilePicture) {
      return <img src={profilePicture} alt={user?.fullName} className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-lg" />;
    }
    return (
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#10213e] text-4xl font-serif text-white border-4 border-white shadow-lg">
        {user?.fullName ? user.fullName.charAt(0).toUpperCase() : "L"}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      
      {/* DOCUMENT VIEWER / EDITOR MODAL */}
      {activeDocument && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0f172a]/80 p-4 backdrop-blur-sm">
          <div className="flex h-full max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{activeDocument.type.includes("pdf") ? "📄" : activeDocument.type.includes("image") ? "🖼️" : "📝"}</span>
                <div>
                  <h3 className="text-lg font-extrabold text-[#10213e]">{activeDocument.name}</h3>
                  <p className="text-xs font-semibold text-slate-500">{activeDocument.size} • {activeDocument.date}</p>
                </div>
              </div>
              <button onClick={() => setActiveDocument(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition">✕</button>
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-100 p-6">
              {activeDocument.type.includes("image") && <img src={activeDocument.data} alt={activeDocument.name} className="mx-auto max-h-full rounded-lg shadow-md" />}
              {activeDocument.type.includes("pdf") && <iframe src={activeDocument.data} title="PDF Viewer" className="h-full w-full min-h-[500px] rounded-lg border-0 bg-white shadow-md" />}
              {(activeDocument.type.includes("text") || activeDocument.type.includes("word") || activeDocument.name.endsWith(".txt")) && (
                <div className="flex h-full flex-col">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Document Editor</p>
                    <span className="text-xs text-amber-600 font-bold">* Editable text</span>
                  </div>
                  <textarea value={editedText} onChange={(e) => setEditedText(e.target.value)} className="w-full flex-1 rounded-xl border border-slate-300 bg-white p-4 font-mono text-sm text-slate-800 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10 min-h-[400px]" placeholder="Write your document content here..." />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <a href={activeDocument.data} download={activeDocument.name} className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-100">⬇ Download</a>
              <div className="flex gap-3">
                {(activeDocument.type.includes("text") || activeDocument.type.includes("word") || activeDocument.name.endsWith(".txt")) && (
                  <button onClick={saveEditedDocument} className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700">Save Changes</button>
                )}
                <button onClick={() => setActiveDocument(null)} className="rounded-xl bg-slate-200 px-6 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-300">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="w-full pt-0">
        <div className="grid grid-cols-1 items-stretch gap-0 lg:grid-cols-[300px_minmax(0,1fr)]">
          
          <LawyerSidebar onLogout={handleLogout} activeScreen={activeScreen} setActiveScreen={setActiveScreen} />

          <main className="relative z-0 min-w-0 w-full p-0 bg-[#f5f7fb]">
            <div className="p-4 sm:p-6 lg:p-8">
              
              {/* 1. OVERVIEW TAB */}
              {activeScreen === "overview" && (
                <div className="space-y-8">
                  <section className="relative overflow-hidden rounded-[2rem] bg-[#10213e] p-8 shadow-2xl sm:p-12">
                    <div className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full bg-amber-400/10 blur-[100px]" />
                    <div className="pointer-events-none absolute -bottom-40 right-1/3 h-80 w-80 rounded-full bg-blue-500/10 blur-[80px]" />

                    <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
                      <div className="max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-[11px] font-extrabold tracking-[0.2em] text-amber-300 backdrop-blur-sm">
                          <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" /> LAWYER PORTAL
                        </span>
                        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                          Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500">{user?.fullName || user?.full_name || "Lawyer"}</span>
                        </h1>
                        <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                          Your command center to manage client requests, update your professional profile, and organize your legal consultations.
                        </p>
                        
                        {/* NAYA: Availability Toggle */}
                        <div className="mt-6 flex items-center gap-3">
                          <p className="text-xs font-bold text-slate-300">Availability:</p>
                          <button 
                            onClick={() => setIsAvailable(!isAvailable)}
                            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold transition ${isAvailable ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-slate-500/20 text-slate-300 border border-slate-500/30"}`}
                          >
                            <span className={`h-2 w-2 rounded-full ${isAvailable ? "bg-emerald-400" : "bg-slate-400"}`}></span>
                            {isAvailable ? "Accepting New Clients" : "Not Available"}
                          </button>
                        </div>

                        <div className="mt-8 flex flex-wrap gap-4">
                          <button onClick={() => setActiveScreen("appointments")} className="rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-extrabold text-[#10213e] shadow-lg shadow-amber-900/20 transition hover:-translate-y-0.5 hover:bg-amber-300">Manage Appointments <span className="ml-2">→</span></button>
                          <button onClick={() => setActiveScreen("profile")} className="rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-white/10 backdrop-blur-sm">Edit Profile</button>
                        </div>
                      </div>
                      <div className="hidden shrink-0 md:block">{renderAvatar()}</div>
                    </div>
                  </section>

                  <section>
                    <SectionHeading eyebrow="Your performance" title="Appointment Overview" description="A quick overview of your client consultation activity." />
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      {statCards.map((item) => (
                        <div key={item.label} className="group relative overflow-hidden rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                          <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-slate-50 opacity-50 transition-transform group-hover:scale-150" />
                          <div className="relative flex items-center justify-between">
                            <p className="text-sm font-bold text-slate-500">{item.label}</p>
                            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-extrabold ${item.iconBg} ${item.color}`}>{item.icon}</span>
                          </div>
                          <p className={`relative mt-4 text-4xl font-extrabold ${item.color}`}>{item.value}</p>
                          <p className="relative mt-2 text-xs font-semibold text-slate-400">{item.trend}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="rounded-[2rem] border border-slate-200/60 bg-white p-7 shadow-sm lg:col-span-2">
                      <SectionHeading eyebrow="Account details" title="Personal Information" description="Your registered account information." />
                      <div className="mt-6 grid gap-4 sm:grid-cols-2">
                        <InfoCard label="Full Name" value={user?.fullName || user?.full_name} icon="♙" />
                        <InfoCard label="Email Address" value={user?.email} icon="✉" />
                        <InfoCard label="Phone Number" value={user?.phone} icon="☎" />
                        <InfoCard label="City" value={user?.city} icon="⌖" />
                      </div>
                    </div>

                    <div className="rounded-[2rem] border border-slate-200/60 bg-white p-7 shadow-sm">
                      <SectionHeading eyebrow="Account security" title="Status" description="Your current account information." />
                      <div className="mt-6 space-y-6">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Account Status</p>
                          <span className="mt-2 inline-flex rounded-full bg-emerald-50 px-3.5 py-1.5 text-sm font-bold capitalize text-emerald-700 border border-emerald-100">{user?.account_status || "Unknown"}</span>
                        </div>
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Account Role</p>
                          <p className="mt-2 font-bold capitalize text-[#10213e]">{user?.role || "Lawyer"}</p>
                        </div>
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Verification</p>
                          <span className={`mt-2 inline-flex rounded-full border px-3.5 py-1.5 text-sm font-bold capitalize ${getVerificationStyle(lawyerProfile?.verification_status)}`}>{lawyerProfile?.verification_status || "Unknown"}</span>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {/* 2. APPOINTMENTS TAB */}
              {activeScreen === "appointments" && (
                <section id="appointments" className="scroll-mt-24 rounded-[2rem] border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <SectionHeading eyebrow="Client consultation" title="Appointments" description="Review requests and manage your consultation schedule." />
                    <button onClick={fetchAppointments} disabled={appointmentsLoading} className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#10213e] transition hover:border-amber-300 hover:bg-amber-50 disabled:opacity-50 shadow-sm">{appointmentsLoading ? "Refreshing..." : "↻ Refresh"}</button>
                  </div>

                  {error && <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

                  {appointmentsLoading && appointments.length === 0 ? (
                    <p className="py-12 text-center text-sm text-slate-500">Loading appointments...</p>
                  ) : appointments.length === 0 ? (
                    <div className="mt-8 rounded-[2rem] border border-dashed border-slate-300 bg-slate-50/50 px-5 py-16 text-center">
                      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-4xl shadow-sm border border-slate-100">▦</div>
                      <h3 className="mt-6 text-xl font-extrabold text-[#10213e]">No Appointments Yet</h3>
                      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">New client appointment requests will appear here when clients book a consultation with you.</p>
                    </div>
                  ) : (
                    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                      {appointments.map((appointment) => {
                        const appointmentId = appointment.id || appointment.appointment_id;
                        return (
                          <article key={appointmentId} className="group relative rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:border-amber-300 hover:shadow-xl hover:-translate-y-1">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Appointment ID</p>
                                <h3 className="mt-1 text-2xl font-extrabold text-[#10213e]">#{appointmentId}</h3>
                              </div>
                              <span className={`rounded-full border px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide ${getStatusStyle(appointment.status)}`}>{appointment.status}</span>
                            </div>

                            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <InfoCard label="Client" value={appointment.client_name || appointment.full_name || appointment.client_full_name || "Client"} icon="♙" />
                              <InfoCard label="Date" value={formatDate(appointment.appointment_date)} icon="▦" />
                              <InfoCard label="Time" value={formatTime(appointment.appointment_time)} icon="◷" />
                            </div>

                            <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/50 p-5">
                              <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Case Description</p>
                              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700 font-medium">{appointment.case_description || "No description provided."}</p>
                            </div>

                            {appointment.status === "pending" && (
                              <div className="mt-6 flex flex-wrap gap-3">
                                <button onClick={() => updateAppointmentStatus(appointmentId, "approved")} disabled={actionLoading === appointmentId} className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50 shadow-sm hover:shadow-md">{actionLoading === appointmentId ? "Updating..." : "✓ Approve"}</button>
                                <button onClick={() => updateAppointmentStatus(appointmentId, "rejected")} disabled={actionLoading === appointmentId} className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-50 shadow-sm hover:shadow-md">{actionLoading === appointmentId ? "Updating..." : "✕ Reject"}</button>
                              </div>
                            )}

                            {appointment.status === "approved" && (
                              <button onClick={() => updateAppointmentStatus(appointmentId, "completed")} disabled={actionLoading === appointmentId} className="mt-6 w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-50 shadow-sm hover:shadow-md">{actionLoading === appointmentId ? "Updating..." : "✓ Mark as Completed"}</button>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* 3. DOCUMENTS TAB */}
              {activeScreen === "documents" && (
                <section className="rounded-[2rem] border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <SectionHeading eyebrow="File Management" title="My Documents" description="Upload, view, edit, and manage your legal documents." />
                    <button onClick={() => docInputRef.current?.click()} className="rounded-xl bg-[#10213e] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1a3157] shadow-sm flex items-center gap-2"><span>+ Upload Document</span></button>
                    <input type="file" ref={docInputRef} onChange={handleDocumentUpload} className="hidden" accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png" />
                  </div>

                  <div onClick={() => docInputRef.current?.click()} className="mt-6 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/50 py-8 cursor-pointer transition-all hover:border-amber-400 hover:bg-amber-50/30 group">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">☁️</div>
                    <h3 className="mt-3 text-sm font-extrabold text-[#10213e]">Click to Upload or Drag & Drop</h3>
                    <p className="mt-1 text-xs text-slate-500">PDF, DOCX, TXT, JPG, PNG (Max 5MB)</p>
                  </div>

                  <div className="mt-8">
                    <h3 className="text-lg font-bold text-[#10213e] mb-4">Uploaded Files ({documents.length})</h3>
                    {documents.length === 0 ? (
                      <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-8 text-center"><p className="text-slate-500 font-medium text-sm">No documents uploaded yet.</p></div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {documents.map((doc) => (
                          <div key={doc.id} className="group relative rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-amber-300 hover:shadow-md">
                            <div className="flex items-start gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xl">{doc.type.includes("pdf") ? "📄" : doc.type.includes("image") ? "🖼️" : "📝"}</div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold text-[#10213e]" title={doc.name}>{doc.name}</p>
                                <p className="mt-1 text-xs font-semibold text-slate-400">{doc.size} • {doc.date}</p>
                              </div>
                            </div>
                            <div className="mt-4 flex gap-2">
                              <button onClick={() => openDocument(doc)} className="flex-1 rounded-lg bg-[#10213e] py-2 text-center text-xs font-bold text-white transition hover:bg-amber-400 hover:text-[#10213e]">View / Edit</button>
                              <button onClick={() => deleteDocument(doc.id)} className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100 hover:text-red-700">Delete</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* 4. PROFILE TAB */}
              {activeScreen === "profile" && (
                <section className="rounded-[2rem] border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <SectionHeading eyebrow="Professional identity" title="Lawyer Profile" description="Manage the information clients see about your legal services." />
                    <button type="button" onClick={() => { setProfileMessage(""); setProfileError(""); setEditProfileOpen((previous) => !previous); }} disabled={profileLoading || !lawyerProfile} className="rounded-xl bg-[#10213e] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1a3157] disabled:cursor-not-allowed disabled:opacity-50 shadow-sm">{editProfileOpen ? "Close Editor" : "Edit Profile"}</button>
                  </div>

                  {profileLoading ? (
                    <div className="mt-8 flex items-center gap-3 text-sm text-slate-500 font-medium"><div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-amber-400" />Loading professional profile...</div>
                  ) : profileError && !lawyerProfile ? (
                    <p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{profileError}</p>
                  ) : lawyerProfile ? (
                    <>
                      {profileMessage && <p className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">{profileMessage}</p>}

                      <div className="mt-8 flex flex-col items-center gap-6 rounded-2xl border border-slate-100 bg-slate-50/50 p-6 sm:flex-row sm:items-start">
                        <div className="relative group">
                          {renderAvatar()}
                          {editProfileOpen && (
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"><span className="text-2xl">📷</span><span className="text-[10px] font-bold mt-1">Upload</span></button>
                          )}
                          <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />
                        </div>
                        <div className="text-center sm:text-left flex-1">
                          <h2 className="text-2xl font-extrabold text-[#10213e]">{user?.fullName || user?.full_name}</h2>
                          <p className="text-sm font-bold text-amber-600 uppercase tracking-wide mt-1">{lawyerProfile.qualification || "Legal Professional"}</p>
                          <p className="mt-2 text-sm text-slate-500 flex items-center justify-center sm:justify-start gap-1">📍 {user?.city || "Location N/A"}</p>
                          {editProfileOpen && (
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#10213e] shadow-sm border border-slate-200 hover:bg-slate-50 transition">📷 Change Profile Picture</button>
                          )}
                        </div>
                      </div>

                      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <InfoCard label="License Number" value={lawyerProfile.license_number} icon="▤" />
                        <InfoCard label="Experience" value={`${lawyerProfile.experience_years ?? 0} years`} icon="◷" />
                        <InfoCard label="Qualification" value={lawyerProfile.qualification} icon="♙" />
                        <InfoCard label="Consultation Fee" value={`PKR ${Number(lawyerProfile.consultation_fee || 0).toLocaleString("en-PK")}`} icon="₨" />
                        <InfoCard label="Verification" value={lawyerProfile.verification_status} icon="✓" />
                        <InfoCard label="Specializations" value={lawyerProfile.specializations?.length ? lawyerProfile.specializations.map((item) => item.name).join(", ") : "Not selected"} icon="⚖" />
                      </div>

                      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/50 p-6">
                        <p className="text-sm font-extrabold text-[#10213e]">Professional Biography</p>
                        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">{lawyerProfile.bio || "No professional biography added yet."}</p>
                      </div>

                      {editProfileOpen && (
                        <form onSubmit={handleProfileSubmit} className="mt-8 space-y-8 border-t border-slate-100 pt-8">
                          <div>
                            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-600">Profile settings</p>
                            <h3 className="mt-2 text-2xl font-extrabold text-[#10213e]">Edit Professional Information</h3>
                          </div>

                          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            <div>
                              <label htmlFor="experienceYears" className="mb-2 block text-sm font-bold text-slate-700">Experience (Years)</label>
                              <input id="experienceYears" name="experienceYears" type="number" min="0" max="80" step="1" required value={profileForm.experienceYears} onChange={handleProfileChange} className={inputClass} />
                            </div>
                            <div>
                              <label htmlFor="qualification" className="mb-2 block text-sm font-bold text-slate-700">Qualification</label>
                              <input id="qualification" name="qualification" type="text" maxLength="255" required value={profileForm.qualification} onChange={handleProfileChange} placeholder="Example: LLB, LLM" className={inputClass} />
                            </div>
                            <div>
                              <label htmlFor="consultationFee" className="mb-2 block text-sm font-bold text-slate-700">Consultation Fee (PKR)</label>
                              <input id="consultationFee" name="consultationFee" type="number" min="0" step="0.01" required value={profileForm.consultationFee} onChange={handleProfileChange} placeholder="Example: 3000" className={inputClass} />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="bio" className="mb-2 block text-sm font-bold text-slate-700">Professional Biography</label>
                            <textarea id="bio" name="bio" rows="5" maxLength="5000" required value={profileForm.bio} onChange={handleProfileChange} placeholder="Describe your legal experience, expertise and services..." className={inputClass} />
                            <p className="mt-2 text-xs text-slate-400">Maximum 5000 characters.</p>
                          </div>

                          <div>
                            <p className="mb-4 text-sm font-bold text-slate-700">Your Legal Specializations</p>
                            {specializations.length === 0 ? (
                              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No specializations are available.</p>
                            ) : (
                              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {specializations.map((specialization) => (
                                  <label key={specialization.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 transition-all duration-200 ${profileForm.specializationIds.includes(Number(specialization.id)) ? "border-amber-400 bg-amber-50 shadow-sm" : "border-slate-200 bg-white hover:border-amber-300"}`}>
                                    <input type="checkbox" checked={profileForm.specializationIds.includes(Number(specialization.id))} onChange={() => handleSpecializationChange(specialization.id)} className="h-5 w-5 rounded accent-amber-500" />
                                    <span className="text-sm font-bold text-slate-700">{specialization.name}</span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>

                          {profileError && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{profileError}</p>}

                          <div className="flex flex-wrap gap-4 pt-4">
                            <button type="submit" disabled={profileSaving} className="rounded-xl bg-[#10213e] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#1a3157] disabled:opacity-50 shadow-sm">{profileSaving ? "Saving Changes..." : "Save Profile"}</button>
                            <button type="button" disabled={profileSaving} onClick={() => { setEditProfileOpen(false); setProfileError(""); setProfileForm({ experienceYears: String(lawyerProfile.experience_years ?? 0), qualification: lawyerProfile.qualification || "", bio: lawyerProfile.bio || "", consultationFee: String(lawyerProfile.consultation_fee ?? 0), specializationIds: (lawyerProfile.specialization_ids || []).map(Number) }); }} className="rounded-xl bg-slate-100 px-8 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-200 disabled:opacity-50">Cancel</button>
                          </div>
                        </form>
                      )}
                    </>
                  ) : (
                    <p className="mt-6 text-sm text-slate-500">Lawyer profile information is not available.</p>
                  )}
                </section>
              )}

              {/* 5. EARNINGS TAB (Naya) */}
              {activeScreen === "earnings" && (
                <section className="rounded-[2rem] border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
                  <SectionHeading eyebrow="Financial Overview" title="Earnings & Payments" description="Track your consultation revenue and pending payments." />
                  
                  {/* Simple dummy chart */}
                  <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6">
                      <p className="text-sm font-bold text-slate-500">Total Earnings (This Month)</p>
                      <p className="mt-2 text-4xl font-extrabold text-[#10213e]">PKR 45,000</p>
                      <div className="mt-4 h-2 w-full rounded-full bg-slate-200">
                        <div className="h-2 w-3/4 rounded-full bg-emerald-500"></div>
                      </div>
                      <p className="mt-2 text-xs text-emerald-600 font-bold">+15% from last month</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6">
                      <p className="text-sm font-bold text-slate-500">Pending Payments</p>
                      <p className="mt-2 text-4xl font-extrabold text-amber-600">PKR 8,500</p>
                      <p className="mt-2 text-xs text-slate-500 font-medium">From 3 appointments</p>
                    </div>
                  </div>

                  <div className="mt-8">
                    <h3 className="text-lg font-bold text-[#10213e] mb-4">Recent Transactions</h3>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                          <tr>
                            <th className="px-6 py-4 font-bold">Appointment ID</th>
                            <th className="px-6 py-4 font-bold">Date</th>
                            <th className="px-6 py-4 font-bold">Client</th>
                            <th className="px-6 py-4 font-bold">Amount</th>
                            <th className="px-6 py-4 font-bold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                          <tr>
                            <td className="px-6 py-4 font-bold text-[#10213e]">#1024</td>
                            <td className="px-6 py-4">12-May-2024</td>
                            <td className="px-6 py-4">Ali Khan</td>
                            <td className="px-6 py-4 font-bold">Rs. 3,000</td>
                            <td className="px-6 py-4"><span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">Paid</span></td>
                          </tr>
                          <tr>
                            <td className="px-6 py-4 font-bold text-[#10213e]">#1023</td>
                            <td className="px-6 py-4">10-May-2024</td>
                            <td className="px-6 py-4">Sara Ahmed</td>
                            <td className="px-6 py-4 font-bold">Rs. 2,500</td>
                            <td className="px-6 py-4"><span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">Pending</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              )}

              {/* BAAQI TABS (Placeholder) */}
              {!["overview", "appointments", "documents", "profile", "earnings"].includes(activeScreen) && (
                <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/50 p-16 text-center shadow-sm backdrop-blur-sm">
                  <div className="text-7xl opacity-50">🚧</div>
                  <h2 className="mt-6 text-3xl font-extrabold capitalize text-[#10213e]">{activeScreen.replace("-", " ")}</h2>
                  <p className="mt-3 text-lg text-slate-500">We are working hard to bring this feature to you soon.</p>
                </div>
              )}

              <footer className="border-t border-slate-200/60 py-8 text-center text-xs font-semibold text-slate-400 mt-10 tracking-wider">
                © {new Date().getFullYear()} LEGAL CONNECT. ALL RIGHTS RESERVED.
              </footer>
            </div>
          </main>

        </div>
      </div>
    </div>
  );
}

export default LawyerDashboard;