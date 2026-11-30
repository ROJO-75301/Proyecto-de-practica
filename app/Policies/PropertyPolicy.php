<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Property;
use App\Models\User;

class PropertyPolicy
{
    // El administrador puede todo (así también lo verá el panel de Filament).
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

    public function view(User $user, Property $property): bool
    {
        return $property->user_id === $user->id;
    }

    public function update(User $user, Property $property): bool
    {
        return $property->user_id === $user->id;
    }

    public function delete(User $user, Property $property): bool
    {
        return $property->user_id === $user->id;
    }
}