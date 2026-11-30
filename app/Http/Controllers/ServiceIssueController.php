<?php

namespace App\Http\Controllers;

use App\Models\ServiceIssue;
use App\Models\ServiceRequest;
use App\Services\PhotoStorage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ServiceIssueController extends Controller
{
    private const TYPES = ['broken', 'missing', 'misplaced'];

    private const MAX_ISSUES = 30;

    public function store(Request $request, ServiceRequest $serviceRequest, PhotoStorage $storage): RedirectResponse
    {
        Gate::authorize('workJob', $serviceRequest);

        $data = $request->validate([
            'type' => ['required', Rule::in(self::TYPES)],
            'description' => ['required', 'string', 'max:1000'],
            'photo' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
        ]);

        if ($serviceRequest->issues()->count() >= self::MAX_ISSUES) {
            throw ValidationException::withMessages([
                'description' => __('You reached the limit of :max reports for this job.', ['max' => self::MAX_ISSUES]),
            ]);
        }

        if ($request->hasFile('photo') && $serviceRequest->photos()->count() >= ServicePhotoController::MAX_PHOTOS) {
            throw ValidationException::withMessages([
                'photo' => __('You reached the limit of :max photos for this job.', ['max' => ServicePhotoController::MAX_PHOTOS]),
            ]);
        }

        // La foto se procesa primero: si no es válida, no se guarda nada.
        $path = $request->hasFile('photo')
            ? $storage->store($request->file('photo'), $serviceRequest)
            : null;

        $issue = $serviceRequest->issues()->create([
            'user_id' => $request->user()->id,
            'type' => $data['type'],
            'description' => $data['description'],
        ]);

        if ($path !== null) {
            $serviceRequest->photos()->create([
                'service_issue_id' => $issue->id,
                'user_id' => $request->user()->id,
                'kind' => 'issue',
                'path' => $path,
            ]);
        }

        return back();
    }

    public function destroy(Request $request, ServiceRequest $serviceRequest, ServiceIssue $issue): RedirectResponse
    {
        Gate::authorize('workJob', $serviceRequest);

        // Solo se borran reportes propios y de este trabajo.
        abort_unless(
            $issue->service_request_id === $serviceRequest->id && $issue->user_id === $request->user()->id,
            404,
        );

        foreach ($issue->photos as $photo) {
            Storage::disk('local')->delete($photo->path);
            $photo->delete();
        }

        $issue->delete();

        return back();
    }
}