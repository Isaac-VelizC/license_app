import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronsUpDown, Search, Users } from "lucide-react";
import { useMemo, useState } from "react";

import { Button, Input } from "@/components/ui";
import { cn } from "@/lib/utils";
import { OrderCreateClient } from "../../types/order.type";

interface Props {
    clients: OrderCreateClient[];
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    invalid?: boolean;
    id?: string;
}

function normalize(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

export default function ClientSelector({
    clients,
    value,
    onChange,
    disabled = false,
    invalid = false,
    id = "client_id",
}: Props) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const selectedClient = clients.find(
        (client) => String(client.id) === value,
    );

    const filteredClients = useMemo(() => {
        const query = normalize(search);

        if (!query) {
            return clients;
        }

        return clients.filter((client) => {
            const searchable = normalize(
                [client.name, client.email, client.phone, client.company_name]
                    .filter(Boolean)
                    .join(" "),
            );

            return query
                .split(/\s+/)
                .every((term) => searchable.includes(term));
        });
    }, [clients, search]);

    const handleOpenChange = (nextOpen: boolean) => {
        setOpen(nextOpen);

        if (!nextOpen) {
            setSearch("");
        }
    };

    const handleSelect = (clientId: string) => {
        onChange(clientId);
        handleOpenChange(false);
    };

    return (
        <Popover.Root open={open} onOpenChange={handleOpenChange}>
            <Popover.Trigger asChild>
                <Button
                    id={id}
                    type="button"
                    variant="outline"
                    disabled={disabled}
                    aria-expanded={open}
                    aria-invalid={invalid}
                    className={cn(
                        "w-full justify-between font-normal",
                        !selectedClient && "text-muted-foreground",
                        invalid && "border-destructive",
                    )}
                >
                    <span className="truncate">
                        {selectedClient?.name ?? "Seleccionar cliente"}
                    </span>

                    <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
                </Button>
            </Popover.Trigger>

            <Popover.Portal>
                <Popover.Content
                    align="start"
                    sideOffset={6}
                    collisionPadding={16}
                    className={cn(
                        "z-50 overflow-hidden rounded-md border",
                        "bg-popover text-popover-foreground shadow-md",
                        "w-(--radix-popover-trigger-width)",
                        "outline-none",
                    )}
                >
                    {/* Buscador */}
                    <div className="border-b p-2">
                        <Input
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Buscar cliente..."
                            aria-label="Buscar cliente"
                            leftIcon={Search}
                        />
                    </div>

                    {/* Resultados */}
                    <div className="max-h-64 overflow-y-auto overscroll-contain p-1">
                        {filteredClients.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                                <Users className="size-8 text-muted-foreground/50" />

                                <p className="text-sm font-medium">
                                    No se encontraron clientes
                                </p>

                                <p className="text-xs text-muted-foreground">
                                    Intenta buscar por nombre, correo
                                    electrónico o teléfono.
                                </p>
                            </div>
                        ) : (
                            filteredClients.map((client) => {
                                const isSelected = value === String(client.id);

                                return (
                                    <button
                                        key={client.id}
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() =>
                                            handleSelect(String(client.id))
                                        }
                                        className={cn(
                                            "flex w-full items-center gap-3 rounded-sm px-3 py-2 text-left",
                                            "transition-colors hover:bg-accent hover:text-accent-foreground",
                                            "focus-visible:bg-accent focus-visible:outline-none",
                                            isSelected && "bg-accent/50",
                                        )}
                                    >
                                        <Check
                                            className={cn(
                                                "size-4 shrink-0",
                                                isSelected
                                                    ? "opacity-100"
                                                    : "opacity-0",
                                            )}
                                        />

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium">
                                                {client.name}
                                            </p>

                                            <p className="truncate text-xs text-muted-foreground">
                                                {client.email ||
                                                    client.phone ||
                                                    "Sin información de contacto"}
                                            </p>

                                            {client.company_name && (
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {client.company_name}
                                                </p>
                                            )}
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    {/* Pie del selector */}
                    <div className="border-t px-3 py-2 text-xs text-muted-foreground">
                        {filteredClients.length} de {clients.length} clientes
                    </div>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
}
