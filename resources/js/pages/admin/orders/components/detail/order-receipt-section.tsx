import { formatDateTime } from "@/lib/utils";
import type { OrderDetailSectionProps } from "../../types/order.type";
import OrderDetailSection, { InfoItem } from "./order-detail-section";
import { Button } from "@/components/ui";
import { DownloadIcon, FileText, ReceiptText } from "lucide-react";

export default function OrderReceiptSection({
    order,
}: OrderDetailSectionProps) {
    const receipt = order.receipt;

    return (
        <OrderDetailSection
            title="Comprobante comercial"
            description="Documento de respaldo de la adquisición."
            icon={ReceiptText}
        >
            {receipt ? (
                <>
                    <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background">
                            <FileText className="size-5 text-muted-foreground" />
                        </div>

                        <div className="min-w-0">
                            <p className="wrap-break-word text-sm font-medium">
                                {receipt.receipt_number}
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                                Documento PDF
                            </p>
                        </div>
                    </div>

                    <InfoItem label="Fecha de emisión">
                        {formatDateTime(receipt.issued_at)}
                    </InfoItem>

                    <InfoItem label="Estado del comprobante">
                        {receipt.status === "issued" ? "Emitido" : "Anulado"}
                    </InfoItem>

                    {receipt.voided_at && (
                        <InfoItem label="Fecha de anulación">
                            {formatDateTime(receipt.voided_at)}
                        </InfoItem>
                    )}

                    {receipt.download_url && (
                        <Button asChild variant="outline" className="w-full">
                            <a href={receipt.download_url}>
                                <DownloadIcon className="size-4" />

                                {receipt.status === "voided"
                                    ? "Descargar comprobante anulado"
                                    : "Descargar comprobante"}
                            </a>
                        </Button>
                    )}
                </>
            ) : (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-5 text-center">
                    <FileText className="size-8 text-muted-foreground/50" />

                    <p className="text-sm font-medium">
                        Sin comprobante emitido
                    </p>

                    <p className="text-xs text-muted-foreground">
                        {order.status === "paid"
                            ? "Todavía no se ha emitido el comprobante comercial de esta venta."
                            : "Esta orden no dispone de un comprobante comercial."}
                    </p>
                </div>
            )}

            {receipt?.voided_reason && (
                <InfoItem label="Motivo de anulación">
                    <p className="whitespace-pre-wrap">
                        {receipt.voided_reason}
                    </p>
                </InfoItem>
            )}

            <p className="text-xs leading-relaxed text-muted-foreground">
                Documento comercial de respaldo. No sustituye una factura
                fiscal.
            </p>
        </OrderDetailSection>
    );
}
