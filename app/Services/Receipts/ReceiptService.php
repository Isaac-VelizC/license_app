<?php

namespace App\Services\Receipts;

use App\Enum\ReceiptStatusType;
use App\Models\{User, Order, Receipt};
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class ReceiptService
{
    public function __construct(
        private readonly ReceiptNumberGenerator $numberGenerator
    ) {}

    public function issue(
        Order $order,
        ?User $admin = null
    ): Receipt {
        return DB::transaction(function () use ($order, $admin) {

            $order = Order::query()
                ->lockForUpdate()
                ->findOrFail($order->id);

            $this->ensureCanIssue($order);

            // Evitar comprobantes duplicados.
            $existingReceipt = $order->receipt()->first();

            if ($existingReceipt) {
                return $existingReceipt;
            }

            $order->load([
                'client',
                'plan',
                'productVersion.app',
                'license',
            ]);

            $issuedAt = now();

            $snapshot = $this->buildSnapshot($order);

            return Receipt::create([
                'order_id' => $order->id,

                'receipt_number' => $this->numberGenerator->generate($issuedAt),

                'status' => ReceiptStatusType::ISSUED,

                'amount_cents' => $order->amount_cents,

                'currency' => $order->currency,

                'snapshot' => $snapshot,

                'issued_by' => $admin?->id,

                'issued_at' => $issuedAt,
            ]);
        }, 3);
    }

    public function void(
        Order $order,
        User $admin,
        string $reason
    ): ?Receipt {
        return DB::transaction(function () use (
            $order,
            $admin,
            $reason
        ) {
            $order = Order::query()
                ->lockForUpdate()
                ->findOrFail($order->id);

            if (!$order->isCancelled() && !$order->isRefunded()) {
                throw ValidationException::withMessages([
                    'receipt' => __(
                        'La orden debe estar cancelada o reembolsada.'
                    ),
                ]);
            }

            $receipt = $order->receipt()
                ->lockForUpdate()
                ->first();

            // La orden podría no tener comprobante.
            if (!$receipt) {
                return null;
            }

            // Evitar una segunda anulación.
            if ($receipt->isVoided()) {
                return $receipt;
            }

            $reason = trim($reason);

            if (mb_strlen($reason) < 5 || mb_strlen($reason) > 1000) {
                throw ValidationException::withMessages([
                    'receipt' => __(
                        'El motivo de anulación debe tener entre 5 y 1000 caracteres.'
                    ),
                ]);
            }

            $receipt->update([
                'status' => ReceiptStatusType::VOIDED,

                'voided_by' => $admin->id,

                'voided_at' => now(),

                'voided_reason' => $reason,
            ]);

            return $receipt->refresh();
        }, 3);
    }

    private function ensureCanIssue(Order $order): void
    {
        if (!$order->isPaid()) {
            throw ValidationException::withMessages([
                'order' => __(
                    'Solo se pueden emitir comprobantes de órdenes pagadas.'
                ),
            ]);
        }

        if (!$order->paid_at) {
            throw ValidationException::withMessages([
                'order' => __(
                    'La orden no tiene una fecha de pago registrada.'
                ),
            ]);
        }

        if (!$order->license_id) {
            throw ValidationException::withMessages([
                'order' => __(
                    'La orden no tiene una licencia asociada.'
                ),
            ]);
        }
    }

    private function buildSnapshot(Order $order): array
    {
        $client = $order->client;
        $plan = $order->plan;
        $version = $order->productVersion;
        $license = $order->license;

        if (
            !$client ||
            !$plan ||
            !$version ||
            !$version->app ||
            !$license
        ) {
            throw ValidationException::withMessages([
                'order' => __(
                    'La orden no dispone de toda la información necesaria para emitir el comprobante.'
                ),
            ]);
        }

        return [
            'schema_version' => 1,

            // EMISOR
            'issuer' => [
                'name' => config('receipts.issuer.name'),

                'legal_name' => config('receipts.issuer.legal_name'),

                'email' => config('receipts.issuer.email'),

                'phone' => config('receipts.issuer.phone'),

                'website' => config('receipts.issuer.website'),

                'address' => config('receipts.issuer.address'),
            ],

            // CLIENTE
            'client' => [
                'name' => $client->name,

                'company_name' => $client->company_name,

                'email' => $client->email,

                'phone' => $client->phone,
            ],

            // PRODUCTO ADQUIRIDO
            'product' => [
                'app_name' => $version->app->name,

                'version' => $version->version,

                'plan_name' => $plan->name,

                'is_lifetime' => $license->expires_at === null,

                'max_devices' => $license->max_devices,

                'starts_at' => $license->starts_at->toISOString(),

                'expires_at' => $license->expires_at?->toISOString(),
            ],

            // ORDEN
            'order' => [
                'order_number' => $order->order_number,

                'source' => $order->source->value,

                'source_label' => $order->source->label(),

                'created_at' => $order->created_at->toISOString(),
            ],

            // PAGO
            'payment' => [
                'method' => $order->payment_method?->value,

                'method_label' => $order->payment_method?->label(),

                'reference' => $order->payment_reference,

                'paid_at' => $order->paid_at->toISOString(),
            ],

            // CONFIGURACIÓN DEL DOCUMENTO
            'document' => [
                'title' => config('receipts.document.title'),

                'disclaimer' => config(
                    'receipts.document.disclaimer'
                ),

                'timezone' => config('receipts.timezone'),
            ],
        ];
    }
}