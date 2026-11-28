import { formatDateTime } from "@/lib/utils";
import { OrderDetailSectionProps } from "../../types/order.type";
import OrderDetailSection from "./order-detail-section";
import { ReceiptText } from "lucide-react";

export default function OrderInformationSection({
    order,
}: OrderDetailSectionProps) {
    const items = [
        {
            label: "Número de orden",
            value: order.order_number,
        },
        {
            label: "Origen",
            value: order.source_label,
        },
        {
            label: "Estado",
            value: order.status_label,
        },
        {
            label: "Fecha de registro",
            value: formatDateTime(order.created_at),
        },
        {
            label: "Fecha de pago",
            value: order.paid_at
                ? formatDateTime(order.paid_at)
                : "Sin registrar",
        },
        {
            label: "Vencimiento de la orden",
            value: order.expires_at
                ? formatDateTime(order.expires_at)
                : "No aplica",
        },
    ];

    return (
        <OrderDetailSection title="Información de la orden" icon={ReceiptText}>
            <dl className="divide-y">
                {items.map((item) => (
                    <div
                        key={item.label}
                        className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                        <dt className="text-xs text-muted-foreground">
                            {item.label}
                        </dt>

                        <dd className="min-w-0 wrap-break-word text-right text-xs font-medium">
                            {item.value}
                        </dd>
                    </div>
                ))}
            </dl>
        </OrderDetailSection>
    );
}
