<?php

namespace App\Http\Controllers;

use App\Enums\ServiceRequestStatus;
use App\Models\ServiceRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AvailableRequestController extends Controller
{
    /**
     * Solicitudes abiertas (sin proveedor) de los servicios que ofrece este proveedor.
     */
    public function index(Request $request): Response
    {
        $profile = $request->user()->providerProfile;
        $serviceIds = $profile ? $profile->services()->pluck('services.id') : collect();

        $requests = $serviceIds->isEmpty()
            ? collect()
            : ServiceRequest::query()
                ->where('status', ServiceRequestStatus::Pending->value)
                ->whereNull('provider_profile_id')
                ->whereIn('service_id', $serviceIds)
                ->where('scheduled_for', '>=', today()->toDateString())
                ->with(['property:id,name,bedrooms', 'service:id,name'])
                ->orderBy('scheduled_for')
                ->get()
                ->map(fn (ServiceRequest $serviceRequest) => $this->summary($serviceRequest));

        return Inertia::render('available/index', [
            'hasProfile' => $profile !== null,
            'offersServices' => $serviceIds->isNotEmpty(),
            'requests' => $requests,
        ]);
    }

    public function show(ServiceRequest $serviceRequest): Response|RedirectResponse
    {
        Gate::authorize('respondAvailable', $serviceRequest);

        if (! $this->isOpen($serviceRequest)) {
            Inertia::flash('toast', ['type' => 'error', 'message' => __('This request is no longer available.')]);

            return to_route('available.index');
        }

        $serviceRequest->load(['property:id,name,bedrooms', 'service:id,name']);

        return Inertia::render('available/show', [
            'serviceRequest' => $this->summary($serviceRequest),
        ]);
    }

    public function accept(Request $request, ServiceRequest $serviceRequest): RedirectResponse
    {
        Gate::authorize('respondAvailable', $serviceRequest);

        $profile = $request->user()->providerProfile;

        $taken = DB::transaction(function () use ($serviceRequest, $profile): bool {
            // Se bloquea la fila: si dos proveedores aceptan a la vez, solo el primero la toma.
            $locked = ServiceRequest::whereKey($serviceRequest->id)->lockForUpdate()->first();

            if ($locked === null || ! $this->isOpen($locked)) {
                return false;
            }

            $locked->update([
                'provider_profile_id' => $profile->id,
                'status' => ServiceRequestStatus::InProgress,
            ]);
            $locked->ensureTasks();

            return true;
        });

        if (! $taken) {
            Inertia::flash('toast', ['type' => 'error', 'message' => __('This request is no longer available.')]);

            return to_route('available.index');
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Request accepted. You can find it in your jobs.')]);

        return to_route('jobs.show', $serviceRequest);
    }

    // Abierta = pendiente, sin proveedor y con fecha que todavía no pasó.
    private function isOpen(ServiceRequest $serviceRequest): bool
    {
        return $serviceRequest->status === ServiceRequestStatus::Pending
            && $serviceRequest->provider_profile_id === null
            && ! $serviceRequest->scheduled_for->isBefore(today());
    }

    // La dirección y las instrucciones de acceso no se envían: se revelan al aceptar.
    private function summary(ServiceRequest $serviceRequest): array
    {
        return [
            'id' => $serviceRequest->id,
            'service' => $serviceRequest->service->name,
            'property' => $serviceRequest->property->name,
            'bedrooms' => $serviceRequest->property->bedrooms,
            'scheduled_for' => $serviceRequest->scheduled_for->format('Y-m-d'),
            'notes' => $serviceRequest->notes,
        ];
    }
}
