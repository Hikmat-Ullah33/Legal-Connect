import SectionTitle from "./SectionTitle";
import EmptyState from "./EmptyState";

export default function CasesScreen() {
  return (
    <section className="rounded-4xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
      <SectionTitle
        eyebrow="Case management"
        title="My Cases"
        description="Track the progress of your legal cases in one place."
      />

      <div className="mt-8">
        <EmptyState
          icon="📁"
          title="No Cases Yet"
          message="Once you book a consultation and your lawyer opens a case, it will appear here. Browse lawyers to get started."
          actionLabel="Find a Lawyer"
          actionTo="/lawyers"
        />
      </div>
    </section>
  );
}