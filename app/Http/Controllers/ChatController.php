<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\ChatMessage;
use App\Models\ServiceRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ChatController extends Controller
{
    public function show(Request $request, ServiceRequest $serviceRequest): Response
    {
        Gate::authorize('viewChat', $serviceRequest);

        $user = $request->user();

        $serviceRequest->load([
            'property.user:id,name',
            'service:id,name',
            'providerProfile.user:id,name',
        ]);

        // Solo los mensajes con el proveedor asignado ahora.
        $messages = $serviceRequest->chatMessages()
            ->where('provider_profile_id', $serviceRequest->provider_profile_id)
            ->with('user:id,name')
            ->orderBy('id')
            ->get()
            ->map(fn (ChatMessage $message) => [
                'id' => $message->id,
                'body' => $message->body,
                'mine' => $message->user_id === $user->id,
                'author' => $message->user->name,
                'created_at' => $message->created_at->toIso8601String(),
            ]);

        $counterpart = $user->role === UserRole::Host
            ? $serviceRequest->providerProfile->user->name
            : $serviceRequest->property->user->name;

        return Inertia::render('chat/show', [
            'serviceRequest' => [
                'id' => $serviceRequest->id,
                'service' => $serviceRequest->service->name,
                'property' => $serviceRequest->property->name,
                'counterpart' => $counterpart,
            ],
            'messages' => $messages,
            'canSend' => Gate::allows('sendMessage', $serviceRequest),
        ]);
    }

    public function store(Request $request, ServiceRequest $serviceRequest): RedirectResponse
    {
        Gate::authorize('sendMessage', $serviceRequest);

        $data = $request->validate([
            'body' => ['required', 'string', 'max:1000'],
        ]);

        $serviceRequest->chatMessages()->create([
            'provider_profile_id' => $serviceRequest->provider_profile_id,
            'user_id' => $request->user()->id,
            'body' => $data['body'],
        ]);

        return back();
    }
}