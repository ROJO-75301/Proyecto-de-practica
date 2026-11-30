<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProviderProfileRequest;
use App\Models\Province;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProviderProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $profile = $request->user()->providerProfile;

        return Inertia::render('provider/profile', [
            'profile' => $profile ? [
                'province_id' => $profile->province_id,
                'zone' => $profile->zone,
                'phone' => $profile->phone,
                'service_ids' => $profile->services()->pluck('services.id'),
            ] : null,
            'provinces' => Province::orderBy('name')->get(['id', 'name']),
            'services' => Service::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'description']),
        ]);
    }

    public function update(ProviderProfileRequest $request): RedirectResponse
    {
        $profile = $request->user()->providerProfile()->updateOrCreate(
            [],
            [
                'province_id' => $request->validated('province_id'),
                'zone' => $request->validated('zone'),
                'phone' => $request->validated('phone'),
            ],
        );

        $profile->services()->sync($request->validated('services'));

        return to_route('provider.profile.edit');
    }
}
