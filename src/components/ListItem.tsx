import type { ReactNode } from "react";

interface ListItemProps {
  title: ReactNode;
  subtitle?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
}

export default function ListItem({
  title,
  subtitle,
  leading,
  trailing,
  className = "",
}: ListItemProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {leading}
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-sm font-semibold">{title}</p>
        {subtitle && <p className="truncate text-xs opacity-60">{subtitle}</p>}
      </div>
      {trailing}
    </div>
  );
}