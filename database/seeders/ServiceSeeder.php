<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            [
                'code' => 'cleaning',
                'name' => 'Cleaning between guests',
                'description' => 'Full cleaning of the property after each guest leaves.',
            ],
            [
                'code' => 'laundry',
                'name' => 'Laundry',
                'description' => 'Washing, drying and folding sheets and towels.',
            ],
            [
                'code' => 'maintenance',
                'name' => 'Maintenance',
                'description' => 'Small repairs and upkeep of the property.',
            ],
            [
                'code' => 'photography',
                'name' => 'Photography',
                'description' => 'Professional photos of the property for the listing.',
            ],
        ];

        foreach ($services as $service) {
            // Solo crea los que faltan: nunca pisa los cambios que haga el administrador.
            Service::firstOrCreate(
                ['code' => $service['code']],
                $service + ['is_active' => true],
            );
        }
    }
}