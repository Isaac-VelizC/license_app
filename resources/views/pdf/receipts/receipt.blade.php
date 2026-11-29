<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">

    <title>{{ $receipt->receipt_number }}</title>

    <style>
        @page {
            margin: 38px 42px;
        }

        * {
            box-sizing: border-box;
        }

        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 11px;
            line-height: 1.6;
            color: #18181b;
            margin: 0;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        td,
        th {
            vertical-align: top;
            overflow-wrap: break-word;
        }

        .text-right {
            text-align: right;
        }

        .muted {
            color: #71717a;
        }

        .small {
            font-size: 9px;
        }

        .brand {
            font-size: 26px;
            font-weight: bold;
            letter-spacing: -1px;
            color: #18181b;
        }

        .brand-accent {
            color: #7c3aed;
        }

        .document-title {
            font-size: 19px;
            font-weight: bold;
            margin: 0;
        }

        .document-number {
            font-size: 12px;
            color: #71717a;
            margin-top: 4px;
        }

        .header {
            padding-bottom: 24px;
            border-bottom: 2px solid #18181b;
        }

        .section {
            margin-top: 26px;
        }

        .section-title {
            font-size: 9px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #71717a;
            margin-bottom: 12px;
        }

        .label {
            font-size: 9px;
            color: #71717a;
        }

        .value {
            font-size: 11px;
            font-weight: bold;
        }

        .field {
            margin-bottom: 12px;
        }

        .status {
            display: inline-block;
            padding: 4px 10px;
            font-size: 9px;
            font-weight: bold;
            border-radius: 4px;
        }

        .status-issued {
            background-color: #ecfdf5;
            color: #047857;
        }

        .status-voided {
            background-color: #fef2f2;
            color: #b91c1c;
        }

        .products {
            table-layout: fixed;
        }

        .products th {
            padding: 11px;
            background-color: #f4f4f5;
            color: #52525b;
            font-size: 9px;
            text-align: left;
            text-transform: uppercase;
        }

        .products td {
            padding: 15px 11px;
            border-bottom: 1px solid #e4e4e7;
        }

        .product-name {
            font-size: 13px;
            font-weight: bold;
        }

        .total-box {
            background-color: #f4f4f5;
            padding: 18px;
            margin-top: 16px;
        }

        .total-amount {
            font-size: 24px;
            font-weight: bold;
            color: #18181b;
        }

        .notice {
            border: 1px solid #e4e4e7;
            background-color: #fafafa;
            padding: 14px;
            margin-top: 24px;
            font-size: 10px;
        }

        .void-notice {
            border: 1px solid #fca5a5;
            background-color: #fef2f2;
            color: #991b1b;
            padding: 14px;
            margin-top: 20px;
        }

        .watermark {
            position: fixed;
            top: 40%;
            left: 10%;
            width: 80%;
            text-align: center;
            font-size: 76px;
            font-weight: bold;
            color: #dc2626;
            opacity: 0.12;
            transform: rotate(-35deg);
            z-index: -1;
        }

        .footer {
            margin-top: 30px;
            padding-top: 16px;
            border-top: 1px solid #e4e4e7;
            color: #71717a;
            font-size: 9px;
        }
    </style>
</head>

<body>

    @if ($isVoided)
    <div class="watermark">ANULADO</div>
    @endif

    {{-- ENCABEZADO --}}
    <div class="header">
        <table>
            <tr>
                <td style="width: 48%;">
                    <div class="brand">
                        {{ $issuer['name'] }}
                    </div>

                    <div class="muted small">
                        Soluciones de software
                    </div>

                    @if (!empty($issuer['website']))
                    <div class="small brand-accent">
                        {{ $issuer['website'] }}
                    </div>
                    @endif
                </td>

                <td class="text-right">
                    <div class="document-title">
                        {{ $document['title'] }}
                    </div>

                    <div class="document-number">
                        {{ $receipt->receipt_number }}
                    </div>

                    <div style="margin-top: 10px;">
                        @if ($isVoided)
                        <span class="status status-voided">
                            ANULADO
                        </span>
                        @else
                        <span class="status status-issued">
                            EMITIDO
                        </span>
                        @endif
                    </div>
                </td>
            </tr>
        </table>
    </div>

    {{-- EMISOR Y CLIENTE --}}
    <div class="section">
        <table>
            <tr>
                <td style="width: 50%; padding-right: 20px;">
                    <div class="section-title">
                        Emitido por
                    </div>

                    <div class="value">
                        {{ $issuer['name'] }}
                    </div>

                    @if (!empty($issuer['legal_name']))
                    <div>
                        {{ $issuer['legal_name'] }}
                    </div>
                    @endif

                    @if (!empty($issuer['email']))
                    <div class="muted">
                        {{ $issuer['email'] }}
                    </div>
                    @endif

                    @if (!empty($issuer['phone']))
                    <div class="muted">
                        {{ $issuer['phone'] }}
                    </div>
                    @endif

                    @if (!empty($issuer['address']))
                    <div class="muted">
                        {{ $issuer['address'] }}
                    </div>
                    @endif
                </td>

                <td style="width: 50%;">
                    <div class="section-title">
                        Emitido a
                    </div>

                    <div class="value">
                        {{ $client['name'] }}
                    </div>

                    @if (!empty($client['company_name']))
                    <div>
                        {{ $client['company_name'] }}
                    </div>
                    @endif

                    @if (!empty($client['email']))
                    <div class="muted">
                        {{ $client['email'] }}
                    </div>
                    @endif

                    @if (!empty($client['phone']))
                    <div class="muted">
                        {{ $client['phone'] }}
                    </div>
                    @endif
                </td>
            </tr>
        </table>
    </div>

    {{-- INFORMACIÓN COMERCIAL --}}
    <div class="section">
        <table>
            <tr>
                <td style="width: 33%;">
                    <div class="label">
                        Número de orden
                    </div>

                    <div class="value">
                        {{ $order['order_number'] }}
                    </div>
                </td>

                <td style="width: 34%;">
                    <div class="label">
                        Fecha de emisión
                    </div>

                    <div class="value">
                        {{ $issuedAt }}
                    </div>
                </td>

                <td style="width: 33%;">
                    <div class="label">
                        Fecha de pago
                    </div>

                    <div class="value">
                        {{ $paidAt ?? 'No registrada' }}
                    </div>
                </td>
            </tr>
        </table>
    </div>

    {{-- PRODUCTO ADQUIRIDO --}}
    <div class="section">
        <div class="section-title">
            Detalle de la adquisición
        </div>

        <table class="products">
            <thead>
                <tr>
                    <th style="width: 55%;">
                        Descripción
                    </th>

                    <th style="width: 15%;">
                        Cant.
                    </th>

                    <th style="width: 30%; text-align: right;">
                        Importe
                    </th>
                </tr>
            </thead>

            <tbody>
                <tr>
                    <td>
                        <div class="product-name">
                            {{ $product['app_name'] }}
                        </div>

                        <div>
                            {{ $product['plan_name'] }}
                        </div>

                        <div class="muted small">
                            Versión {{ $product['version'] }}
                        </div>
                    </td>

                    <td>1</td>

                    <td class="text-right">
                        <strong>
                            {{ $receipt->formatted_amount }}
                        </strong>
                    </td>
                </tr>
            </tbody>
        </table>

        <div class="total-box">
            <table>
                <tr>
                    <td>
                        <div class="label">
                            Importe total de la adquisición
                        </div>

                        <div class="muted small">
                            Moneda: {{ $receipt->currency }}
                        </div>
                    </td>

                    <td class="text-right">
                        <div class="total-amount">
                            {{ $receipt->formatted_amount }}
                        </div>
                    </td>
                </tr>
            </table>
        </div>
    </div>

    {{-- CONDICIONES DE LICENCIA --}}
    <div class="section">
        <div class="section-title">
            Condiciones de la licencia
        </div>

        <table>
            <tr>
                <td style="width: 50%;">
                    <div class="field">
                        <div class="label">
                            Tipo de licencia
                        </div>

                        <div class="value">
                            {{ $product['is_lifetime']
                            ? 'Perpetua'
                            : 'Temporal' }}
                        </div>
                    </div>

                    <div class="field">
                        <div class="label">
                            Dispositivos simultáneos
                        </div>

                        <div class="value">
                            {{ $product['max_devices'] }}
                        </div>
                    </div>
                </td>

                <td style="width: 50%;">
                    <div class="field">
                        <div class="label">
                            Vencimiento de la licencia
                        </div>

                        <div class="value">
                            {{ $expiresAt ?? 'Sin vencimiento' }}
                        </div>
                    </div>

                    <div class="field">
                        <div class="label">
                            Versión adquirida
                        </div>

                        <div class="value">
                            {{ $product['version'] }}
                        </div>
                    </div>
                </td>
            </tr>
        </table>
    </div>

    {{-- INFORMACIÓN DEL PAGO --}}
    <div class="section">
        <div class="section-title">
            Información del pago
        </div>

        <table>
            <tr>
                <td style="width: 50%;">
                    <div class="label">
                        Método de pago
                    </div>

                    <div class="value">
                        {{ $payment['method_label']
                        ?? 'No registrado' }}
                    </div>
                </td>

                <td style="width: 50%;">
                    <div class="label">
                        Referencia de la transacción
                    </div>

                    <div class="value">
                        {{ $payment['reference']
                        ?? 'Sin referencia' }}
                    </div>
                </td>
            </tr>
        </table>
    </div>

    {{-- ANULACIÓN --}}
    @if ($isVoided)
    <div class="void-notice">
        <strong>Comprobante anulado</strong>

        <div style="margin-top: 5px;">
            Fecha de anulación: {{ $voidedAt }}
        </div>

        <div>
            Este documento se conserva únicamente
            como registro histórico de la operación.
            Su anulación no acredita por sí misma
            la devolución del importe.
        </div>
    </div>
    @endif

    {{-- AVISO COMERCIAL --}}
    <div class="notice">
        {{ $document['disclaimer'] }}
    </div>

    {{-- PIE DE PÁGINA --}}
    <div class="footer">
        <table>
            <tr>
                <td>
                    <strong>{{ $issuer['name'] }}</strong>

                    @if (!empty($issuer['website']))
                    <div>{{ $issuer['website'] }}</div>
                    @endif
                </td>

                <td class="text-right">
                    {{ $receipt->receipt_number }}

                    <div>
                        Documento generado electrónicamente.
                    </div>
                </td>
            </tr>
        </table>
    </div>

</body>

</html>