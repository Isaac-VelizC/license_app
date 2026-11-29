<?php

namespace App\Models;

use App\Enum\OrderSourceType;
use App\Enum\OrderStatusType;
use App\Enum\PaymentMethodType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'order_number',
    'source',

    'client_id',
    'plan_id',
    'product_version_id',
    'verified_by',
    'license_id',

    'amount_cents',
    'currency',
    'status',

    'payment_method',
    'payment_reference',
    'payment_proof_path',
    'paid_at',

    'expires_at',
    'notes',

    'cancelled_by',
    'cancelled_at',
    'cancelled_reason',
])]
class Order extends Model
{
    use HasFactory;

    protected $casts = [
        'source'         => OrderSourceType::class,
        'status'         => OrderStatusType::class,
        'payment_method' => PaymentMethodType::class,
        'paid_at'        => 'datetime',
        'expires_at'     => 'datetime',
        'cancelled_at'   => 'datetime',
    ];

    /**
     * RELATIONSHIPS
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    public function productVersion(): BelongsTo
    {
        return $this->belongsTo(ProductVersion::class);
    }

    public function verifiedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function license(): BelongsTo
    {
        return $this->belongsTo(License::class);
    }

    public function receipt(): HasOne
    {
        return $this->hasOne(Receipt::class);
    }

    /**
     * ATTRIBUTES
     */
    public function getFormattedAmountAttribute(): string
    {
        return number_format($this->amount_cents / 100, 2) . ' ' . $this->currency;
    }

    public function getWhatsappLinkAttribute(): string
    {
        $message = "Hola, envío comprobante de mi orden {$this->order_number}";

        return 'https://wa.me/'
            . config('services.whatsapp.support_number')
            . '?text=' . urlencode($message);
    }

    /**
     * HELPERS
     */
    public function isPaid(): bool
    {
        return $this->status === OrderStatusType::PAID;
    }

    public function isPending(): bool
    {
        return $this->status === OrderStatusType::PENDING;
    }

    public function isExpired(): bool
    {
        return $this->status === OrderStatusType::EXPIRED;
    }

    public function isRefunded(): bool
    {
        return $this->status === OrderStatusType::REFUNDED;
    }

    public function isManual(): bool
    {
        return $this->source === OrderSourceType::MANUAL;
    }

    public function isWeb(): bool
    {
        return $this->source === OrderSourceType::WEB;
    }

    public function hasLicense(): bool
    {
        return $this->license_id !== null;
    }

    public function isFulfilled(): bool
    {
        return $this->isPaid() && $this->hasLicense();
    }

    public function cancelledBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cancelled_by');
    }

    public function isCancelled(): bool
    {
        return $this->status === OrderStatusType::CANCELLED;
    }

    public function canBeCancelled(): bool
    {
        return in_array($this->status, [
            OrderStatusType::PENDING,
            OrderStatusType::PAID,
        ], true);
    }

    public function hasReceipt(): bool
    {
        if ($this->relationLoaded('receipt')) {
            return $this->receipt !== null;
        }

        return $this->receipt()->exists();
    }

    public function canIssueReceipt(): bool
    {
        return $this->isPaid()
            && $this->paid_at !== null
            && $this->license_id !== null
            && !$this->hasReceipt();
    }

    /** SCOPES */
    public function scopeManual(Builder $query): Builder
    {
        return $query->where(
            'source',
            OrderSourceType::MANUAL->value
        );
    }

    public function scopeWeb(Builder $query): Builder
    {
        return $query->where(
            'source',
            OrderSourceType::WEB->value
        );
    }

    public function scopePaid(Builder $query): Builder
    {
        return $query->where(
            'status',
            OrderStatusType::PAID->value
        );
    }

    public function scopePending(Builder $query): Builder
    {
        return $query->where(
            'status',
            OrderStatusType::PENDING->value
        );
    }
}
