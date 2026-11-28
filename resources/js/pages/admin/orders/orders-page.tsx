import { Head, Link, router } from "@inertiajs/react";
import { FilterX, PlusIcon } from "lucide-react";
import Heading from "@/components/heading";
import { Button } from "@/components/ui";
import { dashboard } from "@/routes/admin";
import { index, create } from "@/routes/admin/order";
import type { PaginatedData } from "@/types";
import type {
    OrderEntity,
    SelectedOptions,
} from "@/types/admin/order.contract";
import OrdersTable from "./components/order-table";
import { useMemo } from "react";
import { Selectable } from "@/components/selectable";

export interface OrderFilters {
    source: string | null;
    status: string | null;
    app_id: string | null;
    payment_method: string | null;
}

type OrderProps = {
    orders: PaginatedData<OrderEntity>;
    filters: OrderFilters;
    statuses: SelectedOptions[];
    sources: SelectedOptions[];
    paymentMethods: SelectedOptions[];
    apps: { id: string; name: string }[];
};
export default function OrdersPage({
    orders,
    filters,
    statuses,
    sources,
    paymentMethods,
    apps,
}: OrderProps) {
    const sourcesOptions = useMemo(
        () => sources.map((s) => ({ label: s.label, value: s.value })),
        [sources],
    );

    const statusesOptions = useMemo(
        () => statuses.map((s) => ({ label: s.label, value: s.value })),
        [statuses],
    );

    const paymentMethodsOptions = useMemo(
        () => paymentMethods.map((s) => ({ label: s.label, value: s.value })),
        [paymentMethods],
    );

    const appsOptions = apps.map((app) => ({
        value: String(app.id),
        label: app.name,
    }));

    const applyFilters = (field: keyof OrderFilters, value: string) => {
        const next = {
            ...filters,
            [field]: value === "all" ? "" : value,
        };

        router.get(
            index().url,
            Object.fromEntries(
                Object.entries(next).filter(([, value]) => value != ""),
            ),
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const clearFilters = () => {
        router.get(
            index().url,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const hasFilters = Object.values(filters).some(Boolean);

    return (
        <>
            <Head title="Órdenes" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto p-6">
                <Heading
                    title="Getión de Órdenes"
                    description="Revisa los pedidos de licencias y confirma los pagos recibidos."
                    actions={
                        <Link href={create().url}>
                            <Button>
                                <PlusIcon className="size-4" />
                                Crear Orden
                            </Button>
                        </Link>
                    }
                />

                <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
                        <Selectable
                            value={filters.source || "all"}
                            onValueChange={(value) =>
                                applyFilters("source", value)
                            }
                            placeholder="Origen"
                            labelAll="Todos los orígenes"
                            options={sourcesOptions}
                        />

                        <Selectable
                            value={filters.status || "all"}
                            onValueChange={(value) =>
                                applyFilters("status", value)
                            }
                            placeholder="Estado"
                            labelAll="Todos los estados"
                            options={statusesOptions}
                        />

                        <Selectable
                            value={filters.app_id || "all"}
                            onValueChange={(value) =>
                                applyFilters("app_id", value)
                            }
                            placeholder="Aplicación"
                            labelAll="Todas las aplicaciones"
                            options={appsOptions}
                        />

                        <Selectable
                            value={filters.payment_method || "all"}
                            onValueChange={(value) =>
                                applyFilters("payment_method", value)
                            }
                            placeholder="Método de pago"
                            labelAll="Todos los métodos de pago"
                            options={paymentMethodsOptions}
                        />
                    </div>

                    {hasFilters && (
                        <div className="flex justify-end">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={clearFilters}
                            >
                                <FilterX className="size-4" />
                                Limpiar filtros
                            </Button>
                        </div>
                    )}
                </div>
                <OrdersTable
                    orders={orders.data}
                    onClearFilter={clearFilters}
                />
            </div>
        </>
    );
}

OrdersPage.layout = {
    breadcrumbs: [
        { title: "Panel Central", href: dashboard().url },
        { title: "Órdenes", href: index().url },
    ],
};
