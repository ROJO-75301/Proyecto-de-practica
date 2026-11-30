<?php

namespace App\Http\Controllers;

use App\Models\ServiceIssue;
use App\Models\ServicePhoto;
use App\Models\ServiceRequest;
use App\Models\ServiceRequestTask;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ServiceReportController extends Controller
{
    public function show(ServiceRequest $serviceRequest): Response
    {
        Gate::authorize('viewReport', $serviceRequest);

        $serviceRequest->load([
            'property:id,name,address',
            'service:id,name',
            'providerProfile.user:id,name',
            'tasks',
            'photos',
            'issues.photos',
        ]);

        // Dirección relativa: la foto carga con la misma sesión sea cual sea el host.
        $photoUrl = fn (ServicePhoto $photo) => route('photos.show', $photo, false);

        return Inertia::render('requests/report', [
            'report' => [
                'id' => $serviceRequest->id,
                'service' => $serviceRequest->service->name,
                'property' => $serviceRequest->property->name,
                'address' => $serviceRequest->property->address,
                'provider' => $serviceRequest->providerProfile?->user->name,
                'scheduled_for' => $serviceRequest->scheduled_for->format('Y-m-d'),
                'status' => $serviceRequest->status->value,
            ],
            'tasks' => $serviceRequest->tasks->map(fn (ServiceRequestTask $task) => [
                'id' => $task->id,
                'title' => $task->title,
                'done' => $task->completed_at !== null,
            ]),
            'photos' => $serviceRequest->photos
                ->whereIn('kind', ['before', 'after'])
                ->values()
                ->map(fn (ServicePhoto $photo) => [
                    'id' => $photo->id,
                    'kind' => $photo->kind,
                    'url' => $photoUrl($photo),
                ]),
            'issues' => $serviceRequest->issues->map(fn (ServiceIssue $issue) => [
                'id' => $issue->id,
                'type' => $issue->type,
                'description' => $issue->description,
                'created_at' => $issue->created_at->toIso8601String(),
                'photos' => $issue->photos->map(fn (ServicePhoto $photo) => [
                    'id' => $photo->id,
                    'url' => $photoUrl($photo),
                ])->values(),
            ]),
        ]);
    }
}