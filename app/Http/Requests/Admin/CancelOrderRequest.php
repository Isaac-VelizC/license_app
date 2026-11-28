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
        $reason = $this->input('reason');

        if (is_string($reason)) {
            $this->merge([
                'reason' => trim($reason),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'reason' => [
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
            'reason.required' =>
                __('Debes proporcionar el motivo de la cancelación.'),

            'reason.min' =>
                __('El motivo debe contener al menos 5 caracteres.'),

            'reason.max' =>
                __('El motivo no puede superar los 1000 caracteres.'),
        ];
    }

    public function attributes(): array
    {
        return [
            'reason' => __('motivo de cancelación'),
        ];
    }
}