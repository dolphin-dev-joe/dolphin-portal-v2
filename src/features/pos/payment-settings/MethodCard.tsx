import type { ReactNode } from "react";
import { Card, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";

/** Same tint pairs as the dashboard stat cards. */
const TONES = {
  green: { bg: "bg-green-100 dark:bg-green-400/10", text: "text-green-600 dark:text-green-400" },
  blue: { bg: "bg-blue-100 dark:bg-blue-400/10", text: "text-blue-600 dark:text-blue-400" },
  purple: { bg: "bg-purple-100 dark:bg-purple-400/10", text: "text-purple-600 dark:text-purple-400" },
  amber: { bg: "bg-amber-100 dark:bg-amber-400/10", text: "text-amber-600 dark:text-amber-400" },
} as const;

export type MethodCardTone = keyof typeof TONES;

interface MethodCardProps {
  icon: string;
  tone: MethodCardTone;
  title: string;
  description: ReactNode;
  /** Chip(s) next to the title, e.g. the method's status. */
  badge?: ReactNode;
  /** Right side of the header, e.g. the on/off switch. */
  action?: ReactNode;
  /** Body below the header; omitted → header only. */
  children?: ReactNode;
}

/**
 * Settings card styled like the dashboard cards: tinted icon tile, soft corner
 * glow in the same color, title + description, and an action on the right.
 */
export function MethodCard({
  icon,
  tone,
  title,
  description,
  badge,
  action,
  children,
}: MethodCardProps) {
  const { bg, text } = TONES[tone];

  return (
    <Card className="relative w-full overflow-hidden p-0">
      <span
        aria-hidden
        className={`pointer-events-none absolute -end-8 -top-8 size-24 rounded-full opacity-60 blur-2xl ${bg}`}
      />

      <Card.Content className="relative gap-0 p-4 sm:p-6">
        <div className="flex items-start gap-3 sm:gap-4">
          <div
            className={`flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-11 ${bg} ${text}`}
          >
            <Icon icon={icon} width={22} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Typography type="h6">{title}</Typography>
              {badge}
            </div>
            <Typography type="body-sm" color="muted" className="mt-1">
              {description}
            </Typography>
          </div>

          {action && <div className="shrink-0 pt-1">{action}</div>}
        </div>

        {children && (
          <div className="mt-4 border-t border-separator pt-2 sm:mt-5">{children}</div>
        )}
      </Card.Content>
    </Card>
  );
}
