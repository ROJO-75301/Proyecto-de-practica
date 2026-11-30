<?php

namespace Database\Seeders;

use App\Models\Province;
use Illuminate\Database\Seeder;

class ProvinceSeeder extends Seeder
{
    public function run(): void
    {
        $provinces = [
            'San José',
            'Alajuela',
            'Cartago',
            'Heredia',
            'Guanacaste',
            'Puntarenas',
            'Limón',
        ];

        foreach ($provinces as $name) {
            // Solo crea las que faltan: nunca pisa los cambios que haga el administrador.
            Province::firstOrCreate(['name' => $name]);
        }
    }
}
