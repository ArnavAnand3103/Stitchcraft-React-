export default function MeasurementCard({ label, value }) {
  const hasValue = value !== null && value !== undefined && value !== "";

  return (
    <div className="rounded-xl border border-line/70 bg-ivory/40 p-4 text-center transition-all hover:border-champagne hover:bg-white shadow-soft">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
        {label}
      </p>
      <div className="mt-2 flex items-baseline justify-center gap-1">
        <span className="font-serif text-2xl font-bold text-espresso">
          {hasValue ? value : "—"}
        </span>
        {hasValue && (
          <span className="text-xs font-medium text-champagne uppercase">cm</span>
        )}
      </div>
    </div>
  );
}
