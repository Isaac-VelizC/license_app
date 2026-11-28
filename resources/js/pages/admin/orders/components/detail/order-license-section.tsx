import { useEffect, useState } from "react";
import {
    CheckIcon,
    CopyIcon,
    ExternalLink,
    KeyRound,
    ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui";
import { Link } from "@inertiajs/react";
import * as licenses from "@/routes/admin/licenses";
import type { OrderDetailSectionProps } from "../../types/order.type";
import OrderDetailSection, { InfoItem } from "./order-detail-section";
import { formatDateTime } from "@/lib/utils";

export default function OrderLicenseSection({
    order,
}: OrderDetailSectionProps) {
    const { license } = order;

    const [copied, setCopied] = useState(false);
    const [copyError, setCopyError] = useState(false);

    useEffect(() => {
        if (!copied) return;

        const timeout = window.setTimeout(() => {
            setCopied(false);
        }, 2000);

        return () => window.clearTimeout(timeout);
    }, [copied]);

    if (!license) {
        return null;
    }

    const copyLicenseKey = async () => {
        setCopyError(false);

        try {
            await navigator.clipboard.writeText(license.license_key);

            setCopied(true);
        } catch {
            setCopyError(true);
        }
    };

    return (
        <OrderDetailSection
            title="Licencia generada"
            description="Información de la licencia asociada a la orden."
            icon={KeyRound}
            actions={
                <Button asChild variant="outline" size="sm">
                    <Link href={licenses.show(license.id).url}>
                        <ExternalLink className="size-4" />
                        Ver licencia
                    </Link>
                </Button>
            }
        >
            <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                    Clave de activación
                </p>

                <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/40 p-3">
                    <code className="min-w-0 break-all font-mono text-sm font-medium tracking-wide">
                        {license.license_key}
                    </code>

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        onClick={copyLicenseKey}
                        title="Copiar clave de licencia"
                        aria-label="Copiar clave de licencia"
                    >
                        {copied ? (
                            <CheckIcon className="size-4 text-emerald-600" />
                        ) : (
                            <CopyIcon className="size-4" />
                        )}
                    </Button>
                </div>
                <div aria-live="polite">
                    {copied && (
                        <p className="text-xs text-emerald-600">
                            Clave copiada correctamente.
                        </p>
                    )}

                    {copyError && (
                        <p className="text-xs text-destructive">
                            No se pudo copiar la clave. Puedes seleccionarla
                            manualmente.
                        </p>
                    )}
                </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
                <InfoItem label="Estado de la licencia">
                    {license.status_label}
                </InfoItem>

                <InfoItem label="Dispositivos simultáneos">
                    {license.max_devices}
                </InfoItem>

                <InfoItem label="Fecha de emisión">
                    {formatDateTime(license.starts_at)}
                </InfoItem>

                <InfoItem label="Fecha de vencimiento">
                    {license.expires_at
                        ? formatDateTime(license.expires_at)
                        : "Sin vencimiento"}
                </InfoItem>

                <InfoItem label="Historial de activaciones">
                    {license.has_activations
                        ? "Registra activaciones"
                        : "Sin activaciones registradas"}
                </InfoItem>

                <InfoItem label="Tipo de licencia">
                    {license.is_lifetime ? "Perpetua" : "Temporal"}
                </InfoItem>
            </div>
            {license.revoked_at && (
                <div className="space-y-3 rounded-lg border border-destructive/20 bg-destructive/5 p-4">
                    <div className="flex items-center gap-2 text-destructive">
                        <ShieldAlert className="size-4" />

                        <p className="text-sm font-medium">Licencia revocada</p>
                    </div>

                    <InfoItem label="Fecha de revocación">
                        {formatDateTime(license.revoked_at)}
                    </InfoItem>

                    <InfoItem label="Motivo">
                        <p className="whitespace-pre-wrap">
                            {license.revoked_reason ?? "No especificado"}
                        </p>
                    </InfoItem>
                </div>
            )}
        </OrderDetailSection>
    );
}
