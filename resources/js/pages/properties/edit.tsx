import { Form, Head } from '@inertiajs/react';
import PropertyForm from '@/components/property-form';
import type { Property } from '@/components/property-form';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { index, update } from '@/routes/properties';
import { sync } from '@/routes/properties/calendar';

export default function EditProperty({ property }: { property: Property }) {
    const { t, locale } = useTranslation();

    return (
        <>
            <Head title={t('Edit property')} />
            <div className="flex flex-col gap-6 p-4">
                <h1 className="text-xl font-semibold">{t('Edit property')}</h1>
                <PropertyForm
                    action={update.form(property.id)}
                    property={property}
                    submitLabel={t('Save changes')}
                />

                {property.ical_url && (
                    <div className="grid max-w-2xl gap-3 rounded-md border p-4 text-sm">
                        <p className="font-medium">{t('Airbnb calendar')}</p>
                        <p className="text-muted-foreground">
                            {property.ical_synced_at
                                ? t('Last synced: :date', {
                                      date: new Date(property.ical_synced_at).toLocaleString(locale, {
                                          dateStyle: 'medium',
                                          timeStyle: 'short',
                                      }),
                                  })
                                : t('Not synced yet.')}
                        </p>
                        {property.ical_sync_error && (
                            <p className="text-destructive">{property.ical_sync_error}</p>
                        )}
                        <Form {...sync.form(property.id)} disableWhileProcessing>
                            {({ processing }) => (
                                <Button type="submit" variant="outline" size="sm">
                                    {processing && <Spinner />}
                                    {t('Sync now')}
                                </Button>
                            )}
                        </Form>
                    </div>
                )}
            </div>
        </>
    );
}

EditProperty.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Properties', href: index() },
        { title: 'Edit property', href: index() },
    ],
};