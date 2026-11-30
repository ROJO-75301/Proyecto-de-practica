<?php

namespace App\Policies;

use App\Enums\ServiceRequestStatus;
use App\Enums\UserRole;
use App\Models\ServicePhoto;
use App\Models\User;

class ServicePhotoPolicy
{
    // El administrador puede todo.
    public function before(User $user, string $ability): ?bool
    {
        return $user->role === UserRole::Admin ? true : null;
    }

    // Ver una foto: el anfitrión dueño de la propiedad y el proveedor asignado a ese trabajo.
    public function view(User $user, ServicePhoto $photo): bool
    {
        $serviceRequest = $photo->serviceRequest;

        if ($user->role === UserRole::Host) {
            return $serviceRequest->property->user_id === $user->id;
        }

        return $user->hasProviderProfile()
            && $serviceRequest->provider_profile_id !== null
            && (int) $serviceRequest->provider_profile_id === (int) $user->providerProfile->id
            && in_array($serviceRequest->status, [
                ServiceRequestStatus::InProgress,
                ServiceRequestStatus::Completed,
            ], true);
    }

    // Borrar: solo quien subió la foto, mientras el trabajo siga en proceso.
    public function delete(User $user, ServicePhoto $photo): bool
    {
        return $photo->user_id === $user->id
            && $user->hasProviderProfile()
            && $photo->serviceRequest->status === ServiceRequestStatus::InProgress;
    }
}