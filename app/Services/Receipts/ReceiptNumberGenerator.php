<?php

namespace App\Services\Receipts;

use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use LogicException;

final class ReceiptNumberGenerator
{
    public function generate(CarbonInterface $issuedAt): string
    {
        if (DB::transactionLevel() === 0) {
            throw new LogicException(
                'La numeración debe generarse dentro de una transacción.'
            );
        }

        $year = (int) $issuedAt
            ->copy()
            ->setTimezone(config('receipts.timezone'))
            ->format('Y');

        $now = now();

        DB::table('receipt_sequences')->insertOrIgnore([
            'year'        => $year,
            'last_number' => 0,
            'created_at'  => $now,
            'updated_at'  => $now,
        ]);

        $sequence = DB::table('receipt_sequences')
            ->where('year', $year)
            ->lockForUpdate()
            ->first();

        if (!$sequence) {
            throw new LogicException(
                'No se pudo obtener la secuencia del comprobante.'
            );
        }

        $nextNumber = (int) $sequence->last_number + 1;

        DB::table('receipt_sequences')
            ->where('year', $year)
            ->update([
                'last_number' => $nextNumber,
                'updated_at'  => $now,
            ]);

        return sprintf(
            '%s-%d-%s',
            config('receipts.prefix', 'REC'),
            $year,
            str_pad(
                (string) $nextNumber,
                (int) config('receipts.sequence_padding', 6),
                '0',
                STR_PAD_LEFT
            )
        );
    }
}
