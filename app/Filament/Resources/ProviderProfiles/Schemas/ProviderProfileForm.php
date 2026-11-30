<?php

namespace App\Filament\Resources\ProviderProfiles\Schemas;

use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class ProviderProfileForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Select::make('user_id')
                    ->relationship('user', 'name')
                    ->required(),
                Select::make('province_id')
                    ->label(__('Province'))
                    ->relationship('province', 'name')
                    ->required(),
                TextInput::make('zone')
                    ->required(),
                TextInput::make('phone')
                    ->tel()
                    ->maxLength(20),
            ]);
    }
}
