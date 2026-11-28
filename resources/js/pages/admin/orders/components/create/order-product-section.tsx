import InputError from "@/components/input-error";
import { Label, Separator } from "@/components/ui";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import type {
    OrderCreateApp,
    OrderCreatePlan,
    OrderFormSectionProps,
} from "../../types/order.type";
import { Selectable } from "@/components/selectable";

interface Props extends OrderFormSectionProps {
    apps: OrderCreateApp[];
    plans: OrderCreatePlan[];
    selectedPlan?: OrderCreatePlan;
    onAppChange: (appId: string) => void;
    onPlanChange: (planId: string) => void;
}

export default function OrderProductSection({
    form,
    apps,
    plans,
    selectedPlan,
    onAppChange,
    onPlanChange,
}: Props) {
    const { data, errors, processing } = form;

    const availableApps = apps.filter((app) =>
        app.plans?.some(
            (plan) =>
                plan.is_active &&
                !plan.is_trial &&
                plan.product_version_id !== null,
        ),
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Producto y licencia</CardTitle>

                <CardDescription>
                    Selecciona la aplicación y el plan comercial.
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Aplicación */}
                <div className="space-y-2">
                    <Label htmlFor="app_id" required>
                        Aplicación
                    </Label>

                    <Selectable
                        value={data.app_id}
                        onValueChange={onAppChange}
                        disabled={processing}
                        placeholder="Seleccionar aplicación"
                        showAll={false}
                        options={availableApps.map((app) => ({
                            value: app.id,
                            label: app.name,
                        }))}
                    />

                    <InputError message={errors.app_id} />

                    {availableApps.length === 0 && (
                        <p className="text-xs text-muted-foreground">
                            No existen aplicaciones con planes comerciales
                            disponibles.
                        </p>
                    )}
                </div>

                {/* Plan comercial */}
                <div className="space-y-2">
                    <Label htmlFor="plan_id" required>
                        Plan comercial
                    </Label>

                    <Selectable
                        value={data.plan_id}
                        onValueChange={onPlanChange}
                        disabled={
                            processing || !data.app_id || plans.length === 0
                        }
                        placeholder="Seleccionar plan comercial"
                        showAll={false}
                        options={plans.map((plan) => ({
                            value: plan.id,
                            label: plan.name,
                        }))}
                    />

                    <InputError message={errors.plan_id} />
                </div>

                {/* Información del plan */}
                {selectedPlan && (
                    <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
                        <h4 className="text-sm font-medium">
                            Detalles del plan
                        </h4>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-muted-foreground">
                                    Versión incluida
                                </p>
                                <p className="font-medium">
                                    {selectedPlan.product_version
                                        ?.version ?? "—"}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Duración
                                </p>
                                <p className="font-medium">
                                    {selectedPlan.duration_days === null
                                        ? "Perpetua"
                                        : `${selectedPlan.duration_days} días`}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Dispositivos permitidos
                                </p>
                                <p className="font-medium">
                                    {selectedPlan.max_devices}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">Moneda</p>
                                <p className="font-medium">
                                    {selectedPlan.currency}
                                </p>
                            </div>
                        </div>

                        <Separator />

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Precio comercial
                            </p>

                            <p className="mt-1 text-2xl font-semibold tabular-nums">
                                {(selectedPlan.price_cents / 100).toFixed(2)}{" "}
                                {selectedPlan.currency}
                            </p>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
