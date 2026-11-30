<?php

namespace App\Http\Controllers;

use App\Models\ProviderProfile;
use App\Models\Province;
use App\Models\Service;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProviderDirectoryController extends Controller
{
    public function index(Request $request): Response
    {
        // Filtros: ?service=ID&province=ID (0 = sin filtro).
        $serviceId = $request->integer('service');
        $provinceId = $request->integer('province');

        $providers = ProviderProfile::query()
            ->when($serviceId > 0, fn ($q) => $q->whereHas('services', fn ($s) => $s->whereKey($serviceId)))
            ->when($provinceId > 0, fn ($q) => $q->where('province_id', $provinceId))
            ->with(['user:id,name', 'province:id,name', 'services:id,name,is_active'])
            ->get()
            ->sortBy(fn (ProviderProfile $profile) => $profile->user->name)
            ->take(100)
            ->values()
            ->map(fn (ProviderProfile $profile): array => [
                'id' => $profile->id,
                'name' => $profile->user->name,
                'province' => $profile->province?->name,
                'zone' => $profile->zone,
                'services' => $profile->services->where('is_active', true)->pluck('name')->values(),
            ]);

        return Inertia::render('providers/index', [
            'providers' => $providers,
            'services' => Service::where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'provinces' => Province::orderBy('name')->get(['id', 'name']),
            'filters' => [
                'service' => $serviceId > 0 ? $serviceId : null,
                'province' => $provinceId > 0 ? $provinceId : null,
            ],
        ]);
    }

    public function show(ProviderProfile $providerProfile): Response
    {
        $providerProfile->load(['user:id,name', 'province:id,name', 'services:id,name,is_active']);

        // El teléfono solo lo ven anfitriones con sesión iniciada (esta ruta exige el rol host).
        return Inertia::render('providers/show', [
            'provider' => [
                'id' => $providerProfile->id,
                'name' => $providerProfile->user->name,
                'province' => $providerProfile->province?->name,
                'zone' => $providerProfile->zone,
                'phone' => $providerProfile->phone,
                'services' => $providerProfile->services->where('is_active', true)->pluck('name')->values(),
            ],
        ]);
    }
}
