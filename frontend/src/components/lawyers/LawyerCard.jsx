import { Link } from "react-router-dom";

export default function LawyerCard({ lawyer }) {
  return (
    <div className="group relative flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-200 hover:shadow-xl">
      <div className="relative mx-auto mb-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#0B132B] text-2xl font-bold text-white shadow-inner border-4 border-white group-hover:scale-105 transition-transform">
          {lawyer.full_name ? lawyer.full_name.charAt(0).toUpperCase() : "L"}
        </div>
        <div className="absolute -bottom-1 -right-1 rounded-full border-[3px] border-white bg-emerald-500 p-1 text-white">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3">
            <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
          </svg>
        </div>
      </div>

      <div className="text-center">
        <h3 className="text-xl font-extrabold text-[#0B132B] truncate">{lawyer.full_name}</h3>
        <p className="mt-1 text-xs font-bold uppercase tracking-widest text-amber-600 truncate">
          {lawyer.specializations || "Legal Professional"}
        </p>
        <p className="mt-2 text-sm text-slate-500 flex items-center justify-center gap-1">
          📍 {lawyer.city || "Location N/A"}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 border-y border-slate-100 py-3">
        <div className="text-center border-r border-slate-100">
          <p className="text-lg font-extrabold text-[#0B132B]">
            {lawyer.experience_years ?? 0}<span className="text-amber-500">+</span>
          </p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Years Exp</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-extrabold text-[#0B132B] truncate px-1">
            {lawyer.qualification || "LLB"}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Degree</p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 mt-auto">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Fee</p>
          <p className="text-base font-extrabold text-[#0B132B]">
            {lawyer.consultation_fee != null
              ? `Rs. ${Number(lawyer.consultation_fee).toLocaleString("en-PK")}`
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
  );
}