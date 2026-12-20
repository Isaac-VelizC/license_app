<?php

namespace App\Http\Controllers\Admin;

use App\Enum\{OrderSourceType, OrderStatusType, PaymentMethodType};
use App\Helper\CacheHelper;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CancelOrderRequest;
use App\Http\Requests\Admin\MarkOrderAsPaidRequest;
use App\Http\Requests\Admin\StoreManualOrderRequest;
use App\Http\Resources\OrderDetailResource;
use App\Http\Resources\OrderResource;
use App\Models\{App, Order, ProductVersion};
use App\Services\{ManualSaleService, OrderService};
use Illuminate\Http\{RedirectResponse, Request};
use Illuminate\Support\Facades\Storage;
use Inertia\{Inertia, Response};
use Symfony\Component\HttpFoundation\StreamedResponse;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $status = OrderStatusType::tryFrom(
            $request->string('status')->value()
        );

        $source = OrderSourceType::tryFrom(
            $request->string('source')->value()
        );

        $paymentMethod = PaymentMethodType::tryFrom(
            $request->string('payment_method')->value()
        );

        $appId = $request->integer('app_id') ?: null;

        $orders = Order::query()
            ->with(['client', 'plan'])
            ->when(
                $status,
                fn($query) =>
                $query->where('status', $status->value)
            )
            ->when(
                $source,
                fn($query) =>
                $query->where('source', $source->value)
            )
            ->when(
                $paymentMethod,
                fn($query) =>
                $query->where('payment_method', $paymentMethod->value)
            )

            ->when(
                $appId,
                fn($query) =>
                $query->whereHas(
                    'plan',
                    fn($q) =>
                    $q->where('app_id', $appId)
                )
            )
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/orders/orders-page', [
            'orders' => OrderResource::collection($orders),

            'filters' => [
                'status'         => $status?->value,
                'source'         => $source?->value,
                'payment_method' => $paymentMethod?->value,
                'app_id'         => $appId ? (string) $appId : null,
            ],

            'statuses' => fn() => OrderStatusType::getOptions(),

            'sources' => fn() => OrderSourceType::getOptions(),

            'paymentMethods' => fn() => PaymentMethodType::getOptions(),

            'apps' => fn() => App::query()
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/orders/order-create', [
            'apps' => fn() => CacheHelper::apps(),
            'clients' => fn() => CacheHelper::clients(),
            'paymentMethods' => fn() => PaymentMethodType::getOptions(),
        ]);
    }

    public function store(
        StoreManualOrderRequest $request,
        ManualSaleService $service
    ): RedirectResponse {
        $order = $service->execute(
            data: $request->validated(),
            admin: $request->user()
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => __('La venta fue registrada y la licencia generada correctamente.')]);

        return redirect()->route('admin.order.show', $order);
    }

    public function show(Order $order): Response
    {
        $order->load([
            'client',
            'plan',
            'productVersion.app',

            'license' => fn($query) => $query
                ->withExists('activations'),

            'verifiedBy',
            'cancelledBy',

            'receipt'
        ]);

        return Inertia::render('admin/orders/order-detail', [
            'order' => new OrderDetailResource($order),
        ]);
    }

    public function markAsPaid(MarkOrderAsPaidRequest $request, Order $order, OrderService $orderService): RedirectResponse
    {
        try {
            $orderService->markAsPaid(
                $order,
                $request->user(),
                $request->validated('payment_reference'),
            );
        } catch (\InvalidArgumentException $e) {
            Inertia::flash('toast', ['type' => 'error', 'message' => __($e->getMessage())]);
            return back()->withErrors(['order' => $e->getMessage()]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Orden marcada como pagada y licencia generada.')]);

        return back();
    }

    public function cancel(CancelOrderRequest $request, Order $order, ManualSaleService $service): RedirectResponse
    {
        $service->executeRevoke(
            order: $order,
            admin: $request->user(),
            reason: $request->validated('cancelled_reason')
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => __('La venta fue cancelada correctamente.')]);

        return redirect()->route('admin.order.index');
    }


    public function downloadInstaller(App $app): StreamedResponse
    {
        $productVersion = ProductVersion::query()
            ->where('app_id', $app->id)
            ->where('is_active', true)
            ->where(function ($query) {
                $query->whereNull('released_at')
                    ->orWhere('released_at', '<=', now());
            })
            ->orderByDesc('released_at')
            ->first();

        if (! $productVersion || ! $productVersion->file_path) {
            abort(404, 'No hay una versión disponible para descargar.');
        }

        $disk = Storage::disk('local');

        if (! $disk->exists($productVersion->file_path)) {
            abort(404, 'El archivo instalador no está disponible.');
        }

        if ($disk->size($productVersion->file_path) <= 0) {
            abort(404, 'El archivo instalador no es válido.');
        }

        return $disk->download(
            $productVersion->file_path,
            $productVersion->file_name ?: "{$app->slug}-Setup.exe",
            [
                'Content-Type' => 'application/octet-stream',
                'Cache-Control' => 'private, no-store',
                'X-Content-Type-Options' => 'nosniff',
            ]
        );
    }
}
