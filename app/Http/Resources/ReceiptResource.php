<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReceiptResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,

            'receipt_number' => $this->receipt_number,

            'status' => $this->status->value,

            'status_label' => $this->status->label(),

            'status_color' => $this->status->color(),

            'amount' => $this->formatted_amount,

            'amount_cents' => $this->amount_cents,

            'currency' => $this->currency,

            'issued_at' => $this->issued_at->toISOString(),

            'voided_at' => $this->voided_at?->toISOString(),

            'voided_reason' => $this->voided_reason,

            'download_url' => $request->user()
                ? route('admin.receipt.download', $this->id)
                : null,

            /*'download_url' => $request->user()?->can(
                'view',
                $this->order
            )
                ? route('admin.receipt.download', $this->id)
                : null,*/
        ];
    }
}
