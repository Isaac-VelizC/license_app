<?php

namespace App\Enum;

enum ReceiptStatusType: string
{
    case ISSUED = 'issued';

    case VOIDED = 'voided';

    public function label(): string
    {
        return match ($this) {
            self::ISSUED => 'Emitido',
            self::VOIDED => 'Anulado',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::ISSUED => 'success',
            self::VOIDED => 'danger',
        };
    }

    public static function getOptions(): array
    {
        return array_map(
            fn(self $status) => [
                'value' => $status->value,
                'label' => $status->label(),
                'color' => $status->color(),
            ],
            self::cases()
        );
    }
}
