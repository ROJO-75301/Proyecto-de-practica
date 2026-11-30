<?php

namespace App\Http\Requests;

use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class StoreServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // el middleware role:host y la policy controlan el acceso
    }

    public function rules(): array
    {
        return [
            // Solo propiedades del propio anfitrión.
            'property_id' => [
                'required',
                'integer',
                Rule::exists('properties', 'id')->where('user_id', $this->user()->id),
            ],
            // Opcional: solo viene cuando la solicitud se envía desde el perfil de un proveedor.
            'provider_profile_id' => ['nullable', 'integer', 'exists:provider_profiles,id'],
            'service_id' => [
                'bail',
                'required',
                'integer',
                Rule::exists('services', 'id')->where('is_active', true),
                // Si va dirigida a un proveedor, ese proveedor debe ofrecer el servicio.
                function (string $attribute, mixed $value, Closure $fail): void {
                    $providerId = $this->integer('provider_profile_id');

                    if ($providerId > 0 && ! DB::table('provider_profile_service')
                        ->where('provider_profile_id', $providerId)
                        ->where('service_id', $value)
                        ->exists()) {
                        $fail(__('This provider does not offer the selected service.'));
                    }
                },
            ],
            'scheduled_for' => ['required', 'date', 'after_or_equal:today'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}