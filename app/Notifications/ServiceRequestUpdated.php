<?php

namespace App\Notifications;

use App\Enums\UserRole;
use App\Models\ServiceRequest;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ServiceRequestUpdated extends Notification
{
    public function __construct(
        public ServiceRequest $serviceRequest,
        public string $event,
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $request = $this->serviceRequest->loadMissing(['property', 'service']);

        return (new MailMessage)
            ->subject($this->subject())
            ->greeting(__('Hello :name,', ['name' => $notifiable->name]))
            ->line($this->message())
            ->line(__('Service').': '.__($request->service->name))
            ->line(__('Property').': '.$request->property->name)
            ->line(__('Date').': '.$request->scheduled_for->isoFormat('LL'))
            ->action($this->actionLabel($notifiable), $this->actionUrl($notifiable));
    }

    private function subject(): string
    {
        return match ($this->event) {
            'created.host' => __('We received your service request'),
            'sent.host' => __('Your service request was sent'),
            'directed.provider' => __('You have a new service request'),
            'assigned.provider' => __('You have a new job assigned'),
            'assigned.host' => __('A provider was assigned to your request'),
            'accepted.host' => __('Your service request was accepted'),
            'rejected.host' => __('The provider rejected your request'),
            'cancelled.provider' => __('A job was cancelled'),
            'cancelled.admin' => __('A service request was cancelled'),
            'cancelled.host' => __('Your service request was cancelled'),
            'completed.host' => __('Your service was completed'),
            'rescheduled.provider' => __('The date of a job changed'),
            'rescheduled.host' => __('The date of your service request changed'),
            default => __('Your service request was updated'),
        };
    }

    private function message(): string
    {
        return match ($this->event) {
            'created.host' => __('Your service request was received. A provider will accept it soon.'),
            'sent.host' => __('Your service request was sent to the provider. You will be notified when they respond.'),
            'directed.provider' => __('A host sent you a service request. Please accept or reject it.'),
            'assigned.provider' => __('An administrator assigned you a new job. Please accept or reject it.'),
            'assigned.host' => __('A provider was assigned to your service request. You will be notified when they respond.'),
            'accepted.host' => __('The provider accepted your service request and it is now in progress.'),
            'rejected.host' => __('The provider rejected your service request. It is now open for other providers to accept.'),
            'cancelled.provider' => __('This job was cancelled. You do not need to do anything.'),
            'cancelled.admin' => __('This service request was cancelled.'),
            'cancelled.host' => __('Your service request was cancelled.'),
            'completed.host' => __('Your service was completed.'),
            'rescheduled.provider' => __('The date of this job changed. Please check the new date.'),
            'rescheduled.host' => __('The date of your service request changed.'),
            default => __('The status of your service request changed.'),
        };
    }

    private function actionLabel(object $notifiable): string
    {
        return match ($notifiable->role) {
            UserRole::Admin => __('Open admin panel'),
            UserRole::Provider => __('View my jobs'),
            default => __('View my requests'),
        };
    }

    private function actionUrl(object $notifiable): string
    {
        return match ($notifiable->role) {
            UserRole::Admin => url('/admin'),
            UserRole::Provider => route('jobs.index'),
            default => route('requests.index'),
        };
    }
}