<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProviderProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // el middleware role:provider ya controla quién llega aquí
    }

    public function messages(): array
    {
        return [
            'phone.regex' => __('The phone number can only contain digits, spaces, parentheses, hyphens and an initial plus sign.'),
        ];
    }

    public function rules(): array
    {
        return [
            'province_id' => ['required', 'integer', 'exists:provinces,id'],
            'zone' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'min:8', 'max:20', 'regex:/^\+?[0-9][0-9\s\-()]*$/'],
            'services' => ['required', 'array', 'min:1'],
            'services.*' => [
                'integer',
                Rule::exists('services', 'id')->where('is_active', true),
            ],
        ];
    }
}