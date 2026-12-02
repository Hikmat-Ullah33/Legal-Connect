import SectionTitle from "./SectionTitle";
import EmptyState from "./EmptyState";

export default function MessagesScreen() {
  return (
    <section className="rounded-4xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
      <SectionTitle
        eyebrow="Secure communication"
        title="Messages"
        description="Chat directly with your lawyer. End-to-end private."
      />

      <div className="mt-8">
        <EmptyState
          icon="💬"
          title="No Messages Yet"
          message="Your conversations with lawyers will appear here. Book a consultation to start chatting securely."
          actionLabel="Browse Lawyers"
          actionTo="/lawyers"
        />
      </div>
    </section>
  );
}