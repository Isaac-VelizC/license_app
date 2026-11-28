import { Building2, MailIcon, PhoneIcon, UserRound } from "lucide-react";
import type { OrderDetailSectionProps } from "../../types/order.type";
import OrderDetailSection, { InfoItem } from "./order-detail-section";

export default function OrderClientSection({ order }: OrderDetailSectionProps) {
    const { client } = order;

    return (
        <OrderDetailSection
            title="Información del cliente"
            description="Datos del titular de la orden."
            icon={UserRound}
        >
            <div className="grid gap-6 sm:grid-cols-2">
                <InfoItem label="Nombre completo o razón social">
                    <div className="flex items-center gap-2">
                        <UserRound className="size-4 shrink-0 text-muted-foreground" />

                        {client.name}
                    </div>
                </InfoItem>

                <InfoItem label="Empresa o negocio">
                    <div className="flex items-center gap-2">
                        <Building2 className="size-4 shrink-0 text-muted-foreground" />

                        {client.company_name || "No registrado"}
                    </div>
                </InfoItem>

                <InfoItem label="Correo electrónico">
                    <div className="flex items-center gap-2">
                        <MailIcon className="size-4 shrink-0 text-muted-foreground" />

                        {client.email ? (
                            <a
                                href={`mailto:${client.email}`}
                                className="break-all text-primary hover:underline"
                            >
                                {client.email}
                            </a>
                        ) : (
                            <span className="text-muted-foreground">
                                No registrado
                            </span>
                        )}
                    </div>
                </InfoItem>
                <InfoItem label="Teléfono">
                    <div className="flex items-center gap-2">
                        <PhoneIcon className="size-4 shrink-0 text-muted-foreground" />

                        {client.phone ? (
                            <a
                                href={`tel:${client.phone}`}
                                className="text-primary hover:underline"
                            >
                                {client.phone}
                            </a>
                        ) : (
                            <span className="text-muted-foreground">
                                No registrado
                            </span>
                        )}
                    </div>
                </InfoItem>
            </div>
        </OrderDetailSection>
    );
}
