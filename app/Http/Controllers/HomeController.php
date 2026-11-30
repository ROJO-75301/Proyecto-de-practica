<?php

namespace App\Http\Controllers;

use App\Models\ProviderProfile;
use App\Models\Province;
use App\Models\Service;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(Request $request): Response
    {
        // Filtros de la portada: llegan como ?service=ID&province=ID (0 = sin filtro).
        $serviceId = $request->integer('service');
        $provinceId = $request->integer('province');

        // Todos los proveedores con perfil; nunca se envían correo, teléfono ni otros datos de contacto.
        $query = ProviderProfile::query()
            ->when($serviceId > 0, fn ($q) => $q->whereHas('services', fn ($s) => $s->whereKey($serviceId)))
            ->when($provinceId > 0, fn ($q) => $q->where('province_id', $provinceId));

        $total = (clone $query)->count();

        $providers = $query
            ->with(['user:id,name', 'province:id,name', 'services:id,name,is_active'])
            ->latest()
            ->limit(12)
            ->get()
            ->map(fn (ProviderProfile $profile): array => [
                'id' => $profile->id,
                'name' => $profile->user->name,
                'province' => $profile->province?->name,
                'zone' => $profile->zone,
                'services' => $profile->services
                    ->where('is_active', true)
                    ->pluck('name')
                    ->values(),
            ]);

        // Cobertura por provincia para el bloque de anfitriones.
        $approved = ProviderProfile::query()
            ->whereNotNull('province_id')
            ->with('services:id,name,is_active')
            ->get(['id', 'province_id']);

        $coverage = Province::orderBy('name')
            ->get(['id', 'name'])
            ->map(function (Province $province) use ($approved): array {
                $inProvince = $approved->where('province_id', $province->id);

                return [
                    'id' => $province->id,
                    'name' => $province->name,
                    'providers_count' => $inProvince->count(),
                    'services' => $inProvince
                        ->flatMap(fn (ProviderProfile $profile) => $profile->services)
                        ->where('is_active', true)
                        ->unique('id')
                        ->sortBy('name')
                        ->pluck('name')
                        ->values(),
                ];
            });

        return Inertia::render('welcome', [
            'providers' => $providers,
            'providers_total' => $total,
            'services' => Service::where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'provinces' => Province::orderBy('name')->get(['id', 'name']),
            'coverage' => $coverage,
            'filters' => [
                'service' => $serviceId > 0 ? $serviceId : null,
                'province' => $provinceId > 0 ? $provinceId : null,
            ],
        ]);
    }
}
