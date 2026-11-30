import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { edit, update } from '@/routes/provider/profile';

type ServiceOption = {
    id: number;
    name: string;
    description: string | null;
};

type ProvinceOption = {
    id: number;
    name: string;
};

type Props = {
    profile: {
        province_id: number | null;
        zone: string;
        phone: string | null;
        service_ids: number[];
    } | null;
    provinces: ProvinceOption[];
    services: ServiceOption[];
};

const SELECT_CLASS =
    'h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export default function ProviderProfile({ profile, provinces, services }: Props) {
    const { t } = useTranslation();
    const selected = profile?.service_ids ?? [];

    return (
        <>
            <Head title={t('Provider profile')} />
            <div className="flex max-w-2xl flex-col gap-6 p-4">
                <h1 className="text-xl font-semibold">{t('Provider profile')}</h1>

                <div className="rounded-md border border-border bg-muted/40 p-3 text-sm">
                    {profile
                        ? t('Your profile is active. Hosts can see it and send you service requests.')
                        : t('Complete your profile so hosts can find you and send you service requests.')}
                </div>

                <Form {...update.form()} disableWhileProcessing className="flex flex-col gap-6">
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="province_id">{t('Province')}</Label>
                                <select
                                    id="province_id"
                                    name="province_id"
                                    required
                                    defaultValue={profile?.province_id ? String(profile.province_id) : ''}
                                    className={SELECT_CLASS}
                                >
                                    <option value="" disabled>
                                        {t('Select a province')}
                                    </option>
                                    {provinces.map((province) => (
                                        <option key={province.id} value={province.id}>
                                            {province.name}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.province_id} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="zone">{t('Work zone')}</Label>
                                <Input
                                    id="zone"
                                    name="zone"
                                    required
                                    defaultValue={profile?.zone}
                                    placeholder={t('City or area where you work')}
                                />
                                <InputError message={errors.zone} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="phone">{t('Phone number')}</Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    autoComplete="tel"
                                    required
                                    defaultValue={profile?.phone ?? ''}
                                />
                                <p className="text-sm text-muted-foreground">
                                    {t('Hosts will use this number to contact you.')}
                                </p>
                                <InputError message={errors.phone} />
                            </div>

                            <div className="grid gap-2">
                                <Label>{t('Services you offer')}</Label>
                                <div className="grid gap-2">
                                    {services.map((service) => (
                                        <label
                                            key={service.id}
                                            className="flex items-start gap-3 rounded-md border p-3"
                                        >
                                            <input
                                                type="checkbox"
                                                name="services[]"
                                                value={service.id}
                                                defaultChecked={selected.includes(service.id)}
                                                className="mt-1 size-4"
                                            />
                                            <span>
                                                <span className="block text-sm font-medium">
                                                    {t(service.name)}
                                                </span>
                                                {service.description && (
                                                    <span className="block text-sm text-muted-foreground">
                                                        {t(service.description)}
                                                    </span>
                                                )}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                                <InputError message={errors.services} />
                            </div>

                            <div>
                                <Button type="submit">
                                    {processing && <Spinner />}
                                    {t('Save profile')}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

ProviderProfile.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Provider profile', href: edit() },
    ],
};
