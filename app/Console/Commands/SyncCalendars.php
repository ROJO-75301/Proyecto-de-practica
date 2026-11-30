<?php

namespace App\Console\Commands;

use App\Models\Property;
use App\Services\CalendarSyncService;
use Illuminate\Console\Command;
use RuntimeException;

class SyncCalendars extends Command
{
    protected $signature = 'calendars:sync {--property= : Sincronizar solo la propiedad con este id}';

    protected $description = 'Sincroniza los calendarios de Airbnb y crea las solicitudes de limpieza de cada salida';

    public function handle(CalendarSyncService $sync): int
    {
        $properties = Property::query()
            ->whereNotNull('ical_url')
            ->when($this->option('property'), fn ($query, $id) => $query->whereKey($id))
            ->get();

        $failures = 0;

        foreach ($properties as $property) {
            try {
                $result = $sync->sync($property);

                $this->info("Propiedad {$property->id}: {$result['created']} creadas, {$result['updated']} actualizadas, {$result['cancelled']} canceladas.");
            } catch (RuntimeException $exception) {
                $failures++;

                $this->error("Propiedad {$property->id}: {$exception->getMessage()}");
            }
        }

        $this->line("Calendarios revisados: {$properties->count()}.");

        return $failures > 0 ? self::FAILURE : self::SUCCESS;
    }
}