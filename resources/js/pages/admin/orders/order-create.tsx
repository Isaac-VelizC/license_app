import { ArrowLeft, Loader2, Save } from "lucide-react";
import { SyntheticEvent, useState } from "react";
import Heading from "@/components/heading";
import { dashboard } from "@/routes/admin";
import { index, store } from "@/routes/admin/order";
import { Head, Link, useForm } from "@inertiajs/react";
import type { OrderClientMode, OrderCreateForm } from "@/types";
import { Button } from "@/components/ui";
import OrderProductSection from "./components/create/order-product-section";
import OrderPaymentSection from "./components/create/order-payment-section";
import OrderConfirmationSection from "./components/create/order-confirmation-section";
import type { OrderCreateProps } from "./types/order.type";
import OrderClientSection from "./components/create/order-client-section";
import { getLocalDateTime } from "@/lib/utils";

export default function OrderCreate({
    apps,
    clients,
    paymentMethods,
}: OrderCreateProps) {
    const [idempotencyKey] = useState(() => crypto.randomUUID());

    const form = useForm<OrderCreateForm>({
        app_id: "",
        plan_id: "",

        client_mode: "existing",
        client_id: "",
        client_name: "",
        client_email: "",
        client_phone: "",
        client_company_name: "",

        amount_cents: 0,
        payment_method: "",
        payment_reference: "",
        paid_at: getLocalDateTime(),
        payment_confirmed: false,

        notes: "",
        idempotency_key: idempotencyKey,
    });

    const { data, setData, processing, errors, clearErrors } = form;

    // Aplicación seleccionada
    const selectedApp = apps.find((app) => String(app.id) === data.app_id);

    // Planes comerciales disponibles
    const availablePlans = (selectedApp?.plans ?? []).filter(
        (plan) =>
            plan.is_active &&
            !plan.is_trial &&
            plan.product_version_id !== null,
    );

    // Plan seleccionado
    const selectedPlan = availablePlans.find(
        (plan) => String(plan.id) === data.plan_id,
    );

    // Moneda determinada por el plan
    const currency = selectedPlan?.currency ?? "";

    const handleAppChange = (appId: string) => {
        setData((previous) => ({
            ...previous,
            app_id: appId,
            plan_id: "",
            amount_cents: 0,
            payment_confirmed: false,
        }));

        clearErrors("app_id", "plan_id", "amount_cents", "payment_confirmed");
    };

    const handlePlanChange = (planId: string) => {
        const plan = availablePlans.find((item) => String(item.id) === planId);

        setData((previous) => ({
            ...previous,
            plan_id: plan?.id.toString() ?? "",
            amount_cents: plan?.price_cents ?? 0,
            payment_confirmed: false,
        }));

        clearErrors("plan_id", "amount_cents", "payment_confirmed");
    };

    const handleClientModeChange = (mode: OrderClientMode) => {
        setData((previous) => ({
            ...previous,
            client_mode: mode,
            client_id: "",
            client_name: "",
            client_email: "",
            client_phone: "",
            client_company_name: "",
            payment_confirmed: false,
        }));

        clearErrors(
            "client_mode",
            "client_id",
            "client_name",
            "client_email",
            "client_phone",
            "client_company_name",
            "payment_confirmed",
        );
    };

    const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (processing || !data.payment_confirmed) {
            return;
        }

        form.transform((values) => ({
            ...values,
            paid_at: values.paid_at
                ? new Date(values.paid_at).toISOString()
                : "",
        }));       

        form.post(store().url, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Registrar venta" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto p-6">
                {/* Cabecera */}
                <div className="border-b pb-4">
                    <Link
                        href={index().url}
                        className="mb-4 inline-flex items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ArrowLeft className="mr-2 size-4" />
                        Volver a órdenes
                    </Link>
                    <Heading
                        title="Registrar venta"
                        description="Registra una venta manual y genera automáticamente su licencia comercial."
                    />
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <fieldset
                        disabled={processing}
                        className="min-w-0 space-y-6"
                    >
                        <div className="grid items-start gap-6 lg:grid-cols-2">
                            <OrderClientSection
                                form={form}
                                clients={clients}
                                onModeChange={handleClientModeChange}
                            />

                            <OrderProductSection
                                form={form}
                                apps={apps}
                                plans={availablePlans}
                                selectedPlan={selectedPlan}
                                onAppChange={handleAppChange}
                                onPlanChange={handlePlanChange}
                            />
                        </div>

                        <OrderPaymentSection
                            form={form}
                            currency={currency}
                            paymentMethods={paymentMethods}
                            disabled={!selectedPlan}
                        />

                        <OrderConfirmationSection
                            form={form}
                            selectedPlan={selectedPlan}
                            currency={currency}
                        />
                    </fieldset>

                    {(errors.idempotency_key || errors.client_mode) && (
                        <div
                            role="alert"
                            className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
                        >
                            {errors.idempotency_key || errors.client_mode}
                        </div>
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-6">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={processing}
                            asChild={!processing}
                        >
                            {processing ? (
                                <span>Cancelar</span>
                            ) : (
                                <Link href={index().url}>Cancelar</Link>
                            )}
                        </Button>

                        <Button
                            type="submit"
                            disabled={
                                processing ||
                                !data.payment_confirmed ||
                                !selectedPlan
                            }
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Registrando venta...
                                </>
                            ) : (
                                <>
                                    <Save className="size-4" />
                                    Registrar venta
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

OrderCreate.layout = {
    breadcrumbs: [
        { title: "Panel Central", href: dashboard().url },
        { title: "Órdenes", href: index().url },
        { title: "Registrar venta", href: "#" },
    ],
};
