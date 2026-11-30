<?php

namespace App\Observers;

use App\Enums\ServiceRequestStatus;
use App\Enums\UserRole;
use App\Models\ServiceRequest;
use App\Models\User;
use App\Notifications\ServiceRequestUpdated;
use Illuminate\Support\Facades\Notification;
use Throwable;

class ServiceRequestObserver
{
    public function created(ServiceRequest $serviceRequest): void
    {
        // Dirigida: el anfitrión la envió desde el perfil de un proveedor.
        if ($serviceRequest->status === ServiceRequestStatus::Assigned && $serviceRequest->provider_profile_id !== null) {
            $this->notify($this->host($serviceRequest), $serviceRequest, 'sent.host');
            $this->notify($this->provider($serviceRequest), $serviceRequest, 'directed.provider');

            return;
        }

        // Abierta: la verá cualquier proveedor del servicio.
        $this->notify($this->host($serviceRequest), $serviceRequest, 'created.host');
    }

    public function updated(ServiceRequest $serviceRequest): void
    {
        $statusChanged = $serviceRequest->wasChanged('status');
        $providerChanged = $serviceRequest->wasChanged('provider_profile_id');

        if (! $statusChanged && ! $providerChanged) {
            // Solo cambió la fecha (por el calendario de Airbnb o desde el panel).
            if ($serviceRequest->wasChanged('scheduled_for')) {
                $this->notifyReschedule($serviceRequest);
            }

            return;
        }

        $previous = $serviceRequest->getOriginal('status');

        switch ($serviceRequest->status) {
            case ServiceRequestStatus::Assigned:
                // También cuando el administrador cambia de proveedor sin cambiar el estado.
                $this->notify($this->provider($serviceRequest), $serviceRequest, 'assigned.provider');
                $this->notify($this->host($serviceRequest), $serviceRequest, 'assigned.host');
                break;

            case ServiceRequestStatus::InProgress:
                if ($statusChanged) {
                    $this->notify($this->host($serviceRequest), $serviceRequest, 'accepted.host');
                }
                break;

            case ServiceRequestStatus::Pending:
                // Volvió a pendiente desde asignada: el proveedor la rechazó y ahora queda abierta.
                if ($statusChanged && $previous === ServiceRequestStatus::Assigned) {
                    $this->notify($this->host($serviceRequest), $serviceRequest, 'rejected.host');
                }
                break;

            case ServiceRequestStatus::Cancelled:
                if ($statusChanged) {
                    $this->notify($this->host($serviceRequest), $serviceRequest, 'cancelled.host');
                    $this->notify($this->admins(), $serviceRequest, 'cancelled.admin');
                    $this->notify($this->provider($serviceRequest), $serviceRequest, 'cancelled.provider');
                }
                break;

            case ServiceRequestStatus::Completed:
                if ($statusChanged) {
                    $this->notify($this->host($serviceRequest), $serviceRequest, 'completed.host');
                }
                break;
        }
    }

    private function notifyReschedule(ServiceRequest $serviceRequest): void
    {
        $withProvider = [ServiceRequestStatus::Assigned, ServiceRequestStatus::InProgress];

        // Completadas y canceladas no se avisan: ya no hay nada que organizar.
        if (! in_array($serviceRequest->status, [ServiceRequestStatus::Pending, ...$withProvider], true)) {
            return;
        }

        $this->notify($this->host($serviceRequest), $serviceRequest, 'rescheduled.host');

        if (in_array($serviceRequest->status, $withProvider, true)) {
            $this->notify($this->provider($serviceRequest), $serviceRequest, 'rescheduled.provider');
        }
    }

    private function host(ServiceRequest $serviceRequest): ?User
    {
        return $serviceRequest->property?->user;
    }

    private function provider(ServiceRequest $serviceRequest): ?User
    {
        return $serviceRequest->providerProfile?->user;
    }

    private function admins()
    {
        return User::where('role', UserRole::Admin)->get();
    }

    /**
     * Envía el aviso sin que un fallo del correo rompa la acción del usuario.
     */
    private function notify(mixed $recipients, ServiceRequest $serviceRequest, string $event): void
    {
        if (blank($recipients)) {
            return;
        }

        try {
            Notification::send($recipients, new ServiceRequestUpdated($serviceRequest, $event));
        } catch (Throwable $exception) {
            report($exception);
        }
    }
}