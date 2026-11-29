<?php

namespace App\Services;

use App\Enum\LicenseStatusType;
use App\Enum\OrderSourceType;
use App\Enum\OrderStatusType;
use App\Enum\PaymentMethodType;
use App\Helper\CacheHelper;
use App\Models\{Client, License, User, Order, Plan};
use App\Services\Receipts\ReceiptService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;

class ManualSaleService
{
    public function __construct(
        private readonly LicenseService $licenseService,
        private readonly ReceiptService $receiptService
    ) {}

    public function execute(array $data, User $admin): Order
    {
        return DB::transaction(function () use ($data, $admin) {

            $this->ensureNotProcessed($data['idempotency_key']);

            $plan = $this->resolvePlan($data);

            $client = $this->resolveClient($data);

            $order = $this->createOrder(
                $data,
                $client,
                $plan,
                $admin
            );

            $license = $this->licenseService->issue(
                client: $client,
                app: $plan->app,
                plan: $plan,
                orderId: $order->id
            );

            $order->update([
                'license_id' => $license->id,
            ]);

            $this->receiptService->issue(
                order: $order,
                admin: $admin
            );

            return $order->load([
                'client',
                'plan',
                'productVersion',
                'license',
                'verifiedBy',
                'receipt',
            ]);
        }, 3);
    }

    private function ensureNotProcessed(string $key): void
    {
        $exists = Order::query()->where('idempotency_key', $key)->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'idempotency_key' =>
                __('Esta solicitud de venta ya fue procesada.'),
            ]);
        }
    }

    private function resolvePlan(array $data): Plan
    {
        $plan = Plan::query()
            ->with(['app', 'productVersion'])
            ->whereKey($data['plan_id'])
            ->where('app_id', $data['app_id'])
            ->where('is_active', true)
            ->where('is_trial', false)
            ->whereNotNull('product_version_id')
            ->lockForUpdate()
            ->first();

        if (!$plan) {
            throw ValidationException::withMessages([
                'plan_id' =>
                __('El plan seleccionado no está disponible para la venta.'),
            ]);
        }

        return $plan;
    }

    private function resolveClient(array $data): Client
    {
        if ($data['client_mode'] === 'existing') {
            $client = Client::query()
                ->find($data['client_id']);

            if (!$client) {
                throw ValidationException::withMessages([
                    'client_id' =>
                    __('El cliente seleccionado ya no existe.'),
                ]);
            }

            return $client;
        }

        CacheHelper::clearClientsCache();

        return Client::create([
            'name' => $data['client_name'],
            'company_name' => $data['client_company_name'] ?? null,
            'email' => $data['client_email'] ?? null,
            'phone' => $data['client_phone'] ?? null,
        ]);
    }

    private function createOrder(
        array $data,
        Client $client,
        Plan $plan,
        User $admin
    ): Order {
        return Order::create([
            'order_number' => $this->generateOrderNumber(),
            'idempotency_key' => $data['idempotency_key'],

            'source' => OrderSourceType::MANUAL,
            'status' => OrderStatusType::PAID,

            'client_id' => $client->id,
            'plan_id' => $plan->id,
            'product_version_id' => $plan->product_version_id,
            'verified_by' => $admin->id,
            'license_id' => null,

            'amount_cents' => $data['amount_cents'],
            'currency' => $plan->currency,

            'payment_method' => PaymentMethodType::from(
                $data['payment_method']
            ),

            'payment_reference' => $data['payment_reference'] ?? null,

            'payment_proof_path' => null,
            'paid_at' => $data['paid_at'],
            'expires_at' => null,

            'notes' => $data['notes'] ?? null,
        ]);
    }

    private function generateOrderNumber(): string
    {
        do {
            $orderNumber = 'ORD-' . strtoupper(Str::random(8));
        } while (
            Order::query()
            ->where('order_number', $orderNumber)
            ->exists()
        );

        return $orderNumber;
    }

    public function executeRevoke(Order $order, User $admin, string $reason): Order
    {
        return DB::transaction(function () use ($order, $admin, $reason) {
            $order = Order::query()->lockForUpdate()->findOrFail($order->id);

            $this->ensureCanBeCancelled($order);

            $this->revokeAssociatedLicense($order, $reason);

            $order->update([
                'status' => OrderStatusType::CANCELLED,
                'cancelled_by' => $admin->id,
                'cancelled_at' => now(),
                'cancelled_reason' => $reason,
            ]);

            $this->receiptService->void(
                order: $order,
                admin: $admin,
                reason: $reason
            );

            return $order->load([
                'client',
                'plan',
                'productVersion',
                'license',
                'verifiedBy',
                'cancelledBy',
                'receipt'
            ]);
        }, 3);
    }

    private function ensureCanBeCancelled(Order $order): void
    {
        if (!$order->canBeCancelled()) {
            throw ValidationException::withMessages([
                'order' => __(
                    'La orden no se encuentra en un estado que permita su cancelación.'
                ),
            ]);
        }
    }

    private function revokeAssociatedLicense(Order $order, string $reason): void
    {
        if (!$order->hasLicense()) return;

        $license = License::query()->lockForUpdate()->findOrFail($order->license_id);

        if ($license->activations()->exists()) {
            throw ValidationException::withMessages([
                'order' => __(
                    'No se puede cancelar la venta porque la licencia ya fue activada.'
                ),
            ]);
        }

        if ($license->status === LicenseStatusType::REVOKED) return;

        $this->licenseService->revoke(
            $license,
            __('Cancelación de la orden :number. Motivo: :reason', [
                'number' => $order->order_number,
                'reason' => $reason,
            ])
        );
    }
}
