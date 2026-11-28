<?php

namespace App\Enum;

enum PaymentMethodType: string
{
    case QR = 'qr';
    case BANK_TRANSFER = 'bank_transfer';
    case CASH = 'cash';
    case Card = 'card';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::QR => 'Pago mediante QR',
            self::BANK_TRANSFER => 'Transferencia bancaria',
            self::CASH => 'Efectivo',
            self::Card => 'Tarjeta',
            self::OTHER => 'Otro',
        };
    }

    public static function getOptions(bool $includeAll = false): array
    {
        $options = collect(self::cases())->map(fn($rol) => [
            'value' => $rol->value,
            'label' => $rol->label(),
        ])->toArray();

        if ($includeAll) {
            array_unshift($options, ['value' => 'all', 'label' => 'Todos los métodos de pago']);
        }

        return $options;
    }
}