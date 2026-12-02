import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Login failed.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      window.dispatchEvent(new Event("auth-change"));

      if (data.user.role === "client") navigate("/client-dashboard");
      else if (data.user.role === "lawyer") navigate("/lawyer-dashboard");
      else if (data.user.role === "admin") navigate("/admin-dashboard");
      else setError("Invalid user role.");
    } catch (err) {
      setError(err.message === "Failed to fetch" ? "Cannot connect to server." : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B132B] px-4 py-12">
      
      {/* Background Gradients */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-amber-500/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[100px]" />

      <div className="relative z-10 w-full max-w-md">
        
        {/* Brand Header */}
        <div className="mb-10 text-center">
          <Link to="/" className="mb-6 inline-flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 text-3xl text-[#0B132B] shadow-lg shadow-amber-500/20">
              ⚖
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-extrabold tracking-tight text-white">Legal <span className="text-amber-400">Connect</span></h1>
              <p className="text-[10px] font-bold tracking-[0.2em] text-slate-400">YOUR TRUSTED PARTNER</p>
            </div>
          </Link>
          <h2 className="text-3xl font-extrabold text-white">Welcome Back</h2>
          <p className="mt-2 text-sm text-slate-400">Sign in to access your legal workspace.</p>
        </div>

        {/* Glass Card */}
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
          {error && (
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-medium text-red-300">
              <span className="text-lg">⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-300">Email Address</label>
              <input
                type="email" name="email" value={formData.email} onChange={handleChange} required
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-white placeholder:text-slate-500 outline-none transition focus:border-amber-400 focus:bg-white/10 focus:ring-4 focus:ring-amber-400/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-300">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange} required
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 pr-16 text-white placeholder:text-slate-500 outline-none transition focus:border-amber-400 focus:bg-white/10 focus:ring-4 focus:ring-amber-400/10"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-amber-400 hover:text-amber-300">
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 py-4 font-extrabold text-[#0B132B] shadow-lg shadow-amber-500/20 transition hover:scale-[1.02] active:scale-95 disabled:opacity-50">
              {loading ? "Signing In..." : "Sign In →"}
            </button>
          </form>

          <div className="mt-8 border-t border-white/10 pt-6 text-center">
            <p className="text-sm text-slate-400">
              Don't have an account?{" "}
              <Link to="/register" className="font-bold text-amber-400 hover:text-amber-300 hover:underline">Create Account</Link>
            </p>
          </div>
        </div>

        <p className="mt-8 text-center text-xs font-semibold tracking-wider text-slate-500">
          © {new Date().getFullYear()} LEGAL CONNECT. SECURE PORTAL.
        </p>
      </div>
    </div>
  );
}

export default Login;