import { cn } from "../../lib/cn";

export default function BulldogLogo({
  className = "w-7 h-7",
  animated = false,
  badge = false,
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("shrink-0", className)}
      role="img"
      aria-label="OI logo"
      xmlns="http://www.w3.org/2000/svg"
    >
      {badge && (
        <rect x="1" y="1" width="62" height="62" rx="14" fill="#0B0D10" />
      )}
      <path
        fill="none"
        stroke="#F4F3EF"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
        d="M7 22 L10 6 L23 15 M41 15 L54 6 L57 22"
      />
      <circle
        cx="20"
        cy="39"
        r="11"
        fill="none"
        stroke="#F4F3EF"
        strokeWidth="6"
      />
      <rect x="41" y="36" width="7" height="17" rx="3.5" fill="#F4F3EF" />
      <circle
        cx="44.5"
        cy="27"
        r="4.5"
        fill="#F5A524"
        className={animated ? "animate-pulse" : undefined}
      />
    </svg>
  );
}

