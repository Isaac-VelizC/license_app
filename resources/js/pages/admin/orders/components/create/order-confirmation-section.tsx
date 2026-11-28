import { Info } from "lucide-react";

import InputError from "@/components/input-error";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { OrderCreatePlan, OrderFormSectionProps } from "../../types/order.type";

interface Props extends OrderFormSectionProps {
    selectedPlan?: OrderCreatePlan;
    currency: string;
}

export default function OrderConfirmationSection({
    form,
    selectedPlan,
    currency,
}: Props) {
    const { data, setData, errors, processing } = form;

    const originalPrice = selectedPlan?.price_cents ?? 0;
    const receivedAmount = data.amount_cents;

    const difference = originalPrice - receivedAmount;

    const hasDiscount = difference > 0;
    const hasSurcharge = difference < 0;

    const hasValidClient =
        data.client_mode === "existing"
            ? Boolean(data.client_id)
            : Boolean(
                  data.client_name.trim() &&
                  (data.client_email.trim() || data.client_phone.trim()),
              );

    const canConfirm = Boolean(
        selectedPlan &&
        hasValidClient &&
        receivedAmount > 0 &&
        data.payment_method &&
        data.paid_at,
    );

    const formatAmount = (cents: number): string =>
        `${(cents / 100).toFixed(2)} ${currency}`;

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    Confirmación de venta
                </CardTitle>

                <CardDescription>
                    Verifica la información antes de registrar la operación.
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                {selectedPlan && (
                    <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
                        <div className="flex items-center justify-between gap-4 text-sm">
                            <span className="text-muted-foreground">
                                Plan comercial
                            </span>

                            <span className="text-right font-medium">
                                {selectedPlan.name}
                            </span>
                        </div>

                        <div className="flex items-center justify-between gap-4 text-sm">
                            <span className="text-muted-foreground">
                                Precio del plan
                            </span>

                            <span className="tabular-nums">
                                {formatAmount(originalPrice)}
                            </span>
                        </div>

                        {hasDiscount && (
                            <div className="flex items-center justify-between gap-4 text-sm">
                                <span className="text-muted-foreground">
                                    Descuento aplicado
                                </span>

                                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                                    -{formatAmount(difference)}
                                </span>
                            </div>
                        )}

                        {hasSurcharge && (
                            <div className="flex items-center justify-between gap-4 text-sm">
                                <span className="text-muted-foreground">
                                    Importe adicional
                                </span>

                                <span className="font-medium">
                                    +{formatAmount(Math.abs(difference))}
                                </span>
                            </div>
                        )}

                        <Separator />

                        <div className="flex items-center justify-between gap-4">
                            <span className="font-medium">Total recibido</span>

                            <span className="text-xl font-semibold tabular-nums">
                                {formatAmount(receivedAmount)}
                            </span>
                        </div>
                    </div>
                )}

                <Alert>
                    <Info className="size-4" />

                    <AlertTitle>Registro definitivo</AlertTitle>

                    <AlertDescription>
                        Al registrar esta venta se generará automáticamente una
                        licencia comercial. La información de la venta no podrá
                        editarse posteriormente y su cancelación únicamente
                        estará disponible si la licencia nunca ha sido activada.
                    </AlertDescription>
                </Alert>

                <div className="space-y-2">
                    <div className="flex items-start gap-3 rounded-lg border p-4">
                        <Checkbox
                            id="payment_confirmed"
                            checked={data.payment_confirmed}
                            disabled={processing || !canConfirm}
                            onCheckedChange={(checked) =>
                                setData("payment_confirmed", checked === true)
                            }
                            className="mt-0.5"
                        />

                        <div className="space-y-1">
                            <Label
                                htmlFor="payment_confirmed"
                                className="cursor-pointer leading-relaxed"
                            >
                                Confirmo que he verificado y recibido el pago
                                correspondiente a esta venta.
                            </Label>

                            <p className="text-xs text-muted-foreground">
                                Esta acción registrará la orden como pagada y
                                emitirá la licencia comercial.
                            </p>
                        </div>
                    </div>

                    <InputError message={errors.payment_confirmed} />

                    {!canConfirm && (
                        <p className="text-xs text-muted-foreground">
                            Completa los campos obligatorios para confirmar la
                            venta.
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
