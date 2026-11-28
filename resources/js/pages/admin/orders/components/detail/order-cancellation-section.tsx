import { useState } from "react";
import { OrderDetailSectionProps } from "../../types/order.type";
import OrderDetailSection, { InfoItem } from "./order-detail-section";
import { formatDateTime } from "@/lib/utils";
import { BanIcon, LockKeyhole, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui";
import CancelOrderDialog from "./cancel-order-dialog";

export default function OrderCancellationSection({
    order,
}: OrderDetailSectionProps) {
    const [open, setOpen] = useState(false);

    if (order.status === "cancelled") {
        return (
            <OrderDetailSection
                title="Orden cancelada"
                description="Historial de la cancelación."
                icon={BanIcon}
                className="border-destructive/20"
            >
                <InfoItem label="Fecha de cancelación">
                    {order.cancelled_at
                        ? formatDateTime(order.cancelled_at)
                        : "No registrada"}
                </InfoItem>

                <InfoItem label="Cancelada por">
                    {order.cancelled_by?.name ?? "No registrado"}
                </InfoItem>

                <InfoItem label="Motivo de cancelación">
                    <p className="whitespace-pre-wrap">
                        {order.cancelled_reason ?? "No especificado"}
                    </p>
                </InfoItem>

                <div className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
                    La orden se conserva como parte del historial comercial.
                </div>
            </OrderDetailSection>
        );
    }

    const cancellationMessage = order.license?.has_activations
        ? "La licencia registra activaciones anteriores y no permite cancelar esta venta."
        : "El estado de la orden o tus permisos actuales no permiten cancelarla.";

    return (
        <OrderDetailSection
            title="Acciones administrativas"
            description="Gestión del estado de la orden."
            icon={ShieldAlert}
        >
            {order.can_cancel ? (
                <>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        La cancelación solamente está disponible mientras la
                        licencia no registre ninguna activación.
                    </p>

                    <Button
                        type="button"
                        variant="destructive"
                        className="w-full"
                        onClick={() => setOpen(true)}
                    >
                        <BanIcon className="size-4" />

                        {order.status === "paid"
                            ? "Cancelar venta"
                            : "Cancelar orden"}
                    </Button>

                    <CancelOrderDialog
                        order={order}
                        open={open}
                        onOpenChange={setOpen}
                    />
                </>
            ) : (
                <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3">
                    <LockKeyhole className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                    <div className="space-y-1">
                        <p className="text-sm font-medium">
                            Cancelación no disponible
                        </p>

                        <p className="text-xs leading-relaxed text-muted-foreground">
                            {cancellationMessage}
                        </p>
                    </div>
                </div>
            )}
        </OrderDetailSection>
    );
}
