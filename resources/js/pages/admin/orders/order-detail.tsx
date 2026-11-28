import { Head, Link } from "@inertiajs/react";
import { ArrowLeft, ExternalLink } from "lucide-react";

import Heading from "@/components/heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { dashboard } from "@/routes/admin";
import { index } from "@/routes/admin/order";
import * as licenses from "@/routes/admin/licenses";

import type { OrderDetailEntity } from "@/types";

import OrderSummarySection from "./components/detail/order-summary-section";
import OrderClientSection from "./components/detail/order-client-section";
import OrderLicenseSection from "./components/detail/order-license-section";
import OrderPaymentSection from "./components/detail/order-payment-section";
import OrderInformationSection from "./components/detail/order-information-section";
import OrderReceiptSection from "./components/detail/order-receipt-section";
import OrderCancellationSection from "./components/detail/order-cancellation-section";

type OrderDetailProps = {
    order: OrderDetailEntity;
};

export default function OrderDetail({
    order,
}: OrderDetailProps) {
    return (
        <>
            <Head title={`Orden ${order.order_number}`} />

            <div className="flex h-full min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">

                {/* Navegación */}
                <div>
                    <Button
                        asChild
                        variant="ghost"
                        size="sm"
                    >
                        <Link href={index().url}>
                            <ArrowLeft className="size-4" />
                            Volver a órdenes
                        </Link>
                    </Button>
                </div>

                {/* Encabezado */}
                <Heading
                    title={`Orden ${order.order_number}`}
                    description="Información comercial y gestión de la orden."
                    actions={
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge
                                variant="soft"
                                color={order.status_color}
                            >
                                {order.status_label}
                            </Badge>

                            {order.license && (
                                <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                >
                                    <Link
                                        href={
                                            licenses.show(
                                                order.license.id,
                                            ).url
                                        }
                                    >
                                        <ExternalLink className="size-4" />
                                        Ver licencia
                                    </Link>
                                </Button>
                            )}
                        </div>
                    }
                />

                {/* Resumen comercial */}
                <OrderSummarySection order={order} />

                {/* Contenido principal */}
                <div className="grid min-w-0 items-start gap-6 xl:grid-cols-3">

                    {/* Columna principal */}
                    <div className="min-w-0 space-y-6 xl:col-span-2">
                        <OrderClientSection order={order} />

                        {order.license && (
                            <OrderLicenseSection order={order} />
                        )}

                        {order.notes && (
                            <section className="space-y-3 rounded-xl border bg-card p-5 shadow-sm">
                                <h2 className="text-sm font-semibold">
                                    Observaciones
                                </h2>

                                <p className="wrap-break-word whitespace-pre-wrap text-sm text-muted-foreground">
                                    {order.notes}
                                </p>
                            </section>
                        )}
                    </div>

                    {/* Columna administrativa */}
                    <aside className="min-w-0 space-y-6">
                        <OrderPaymentSection order={order} />

                        <OrderReceiptSection order={order} />

                        <OrderInformationSection order={order} />

                        <OrderCancellationSection order={order} />
                    </aside>
                </div>
            </div>
        </>
    );
}

OrderDetail.layout = {
    breadcrumbs: [
        {
            title: "Panel Central",
            href: dashboard().url,
        },
        {
            title: "Órdenes",
            href: index().url,
        },
        {
            title: "Detalles de la orden",
            href: "#",
        },
    ],
};