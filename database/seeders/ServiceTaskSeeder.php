<?php

namespace Database\Seeders;

use App\Models\Service;
use App\Models\ServiceTask;
use Illuminate\Database\Seeder;

class ServiceTaskSeeder extends Seeder
{
    public function run(): void
    {
        $templates = [
            'cleaning' => [
                'Strip the beds and collect used linens',
                'Make the beds with fresh linens',
                'Clean and disinfect bathrooms',
                'Clean the kitchen and appliances',
                'Dust and wipe surfaces',
                'Vacuum and mop floors',
                'Empty the trash and replace bags',
                'Restock supplies (soap, toilet paper, towels)',
                'Check for left-behind items and damage',
            ],
            'laundry' => [
                'Collect sheets and towels',
                'Wash and dry',
                'Fold and package',
                'Return to the property',
            ],
            'maintenance' => [
                'Inspect the issue',
                'Repair or replace what is needed',
                'Test that everything works',
                'Clean up the work area',
            ],
            'photography' => [
                'Tidy the spaces before shooting',
                'Photograph each room',
                'Photograph exteriors and outdoor areas',
                'Deliver the final photos to the host',
            ],
        ];

        foreach ($templates as $code => $titles) {
            $service = Service::where('code', $code)->first();

            if ($service === null) {
                $this->command?->warn("No hay un servicio con el código '{$code}': se omite.");

                continue;
            }

            foreach ($titles as $index => $title) {
                // Solo crea las que faltan: puedes ejecutarlo varias veces sin duplicar.
                ServiceTask::firstOrCreate(
                    ['service_id' => $service->id, 'title' => $title],
                    ['position' => $index + 1, 'is_active' => true],
                );
            }
        }
    }
}