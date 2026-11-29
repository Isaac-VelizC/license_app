<?php

namespace App\Models;

use App\Enum\ReceiptStatusType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\{Builder, Model};
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'order_id',
    'receipt_number',
    'status',
    'amount_cents',
    'currency',
    'snapshot',
    'issued_by',
    'issued_at',
    'voided_by',
    'voided_at',
    'voided_reason',
])]
class Receipt extends Model
{
    protected $casts = [
        'status' => ReceiptStatusType::class,

        'amount_cents' => 'integer',

        'snapshot' => 'array',

        'issued_at' => 'datetime',

        'voided_at' => 'datetime',
    ];

    /*
    |--------------------------------------------------------------------------
    | Relaciones
    |--------------------------------------------------------------------------
    */

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function issuedBy(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'issued_by'
        );
    }

    public function voidedBy(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'voided_by'
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Accessors
    |--------------------------------------------------------------------------
    */

    public function getFormattedAmountAttribute(): string
    {
        return number_format(
            $this->amount_cents / 100,
            2
        ) . ' ' . $this->currency;
    }

    /*
    |--------------------------------------------------------------------------
    | Estados
    |--------------------------------------------------------------------------
    */

    public function isIssued(): bool
    {
        return $this->status === ReceiptStatusType::ISSUED;
    }

    public function isVoided(): bool
    {
        return $this->status === ReceiptStatusType::VOIDED;
    }

    public function canBeVoided(): bool
    {
        return $this->isIssued();
    }

    /*
    |--------------------------------------------------------------------------
    | Scopes
    |--------------------------------------------------------------------------
    */

    public function scopeIssued(Builder $query): Builder
    {
        return $query->where(
            'status',
            ReceiptStatusType::ISSUED->value
        );
    }

    public function scopeVoided(Builder $query): Builder
    {
        return $query->where(
            'status',
            ReceiptStatusType::VOIDED->value
        );
    }
}
