import { Form, Head, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { create as propertiesCreate } from '@/routes/properties';
import { create, index, store } from '@/routes/requests';

type Option = {
    id: number;
    name: string;
};

type Props = {
    properties: Option[];
    services: Option[];
    provider: Option | null;
};

const SELECT_CLASS =
    'h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export default function CreateRequest({ properties, services, provider }: Props) {
    const { t } = useTranslation();
    const today = new Date().toLocaleDateString('en-CA');

    if (properties.length === 0) {
        return (
            <>
                <Head title={t('New request')} />
                <div className="flex max-w-2xl flex-col gap-4 p-4">
                    <h1 className="text-xl font-semibold">{t('Request a service')}</h1>
                    <p className="text-sm text-muted-foreground">
                        {t('You need to add a property before requesting a service.')}
                    </p>
                    <div>
                        <Button asChild>
                            <Link href={propertiesCreate()}>{t('Add property')}</Link>
                        </Button>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title={t('New request')} />
            <div className="flex flex-col gap-6 p-4">
                <h1 className="text-xl font-semibold">{t('Request a service')}</h1>

                <Form {...store.form()} disableWhileProcessing className="flex max-w-2xl flex-col gap-6">
                    {({ processing, errors }) => (
                        <>
                            {provider && (
                                <div className="grid gap-1 rounded-md border bg-muted/40 p-3 text-sm">
                                    <input type="hidden" name="provider_profile_id" value={provider.id} />
                                    <p>{t('This request will be sent to :name.', { name: provider.name })}</p>
                                    <InputError message={errors.provider_profile_id} />
                                </div>
                            )}

                            <div className="grid gap-2">
                                <Label htmlFor="property_id">{t('Property')}</Label>
                                <select
                                    id="property_id"
                                    name="property_id"
                                    required
                                    defaultValue=""
                                    className={SELECT_CLASS}
                                >
                                    <option value="" disabled>
                                        {t('Select a property')}
                                    </option>
                                    {properties.map((property) => (
                                        <option key={property.id} value={property.id}>
                                            {property.name}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.property_id} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="service_id">{t('Service')}</Label>
                                <select
                                    id="service_id"
                                    name="service_id"
                                    required
                                    defaultValue=""
                                    className={SELECT_CLASS}
                                >
                                    <option value="" disabled>
                                        {t('Select a service')}
                                    </option>
                                    {services.map((service) => (
                                        <option key={service.id} value={service.id}>
                                            {t(service.name)}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.service_id} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="scheduled_for">{t('Service date')}</Label>
                                <Input id="scheduled_for" name="scheduled_for" type="date" min={today} required />
                                <InputError message={errors.scheduled_for} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="notes">{t('Notes')}</Label>
                                <textarea
                                    id="notes"
                                    name="notes"
                                    rows={4}
                                    placeholder={t('Anything the provider should know…')}
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                />
                                <InputError message={errors.notes} />
                            </div>

                            <div className="flex gap-3">
                                <Button type="submit">
                                    {processing && <Spinner />}
                                    {t('Send request')}
                                </Button>
                                <Button type="button" variant="outline" asChild>
                                    <Link href={index()}>{t('Cancel')}</Link>
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

CreateRequest.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Service requests', href: index() },
        { title: 'New request', href: create() },
    ],
};