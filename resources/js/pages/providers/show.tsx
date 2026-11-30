import { Head, Link } from '@inertiajs/react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { index } from '@/routes/providers';
import { create } from '@/routes/requests';

type Props = {
    provider: {
        id: number;
        name: string;
        province: string | null;
        zone: string;
        phone: string | null;
        services: string[];
    };
};

export default function ProvidersShow({ provider }: Props) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Provider profile')} />
            <div className="flex max-w-2xl flex-col gap-6 p-4">
                <h1 className="text-xl font-semibold">{provider.name}</h1>

                <dl className="grid gap-4 rounded-xl border p-4 text-sm">
                    <div>
                        <dt className="font-medium">{t('Province')}</dt>
                        <dd className="text-muted-foreground">{provider.province ?? '—'}</dd>
                    </div>
                    <div>
                        <dt className="font-medium">{t('Work zone')}</dt>
                        <dd className="text-muted-foreground">{provider.zone}</dd>
                    </div>
                    <div>
                        <dt className="font-medium">{t('Phone number')}</dt>
                        <dd className="text-muted-foreground">
                            {provider.phone ? (
                                <a href={`tel:${provider.phone}`} className="underline underline-offset-4">
                                    {provider.phone}
                                </a>
                            ) : (
                                '—'
                            )}
                        </dd>
                    </div>
                    <div>
                        <dt className="font-medium">{t('Services offered')}</dt>
                        <dd className="mt-1 flex flex-wrap gap-1.5">
                            {provider.services.map((service) => (
                                <span key={service} className="rounded-full bg-muted px-2.5 py-0.5 text-xs">
                                    {t(service)}
                                </span>
                            ))}
                        </dd>
                    </div>
                </dl>

                <div className="flex gap-3">
                    <Button asChild>
                        <Link href={create({ query: { provider: provider.id } })}>
                            <Send /> {t('Send service request')}
                        </Link>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href={index()}>{t('Back to providers')}</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}

ProvidersShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Providers', href: index() },
        { title: 'Provider profile', href: index() },
    ],
};
