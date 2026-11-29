<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class CancelOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $reason = $this->input('cancelled_reason');

        if (is_string($reason)) {
            $this->merge([
                'cancelled_reason' => trim($reason),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'cancelled_reason' => [
                'required',
                'string',
                'min:5',
                'max:1000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'cancelled_reason.required' =>
                __('Debes proporcionar el motivo de la cancelación.'),

            'cancelled_reason.min' =>
                __('El motivo debe contener al menos 5 caracteres.'),

            'cancelled_reason.max' =>
                __('El motivo no puede superar los 1000 caracteres.'),
        ];
    }

    public function attributes(): array
    {
        return [
            'cancelled_reason' => __('motivo de cancelación'),
        ];
    }
}