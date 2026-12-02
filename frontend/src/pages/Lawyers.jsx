import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

// ═══════════════════════════════════════════════════════════
// SIDEBAR COMPONENT
// ═══════════════════════════════════════════════════════════
function LawyersSidebar({ activeScreen, setActiveScreen }) {
  const menuItems = [
    { id: "directory", label: "Lawyer Directory", icon: "⚖️" },
    { id: "specialties", label: "Legal Specialties", icon: "📁" },
    { id: "consultations", label: "My Consultations", icon: "💬" },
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

// ═══════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════
function Lawyers() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeScreen, setActiveScreen] = useState("directory");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedSpecialization, setSelectedSpecialization] = useState("all");
  const [minExperience, setMinExperience] = useState("");
  const [maxFee, setMaxFee] = useState("");

  // ─── FETCH LAWYERS ──────────────────────────────────────
  useEffect(() => {
    async function fetchLawyers() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("http://localhost:5000/api/lawyers");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load lawyers.");
        }

        // ✅ FIX: data.lawyers ya direct array — dono handle
        const lawyerList = data.lawyers || (Array.isArray(data) ? data : []);
        setLawyers(lawyerList);
      } catch (err) {
        console.error("Fetch lawyers error:", err);
        setError(err.message || "Failed to fetch lawyers.");
      } finally {
        setLoading(false);
      }
    }

    fetchLawyers();
  }, []);

  // ─── UNIQUE CITIES ──────────────────────────────────────
  const cities = useMemo(() => {
    return [
      ...new Set(lawyers.map((l) => l.city?.trim()).filter(Boolean)),
    ].sort();
  }, [lawyers]);

  // ─── UNIQUE SPECIALIZATIONS ─────────────────────────────
  const specializations = useMemo(() => {
    const all = lawyers.flatMap((l) =>
      (l.specializations || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    );
    return [...new Set(all)].sort();
  }, [lawyers]);

  // ─── FILTERED LAWYERS ───────────────────────────────────
  const filteredLawyers = useMemo(() => {
    return lawyers.filter((lawyer) => {
      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        !search ||
        (lawyer.full_name || "").toLowerCase().includes(search) ||
        (lawyer.city || "").toLowerCase().includes(search) ||
        (lawyer.specializations || "").toLowerCase().includes(search) ||
        (lawyer.qualification || "").toLowerCase().includes(search);

      const matchesCity =
        selectedCity === "all" || lawyer.city?.trim() === selectedCity;

      const lawyerSpecs = (lawyer.specializations || "")
        .split(",")
        .map((s) => s.trim().toLowerCase());

      const matchesSpec =
        selectedSpecialization === "all" ||
        lawyerSpecs.includes(selectedSpecialization.toLowerCase());

      const exp = Number(lawyer.experience_years || 0);
      const matchesExp = minExperience === "" || exp >= Number(minExperience);

      const fee =
        lawyer.consultation_fee == null
          ? null
          : Number(lawyer.consultation_fee);
      const matchesFee = maxFee === "" || (fee !== null && fee <= Number(maxFee));

      return (
        matchesSearch &&
        matchesCity &&
        matchesSpec &&
        matchesExp &&
        matchesFee
      );
    });
  }, [
    lawyers,
    searchTerm,
    selectedCity,
    selectedSpecialization,
    minExperience,
    maxFee,
  ]);

  // ─── RESET FILTERS ──────────────────────────────────────
  function resetFilters() {
    setSearchTerm("");
    setSelectedCity("all");
    setSelectedSpecialization("all");
    setMinExperience("");
    setMaxFee("");
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans">
      <div className="w-full pt-0">
        <div className="grid grid-cols-1 items-stretch gap-0 lg:grid-cols-[288px_minmax(0,1fr)]">

          {/* SIDEBAR */}
          <LawyersSidebar
            activeScreen={activeScreen}
            setActiveScreen={setActiveScreen}
          />

          {/* MAIN CONTENT */}
          <main className="relative z-0 min-w-0 w-full p-4 sm:p-6 lg:p-8 bg-[#F8FAFC]">

            {/* ═══ HERO HEADER ═══ */}
            <section className="relative overflow-hidden rounded-3xl bg-[#0B132B] px-6 py-12 sm:px-12 sm:py-16 shadow-lg mb-8">
              <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />
              <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

              <div className="relative z-10 max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-400 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                  Verified Directory
                </span>
                <h1 className="mt-6 text-3xl font-extrabold text-white sm:text-5xl tracking-tight leading-tight">
                  Find Your Perfect <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500">
                    Legal Match
                  </span>
                </h1>
                <p className="mt-4 text-base text-slate-300 sm:text-lg">
                  Browse top-tier legal professionals. Filter by expertise, location, and fees to find the right counsel.
                </p>
              </div>
            </section>

            {/* ═══ DIRECTORY SCREEN ═══ */}
            {activeScreen === "directory" && (
              <>
                {/* FILTERS */}
                <section className="mb-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                  <div className="relative mb-6">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-slate-400">
                      🔍
                    </span>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search by name, city, or qualification..."
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-slate-700 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                        City
                      </label>
                      <select
                        value={selectedCity}
                        onChange={(e) => setSelectedCity(e.target.value)}
                        className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-700 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                      >
                        <option value="all">All Cities</option>
                        {cities.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                        Specialization
                      </label>
                      <select
                        value={selectedSpecialization}
                        onChange={(e) =>
                          setSelectedSpecialization(e.target.value)
                        }
                        className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-700 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                      >
                        <option value="all">All Specialties</option>
                        {specializations.map((spec) => (
                          <option key={spec} value={spec}>
                            {spec}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                        Min. Experience
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={minExperience}
                        onChange={(e) => setMinExperience(e.target.value)}
                        placeholder="e.g. 5"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-700 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                        Max Fee (Rs.)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={maxFee}
                        onChange={(e) => setMaxFee(e.target.value)}
                        placeholder="e.g. 5000"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-700 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
                    <p className="text-sm font-medium text-slate-500">
                      Showing{" "}
                      <span className="font-bold text-[#0B132B]">
                        {filteredLawyers.length}
                      </span>{" "}
                      of{" "}
                      <span className="font-bold text-[#0B132B]">
                        {lawyers.length}
                      </span>{" "}
                      results
                    </p>
                    <button
                      onClick={resetFilters}
                      className="text-sm font-bold text-slate-500 hover:text-red-500 transition-colors"
                    >
                      Reset Filters
                    </button>
                  </div>
                </section>

                {/* LAWYERS GRID */}
                <section>
                  {/* Loading */}
                  {loading && (
                    <div className="flex flex-col items-center justify-center py-20">
                      <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-amber-500" />
                      <p className="mt-4 font-semibold text-slate-500">
                        Loading Lawyers...
                      </p>
                    </div>
                  )}

                  {/* Error */}
                  {error && !loading && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700 shadow-sm">
                      <p className="text-lg font-bold">Unable to Load Data</p>
                      <p className="mt-2 text-sm">{error}</p>
                      <button
                        onClick={() => window.location.reload()}
                        className="mt-4 rounded-xl bg-[#0B132B] px-6 py-3 font-bold text-white transition hover:bg-amber-400 hover:text-[#0B132B]"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {/* Empty */}
                  {!loading && !error && filteredLawyers.length === 0 && (
                    <div className="rounded-3xl border border-slate-200 bg-white p-16 text-center shadow-sm">
                      <div className="text-6xl">🔍</div>
                      <h3 className="mt-4 text-xl font-bold text-[#0B132B]">
                        No Lawyers Found
                      </h3>
                      <p className="mt-2 text-slate-500">
                        Try changing your filters or search term.
                      </p>
                      <button
                        onClick={resetFilters}
                        className="mt-6 rounded-xl bg-[#0B132B] px-6 py-3 font-bold text-white transition hover:bg-amber-400 hover:text-[#0B132B]"
                      >
                        Clear Filters
                      </button>
                    </div>
                  )}

                  {/* Cards Grid */}
                  {!loading && !error && filteredLawyers.length > 0 && (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                      {filteredLawyers.map((lawyer) => (
                        <div
                          key={lawyer.lawyer_profile_id}
                          className="group relative flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-200 hover:shadow-xl"
                        >
                          {/* Avatar */}
                          <div className="relative mx-auto mb-4">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#0B132B] text-2xl font-bold text-white shadow-inner border-4 border-white group-hover:scale-105 transition-transform">
                              {lawyer.full_name
                                ? lawyer.full_name.charAt(0).toUpperCase()
                                : "L"}
                            </div>
                            <div className="absolute -bottom-1 -right-1 rounded-full border-[3px] border-white bg-emerald-500 p-1 text-white">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                className="h-3 w-3"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                          </div>

                          {/* Info */}
                          <div className="text-center">
                            <h3 className="text-xl font-extrabold text-[#0B132B] truncate">
                              {lawyer.full_name}
                            </h3>
                            <p className="mt-1 text-xs font-bold uppercase tracking-widest text-amber-600 truncate">
                              {lawyer.specializations || "Legal Professional"}
                            </p>
                            <p className="mt-2 text-sm text-slate-500 flex items-center justify-center gap-1">
                              📍 {lawyer.city || "Location N/A"}
                            </p>
                          </div>

                          {/* Stats */}
                          <div className="mt-5 grid grid-cols-2 gap-2 border-y border-slate-100 py-3">
                            <div className="text-center border-r border-slate-100">
                              <p className="text-lg font-extrabold text-[#0B132B]">
                                {lawyer.experience_years ?? 0}
                                <span className="text-amber-500">+</span>
                              </p>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Years Exp
                              </p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-extrabold text-[#0B132B] truncate px-1">
                                {lawyer.qualification || "LLB"}
                              </p>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Degree
                              </p>
                            </div>
                          </div>

                          {/* Footer */}
                          <div className="mt-5 flex items-center justify-between gap-3 mt-auto">
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Fee
                              </p>
                              <p className="text-base font-extrabold text-[#0B132B]">
                                {lawyer.consultation_fee != null
                                  ? `Rs. ${Number(
                                      lawyer.consultation_fee
                                    ).toLocaleString("en-PK")}`
                                  : "N/A"}
                              </p>
                            </div>
                            <Link
                              to={`/lawyers/${lawyer.lawyer_profile_id}`}
                              className="rounded-xl bg-[#0B132B] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-amber-400 hover:text-[#0B132B]"
                            >
                              View Profile
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            {/* ═══ OTHER TABS (Placeholder) ═══ */}
            {activeScreen !== "directory" && (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
                <div className="text-6xl">🚧</div>
                <h2 className="mt-4 text-2xl font-extrabold capitalize text-[#0B132B]">
                  {activeScreen.replace("-", " ")}
                </h2>
                <p className="mt-2 text-slate-500">
                  This section is currently under construction. Please check back
                  later.
                </p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default Lawyers;