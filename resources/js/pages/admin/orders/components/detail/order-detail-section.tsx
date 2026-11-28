import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type OrderDetailSectionProps = {
    title: string;
    description?: string;
    icon: LucideIcon;
    children: ReactNode;
    actions?: ReactNode;
    className?: string;
};

export default function OrderDetailSection({
    title,
    description,
    icon: Icon,
    children,
    actions,
    className,
}: OrderDetailSectionProps) {
    return (
        <section
            className={cn(
                "min-w-0 rounded-xl border bg-card shadow-sm",
                className,
            )}
        >
            <div className="flex items-start justify-between gap-3 border-b p-4">
                <div className="flex items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <Icon className="size-4 text-muted-foreground" />
                    </div>

                    <div>
                        <h2 className="text-sm font-semibold">{title}</h2>

                        {description && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                </div>

                {actions && <div className="shrink-0">{actions}</div>}
            </div>

            <div className="space-y-4 p-5">{children}</div>
        </section>
    );
}

type InfoItemProps = {
    label: string;
    children: ReactNode;
    className?: string;
};

export function InfoItem({ label, children, className }: InfoItemProps) {
    return (
        <div className={cn("min-w-0", className)}>
            <p className="text-xs text-muted-foreground">{label}</p>

            <div className="mt-1 wrap-break-word text-sm font-medium">
                {children ?? "—"}
            </div>
        </div>
    );
}
