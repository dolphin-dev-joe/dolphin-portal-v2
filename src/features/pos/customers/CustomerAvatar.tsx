import { cn } from "@heroui/react";
import { avatarToneOf, initialsOf } from "./utils";

const SIZES = {
  sm: "size-9 text-xs",
  md: "size-11 text-sm",
  lg: "size-16 text-xl",
} as const;

/** Initials on the customer's own color. A <span>, so it fits inside text. */
export function CustomerAvatar({
  name,
  size = "sm",
  className,
}: {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold tracking-wide ring-1",
        SIZES[size],
        avatarToneOf(name),
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
