import SectionTitle from "./SectionTitle";
import EmptyState from "./EmptyState";

export default function SavedLawyersScreen() {
  return (
    <section className="rounded-4xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
      <SectionTitle
        eyebrow="Your bookmarks"
        title="Saved Lawyers"
        description="Quick access to lawyers you've saved for later."
      />

      <div className="mt-8">
        <EmptyState
          icon="⭐"
          title="No Saved Lawyers Yet"
          message="Tap the star icon on any lawyer's profile to save them here for quick access."
          actionLabel="Browse Directory"
          actionTo="/lawyers"
        />
      </div>
    </section>
  );
}