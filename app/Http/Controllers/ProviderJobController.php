<?php

namespace App\Http\Controllers;

use App\Enums\ServiceRequestStatus;
use App\Models\ServiceIssue;
use App\Models\ServicePhoto;
use App\Models\ServiceRequest;
use App\Models\ServiceRequestTask;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ProviderJobController extends Controller
{
    public function index(Request $request): Response
    {
        $profile = $request->user()->providerProfile;

        $jobs = $profile
            ? $profile->serviceRequests()
                ->with(['property:id,name,address,access_instructions', 'service:id,name'])
                ->orderBy('scheduled_for')
                ->get()
                ->map(fn (ServiceRequest $job) => [
                    'id' => $job->id,
                    'service' => $job->service->name,
                    'property' => $job->property->name,
                    'address' => $job->property->address,
                    'scheduled_for' => $job->scheduled_for->format('Y-m-d'),
                    'notes' => $job->notes,
                    'status' => $job->status->value,
                    // Las instrucciones de acceso se revelan solo tras aceptar el trabajo.
                    'access_instructions' => in_array($job->status, [
                        ServiceRequestStatus::InProgress,
                        ServiceRequestStatus::Completed,
                    ], true) ? $job->property->access_instructions : null,
                    'can_respond' => Gate::allows('respond', $job),
                    'can_chat' => Gate::allows('viewChat', $job),
                    'can_open' => Gate::allows('viewJob', $job),
                ])
            : collect();

        return Inertia::render('jobs/index', [
            'jobs' => $jobs,
        ]);
    }

    public function show(Request $request, ServiceRequest $serviceRequest): Response
    {
        Gate::authorize('viewJob', $serviceRequest);

        // Trabajos aceptados antes de existir las listas (o desde el panel) también tienen tareas.
        if ($serviceRequest->status === ServiceRequestStatus::InProgress) {
            $serviceRequest->ensureTasks();
        }

        $serviceRequest->load([
            'property:id,name,address,access_instructions',
            'service:id,name',
            'tasks',
            'photos',
            'issues.photos',
        ]);

        $canWork = Gate::allows('workJob', $serviceRequest);

        return Inertia::render('jobs/show', [
            'job' => [
                'id' => $serviceRequest->id,
                'service' => $serviceRequest->service->name,
                'property' => $serviceRequest->property->name,
                'address' => $serviceRequest->property->address,
                'access_instructions' => $serviceRequest->property->access_instructions,
                'scheduled_for' => $serviceRequest->scheduled_for->format('Y-m-d'),
                'notes' => $serviceRequest->notes,
                'status' => $serviceRequest->status->value,
            ],
            'tasks' => $serviceRequest->tasks->map(fn (ServiceRequestTask $task) => [
                'id' => $task->id,
                'title' => $task->title,
                'done' => $task->completed_at !== null,
            ]),
            'canWork' => $canWork,
            'photos' => $serviceRequest->photos
                ->whereIn('kind', ['before', 'after'])
                ->values()
                ->map(fn (ServicePhoto $photo) => [
                    'id' => $photo->id,
                    'kind' => $photo->kind,
                    // Dirección relativa: la foto carga con la misma sesión sea cual sea el host.
                    'url' => route('photos.show', $photo, false),
                    'can_delete' => Gate::allows('delete', $photo),
                ]),
            'issues' => $serviceRequest->issues->map(fn (ServiceIssue $issue) => [
                'id' => $issue->id,
                'type' => $issue->type,
                'description' => $issue->description,
                'created_at' => $issue->created_at->toIso8601String(),
                'photo_url' => ($photo = $issue->photos->first()) ? route('photos.show', $photo, false) : null,
                'can_delete' => $canWork && $issue->user_id === $request->user()->id,
            ]),
        ]);
    }

    public function accept(ServiceRequest $serviceRequest): RedirectResponse
    {
        Gate::authorize('respond', $serviceRequest);

        $serviceRequest->update(['status' => ServiceRequestStatus::InProgress]);
        $serviceRequest->ensureTasks();

        return to_route('jobs.show', $serviceRequest);
    }

    public function reject(ServiceRequest $serviceRequest): RedirectResponse
    {
        Gate::authorize('respond', $serviceRequest);

        $serviceRequest->update([
            'provider_profile_id' => null,
            'status' => ServiceRequestStatus::Pending,
        ]);

        return to_route('jobs.index');
    }

    public function toggleTask(ServiceRequest $serviceRequest, ServiceRequestTask $task): RedirectResponse
    {
        Gate::authorize('workJob', $serviceRequest);

        // La tarea debe pertenecer a este trabajo, no a otro.
        abort_unless($task->service_request_id === $serviceRequest->id, 404);

        $task->update(['completed_at' => $task->completed_at ? null : now()]);

        return back();
    }

    public function complete(ServiceRequest $serviceRequest): RedirectResponse
    {
        Gate::authorize('workJob', $serviceRequest);

        if ($serviceRequest->tasks()->whereNull('completed_at')->exists()) {
            throw ValidationException::withMessages([
                'tasks' => __('Complete all the tasks before finishing the job.'),
            ]);
        }

        $serviceRequest->update(['status' => ServiceRequestStatus::Completed]);

        return to_route('jobs.show', $serviceRequest);
    }
}