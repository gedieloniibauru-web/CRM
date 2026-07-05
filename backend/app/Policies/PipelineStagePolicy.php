<?php

namespace App\Policies;

use App\Models\User;

class PipelineStagePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Gestor']);
    }

    public function update(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Gestor']);
    }

    public function delete(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Gestor']);
    }
}
