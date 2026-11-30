import { Form, Link } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import LocationPicker from '@/components/location-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { index } from '@/routes/properties';

export type Property = {
    id: number;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    bedrooms: number;
    access_instructions: string | null;
    ical_url?: string | null;
    ical_synced_at?: string | null;
    ical_sync_error?: string | null;
};

type Props = {
    action: {
        action: string;
        method: 'get' | 'post' | 'put' | 'patch' | 'delete';
    };
    property?: Property;
    submitLabel: string;
};

export default function PropertyForm({ action, property, submitLabel }: Props) {
    const { t } = useTranslation();

    const [position, setPosition] = useState<{ lat: number; lng: number } | null>(
        property ? { lat: property.latitude, lng: property.longitude } : null,
    );

    return (
        <Form {...action} disableWhileProcessing className="flex max-w-2xl flex-col gap-6">
            {({ processing, errors }) => (
                <>
                    <div className="grid gap-2">
                        <Label htmlFor="name">{t('Property name')}</Label>
                        <Input
                            id="name"
                            name="name"
                            required
                            autoFocus
                            defaultValue={property?.name}
                            placeholder={t('Beach house')}
                        />
                        <InputError message={errors.name} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="address">{t('Address')}</Label>
                        <Input
                            id="address"
                            name="address"
                            required
                            defaultValue={property?.address}
                            placeholder={t('Street, city')}
                        />
                        <InputError message={errors.address} />
                    </div>

                    <div className="grid gap-2">
                        <Label>{t('Location')}</Label>
                        <p className="text-sm text-muted-foreground">
                            {t('Click on the map to mark the exact spot.')}
                        </p>
                        <LocationPicker
                            latitude={position?.lat ?? null}
                            longitude={position?.lng ?? null}
                            onChange={(lat, lng) => setPosition({ lat, lng })}
                        />
                        <input type="hidden" name="latitude" value={position ? position.lat.toFixed(7) : ''} />
                        <input type="hidden" name="longitude" value={position ? position.lng.toFixed(7) : ''} />
                        <p className="text-sm text-muted-foreground">
                            {position
                                ? t('Selected: :lat, :lng', {
                                      lat: position.lat.toFixed(5),
                                      lng: position.lng.toFixed(5),
                                  })
                                : t('No location selected yet.')}
                        </p>
                        <InputError message={errors.latitude ?? errors.longitude} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="bedrooms">{t('Bedrooms')}</Label>
                        <Input
                            id="bedrooms"
                            name="bedrooms"
                            type="number"
                            min={0}
                            max={50}
                            required
                            defaultValue={property?.bedrooms ?? 1}
                        />
                        <InputError message={errors.bedrooms} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="access_instructions">{t('Access instructions')}</Label>
                        <textarea
                            id="access_instructions"
                            name="access_instructions"
                            rows={4}
                            defaultValue={property?.access_instructions ?? ''}
                            placeholder={t('Lockbox code, parking, door codes…')}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        />
                        <InputError message={errors.access_instructions} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="ical_url">{t('Airbnb calendar link (iCal)')}</Label>
                        <Input
                            id="ical_url"
                            name="ical_url"
                            type="url"
                            defaultValue={property?.ical_url ?? ''}
                            placeholder="https://www.airbnb.com/calendar/ical/…"
                        />
                        <p className="text-sm text-muted-foreground">
                            {t(
                                'In Airbnb, open the calendar settings of your listing and copy the Export calendar link. We read it several times a day to detect guest check-outs.',
                            )}
                        </p>
                        <InputError message={errors.ical_url} />
                    </div>

                    <div className="flex gap-3">
                        <Button type="submit">
                            {processing && <Spinner />}
                            {submitLabel}
                        </Button>
                        <Button type="button" variant="outline" asChild>
                            <Link href={index()}>{t('Cancel')}</Link>
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}