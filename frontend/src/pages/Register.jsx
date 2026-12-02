import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();
  const [role, setRole] = useState("client");
  const [formData, setFormData] = useState({ fullName: "", email: "", phone: "", city: "", password: "", confirmPassword: "", specialization: "", experience: "", licenseNumber: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const specializations = ["Criminal Law", "Family Law", "Property Law", "Corporate Law", "Civil Law", "Tax Law", "Cyber Crime", "Human Rights"];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");

    if (formData.password.length < 8) return setError("Password must be at least 8 characters.");
    if (formData.password !== formData.confirmPassword) return setError("Passwords do not match.");

    setLoading(true);
    try {
      const registrationData = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        city: formData.city.trim(),
        role, password: formData.password, confirmPassword: formData.confirmPassword,
      };
      if (role === "lawyer") {
        registrationData.specialization = formData.specialization;
        registrationData.experience = Number(formData.experience);
        registrationData.licenseNumber = formData.licenseNumber.trim();
      }

      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(registrationData),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Registration failed.");

      setSuccess(`${data.message} Redirecting to login...`);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.message === "Failed to fetch" ? "Cannot connect to server." : err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10";
  const labelClass = "mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B132B] px-4 py-12">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-amber-500/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[100px]" />

      <div className="relative z-10 w-full max-w-3xl">
        <div className="mb-10 text-center">
          <Link to="/" className="mb-6 inline-flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 text-3xl text-[#0B132B] shadow-lg shadow-amber-500/20">⚖</div>
            <div className="text-left">
              <h1 className="text-2xl font-extrabold tracking-tight text-white">Legal <span className="text-amber-400">Connect</span></h1>
              <p className="text-[10px] font-bold tracking-[0.2em] text-slate-400">YOUR TRUSTED PARTNER</p>
            </div>
          </Link>
          <h2 className="text-3xl font-extrabold text-white">Create Your Account</h2>
          <p className="mt-2 text-sm text-slate-400">Join our professional legal community.</p>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-white/95 p-8 shadow-2xl backdrop-blur-xl">
          {error && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">{error}</div>}
          {success && <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">{success}</div>}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* ROLE SELECTION */}
            <div>
              <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-slate-500">Choose Account Type</label>
              <div className="grid grid-cols-2 gap-4">
                <button type="button" onClick={() => setRole("client")} className={`rounded-2xl border-2 p-5 text-left transition ${role === "client" ? "border-amber-400 bg-amber-50 shadow-md" : "border-slate-200 bg-white hover:border-amber-300"}`}>
                  <span className="block text-2xl mb-2">👤</span>
                  <span className="block font-extrabold text-[#0B132B]">Client</span>
                  <span className="mt-1 block text-xs font-medium text-slate-500">Find and connect with lawyers</span>
                </button>
                <button type="button" onClick={() => setRole("lawyer")} className={`rounded-2xl border-2 p-5 text-left transition ${role === "lawyer" ? "border-amber-400 bg-amber-50 shadow-md" : "border-slate-200 bg-white hover:border-amber-300"}`}>
                  <span className="block text-2xl mb-2">⚖️</span>
                  <span className="block font-extrabold text-[#0B132B]">Lawyer</span>
                  <span className="mt-1 block text-xs font-medium text-slate-500">Provide professional legal services</span>
                </button>
              </div>
            </div>

            {/* PERSONAL INFO */}
            <div className="border-t border-slate-200 pt-6">
              <h4 className="mb-5 text-lg font-extrabold text-[#0B132B]">Personal Information</h4>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Full Name</label>
                  <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required placeholder="Enter your full name" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Email Address</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Phone Number</label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required placeholder="03XXXXXXXXX" className={inputClass} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>City</label>
                  <input type="text" name="city" value={formData.city} onChange={handleChange} required placeholder="Enter your city" className={inputClass} />
                </div>
              </div>
            </div>

            {/* LAWYER INFO */}
            {role === "lawyer" && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6">
                <h4 className="mb-5 text-lg font-extrabold text-[#0B132B]">Professional Information</h4>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Legal Specialization</label>
                    <select name="specialization" value={formData.specialization} onChange={handleChange} required className={inputClass}>
                      <option value="">Select Specialization</option>
                      {specializations.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>License Number</label>
                    <input type="text" name="licenseNumber" value={formData.licenseNumber} onChange={handleChange} required placeholder="Bar Council License" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Experience (Years)</label>
                    <input type="number" name="experience" min="0" value={formData.experience} onChange={handleChange} required placeholder="e.g. 5" className={inputClass} />
                  </div>
                </div>
              </div>
            )}

            {/* SECURITY */}
            <div className="border-t border-slate-200 pt-6">
              <h4 className="mb-5 text-lg font-extrabold text-[#0B132B]">Account Security</h4>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Password</label>
                  <input type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange} required placeholder="Min 8 characters" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Confirm Password</label>
                  <input type={showPassword ? "text" : "password"} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required placeholder="Re-enter password" className={inputClass} />
                </div>
              </div>
              <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600">
                <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} className="h-4 w-4 rounded accent-amber-500" />
                Show passwords
              </label>
            </div>

            <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#0B132B] py-4 font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-900 disabled:opacity-60">
              {loading ? "Creating Account..." : "Create Your Account →"}
            </button>
          </form>

          <div className="mt-8 border-t border-slate-200 pt-6 text-center">
            <p className="text-sm text-slate-600">
              Already have an account? <Link to="/login" className="font-extrabold text-amber-600 hover:text-amber-700 hover:underline">Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;