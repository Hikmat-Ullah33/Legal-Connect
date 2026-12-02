import { useState } from "react";
import SectionTitle from "./SectionTitle";

export default function SettingsScreen({ onLogout }) {
  const [emailNotif, setEmailNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <section className="rounded-4xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
      <SectionTitle
        eyebrow="Preferences"
        title="Settings"
        description="Manage your notifications, security, and account preferences."
      />

      {saved && (
        <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
          ✅ Preferences saved successfully.
        </p>
      )}

      <div className="mt-8 space-y-4">
        {/* Notifications Card */}
        <div className="rounded-3xl border border-slate-200 p-6">
          <h3 className="text-lg font-extrabold text-[#10213e]">
            🔔 Notifications
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Choose how you want to be notified.
          </p>

          <div className="mt-5 space-y-3">
            <ToggleRow
              label="Email Notifications"
              description="Get updates about appointments via email."
              enabled={emailNotif}
              onToggle={() => setEmailNotif((v) => !v)}
            />
            <ToggleRow
              label="SMS Notifications"
              description="Receive SMS alerts for urgent updates."
              enabled={smsNotif}
              onToggle={() => setSmsNotif((v) => !v)}
            />
          </div>
        </div>

        {/* Security Card */}
        <div className="rounded-3xl border border-slate-200 p-6">
          <h3 className="text-lg font-extrabold text-[#10213e]">
            🔒 Security
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Keep your account safe and secure.
          </p>

          <div className="mt-5">
            <ToggleRow
              label="Two-Factor Authentication"
              description="Add an extra layer of security to your account."
              enabled={twoFactor}
              onToggle={() => setTwoFactor((v) => !v)}
            />
          </div>
        </div>

        {/* Account Card */}
        <div className="rounded-3xl border border-slate-200 p-6">
          <h3 className="text-lg font-extrabold text-[#10213e]">⚙️ Account</h3>
          <p className="mt-1 text-sm text-slate-500">
            Manage your account actions.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={handleSave}
              className="rounded-xl bg-[#10213e] px-6 py-3 font-bold text-white shadow-sm transition hover:bg-[#1a3157]"
            >
              Save Preferences
            </button>
            {onLogout && (
              <button
                onClick={onLogout}
                className="rounded-xl border border-red-200 bg-red-50 px-6 py-3 font-bold text-red-700 transition hover:bg-red-600 hover:text-white"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function ToggleRow({ label, description, enabled, onToggle }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
      <div>
        <p className="text-sm font-extrabold text-[#10213e]">{label}</p>
        <p className="mt-0.5 text-xs text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        onClick={onToggle}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          enabled ? "bg-amber-400" : "bg-slate-300"
        }`}
        aria-pressed={enabled}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
            enabled ? "left-[1.375rem]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}