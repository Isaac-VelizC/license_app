import {
    BadgeCheck,
    ClipboardCheck,
    ClockIcon,
    Loader2Icon,
} from "lucide-react";
import { useForm } from "@inertiajs/react";
import { SyntheticEvent } from "react";
import type { OrderDetailSectionProps } from "../../types/order.type";
import OrderDetailSection, { InfoItem } from "./order-detail-section";
import { formatDateTime } from "@/lib/utils";
import { markAsPaid } from "@/routes/admin/order";
import { Button, Label, Textarea } from "@/components/ui";
import InputError from "@/components/input-error";

export default function OrderPaymentSection({
    order,
}: OrderDetailSectionProps) {
    const form = useForm({
        payment_reference: order.payment_reference ?? "",
    });

    const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!order.can_mark_as_paid || form.processing) {
            return;
        }

        const confirmed = window.confirm(
            `¿Confirmas que el pago de la orden ${order.order_number} fue verificado? Esta acción generará la licencia.`,
        );

        if (!confirmed) {
            return;
        }

        form.post(markAsPaid(order.id).url, {
            preserveScroll: true,
        });
    };

    return (
        <OrderDetailSection
            title="Información del pago"
            description="Registro y verificación del importe."
            icon={ClipboardCheck}
        >
            {order.paid_at ? (
                <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3">
                    <BadgeCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" />

                    <div>
                        <p className="text-sm font-medium">
                            {order.status === "paid"
                                ? "Pago verificado"
                                : "Pago registrado anteriormente"}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            {formatDateTime(order.paid_at)}
                        </p>
                    </div>
                </div>
            ) : (
                <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3">
                    <ClockIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                    <div>
                        <p className="text-sm font-medium">
                            Sin pago verificado
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Estado actual: {order.status_label}
                        </p>
                    </div>
                </div>
            )}

            <InfoItem label="Importe de la orden">
                <span className="text-xl font-semibold tabular-nums">
                    {order.amount}
                </span>
            </InfoItem>

            <InfoItem label="Método de pago">
                {order.payment_method_label ?? "No registrado"}
            </InfoItem>

            {order.verified_by && (
                <InfoItem label="Verificado por">
                    {order.verified_by.name}
                </InfoItem>
            )}

            {!order.can_mark_as_paid && (
                <InfoItem label="Referencia del pago">
                    {order.payment_reference ? (
                        <code className="block break-all rounded-md bg-muted px-3 py-2 text-xs">
                            {order.payment_reference}
                        </code>
                    ) : (
                        "Sin referencia"
                    )}
                </InfoItem>
            )}

            {order.can_mark_as_paid && (
                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 border-t pt-4"
                >
                    <div className="space-y-2">
                        <Label htmlFor="payment_reference">
                            Referencia del pago
                        </Label>

                        <Textarea
                            id="payment_reference"
                            value={form.data.payment_reference}
                            onChange={(event) =>
                                form.setData(
                                    "payment_reference",
                                    event.target.value,
                                )
                            }
                            rows={3}
                            maxLength={255}
                            disabled={form.processing}
                            placeholder="Número de transacción o referencia..."
                        />

                        <InputError message={form.errors.payment_reference} />
                    </div>

                    {Object.entries(form.errors)
                        .filter(([field]) => field !== "payment_reference")
                        .map(([field, message]) => (
                            <InputError key={field} message={message} />
                        ))}

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={form.processing}
                    >
                        {form.processing ? (
                            <Loader2Icon className="size-4 animate-spin" />
                        ) : (
                            <BadgeCheck className="size-4" />
                        )}

                        {form.processing
                            ? "Verificando pago..."
                            : "Marcar como pagada"}
                    </Button>

                    <p className="text-center text-xs text-muted-foreground">
                        Esta acción generará la licencia correspondiente a la
                        orden.
                    </p>
                </form>
            )}
        </OrderDetailSection>
    );
}
