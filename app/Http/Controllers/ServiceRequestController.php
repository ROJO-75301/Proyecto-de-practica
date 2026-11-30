<?php

namespace App\Http\Controllers;

use App\Enums\ServiceRequestStatus;
use App\Http\Requests\StoreServiceRequest;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\ServiceRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ServiceRequestController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', ServiceRequest::class);

        $requests = $request->user()->serviceRequests()
            ->with(['property:id,name,user_id', 'service:id,name', 'providerProfile.user:id,name'])
            ->orderByDesc('service_requests.scheduled_for')
            ->get()
            ->map(fn (ServiceRequest $serviceRequest) => [
                'id' => $serviceRequest->id,
                'property' => $serviceRequest->property->name,
                'service' => $serviceRequest->service->name,
                'provider' => $serviceRequest->providerProfile?->user->name,
                'scheduled_for' => $serviceRequest->scheduled_for->format('Y-m-d'),
                'status' => $serviceRequest->status->value,
                'can_cancel' => Gate::allows('cancel', $serviceRequest),
                'can_chat' => Gate::allows('viewChat', $serviceRequest),
                'can_report' => Gate::allows('viewReport', $serviceRequest),
            ]);
            

        return Inertia::render('requests/index', [
            'requests' => $requests,
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', ServiceRequest::class);

        // Si llega ?provider=ID (desde el perfil de un proveedor), la solicitud se dirige a él
        // y solo se ofrecen los servicios que ese proveedor presta.
        $provider = ProviderProfile::with(['user:id,name', 'services:id,name,is_active'])
            ->find($request->integer('provider'));

        $services = $provider
            ? $provider->services->where('is_active', true)->sortBy('name')->values()
                ->map(fn (Service $service) => ['id' => $service->id, 'name' => $service->name])
            : Service::where('is_active', true)->orderBy('name')->get(['id', 'name']);

        return Inertia::render('requests/create', [
            'properties' => $request->user()->properties()->orderBy('name')->get(['id', 'name']),
            'services' => $services,
            'provider' => $provider ? ['id' => $provider->id, 'name' => $provider->user->name] : null,
        ]);
    }

    public function store(StoreServiceRequest $request): RedirectResponse
    {
        Gate::authorize('create', ServiceRequest::class);

        $providerId = $request->validated('provider_profile_id');

        // Con proveedor: queda dirigida a él (asignada) hasta que acepte o rechace.
        // Sin proveedor: queda abierta para los proveedores del servicio.
        ServiceRequest::create([
            ...$request->validated(),
            'provider_profile_id' => $providerId,
            'status' => $providerId ? ServiceRequestStatus::Assigned : ServiceRequestStatus::Pending,
        ]);

        return to_route('requests.index');
    }

    public function cancel(ServiceRequest $serviceRequest): RedirectResponse
    {
        Gate::authorize('cancel', $serviceRequest);

        $serviceRequest->update(['status' => ServiceRequestStatus::Cancelled]);

        return to_route('requests.index');
    }
}