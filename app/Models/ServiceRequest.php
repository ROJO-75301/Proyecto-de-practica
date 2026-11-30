<?php

namespace App\Models;

use App\Enums\ServiceRequestStatus;
use App\Observers\ServiceRequestObserver;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[ObservedBy([ServiceRequestObserver::class])]
class ServiceRequest extends Model
{
    protected $fillable = [
        'property_id',
        'service_id',
        'provider_profile_id',
        'scheduled_for',
        'notes',
        'status',
        'external_uid',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_for' => 'date:Y-m-d',
            'status' => ServiceRequestStatus::class,
        ];
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function providerProfile(): BelongsTo
    {
        return $this->belongsTo(ProviderProfile::class);
    }

    public function chatMessages(): HasMany
    {
        return $this->hasMany(ChatMessage::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(ServiceRequestTask::class)->orderBy('position')->orderBy('id');
    }

    public function photos(): HasMany
    {
        return $this->hasMany(ServicePhoto::class)->orderBy('id');
    }

    public function issues(): HasMany
    {
        return $this->hasMany(ServiceIssue::class)->orderBy('id');
    }

    /**
     * Copia la lista de tareas del servicio a esta solicitud. Solo lo hace una vez.
     */
    public function ensureTasks(): void
    {
        if ($this->tasks()->exists()) {
            return;
        }

        $this->service->tasks()
            ->where('is_active', true)
            ->orderBy('position')
            ->get()
            ->each(fn (ServiceTask $task) => $this->tasks()->create([
                'title' => $task->title,
                'position' => $task->position,
            ]));
    }
}