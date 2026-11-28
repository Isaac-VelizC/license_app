<?php

namespace App\Enum;

enum OrderSourceType: string
{
    case WEB = 'web';
    case MANUAL = 'manual';

    public function label(): string
    {
        return match ($this) {
            self::WEB => 'Web',
            self::MANUAL => 'Manual',
        };
    }

    public static function getOptions(): array
    {
        return array_map(
            static fn(self $source) => [
                'value' => $source->value,
                'label' => $source->label(),
            ],
            self::cases()
        );
    }
}
