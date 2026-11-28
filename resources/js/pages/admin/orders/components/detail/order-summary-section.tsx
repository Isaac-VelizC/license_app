import { CircleDollarSign, Monitor, PackageCheck, ShieldCheck } from "lucide-react";
import type { OrderDetailSectionProps } from "../../types/order.type";
import OrderDetailSection, { InfoItem } from "./order-detail-section";

export default function OrderSummarySection({
    order,
}: OrderDetailSectionProps) {
    const maxDevices = order.license?.max_devices ?? order.plan.max_devices;
    const isLifetime = order.license?.is_lifetime ?? order.plan.is_lifetime;

    return (
        <OrderDetailSection
            title="Resumen comercial"
            description="Producto y condiciones de adquisición."
            icon={PackageCheck}
        >
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CircleDollarSign className="size-4" />
                        Importe de la orden
                    </div>

                    <p className="text-2xl font-semibold tracking-tight tabular-nums">
                        {order.amount}
                    </p>

                    <p className="text-xs text-muted-foreground">
                        {order.payment_method_label ??
                            "Método de pago no registrado"}
                    </p>
                </div>
                <div className="space-y-3">
                    <InfoItem label="Aplicación">{order.app.name}</InfoItem>

                    <InfoItem label="Versión adquirida">
                        {order.product_version.version}
                    </InfoItem>
                </div>
                <div className="space-y-3">
                    <InfoItem label="Plan comercial">
                        {order.plan.name}
                    </InfoItem>

                    <InfoItem label="Origen de la orden">
                        {order.source_label}
                    </InfoItem>
                </div>
                <div className="space-y-3">
                    <InfoItem label="Tipo de licencia">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="size-4 text-muted-foreground" />

                            {isLifetime ? "Perpetua" : "Duración limitada"}
                        </div>
                    </InfoItem>
                    <InfoItem label="Dispositivos simultáneos">
                        <div className="flex items-center gap-2">
                            <Monitor className="size-4 text-muted-foreground" />

                            {maxDevices}
                        </div>
                    </InfoItem>
                </div>
            </div>
            {isLifetime && (
                <div className="rounded-lg border bg-muted/30 px-4 py-3">
                    <p className="text-xs text-muted-foreground">
                        El plan contempla una licencia perpetua para la versión
                        adquirida, sin pagos recurrentes.
                    </p>
                </div>
            )}
        </OrderDetailSection>
    );
}
