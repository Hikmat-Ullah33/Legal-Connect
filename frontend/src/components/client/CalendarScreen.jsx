import { useMemo, useState } from "react";
import SectionTitle from "./SectionTitle";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function CalendarScreen() {
  const today = new Date();
  const [viewDate, setViewDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const { days, startOffset, year, month } = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return {
      days: Array.from({ length: daysInMonth }, (_, i) => i + 1),
      startOffset: firstDay,
      year,
      month,
    };
  }, [viewDate]);

  function changeMonth(delta) {
    setViewDate(new Date(year, month + delta, 1));
  }

  const todayDate =
    today.getFullYear() === year && today.getMonth() === month
      ? today.getDate()
      : null;

  return (
    <section className="rounded-4xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
      <SectionTitle
        eyebrow="Schedule"
        title="Calendar"
        description="View your upcoming consultations and legal meetings."
      />

      <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => changeMonth(-1)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-[#10213e] transition hover:border-amber-300 hover:bg-amber-50"
          >
            ← Prev
          </button>
          <h3 className="text-lg font-extrabold text-[#10213e] sm:text-xl">
            {MONTHS[month]} {year}
          </h3>
          <button
            onClick={() => changeMonth(1)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-[#10213e] transition hover:border-amber-300 hover:bg-amber-50"
          >
            Next →
          </button>
        </div>

        {/* Weekdays */}
        <div className="mt-6 grid grid-cols-7 gap-1 text-center sm:gap-2">
          {WEEKDAYS.map((day) => (
            <p
              key={day}
              className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 sm:text-xs"
            >
              {day}
            </p>
          ))}
        </div>

        {/* Days */}
        <div className="mt-2 grid grid-cols-7 gap-1 sm:gap-2">
          {Array.from({ length: startOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}
          {days.map((day) => {
            const isToday = day === todayDate;
            return (
              <div
                key={day}
                className={`flex aspect-square items-center justify-center rounded-xl text-sm font-bold transition ${
                  isToday
                    ? "bg-amber-400 text-[#10213e] shadow-md"
                    : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {day}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-5 text-xs font-semibold text-slate-500">
          <span className="inline-block h-3 w-3 rounded bg-amber-400" />
          Today
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-amber-100 bg-amber-50 p-5 text-center">
        <p className="text-sm font-extrabold text-[#10213e]">
          Upcoming consultations will appear here
        </p>
        <p className="mt-1 text-xs text-slate-600">
          Book a consultation to see scheduled appointments on your calendar.
        </p>
      </div>
    </section>
  );
}