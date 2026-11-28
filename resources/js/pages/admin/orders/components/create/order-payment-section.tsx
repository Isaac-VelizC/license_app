import { useState } from "react";

import InputError from "@/components/input-error";
import { Input, Label, Textarea } from "@/components/ui";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import type {
    OrderFormSectionProps,
    PaymentMethodOption,
} from "../../types/order.type";

import { toCents } from "@/lib/utils";
import { Selectable } from "@/components/selectable";
import type { PaymentMethod } from "@/types";

interface Props extends OrderFormSectionProps {
    currency: string;
    paymentMethods: PaymentMethodOption[];
    disabled?: boolean;
}

export default function OrderPaymentSection({
    form,
    currency,
    paymentMethods,
    disabled = false,
}: Props) {
    const { data, setData, errors, processing } = form;

    const isDisabled = disabled || processing;

    const [amount, setAmount] = useState(() =>
        data.amount_cents ? (data.amount_cents / 100).toFixed(2) : "",
    );

    const handleAmountChange = (value: string) => {
        // Permitir únicamente números y hasta dos decimales.
        if (!/^\d{0,8}(\.\d{0,2})?$/.test(value)) {
            return;
        }

        const cents = toCents(value);

        if (cents > 4294967295) {
            return;
        }

        setAmount(value);

        setData((previous) => ({
            ...previous,
            amount_cents: cents,
            payment_confirmed: false,
        }));

        form.clearErrors("amount_cents");
    };

    const handlePaymentMethodChange = (value: string) => {
        setData((previous) => ({
            ...previous,
            payment_method: value as PaymentMethod,
            payment_confirmed: false,
        }));

        form.clearErrors("payment_method");
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Información del pago</CardTitle>

                <CardDescription>
                    Registra los datos del pago efectivamente recibido.
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                {disabled && (
                    <div className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
                        Selecciona primero una aplicación y un plan comercial
                        para registrar el pago.
                    </div>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                    {/* Importe */}
                    <div className="space-y-2">
                        <Label htmlFor="amount" required>
                            Importe recibido
                        </Label>

                        <div className="relative">
                            <Input
                                id="amount"
                                type="text"
                                inputMode="decimal"
                                value={amount}
                                placeholder="0.00"
                                disabled={isDisabled}
                                onChange={(event) =>
                                    handleAmountChange(
                                        event.target.value.replace(",", "."),
                                    )
                                }
                                onBlur={() => {
                                    if (amount !== "") {
                                        setAmount(
                                            (data.amount_cents / 100).toFixed(
                                                2,
                                            ),
                                        );
                                    }
                                }}
                                className="pr-16 tabular-nums"
                                required
                            />

                            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
                                {currency || "—"}
                            </span>
                        </div>

                        <InputError message={errors.amount_cents} />

                        <p className="text-xs text-muted-foreground">
                            Importe total efectivamente recibido.
                        </p>
                    </div>

                    {/* Método de pago */}
                    <div className="space-y-2">
                        <Label htmlFor="payment_method" required>
                            Método de pago
                        </Label>

                        <Selectable
                            value={data.payment_method}
                            onValueChange={handlePaymentMethodChange}
                            disabled={isDisabled}
                            showAll={false}
                            placeholder="Seleccionar método de pago"
                            options={paymentMethods.map((method) => ({
                                label: method.label,
                                value: method.value,
                            }))}
                        />
                        <InputError message={errors.payment_method} />
                    </div>

                    {/* Referencia */}
                    <div className="space-y-2">
                        <Label htmlFor="payment_reference">
                            Referencia de pago
                        </Label>

                        <Input
                            id="payment_reference"
                            value={data.payment_reference}
                            disabled={isDisabled}
                            maxLength={255}
                            placeholder="Número de transacción u operación"
                            onChange={(event) =>
                                setData((previous) => ({
                                    ...previous,
                                    payment_reference: event.target.value,
                                    payment_confirmed: false,
                                }))
                            }
                        />

                        <InputError message={errors.payment_reference} />
                    </div>

                    {/* Fecha de pago */}
                    <div className="space-y-2">
                        <Label htmlFor="paid_at" required>
                            Fecha y hora del pago
                        </Label>

                        <Input
                            id="paid_at"
                            type="datetime-local"
                            value={data.paid_at}
                            disabled={isDisabled}
                            onChange={(event) =>
                                setData((previous) => ({
                                    ...previous,
                                    paid_at: event.target.value,
                                    payment_confirmed: false,
                                }))
                            }
                            required
                        />

                        <InputError message={errors.paid_at} />
                    </div>
                </div>

                {/* Observaciones */}
                <div className="space-y-2">
                    <Label htmlFor="notes">Observaciones</Label>

                    <Textarea
                        id="notes"
                        value={data.notes}
                        disabled={isDisabled}
                        maxLength={2000}
                        placeholder="Información adicional sobre la venta..."
                        onChange={(event) =>
                            setData("notes", event.target.value)
                        }
                        rows={4}
                        className="resize-y"
                    />

                    <div className="flex justify-between gap-2">
                        <InputError message={errors.notes} />

                        <span className="ml-auto text-xs text-muted-foreground">
                            {data.notes.length} / 2000
                        </span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
