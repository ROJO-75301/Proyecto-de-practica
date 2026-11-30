<?php

namespace App\Filament\Resources\ServiceRequests\Tables;

use App\Enums\ServiceRequestStatus;
use App\Models\ProviderProfile;
use App\Models\ServiceRequest;
use Filament\Actions\Action;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class ServiceRequestsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('scheduled_for')
            ->columns([
                TextColumn::make('property.name')->label('Property')->searchable(),
                TextColumn::make('service.name')
                    ->label('Service')
                    ->formatStateUsing(fn (string $state): string => __($state)),
                TextColumn::make('providerProfile.user.name')
                    ->label('Provider')
                    ->placeholder(__('Unassigned')),
                TextColumn::make('scheduled_for')->label('Date')->date()->sortable(),
                TextColumn::make('price')->label('Price'),
                TextColumn::make('status')->label('Status')->badge(),
            ])
            ->filters([
                SelectFilter::make('status')
                    ->label('Status')
                    ->options(ServiceRequestStatus::class),
            ])
            ->recordActions([
                Action::make('assign')
                    ->label(__('Assign provider'))
                    ->icon('heroicon-o-user-plus')
                    ->color('primary')
                    ->visible(fn (ServiceRequest $record): bool => in_array($record->status, [
                        ServiceRequestStatus::Pending,
                        ServiceRequestStatus::Assigned,
                    ], true))
                    ->fillForm(fn (ServiceRequest $record): array => [
                        'provider_profile_id' => $record->provider_profile_id,
                    ])
                    ->schema(fn (ServiceRequest $record): array => [
                        Select::make('provider_profile_id')
                            ->label('Provider')
                            ->options(fn (): array => ProviderProfile::approved()
                                ->whereHas('services', fn ($query) => $query->whereKey($record->service_id))
                                ->with('user:id,name', 'province:id,name')
                                ->get()
                                ->mapWithKeys(fn (ProviderProfile $profile): array => [
                                    $profile->id => "{$profile->user->name} — ".collect([$profile->province?->name, $profile->zone])->filter()->implode(' · '),
                                ])
                                ->all())
                            ->searchable()
                            ->required(),
                    ])
                    ->action(fn (ServiceRequest $record, array $data) => $record->update([
                        'provider_profile_id' => $data['provider_profile_id'],
                        'status' => ServiceRequestStatus::Assigned,
                    ])),
                EditAction::make(),
            ]);
    }
}