<?php

namespace App\Filament\Resources\ProviderProfiles\Tables;

use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class ProviderProfilesTable
{
    public static function configure(Table $table): Table
    {
        // Sin aprobar ni rechazar: un proveedor puede recibir solicitudes en cuanto crea su perfil.
        return $table
            ->columns([
                TextColumn::make('user.name')->label('Provider')->searchable(),
                TextColumn::make('user.email')->label('Email')->searchable(),
                TextColumn::make('phone')->label('Phone')->searchable(),
                TextColumn::make('province.name')->label('Province')->searchable(),
                TextColumn::make('zone')->label('Zone')->searchable(),
                TextColumn::make('services.name')->label('Services')->badge(),
            ])
            ->recordActions([
                EditAction::make(),
            ]);
    }
}
