export default function SectionTitle({ eyebrow, title, description }) {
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