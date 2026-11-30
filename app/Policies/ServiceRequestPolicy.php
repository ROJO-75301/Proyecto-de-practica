<?php

namespace App\Policies;

use App\Enums\ServiceRequestStatus;
use App\Enums\UserRole;
use App\Models\ServiceRequest;
use App\Models\User;

class ServiceRequestPolicy
{
    // El administrador puede todo.
    public function before(User $user, string $ability): ?bool
    {
        return $user->role === UserRole::Admin ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return $user->role === UserRole::Host;
    }

    public function create(User $user): bool
    {
        return $user->role === UserRole::Host;
    }

    // El anfitrión solo cancela solicitudes propias que aún no están en curso.
    public function cancel(User $user, ServiceRequest $serviceRequest): bool
    {
        return $serviceRequest->property->user_id === $user->id
            && in_array($serviceRequest->status, [
                ServiceRequestStatus::Pending,
                ServiceRequestStatus::Assigned,
            ], true);
    }

    // El proveedor solo responde a trabajos que le asignaron a él, sin responder aún.
    public function respond(User $user, ServiceRequest $serviceRequest): bool
    {
        return $this->isAssignedProvider($user, $serviceRequest)
            && $serviceRequest->status === ServiceRequestStatus::Assigned;
    }

    // El proveedor con perfil puede ver y tomar solicitudes de los servicios que ofrece.
    public function respondAvailable(User $user, ServiceRequest $serviceRequest): bool
    {
        return $user->hasProviderProfile()
            && $user->providerProfile->services()->whereKey($serviceRequest->service_id)->exists();
    }

    // El proveedor ve el trabajo (con su lista de tareas) una vez aceptado, y también al terminarlo.
    public function viewJob(User $user, ServiceRequest $serviceRequest): bool
    {
        return $this->isAssignedProvider($user, $serviceRequest)
            && in_array($serviceRequest->status, [
                ServiceRequestStatus::InProgress,
                ServiceRequestStatus::Completed,
            ], true);
    }

    // Solo se trabaja (marcar tareas, subir fotos, reportar, completar) mientras el trabajo está en proceso.
    public function workJob(User $user, ServiceRequest $serviceRequest): bool
    {
        return $this->isAssignedProvider($user, $serviceRequest)
            && $serviceRequest->status === ServiceRequestStatus::InProgress;
    }

    // El anfitrión ve el reporte del servicio (tareas, fotos y problemas) mientras está en proceso o ya completado.
    public function viewReport(User $user, ServiceRequest $serviceRequest): bool
    {
        return $user->role === UserRole::Host
            && $serviceRequest->property->user_id === $user->id
            && in_array($serviceRequest->status, [
                ServiceRequestStatus::InProgress,
                ServiceRequestStatus::Completed,
            ], true);
    }

    // Leer el chat: lo ven los dos participantes mientras la solicitud no esté cancelada.
    public function viewChat(User $user, ServiceRequest $serviceRequest): bool
    {
        return $this->participatesInChat($user, $serviceRequest)
            && in_array($serviceRequest->status, [
                ServiceRequestStatus::Assigned,
                ServiceRequestStatus::InProgress,
                ServiceRequestStatus::Completed,
            ], true);
    }

    // Escribir en el chat: solo mientras el trabajo está asignado o en proceso.
    public function sendMessage(User $user, ServiceRequest $serviceRequest): bool
    {
        return $this->participatesInChat($user, $serviceRequest)
            && in_array($serviceRequest->status, [
                ServiceRequestStatus::Assigned,
                ServiceRequestStatus::InProgress,
            ], true);
    }

    // Participantes del chat: el anfitrión dueño de la propiedad y el proveedor asignado.
    private function participatesInChat(User $user, ServiceRequest $serviceRequest): bool
    {
        if ($serviceRequest->provider_profile_id === null) {
            return false;
        }

        if ($user->role === UserRole::Host) {
            return $serviceRequest->property->user_id === $user->id;
        }

        return $this->isAssignedProvider($user, $serviceRequest);
    }

    // Proveedor al que está asignada esta solicitud.
    private function isAssignedProvider(User $user, ServiceRequest $serviceRequest): bool
    {
        return $user->hasProviderProfile()
            && $serviceRequest->provider_profile_id !== null
            && (int) $serviceRequest->provider_profile_id === (int) $user->providerProfile->id;
    }
}