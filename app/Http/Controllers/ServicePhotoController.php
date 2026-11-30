<?php

namespace App\Http\Controllers;

use App\Models\ServicePhoto;
use App\Models\ServiceRequest;
use App\Services\PhotoStorage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ServicePhotoController extends Controller
{
    public const MAX_PHOTOS = 30;

    private const KINDS = ['before', 'after'];

    public function store(Request $request, ServiceRequest $serviceRequest, PhotoStorage $storage): RedirectResponse
    {
        Gate::authorize('workJob', $serviceRequest);

        $data = $request->validate([
            'photo' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
            'kind' => ['required', Rule::in(self::KINDS)],
        ]);

        if ($serviceRequest->photos()->count() >= self::MAX_PHOTOS) {
            throw ValidationException::withMessages([
                'photo' => __('You reached the limit of :max photos for this job.', ['max' => self::MAX_PHOTOS]),
            ]);
        }

        $path = $storage->store($request->file('photo'), $serviceRequest);

        $serviceRequest->photos()->create([
            'user_id' => $request->user()->id,
            'kind' => $data['kind'],
            'path' => $path,
        ]);

        return back();
    }

    public function show(ServicePhoto $photo): StreamedResponse
    {
        Gate::authorize('view', $photo);

        abort_unless(Storage::disk('local')->exists($photo->path), 404);

        return Storage::disk('local')->response($photo->path, null, [
            'Cache-Control' => 'private, max-age=3600',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function destroy(ServiceRequest $serviceRequest, ServicePhoto $photo): RedirectResponse
    {
        // La foto debe pertenecer a este trabajo, y las de un reporte se borran con su reporte.
        abort_unless($photo->service_request_id === $serviceRequest->id, 404);
        abort_if($photo->service_issue_id !== null, 404);

        Gate::authorize('delete', $photo);

        Storage::disk('local')->delete($photo->path);
        $photo->delete();

        return back();
    }
}