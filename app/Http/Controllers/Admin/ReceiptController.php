<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Receipt;
use App\Services\Receipts\ReceiptPdfService;
use Illuminate\Http\Response;

// use Illuminate\Support\Facades\Gate;

class ReceiptController extends Controller
{
    public function download(Receipt $receipt, ReceiptPdfService $pdfService): Response {
        // Gate::authorize('view', $receipt->order);

        $pdf = $pdfService->generate($receipt);

        return $pdf->download(
            $pdfService->filename($receipt)
        );
    }
}
