import { Link } from "react-router-dom";

export default function EmptyState({
  icon = "🚧",
  title,
  message,
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-5 py-16 text-center">
      <div className="text-7xl">{icon}</div>
      <h3 className="mt-5 text-2xl font-extrabold text-[#10213e]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {message}
      </p>
      {actionTo && (
        <Link
          to={actionTo}
          className="mt-6 inline-flex rounded-xl bg-[#10213e] px-6 py-3 font-bold text-white shadow-sm transition hover:bg-[#1a3157]"
        >
          {actionLabel} →
        </Link>
      )}
      {onAction && (
        <button
          onClick={onAction}
          className="mt-6 inline-flex rounded-xl bg-[#10213e] px-6 py-3 font-bold text-white shadow-sm transition hover:bg-[#1a3157]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}