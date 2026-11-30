<?php

namespace App\Services;

use App\Enums\ServiceRequestStatus;
use App\Exceptions\CalendarSyncException;
use App\Models\Property;
use App\Models\Service;
use App\Models\ServiceRequest;
use App\Rules\SafeCalendarUrl;
use App\Support\IcalParser;
use Carbon\CarbonImmutable;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

class CalendarSyncService
{
    private const MAX_BYTES = 2_000_000;

    /**
     * Sincroniza el calendario de una propiedad.
     *
     * @return array{created: int, updated: int, cancelled: int}
     *
     * @throws CalendarSyncException con un mensaje seguro de mostrar al anfitrión
     */
    public function sync(Property $property): array
    {
        try {
            $result = $this->run($property);
        } catch (CalendarSyncException $exception) {
            // Error previsto: su mensaje es seguro de mostrar.
            $this->recordError($property, $exception->getMessage());

            throw $exception;
        } catch (Throwable $exception) {
            // Cualquier otro fallo (base de datos, código...) no se muestra al usuario:
            // podría revelar datos internos o el enlace secreto del calendario.
            Log::warning('Calendar sync failed', [
                'property_id' => $property->id,
                'exception' => $exception::class,
                // El mensaje original puede incluir datos sensibles: solo se registra en desarrollo.
                'detail' => app()->environment('local') ? $exception->getMessage() : null,
                'at' => basename($exception->getFile()).':'.$exception->getLine(),
            ]);

            $message = __('Unexpected error while reading the calendar.');
            $this->recordError($property, $message);

            throw new CalendarSyncException($message);
        }

        $property->forceFill(['ical_synced_at' => now(), 'ical_sync_error' => null])->save();

        return $result;
    }

    private function recordError(Property $property, string $message): void
    {
        $property->forceFill(['ical_sync_error' => Str::limit($message, 250, '')])->save();
    }

    private function run(Property $property): array
    {
        $url = (string) $property->ical_url;

        if ($problem = SafeCalendarUrl::problem($url)) {
            throw new CalendarSyncException($problem);
        }

        $events = IcalParser::events($this->download($url));

        return $this->apply($property, $events);
    }

    private function download(string $url): string
    {
        try {
            $response = Http::timeout(15)
                ->withOptions(['allow_redirects' => false])
                ->withHeaders(['Accept' => 'text/calendar, text/plain, */*'])
                ->get($url);
        } catch (ConnectionException) {
            throw new CalendarSyncException(__('Could not connect to the calendar link.'));
        }

        if (! $response->successful()) {
            throw new CalendarSyncException(
                __('The calendar could not be downloaded (HTTP :status).', ['status' => $response->status()]),
            );
        }

        $body = $response->body();

        if (strlen($body) > self::MAX_BYTES) {
            throw new CalendarSyncException(__('The calendar is too large.'));
        }

        if (! str_contains($body, 'BEGIN:VCALENDAR')) {
            throw new CalendarSyncException(__('The link does not look like a calendar (iCal) file.'));
        }

        return $body;
    }

    /**
     * @param  array<int, array{uid: string, start: CarbonImmutable, end: CarbonImmutable, summary: string, cancelled: bool}>  $events
     * @return array{created: int, updated: int, cancelled: int}
     */
    private function apply(Property $property, array $events): array
    {
        $cleaning = Service::where('code', Service::CLEANING_CODE)->first();

        if ($cleaning === null) {
            throw new CalendarSyncException(__('The cleaning service is not available.'));
        }

        $today = CarbonImmutable::today();
        $open = [ServiceRequestStatus::Pending, ServiceRequestStatus::Assigned];
        $created = 0;
        $updated = 0;
        $cancelled = 0;
        $seen = [];

        foreach ($events as $event) {
            if ($event['cancelled'] || ! $this->isReservation($event['summary'])) {
                continue;
            }

            // El día de la limpieza es el de salida del huésped.
            $checkout = $event['end'];

            if ($checkout->lessThan($today)) {
                continue;
            }

            $seen[$event['uid']] = true;

            $serviceRequest = ServiceRequest::firstOrCreate(
                ['property_id' => $property->id, 'external_uid' => $event['uid']],
                [
                    'service_id' => $cleaning->id,
                    'scheduled_for' => $checkout->toDateString(),
                    'notes' => __('Created automatically from the property calendar (guest check-out).'),
                    'status' => ServiceRequestStatus::Pending,
                ],
            );

            if ($serviceRequest->wasRecentlyCreated) {
                $created++;

                continue;
            }

            // La reserva cambió de fecha: se actualiza si el trabajo aún no está en curso.
            if (
                $serviceRequest->scheduled_for->toDateString() !== $checkout->toDateString()
                && in_array($serviceRequest->status, $open, true)
            ) {
                $serviceRequest->update(['scheduled_for' => $checkout->toDateString()]);
                $updated++;
            }
        }

        // Reservas que ya no están en el calendario: se cancelan sus solicitudes abiertas.
        ServiceRequest::query()
            ->where('property_id', $property->id)
            ->whereNotNull('external_uid')
            ->whereIn('status', array_map(fn (ServiceRequestStatus $status) => $status->value, $open))
            ->whereDate('scheduled_for', '>=', $today->toDateString())
            ->get()
            ->each(function (ServiceRequest $serviceRequest) use ($seen, &$cancelled): void {
                if (isset($seen[$serviceRequest->external_uid])) {
                    return;
                }

                $serviceRequest->update(['status' => ServiceRequestStatus::Cancelled]);
                $cancelled++;
            });

        return compact('created', 'updated', 'cancelled');
    }

    // Los bloqueos del anfitrión ("Airbnb (Not available)") no son reservas.
    private function isReservation(string $summary): bool
    {
        return ! preg_match('/not available|unavailable|blocked|closed/i', $summary);
    }
}