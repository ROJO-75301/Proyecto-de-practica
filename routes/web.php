<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AvailableRequestController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\ProviderDirectoryController;
use App\Http\Controllers\ProviderProfileController;
use App\Http\Controllers\ServiceRequestController;
use App\Http\Controllers\ProviderJobController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\ServicePhotoController;
use App\Http\Controllers\ServiceIssueController;
use App\Http\Controllers\ServiceReportController;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});


Route::middleware(['auth', 'role:host'])->group(function () {
    Route::resource('properties', PropertyController::class)->except('show');
    Route::post('properties/{property}/calendar/sync', [PropertyController::class, 'syncCalendar'])->middleware('throttle:6,1')->name('properties.calendar.sync');
    Route::get('requests/{serviceRequest}/report', [ServiceReportController::class, 'show'])->name('requests.report');

    Route::get('providers', [ProviderDirectoryController::class, 'index'])->name('providers.index');
    Route::get('providers/{providerProfile}', [ProviderDirectoryController::class, 'show'])->name('providers.show');
});



Route::middleware(['auth', 'role:provider'])->group(function () {
    Route::get('provider/profile', [ProviderProfileController::class, 'edit'])->name('provider.profile.edit');
    Route::put('provider/profile', [ProviderProfileController::class, 'update'])->name('provider.profile.update');

    Route::get('available', [AvailableRequestController::class, 'index'])->name('available.index');
    Route::get('available/{serviceRequest}', [AvailableRequestController::class, 'show'])->name('available.show');
    Route::patch('available/{serviceRequest}/accept', [AvailableRequestController::class, 'accept'])->name('available.accept');

    Route::get('jobs', [ProviderJobController::class, 'index'])->name('jobs.index');
    Route::get('jobs/{serviceRequest}', [ProviderJobController::class, 'show'])->name('jobs.show');
    Route::patch('jobs/{serviceRequest}/accept', [ProviderJobController::class, 'accept'])->name('jobs.accept');
    Route::patch('jobs/{serviceRequest}/reject', [ProviderJobController::class, 'reject'])->name('jobs.reject');
    Route::patch('jobs/{serviceRequest}/tasks/{task}', [ProviderJobController::class, 'toggleTask'])->name('jobs.tasks.toggle');
    Route::patch('jobs/{serviceRequest}/complete', [ProviderJobController::class, 'complete'])->name('jobs.complete');

    Route::post('jobs/{serviceRequest}/photos', [ServicePhotoController::class, 'store'])
        ->middleware('throttle:30,1')
        ->name('jobs.photos.store');
    Route::delete('jobs/{serviceRequest}/photos/{photo}', [ServicePhotoController::class, 'destroy'])->name('jobs.photos.destroy');

    Route::post('jobs/{serviceRequest}/issues', [ServiceIssueController::class, 'store'])
        ->middleware('throttle:20,1')
        ->name('jobs.issues.store');
    Route::delete('jobs/{serviceRequest}/issues/{issue}', [ServiceIssueController::class, 'destroy'])->name('jobs.issues.destroy');
});

Route::middleware(['auth', 'role:host'])->group(function () {
    Route::get('requests', [ServiceRequestController::class, 'index'])->name('requests.index');
    Route::get('requests/create', [ServiceRequestController::class, 'create'])->name('requests.create');
    Route::post('requests', [ServiceRequestController::class, 'store'])->name('requests.store');
    Route::patch('requests/{serviceRequest}/cancel', [ServiceRequestController::class, 'cancel'])->name('requests.cancel');
});

Route::get('jobs', [ProviderJobController::class, 'index'])->name('jobs.index');
Route::patch('jobs/{serviceRequest}/accept', [ProviderJobController::class, 'accept'])->name('jobs.accept');
Route::patch('jobs/{serviceRequest}/reject', [ProviderJobController::class, 'reject'])->name('jobs.reject');

Route::middleware(['auth', 'role:host,provider'])->group(function () {
    Route::get('chats/{serviceRequest}', [ChatController::class, 'show'])->name('chats.show');
    Route::post('chats/{serviceRequest}/messages', [ChatController::class, 'store'])
        ->middleware('throttle:20,1')
        ->name('chats.store');
    Route::get('photos/{photo}', [ServicePhotoController::class, 'show'])->name('photos.show');
});

require __DIR__.'/settings.php';
