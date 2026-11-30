<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Property extends Model
{
    protected $fillable = [
        'name',
        'address',
        'latitude',
        'longitude',
        'bedrooms',
        'access_instructions',
        'ical_url',
    ];

    // El enlace del calendario es un secreto: no viaja en las listas.
    protected $hidden = [
        'ical_url',
    ];

    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
            'bedrooms' => 'integer',
            'ical_url' => 'encrypted',
            'ical_synced_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}