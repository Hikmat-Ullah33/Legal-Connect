import { useEffect, useMemo, useState } from "react";
import LawyerCard from "./LawyerCard";

export default function DirectoryScreen() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedSpecialization, setSelectedSpecialization] = useState("all");
  const [minExperience, setMinExperience] = useState("");
  const [maxFee, setMaxFee] = useState("");

  useEffect(() => {
    async function fetchLawyers() {
      try {
        const response = await fetch("http://localhost:5000/api/lawyers");
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to load lawyers.");
        setLawyers(data.lawyers || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchLawyers();
  }, []);

  const cities = useMemo(
    () => [...new Set(lawyers.map((l) => l.city?.trim()).filter(Boolean))].sort(),
    [lawyers]
  );

  const specializations = useMemo(() => {
    const all = lawyers.flatMap((l) =>
      (l.specializations || "").split(",").map((s) => s.trim()).filter(Boolean)
    );
    return [...new Set(all)].sort();
  }, [lawyers]);

  const filteredLawyers = useMemo(() => {
    return lawyers.filter((lawyer) => {
      const search = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !search ||
        (lawyer.full_name || "").toLowerCase().includes(search) ||
        (lawyer.city || "").toLowerCase().includes(search) ||
        (lawyer.specializations || "").toLowerCase().includes(search) ||
        (lawyer.qualification || "").toLowerCase().includes(search);

      const matchesCity = selectedCity === "all" || lawyer.city?.trim() === selectedCity;

      const lawyerSpecs = (lawyer.specializations || "")
        .split(",").map((s) => s.trim().toLowerCase());

      const matchesSpec =
        selectedSpecialization === "all" ||
        lawyerSpecs.includes(selectedSpecialization.toLowerCase());

      const exp = Number(lawyer.experience_years || 0);
      const matchesExp = minExperience === "" || exp >= Number(minExperience);

      const fee = lawyer.consultation_fee == null ? null : Number(lawyer.consultation_fee);
      const matchesFee = maxFee === "" || (fee !== null && fee <= Number(maxFee));

      return matchesSearch && matchesCity && matchesSpec && matchesExp && matchesFee;
    });
  }, [lawyers, searchTerm, selectedCity, selectedSpecialization, minExperience, maxFee]);

  function resetFilters() {
    setSearchTerm("");
    setSelectedCity("all");
    setSelectedSpecialization("all");
    setMinExperience("");
    setMaxFee("");
  }

  return (
    <>
      {/* FILTER PANEL */}
      <section className="mb-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="relative mb-6">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-slate-400">🔍</span>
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
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">City</label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-700 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
            >
              <option value="all">All Cities</option>
              {cities.map((city) => <option key={city} value={city}>{city}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Specialization</label>
            <select
              value={selectedSpecialization}
              onChange={(e) => setSelectedSpecialization(e.target.value)}
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-700 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
            >
              <option value="all">All Specialties</option>
              {specializations.map((spec) => <option key={spec} value={spec}>{spec}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Min. Experience</label>
            <input
              type="number" min="0" value={minExperience}
              onChange={(e) => setMinExperience(e.target.value)}
              placeholder="e.g. 5"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-700 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Max Fee (Rs.)</label>
            <input
              type="number" min="0" value={maxFee}
              onChange={(e) => setMaxFee(e.target.value)}
              placeholder="e.g. 5000"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-700 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
          <p className="text-sm font-medium text-slate-500">
            Showing <span className="font-bold text-[#0B132B]">{filteredLawyers.length}</span> of{" "}
            <span className="font-bold text-[#0B132B]">{lawyers.length}</span> results
          </p>
          <button onClick={resetFilters} className="text-sm font-bold text-slate-500 hover:text-red-500 transition-colors">
            Reset Filters
          </button>
        </div>
      </section>

      {/* LAWYERS GRID */}
      <section>
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-amber-500" />
            <p className="mt-4 font-semibold text-slate-500">Loading Lawyers...</p>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700 shadow-sm">
            <p className="text-lg font-bold">Unable to Load Data</p>
            <p className="mt-2 text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && filteredLawyers.length === 0 && (
          <div className="rounded-3xl border border-slate-200 bg-white p-16 text-center shadow-sm">
            <h3 className="text-xl font-bold text-[#0B132B]">No Lawyers Found</h3>
            <p className="mt-2 text-slate-500">Try changing your filters or search term.</p>
            <button onClick={resetFilters} className="mt-6 rounded-xl bg-[#0B132B] px-6 py-3 font-bold text-white transition hover:bg-amber-400 hover:text-[#0B132B]">
              Clear Filters
            </button>
          </div>
        )}

        {!loading && !error && filteredLawyers.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredLawyers.map((lawyer) => (
              <LawyerCard key={lawyer.lawyer_profile_id} lawyer={lawyer} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}