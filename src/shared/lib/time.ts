// Fechas relativas para la comunidad: "2 hours ago", "3 days ago", "2 weeks ago"
const UNITS = [
  { label: "year", ms: 365 * 24 * 60 * 60 * 1000 },
  { label: "month", ms: 30 * 24 * 60 * 60 * 1000 },
  { label: "week", ms: 7 * 24 * 60 * 60 * 1000 },
  { label: "day", ms: 24 * 60 * 60 * 1000 },
  { label: "hour", ms: 60 * 60 * 1000 },
  { label: "minute", ms: 60 * 1000 },
] as const;

export function timeAgo(date: string | Date, now = Date.now()) {
  const diff = Math.max(0, now - new Date(date).getTime());
  for (const unit of UNITS) {
    const value = Math.floor(diff / unit.ms);
    if (value >= 1)
      return `${value} ${unit.label}${value === 1 ? "" : "s"} ago`;
  }
  return "just now";
}

// Versión corta para las respuestas (Figma: "4 d"): "now", "12 m", "3 h", "4 d", "2 w"
export function shortAgo(date: string | Date, now = Date.now()) {
  const minutes = Math.floor(
    Math.max(0, now - new Date(date).getTime()) / 60000,
  );
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes} m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} d`;
  if (days < 365) return `${Math.floor(days / 7)} w`;
  return `${Math.floor(days / 365)} y`;
}
