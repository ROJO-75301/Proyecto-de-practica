<?php

namespace App\Http\Requests;

use App\Rules\SafeCalendarUrl;
use Illuminate\Foundation\Http\FormRequest;

class PropertyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // los permisos los controlan el middleware y la policy
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:500'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'bedrooms' => ['required', 'integer', 'min:0', 'max:50'],
            'access_instructions' => ['nullable', 'string', 'max:2000'],
            'ical_url' => ['nullable', 'string', 'max:2000', new SafeCalendarUrl],
        ];
    }
}