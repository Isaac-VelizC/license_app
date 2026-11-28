import type { OrderCreateForm, OrderDetailEntity, PaymentMethod } from "@/types";
import type { InertiaFormProps } from "@inertiajs/react";

export interface PaymentMethodOption {
    value: PaymentMethod;
    label: string;
}

export interface OrderFormSectionProps {
    form: InertiaFormProps<OrderCreateForm>;
}
 export interface OrderCreateClient {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    company_name: string | null;
}

export interface OrderCreatePlan {
    id: number;
    name: string;
    price_cents: number;
    currency: string;
    duration_days: number | null;
    max_devices: number;
    is_trial: boolean;
    is_active: boolean;
    product_version_id: number | null;

    product_version?: {
        id: number;
        version: string;
    } | null;
}

export interface OrderCreateApp {
    id: number;
    name: string;
    plans: OrderCreatePlan[];
}

export interface OrderCreateProps {
    apps: OrderCreateApp[];
    clients: OrderCreateClient[];
    paymentMethods: PaymentMethodOption[];
}

export type OrderDetailSectionProps = {
    order: OrderDetailEntity;
};