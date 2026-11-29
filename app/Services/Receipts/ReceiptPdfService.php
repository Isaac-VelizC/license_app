<?php

namespace App\Services\Receipts;

use App\Models\Receipt;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as PdfDocument;
use Carbon\CarbonImmutable;

final class ReceiptPdfService
{
    public function generate(Receipt $receipt): PdfDocument
    {
        $snapshot = $receipt->snapshot;

        $timezone = data_get(
            $snapshot,
            'document.timezone',
            config('receipts.timezone', 'America/La_Paz')
        );

        return Pdf::loadView('pdf.receipts.receipt', [
            'receipt' => $receipt,

            'issuer' => $snapshot['issuer'],

            'client' => $snapshot['client'],

            'product' => $snapshot['product'],

            'order' => $snapshot['order'],

            'payment' => $snapshot['payment'],

            'document' => $snapshot['document'],

            'isVoided' => $receipt->isVoided(),

            'issuedAt' => $this->formatDate(
                $receipt->issued_at,
                $timezone
            ),

            'paidAt' => $this->formatDate(
                data_get($snapshot, 'payment.paid_at'),
                $timezone
            ),

            'expiresAt' => $this->formatDate(
                data_get($snapshot, 'product.expires_at'),
                $timezone
            ),

            'voidedAt' => $this->formatDate(
                $receipt->voided_at,
                $timezone
            ),
        ])
            ->setPaper('a4', 'portrait')
            ->setOptions([
                'defaultFont' => 'DejaVu Sans',
                'isRemoteEnabled' => false,
                'isPhpEnabled' => false,
                'isJavascriptEnabled' => false,
            ]);
    }

    public function filename(Receipt $receipt): string
    {
        return sprintf(
            '%s%s.pdf',
            $receipt->receipt_number,
            $receipt->isVoided() ? '-ANULADO' : ''
        );
    }

    private function formatDate(mixed $value, string $timezone): ?string {
        if ($value === null) return null;

        return CarbonImmutable::parse($value)
            ->setTimezone($timezone)
            ->format('d/m/Y H:i');
    }
}
