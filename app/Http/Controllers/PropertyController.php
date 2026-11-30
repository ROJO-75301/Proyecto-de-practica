<?php

namespace App\Http\Controllers;

use App\Http\Requests\PropertyRequest;
use App\Models\Property;
use App\Services\CalendarSyncService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class PropertyController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Property::class);

        return Inertia::render('properties/index', [
            'properties' => $request->user()->properties()->latest()->get(),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Property::class);

        return Inertia::render('properties/create');
    }

    public function store(PropertyRequest $request, CalendarSyncService $sync): RedirectResponse
    {
        Gate::authorize('create', Property::class);

        $property = $request->user()->properties()->create($request->validated());

        $this->syncQuietly($property, $sync);

        return to_route('properties.index');
    }

    public function edit(Property $property): Response
    {
        Gate::authorize('update', $property);

        return Inertia::render('properties/edit', [
            'property' => $property->makeVisible('ical_url'),
        ]);
    }

    public function update(PropertyRequest $request, Property $property, CalendarSyncService $sync): RedirectResponse
    {
        Gate::authorize('update', $property);

        $property->update($request->validated());

        if (blank($property->ical_url)) {
            $property->forceFill(['ical_synced_at' => null, 'ical_sync_error' => null])->save();
        } elseif ($property->wasChanged('ical_url')) {
            $this->syncQuietly($property, $sync);
        }

        return to_route('properties.index');
    }

    public function destroy(Property $property): RedirectResponse
    {
        Gate::authorize('delete', $property);

        $property->delete();

        return to_route('properties.index');
    }

    public function syncCalendar(Property $property, CalendarSyncService $sync): RedirectResponse
    {
        Gate::authorize('update', $property);

        $this->syncQuietly($property, $sync);

        return back();
    }

    // El resultado (o el error) queda guardado en la propiedad y se muestra en la pantalla de edición.
    private function syncQuietly(Property $property, CalendarSyncService $sync): void
    {
        if (blank($property->ical_url)) {
            return;
        }

        try {
            $sync->sync($property);
        } catch (RuntimeException) {
            // El error ya se guardó en ical_sync_error.
        }
    }
}