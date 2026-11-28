<?php

namespace App\Http\Requests\Admin;

use App\Enum\PaymentMethodType;
use App\Models\Plan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\{Validator, Rule};

class StoreManualOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $fields = [
            'client_name',
            'client_company_name',
            'client_email',
            'client_phone',
            'payment_reference',
            'notes',
        ];

        $normalized = [];

        foreach ($fields as $field) {
            $value = $this->input($field);

            if (is_string($value)) {
                $normalized[$field] = trim($value) ?: null;
            }
        }

        if (isset($normalized['client_email'])) {
            $normalized['client_email'] = strtolower(
                $normalized['client_email']
            );
        }

        $this->merge($normalized);
    }

    public function rules(): array
    {
        return [
            // PRODUCTO Y PLAN
            'app_id' => ['required', 'integer', 'exists:apps,id'],

            'plan_id' => [
                'required',
                'integer',
                Rule::exists('plans', 'id')
                    ->where('is_active', true)
                    ->where('is_trial', false),
            ],

            // MODALIDAD DEL CLIENTE
            'client_mode' => ['required', Rule::in(['existing', 'new'])],

            // CLIENTE EXISTENTE
            'client_id' => [
                'exclude_unless:client_mode,existing',
                'required',
                'integer',
                'exists:clients,id',
            ],

            // NUEVO CLIENTE
            'client_name' => [
                'exclude_unless:client_mode,new',
                'required',
                'string',
                'max:255',
            ],

            'client_company_name' => [
                'exclude_unless:client_mode,new',
                'nullable',
                'string',
                'max:255',
            ],

            'client_email' => [
                'exclude_unless:client_mode,new',
                'nullable',
                'required_without:client_phone',
                'email',
                'max:255',
                Rule::unique('clients', 'email'),
            ],

            'client_phone' => [
                'exclude_unless:client_mode,new',
                'nullable',
                'required_without:client_email',
                'string',
                'max:30',
                'regex:/^\+?[0-9\s().-]{5,30}$/',
            ],

            // INFORMACIÓN DEL PAGO
            'amount_cents' => ['required', 'integer', 'min:1', 'max:4294967295'],

            'payment_method' => ['required', Rule::enum(PaymentMethodType::class)],

            'payment_reference' => ['nullable', 'string', 'max:255'],

            'paid_at' => ['required', 'date', 'before_or_equal:now'],

            'payment_confirmed' => ['required', 'accepted'],

            // INFORMACIÓN ADICIONAL
            'notes' => ['nullable', 'string', 'max:2000'],

            // PREVENCIÓN DE SOLICITUDES DUPLICADAS
            'idempotency_key' => ['required', 'uuid'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $this->validateProductAndPlan($validator);
            },
        ];
    }

    private function validateProductAndPlan(Validator $validator): void
    {
        if ($validator->errors()->hasAny(['app_id', 'plan_id'])) {
            return;
        }

        $plan = Plan::query()->with('productVersion')->find($this->integer('plan_id'));

        if (!$plan || !$plan->productVersion) {
            $validator->errors()->add(
                'plan_id',
                'El plan o la versión seleccionada ya no está disponible.'
            );

            return;
        }

        if ((int) $plan->productVersion->app_id !== (int) $plan->app_id) {
            $validator->errors()->add(
                'plan_id',
                __('La versión asociada al plan no pertenece a la aplicación.')
            );
        }
    }

    public function messages(): array
    {
        return [
            'app_id.required' => 'Debes seleccionar una aplicación.',
            'app_id.exists' => 'La aplicación seleccionada no existe.',
            'plan_id.required' => 'Debes seleccionar un plan comercial.',
            'plan_id.exists' => 'El plan seleccionado no está disponible para la venta.',
            'client_mode.required' => 'Debes seleccionar una modalidad de cliente.',
            'client_mode.in' => 'La modalidad de cliente no es válida.',
            'client_id.required' => 'Debes seleccionar un cliente.',
            'client_id.exists' => 'El cliente seleccionado no existe.',
            'client_name.required' => 'El nombre del cliente es obligatorio.',
            'client_email.required_without' => 'Debes proporcionar un correo electrónico o teléfono.',
            'client_email.email' => 'El correo electrónico no es válido.',
            'client_email.unique' => 'Este correo ya está registrado. Selecciona el cliente existente.',
            'client_phone.required_without' => 'Debes proporcionar un teléfono o correo electrónico.',
            'client_phone.regex' => 'El número de teléfono no tiene un formato válido.',
            'amount_cents.required' => 'Debes ingresar el importe recibido.',
            'amount_cents.integer' => 'El importe debe expresarse en centavos enteros.',
            'amount_cents.min' => 'El importe debe ser mayor a cero.',
            'payment_method.required' => 'Debes seleccionar un método de pago.',
            'payment_method.enum' => 'El método de pago seleccionado no es válido.',
            'paid_at.required' => 'Debes indicar la fecha del pago.',
            'paid_at.before_or_equal' => 'La fecha del pago no puede ser futura.',
            'payment_confirmed.accepted' => 'Debes confirmar que has verificado la recepción del pago.',
            'idempotency_key.required' => 'No se pudo identificar la solicitud de venta.',
            'idempotency_key.uuid' => 'El identificador de la solicitud no es válido.',
        ];
    }

    public function attributes(): array
    {
        return [
            'app_id' => 'aplicación',
            'plan_id' => 'plan comercial',
            'client_mode' => 'modalidad de cliente',
            'client_id' => 'cliente',
            'client_name' => 'nombre del cliente',
            'client_company_name' => 'nombre del negocio',
            'client_email' => 'correo electrónico',
            'client_phone' => 'teléfono',
            'amount_cents' => 'importe recibido',
            'payment_method' => 'método de pago',
            'payment_reference' => 'referencia de pago',
            'paid_at' => 'fecha de pago',
            'payment_confirmed' => 'confirmación de pago',
            'notes' => 'observaciones',
        ];
    }
}
