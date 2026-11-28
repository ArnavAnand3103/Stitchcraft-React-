const LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];
const COLORS = ["bg-red-400", "bg-orange-400", "bg-champagne", "bg-champagne", "bg-emerald-600"];

export default function PasswordStrength({ password }) {
  if (!password) return null;

  const score = [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  return (
    <div className="space-y-2">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i < score ? COLORS[score] : "bg-line"}`}
          />
        ))}
      </div>
      <p className="text-xs text-muted">
        Strength: <span className="font-medium text-espresso">{LABELS[score]}</span>
      </p>
    </div>
  );
}
