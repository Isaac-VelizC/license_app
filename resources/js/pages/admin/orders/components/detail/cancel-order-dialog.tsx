import { Loader2Icon, TriangleAlert, XIcon } from "lucide-react";
import { SyntheticEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog"
import { useForm } from "@inertiajs/react";
import { cancel } from "@/routes/admin/order";
import type { OrderDetailEntity } from "@/types";
import { Button, Label, Textarea } from "@/components/ui";
import InputError from "@/components/input-error";

type Props = {
    order: OrderDetailEntity;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export default function CancelOrderDialog({
    order,
    open,
    onOpenChange,
}: Props) {
    const form = useForm({
        cancelled_reason: "",
    });

    const handleOpenChange = (nextOpen: boolean) => {
        if (form.processing) {
            return;
        }

        if (!nextOpen) {
            form.reset();
            form.clearErrors();
        }

        onOpenChange(nextOpen);
    };

    const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (
            form.processing ||
            !order.can_cancel ||
            form.data.cancelled_reason.trim().length < 5
        ) {
            return;
        }

        form.post(cancel(order.id).url, {
            preserveScroll: true,

            onSuccess: () => {
                form.reset();
                form.clearErrors();
                onOpenChange(false);
            },
        });
    };

    return (
        <Dialog.Root open={open} onOpenChange={handleOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />

                <Dialog.Content
                    className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border bg-background p-6 shadow-xl outline-none"
                    onEscapeKeyDown={(event) => {
                        if (form.processing) {
                            event.preventDefault();
                        }
                    }}
                    onPointerDownOutside={(event) => {
                        if (form.processing) {
                            event.preventDefault();
                        }
                    }}
                >
                    <div className="flex items-start gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-destructive/10">
                            <TriangleAlert className="size-5 text-destructive" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <Dialog.Title className="text-lg font-semibold">
                                Cancelar orden
                            </Dialog.Title>

                            <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                                Esta acción no se puede deshacer.
                            </Dialog.Description>
                        </div>

                        <Dialog.Close asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                disabled={form.processing}
                                aria-label="Cerrar"
                            >
                                <XIcon className="size-4" />
                            </Button>
                        </Dialog.Close>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                        <div className="space-y-3 rounded-lg border bg-muted/30 p-4 text-sm">
                            <div className="flex justify-between gap-3">
                                <span className="text-muted-foreground">
                                    Orden
                                </span>

                                <span className="font-medium">
                                    {order.order_number}
                                </span>
                            </div>

                            <div className="flex justify-between gap-3">
                                <span className="text-muted-foreground">
                                    Importe
                                </span>

                                <span className="font-medium">
                                    {order.amount}
                                </span>
                            </div>

                            <div className="flex justify-between gap-3">
                                <span className="text-muted-foreground">
                                    Cliente
                                </span>

                                <span className="text-right font-medium">
                                    {order.client.name}
                                </span>
                            </div>
                        </div>

                        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-xs leading-relaxed text-muted-foreground">
                            La orden quedará cancelada y su licencia asociada
                            será revocada, si existe. Esta operación no realiza
                            ningún reembolso automáticamente.
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="cancelled_reason">
                                Motivo de cancelación *
                            </Label>

                            <Textarea
                                id="cancelled_reason"
                                value={form.data.cancelled_reason}
                                onChange={(event) => {
                                    form.setData(
                                        "cancelled_reason",
                                        event.target.value,
                                    );

                                    form.clearErrors();
                                }}
                                placeholder="Describe el motivo de la cancelación..."
                                rows={4}
                                minLength={5}
                                maxLength={1000}
                                required
                                disabled={form.processing}
                            />

                            <div className="flex justify-between gap-3 text-xs text-muted-foreground">
                                <span>Mínimo 5 caracteres</span>

                                <span>
                                    {form.data.cancelled_reason.length}
                                    /1000
                                </span>
                            </div>

                            <InputError
                                message={form.errors.cancelled_reason}
                            />
                        </div>

                        {Object.entries(form.errors)
                            .filter(([field]) => field !== "cancelled_reason")
                            .map(([field, message]) => (
                                <InputError key={field} message={message} />
                            ))}

                        <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={form.processing}
                                onClick={() => handleOpenChange(false)}
                            >
                                Volver
                            </Button>

                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={
                                    form.processing ||
                                    !order.can_cancel ||
                                    form.data.cancelled_reason.trim().length < 5
                                }
                            >
                                {form.processing && (
                                    <Loader2Icon className="size-4 animate-spin" />
                                )}

                                {form.processing
                                    ? "Cancelando..."
                                    : "Confirmar cancelación"}
                            </Button>
                        </div>
                    </form>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
