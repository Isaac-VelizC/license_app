<?php

namespace App\Http\Controllers;

use App\Models\{ProductVersion, App};

class DownloadPageController extends Controller
{
    public function heysak()
    {
        // Busca la app por slug; 404 si no existe
        $app = App::where('slug', 'invoicemaster')->firstOrFail();

        // Última versión disponible que tenga archivo
        $version = ProductVersion::query()
            ->where('app_id', $app->id)
            ->available()
            ->whereNotNull('file_path')
            ->orderByDesc('released_at')
            ->first();

        return view('downloads.heysak', [
            'title'       => 'Descargar Heysak',
            'description' => 'Descarga el instalador de Heysak para Windows.',
            'version'     => $version,
        ]);
    }
}
