<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'           => $this->id,
            'order_number' => $this->order_number,

            // ORIGEN
            'source'       => $this->source->value,
            'source_label' => $this->source->label(),

            // ESTADO
            'status'       => $this->status->value,
            'status_label' => $this->status->label(),
            'status_color' => $this->status->color(),

            // INFORMACIÓN COMERCIAL
            'amount'       => $this->formatted_amount,
            'amount_cents' => $this->amount_cents,
            'currency'     => $this->currency,

            // PAGO
            'payment_method'       => $this->payment_method?->value,
            'payment_method_label' => $this->payment_method?->label(),
            'payment_reference'    => $this->payment_reference,

            // INFORMACIÓN ADICIONAL
            'notes' => $this->notes,

            // FECHAS
            'paid_at'    => $this->paid_at?->toISOString(),
            'created_at' => $this->created_at->toISOString(),
            'expires_at' => $this->expires_at?->toISOString(),

            // CANCELACIÓN
            'cancelled_at'     => $this->cancelled_at?->toISOString(),
            'cancelled_reason' => $this->cancelled_reason,

            // CLIENTE
            'client' => $this->whenLoaded('client', function () {
                return [
                    'id'           => $this->client->id,
                    'name'         => $this->client->name,
                    'email'        => $this->client->email,
                    'phone'        => $this->client->phone,
                    'company_name' => $this->client->company_name,
                ];
            }),

            'app' => $this->whenLoaded('productVersion', function () {
                return [
                    'id'   => $this->productVersion->app->id,
                    'name' => $this->productVersion->app->name,
                ];
            }),

            // PLAN
            'plan' => $this->whenLoaded('plan', function () {
                return [
                    'id'          => $this->plan->id,
                    'name'        => $this->plan->name,
                    'max_devices' => $this->plan->max_devices,
                    'is_lifetime' => $this->plan->isLifetime(),
                ];
            }),

            // VERSIÓN ADQUIRIDA
            'product_version' => $this->whenLoaded(
                'productVersion',
                function () {
                    return [
                        'id' => $this->productVersion->id,
                        'version' => $this->productVersion->version,
                    ];
                }
            ),

            // LICENCIA
            'license' => $this->whenLoaded('license', function () {
                return [
                    'id'          => $this->license->id,
                    'license_key' => $this->license->license_key,

                    'status'       => $this->license->status->value,
                    'status_label' => $this->license->status->label(),

                    'max_devices' => $this->license->max_devices,

                    'is_lifetime' => $this->license->expires_at === null,

                    'starts_at' => $this->license->starts_at->toISOString(),

                    'expires_at' => $this->license->expires_at?->toISOString(),

                    'revoked_at' => $this->license->revoked_at?->toISOString(),

                    'revoked_reason' => $this->license->revoked_reason,

                    'has_activations' => (bool) $this->license->activations_exists,
                ];
            }),

            // VERIFICADO POR
            'verified_by' => $this->whenLoaded('verifiedBy', function () {
                return [
                    'id'   => $this->verifiedBy->id,
                    'name' => $this->verifiedBy->name,
                ];
            }),

            // CANCELADO POR
            'cancelled_by' => $this->whenLoaded('cancelledBy', function () {
                return [
                    'id'   => $this->cancelledBy->id,
                    'name' => $this->cancelledBy->name,
                ];
            }),

            // ACCIONES DISPONIBLES
            'can_cancel' => $this->canCancelOrder($request),
            'can_mark_as_paid' => $this->isPending(),

            // COMPROBANTE COMERCIAL
            'receipt' => $this->whenLoaded(
                'receipt',
                fn() => new ReceiptResource($this->receipt)
            ),
        ];
    }

    private function canCancelOrder(Request $request): bool
    {
        /*if (!$request->user()?->can('cancel', $this->resource)) {
            return false;
        }*/

        if (!$this->resource->canBeCancelled()) {
            return false;
        }

        if (!$this->license_id) {
            return true;
        }

        if (!$this->resource->relationLoaded('license')) {
            return false;
        }

        if (!$this->license) {
            return false;
        }

        return $this->license->activations_exists === false;
    }
}
