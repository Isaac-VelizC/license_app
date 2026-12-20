<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Descarga Heysak, el sistema de inventario y ventas de AisakLabs.">
    <meta name="theme-color" content="#132743">

    <title>Descargar Heysak | AisakLabs</title>

    @vite(['resources/css/app.css'])
</head>

{{-- Paleta: azul #132743, fondo #F4F9FF, naranja #F99616 --}}

@php
// Los datos van fuera del @foreach para evitar errores al compilar Blade
$steps = [
'Descarga el instalador',
'Ejecútalo y sigue los pasos',
'Abre Heysak y comienza',
];

// $version viene del controlador (puede ser null)
$version = $version ?? null;
$hasInstaller = $version && $version->file_path;
@endphp

<body class="flex min-h-screen flex-col bg-[#F4F9FF] text-[#132743] antialiased">

    {{-- Header --}}
    <header class="bg-[#132743]">
        <div class="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">

            <p class="text-lg font-bold tracking-tight text-white">
                Aisak<span class="text-[#A78BFA] font-medium">Labs</span>
            </p>

            <a href="mailto:aisak.veliz@aisak.dev" class="text-sm text-white/70 transition hover:text-white">
                Soporte
            </a>

        </div>
    </header>


    {{-- Contenido principal: solo descarga --}}
    <main class="flex flex-1 items-center justify-center px-6 py-12">

        <div class="w-full max-w-lg">

            <div class="overflow-hidden rounded-3xl bg-white shadow-xl shadow-[#132743]/10 ring-1 ring-[#132743]/10">

                {{-- Cabecera de la tarjeta --}}
                <div class="bg-[#132743] px-8 py-10 text-center">

                    {{-- Ícono de la app (reemplázalo por <img src="{{ asset('img/heysak.png') }}"> si tienes el logo)
                    --}}
                    <img src="{{ asset('images/logos/logo-heysak.png') }}" alt="heysak logo" class="mx-auto h-16 w-16">

                    {{-- Nombre y descripción --}}

                    <h1 class="mt-5 text-3xl font-bold text-white">
                        Heysak
                    </h1>

                    <p class="mt-2 text-sm text-[#F4F9FF]/70">
                        Inventario y ventas para tu negocio
                    </p>

                </div>

                {{-- Cuerpo de la tarjeta --}}
                <div class="px-8 py-8">

                    @if ($hasInstaller)

                    <a href="{{ route('download-installer', ['app' => 'invoicemaster']) }}"
                        class="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#F99616] px-6 py-4 text-base font-bold text-[#132743] shadow-lg shadow-[#F99616]/30 transition hover:bg-[#e68a0f] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#F99616]/40">

                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
                            class="transition group-hover:translate-y-0.5">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <path d="m7 10 5 5 5-5" />
                            <path d="M12 15V3" />
                        </svg>

                        Descargar para Windows
                    </a>

                    <p class="mt-4 text-center text-sm text-[#132743]/60">
                        Versión {{ $version->version }} · Instalador oficial
                    </p>

                    @else

                    {{-- Si no hay versión publicada, se evita un botón roto --}}
                    <div
                        class="rounded-xl border border-[#132743]/15 bg-[#F4F9FF] px-6 py-4 text-center text-sm font-medium text-[#132743]/70">
                        El instalador no está disponible por el momento.
                    </div>

                    @endif

                    {{-- Pasos rápidos --}}
                    <ol class="mt-8 grid grid-cols-3 gap-3 text-center text-xs text-[#132743]/70">

                        @foreach ($steps as $i => $step)
                        <li class="rounded-xl bg-[#F4F9FF] px-3 py-4">
                            <span
                                class="mx-auto mb-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#132743] text-[11px] font-bold text-white">
                                {{ $i + 1 }}
                            </span>
                            {{ $step }}
                        </li>
                        @endforeach

                    </ol>

                </div>

            </div>

            {{-- Ayuda breve --}}
            <p class="mt-6 text-center text-xs leading-6 text-[#132743]/55">
                Si Windows muestra una advertencia al abrir el instalador, selecciona
                <span class="font-semibold">«Más información»</span> y luego
                <span class="font-semibold">«Ejecutar de todas formas»</span>.
                <br>
                ¿Problemas con la instalación?
                <a href="https://wa.me/59168406127?"
                    class="font-semibold text-[#132743] underline decoration-[#F99616] decoration-2 underline-offset-4 hover:text-[#F99616]">
                    Escríbenos
                </a>
            </p>

        </div>

    </main>


    {{-- Footer mínimo --}}
    <footer class="border-t border-[#132743]/10">
        <div class="mx-auto flex max-w-5xl items-center justify-between px-6 py-5 text-xs text-[#132743]/50">
            <span>© {{ date('Y') }} AisakLabs</span>
            <span>Heysak para Windows</span>
        </div>
    </footer>

</body>

</html>