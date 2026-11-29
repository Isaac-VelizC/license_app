import { BadgeColor } from "@/components/ui/badge";

export type OrderStatus = "pending" | "paid" | "expired" | "refunded" | "cancelled";
export type OrderClientMode = "existing" | "new";
export type OrderSource = "web" | "manual";
export type PaymentMethod = "qr" | "bank_transfer" | "cash" | "card" | "other";
export type ReceiptStatus = "issued" | "voided";

export type ISODateString = string;

export type OrderReceiptSummary = {
    id: number;
    receipt_number: string;
    
    status: ReceiptStatus;
    status_label: string;
    status_color: BadgeColor;

    amount: string;
    amount_cents: number;
    currency: string;

    issued_at: ISODateString;

    voided_at: ISODateString | null;
    voided_reason: string | null;

    download_url: string | null;
};

export type ClientOrderSummary = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    company_name: string | null;
};

export type PlanOrderSummary = {
    id: number;
    name: string;
    max_devices: number;
    is_lifetime: boolean;
};

export type ProductVersionOrderSummary = {
    id: number;
    version: string
}

export type AppOrderSummary = {
    id: number;
    name: string;
};

export type LicenseOrderDetail = {
    id: number;
    license_key: string;

    status: string;
    status_label: string;

    max_devices: number;
    is_lifetime: boolean;

    starts_at: ISODateString;
    expires_at: ISODateString | null;

    revoked_at: ISODateString | null;
    revoked_reason: string | null;

    has_activations: boolean;
};

export type OrderUserSummary = {
    id: number;
    name: string;
}

export type SelectedOptions = {
    value: string;
    label: string;
    color: string;
};

export type OrderEntity = {
    id: number;
    order_number: string;

    source: OrderSource;
    source_label: string;

    status: OrderStatus;
    status_label: string;
    status_color: BadgeColor;

    amount: string;

    payment_method: PaymentMethod | null;
    payment_method_label: string | null;

    client: ClientOrderSummary;
    plan: PlanOrderSummary;

    created_at: ISODateString;
    paid_at: ISODateString;
    cancelled_at: ISODateString | null;
};

export type OrderDetailEntity = {
    id: number;
    order_number: string;

    source: OrderSource;
    source_label: string;

    status: OrderStatus;
    status_label: string;
    status_color: BadgeColor;

    amount: string;
    amount_cents: number;
    currency: string;

    payment_method: PaymentMethod | null;
    payment_method_label: string | null;
    payment_reference: string | null;

    notes: string | null;

    created_at: ISODateString;
    paid_at: ISODateString | null;
    expires_at: ISODateString | null;

    cancelled_at: ISODateString | null;
    cancelled_reason: string | null;

    client: ClientOrderSummary;
    plan: PlanOrderSummary;
    app: AppOrderSummary;
    product_version: ProductVersionOrderSummary;
    license: LicenseOrderDetail | null;

    verified_by: OrderUserSummary | null;
    cancelled_by: OrderUserSummary | null;

    can_cancel: boolean;
    can_mark_as_paid: boolean;

    receipt: OrderReceiptSummary | null;
};

export interface OrderCreateForm {
    app_id: string;
    plan_id: string;

    // Cliente
    client_mode: OrderClientMode;
    client_id: string;
    client_name: string;
    client_email: string;
    client_phone: string;
    client_company_name: string;

    // Pago
    amount_cents: number;
    payment_method: PaymentMethod | "";
    payment_reference: string;
    paid_at: string;
    payment_confirmed: boolean;

    // Información adicional
    notes: string;

    // Prevención de duplicados
    idempotency_key: string;
}
