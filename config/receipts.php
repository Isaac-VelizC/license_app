<?php

return [

    'prefix' => 'REC',

    'sequence_padding' => 6,

    'timezone' => env(
        'RECEIPT_TIMEZONE',
        'America/La_Paz'
    ),

    'issuer' => [
        'name' => env(
            'RECEIPT_ISSUER_NAME',
            'aisak.labs'
        ),

        'legal_name' => env(
            'RECEIPT_ISSUER_LEGAL_NAME'
        ),

        'email' => env(
            'RECEIPT_ISSUER_EMAIL'
        ),

        'phone' => env(
            'RECEIPT_ISSUER_PHONE'
        ),

        'website' => env(
            'RECEIPT_ISSUER_WEBSITE',
            'https://aisak.dev'
        ),

        'address' => env(
            'RECEIPT_ISSUER_ADDRESS'
        ),
    ],

    'document' => [
        'title' => 'Comprobante comercial',

        'disclaimer' => 'Este documento constituye un respaldo comercial de la adquisición y no sustituye una factura fiscal.',
    ],

];