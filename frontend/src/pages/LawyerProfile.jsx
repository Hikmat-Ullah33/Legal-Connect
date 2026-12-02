import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

function LawyerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // NAYA: Profile Picture State
  const [profilePic, setProfilePic] = useState("");

  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");

  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [caseDescription, setCaseDescription] = useState("");

  useEffect(() => {
    async function fetchLawyer() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`http://localhost:5000/api/lawyers/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load lawyer profile.");
        }

        setLawyer(data.lawyer);
        
        // NAYA: Picture load karein (agar lawyer ne upload ki hai to)
        const savedPic = localStorage.getItem(`profilePic_${data.lawyer.user_id || data.lawyer.lawyer_profile_id || id}`);
        if (savedPic) setProfilePic(savedPic);
        
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchLawyer();
  }, [id]);

  async function handleBookConsultation() {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setBookingError("");
    setBookingMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (data.user.role !== "client") {
        setBookingError("Only client accounts can book appointments.");
        return;
      }

      setShowBookingForm(true);
    } catch (err) {
      setBookingError("Unable to verify your account. Please try again.");
    }
  }

  async function handleSubmitAppointment(event) {
    event.preventDefault();
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!appointmentDate || !appointmentTime || !caseDescription.trim()) {
      setBookingError("Please fill in all appointment details.");
      return;
    }

    setBookingLoading(true);
    setBookingError("");
    setBookingMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/appointments", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          lawyerId: lawyer.lawyer_profile_id || lawyer.id || id,
          appointmentDate,
          appointmentTime,
          caseDescription: caseDescription.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to book appointment.");
      }

      setBookingMessage(`Appointment booked successfully! ID: ${data.appointmentId}. Status: ${data.status}.`);
      setAppointmentDate("");
      setAppointmentTime("");
      setCaseDescription("");
      setShowBookingForm(false);
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setBookingLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-amber-500" />
          <p className="mt-4 font-semibold text-slate-600">Loading Lawyer Profile...</p>
        </div>
      </div>
    );
  }

  if (error || !lawyer) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f5f7fb] px-6">
        <h1 className="text-3xl font-extrabold text-[#10213e]">Lawyer Not Found</h1>
        <p className="mt-3 max-w-md text-center text-slate-500">{error || "This lawyer profile is not available."}</p>
        <Link to="/lawyers" className="mt-6 rounded-xl bg-[#10213e] px-6 py-3 font-bold text-white transition hover:bg-[#1a3157]">
          Back to Lawyers
        </Link>
      </div>
    );
  }

  const specializations = lawyer.specializations
    ? lawyer.specializations.split(",").map((item) => item.trim())
    : [];

  const initials = (lawyer.full_name || "Lawyer")
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f5f7fb] selection:bg-amber-200 selection:text-amber-900">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0B132B] pb-32 pt-24">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-amber-500/10 blur-[120px]" />
          <div className="absolute top-20 -left-20 h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-[100px]" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-6 flex flex-col md:flex-row items-center gap-10">
          
          {/* NAYA: Avatar (Picture ya Initials) */}
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-amber-400 to-amber-200 blur opacity-60" />
            
            {profilePic ? (
              <img 
                src={profilePic} 
                alt={lawyer.full_name} 
                className="relative flex h-40 w-40 items-center justify-center rounded-full object-cover border-4 border-white/10 shadow-2xl"
              />
            ) : (
              <div className="relative flex h-40 w-40 items-center justify-center rounded-full border-4 border-white/10 bg-[#10213e] text-5xl font-extrabold text-amber-400 shadow-2xl">
                {initials}
              </div>
            )}

            <div className="absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full border-4 border-[#0B132B] bg-emerald-500 text-white shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
              </svg>
            </div>
          </div>

          {/* Info */}
          <div className="text-center md:text-left flex-1">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-300 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Verified Lawyer Profile
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              {lawyer.full_name}
            </h1>
            <p className="mt-3 text-lg font-bold text-amber-500 uppercase tracking-wide">
              {specializations.length > 0 ? specializations.join(" • ") : "Legal Professional"}
            </p>
            <p className="mt-2 text-sm font-medium text-slate-400 flex items-center justify-center md:justify-start gap-2">
              📍 {lawyer.city || "Location not provided"}
            </p>

            <div className="mt-6 flex flex-wrap justify-center md:justify-start gap-4">
              <div className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 backdrop-blur-sm">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Experience</p>
                <p className="text-lg font-extrabold text-white">{lawyer.experience_years ?? 0} Years</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 backdrop-blur-sm">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">License</p>
                <p className="text-lg font-extrabold text-white">{lawyer.license_number || "N/A"}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="relative z-20 mx-auto max-w-6xl px-6 -mt-16 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* About */}
            <div className="rounded-3xl border border-slate-200/60 bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-extrabold text-[#10213e] mb-5">About Lawyer</h2>
              <p className="text-slate-600 leading-8 whitespace-pre-wrap">
                {lawyer.bio || "No biography has been added yet."}
              </p>
            </div>

            {/* Practice Areas */}
            <div className="rounded-3xl border border-slate-200/60 bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-extrabold text-[#10213e] mb-5">Practice Areas</h2>
              {specializations.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {specializations.map((area, index) => (
                    <div key={index} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-4 transition hover:border-amber-200 hover:bg-amber-50/50">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-xl shadow-sm">⚖️</span>
                      <span className="font-bold text-[#10213e]">{area}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">No practice areas added yet.</p>
              )}
            </div>

            {/* Education */}
            <div className="rounded-3xl border border-slate-200/60 bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-extrabold text-[#10213e] mb-5">Education & Qualifications</h2>
              <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/50 p-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">🎓</div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Qualification</p>
                  <p className="mt-1 text-lg font-extrabold text-[#10213e]">{lawyer.qualification || "Not provided"}</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (Sticky) */}
          <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            
            {/* Fee Card */}
            <div className="rounded-3xl border border-slate-200/60 bg-white p-7 shadow-xl">
              <h2 className="text-xl font-extrabold text-[#10213e] mb-5">Consultation Details</h2>
              
              <div className="rounded-2xl bg-[#10213e] p-5 text-center">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Consultation Fee</p>
                <h3 className="mt-2 text-4xl font-extrabold text-amber-400">
                  {lawyer.consultation_fee !== null && lawyer.consultation_fee !== undefined
                    ? `Rs. ${Number(lawyer.consultation_fee).toLocaleString("en-PK")}`
                    : "N/A"}
                </h3>
                <p className="text-xs text-slate-400 mt-1">Per consultation session</p>
              </div>

              <button
                onClick={handleBookConsultation}
                className="w-full mt-6 rounded-xl bg-amber-400 py-3.5 text-sm font-extrabold text-[#10213e] shadow-lg shadow-amber-500/20 transition hover:-translate-y-0.5 hover:bg-amber-300 active:scale-95"
              >
                Book Consultation →
              </button>

              {bookingError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
                  {bookingError}
                </div>
              )}

              {bookingMessage && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                  {bookingMessage}
                </div>
              )}
            </div>

            {/* Booking Form */}
            {showBookingForm && (
              <div className="rounded-3xl border border-amber-200 bg-white p-7 shadow-xl ring-4 ring-amber-400/10">
                <h2 className="text-xl font-extrabold text-[#10213e] mb-5">Book Appointment</h2>

                <form onSubmit={handleSubmitAppointment} className="space-y-4">
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Date</label>
                    <input
                      type="date"
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Time</label>
                    <input
                      type="time"
                      value={appointmentTime}
                      onChange={(e) => setAppointmentTime(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Case Description</label>
                    <textarea
                      value={caseDescription}
                      onChange={(e) => setCaseDescription(e.target.value)}
                      rows="4"
                      required
                      placeholder="Briefly explain your legal issue..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="w-full rounded-xl bg-[#10213e] py-3.5 text-sm font-bold text-white transition hover:bg-[#1a3157] disabled:opacity-50"
                  >
                    {bookingLoading ? "Submitting..." : "Confirm Appointment"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowBookingForm(false)}
                    className="w-full rounded-xl bg-slate-100 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-200"
                  >
                    Cancel
                  </button>
                </form>
              </div>
            )}

            {/* Contact Info */}
            <div className="rounded-3xl border border-slate-200/60 bg-white p-7 shadow-sm">
              <h2 className="text-xl font-extrabold text-[#10213e] mb-5">Contact Information</h2>
              <div className="space-y-3 text-sm font-medium text-slate-600">
                <p className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"><span className="text-lg">📍</span> {lawyer.city || "N/A"}</p>
                <p className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 break-all"><span className="text-lg">📧</span> {lawyer.email}</p>
                <p className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"><span className="text-lg">📞</span> {lawyer.phone || "N/A"}</p>
              </div>
            </div>

          </div>
        </div>

        <div className="mt-12 text-center">
          <Link to="/lawyers" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-amber-400 hover:text-amber-600">
            ← Back to All Lawyers
          </Link>
        </div>
      </section>
    </div>
  );
}

export default LawyerProfile;