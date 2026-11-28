import InputError from "@/components/input-error";

import { Button, Input, Label } from "@/components/ui";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import type { OrderClientMode } from "@/types";
import ClientSelector from "./client-selector";
import { PhoneInput } from "@/components/ui/phone-input";
import type {
    OrderCreateClient,
    OrderFormSectionProps,
} from "../../types/order.type";

interface Props extends OrderFormSectionProps {
    clients: OrderCreateClient[];
    onModeChange: (mode: OrderClientMode) => void;
}

export default function OrderClientSection({
    form,
    clients,
    onModeChange,
}: Props) {
    const { data, setData, errors, processing } = form;

    const selectedClient = clients.find(
        (client) => String(client.id) === data.client_id,
    );

    const handleClientSelect = (clientId: string) => {
        setData((previous) => ({
            ...previous,
            client_id: clientId,
            payment_confirmed: false,
        }));

        form.clearErrors("client_id", "payment_confirmed");
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Información del cliente</CardTitle>

                <CardDescription>
                    Selecciona un cliente existente o registra uno nuevo.
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Tipo de cliente */}
                <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
                    <Button
                        type="button"
                        variant={
                            data.client_mode === "existing"
                                ? "outline"
                                : "ghost"
                        }
                        disabled={processing}
                        onClick={() => {
                            onModeChange("existing");
                        }}
                    >
                        Cliente existente
                    </Button>

                    <Button
                        type="button"
                        variant={
                            data.client_mode === "new" ? "outline" : "ghost"
                        }
                        disabled={processing}
                        onClick={() => {
                            onModeChange("new");
                        }}
                    >
                        Nuevo cliente
                    </Button>
                </div>

                {data.client_mode === "existing" ? (
                    <div className="space-y-2">
                        <Label htmlFor="client_id" required>
                            Cliente
                        </Label>

                        <ClientSelector
                            clients={clients}
                            value={data.client_id}
                            onChange={handleClientSelect}
                            disabled={processing}
                            invalid={Boolean(errors.client_id)}
                        />

                        <InputError message={errors.client_id} />

                        {selectedClient && (
                            <div className="space-y-2 rounded-lg border bg-muted/30 p-3 text-sm">
                                <p className="font-medium">
                                    {selectedClient.name}
                                </p>

                                <div className="space-y-1 text-muted-foreground">
                                    <p>Correo: {selectedClient.email || "—"}</p>

                                    <p>
                                        Teléfono: {selectedClient.phone || "—"}
                                    </p>

                                    <p>
                                        Negocio:{" "}
                                        {selectedClient.company_name || "—"}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="client_name" required>
                                Nombre completo o razón social
                            </Label>

                            <Input
                                id="client_name"
                                value={data.client_name}
                                placeholder="Nombre del cliente"
                                maxLength={255}
                                onChange={(event) =>
                                    setData("client_name", event.target.value)
                                }
                                required
                            />

                            <InputError message={errors.client_name} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="client_company_name">
                                Nombre del negocio
                            </Label>

                            <Input
                                id="client_company_name"
                                value={data.client_company_name}
                                placeholder="Nombre comercial (opcional)"
                                maxLength={255}
                                onChange={(event) =>
                                    setData(
                                        "client_company_name",
                                        event.target.value,
                                    )
                                }
                            />

                            <InputError message={errors.client_company_name} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="client_email">
                                    Correo electrónico
                                </Label>

                                <Input
                                    id="client_email"
                                    type="email"
                                    value={data.client_email}
                                    placeholder="cliente@correo.com"
                                    maxLength={255}
                                    onChange={(event) =>
                                        setData(
                                            "client_email",
                                            event.target.value,
                                        )
                                    }
                                />

                                <InputError message={errors.client_email} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="client_phone">Teléfono</Label>

                                <PhoneInput
                                    id="client_phone"
                                    value={data.client_phone}
                                    placeholder="+591..."
                                    onChange={(event) =>
                                        setData("client_phone", event)
                                    }
                                />

                                <InputError message={errors.client_phone} />
                            </div>
                        </div>

                        <p className="text-xs text-muted-foreground">
                            Debes proporcionar al menos un correo electrónico o
                            número de teléfono.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
