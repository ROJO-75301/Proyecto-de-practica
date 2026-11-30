import { Head, Link, router } from '@inertiajs/react';
import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { index, show } from '@/routes/providers';

type Option = {
    id: number;
    name: string;
};

type ProviderCard = {
    id: number;
    name: string;
    province: string | null;
    zone: string;
    services: string[];
};

type Props = {
    providers: ProviderCard[];
    services: Option[];
    provinces: Option[];
    filters: {
        service: number | null;
        province: number | null;
    };
};

const SELECT_CLASS =
    'h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export default function ProvidersIndex({ providers, services, provinces, filters }: Props) {
    const { t } = useTranslation();

    // Recarga solo la lista con los filtros elegidos.
    function applyFilters(next: { service?: string; province?: string }) {
        const service = next.service ?? (filters.service ? String(filters.service) : '');
        const province = next.province ?? (filters.province ? String(filters.province) : '');

        const query: Record<string, string> = {};

        if (service) {
            query.service = service;
        }

        if (province) {
            query.province = province;
        }

        router.get(index.url(), query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['providers', 'filters'],
        });
    }

    return (
        <>
            <Head title={t('Providers')} />
            <div className="flex flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold">{t('Providers')}</h1>
                    <p className="text-sm text-muted-foreground">
                        {t('Find providers by service and province.')}
                    </p>
                </div>

                <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
                    <div>
                        <label className="sr-only" htmlFor="filter-service">
                            {t('Service')}
                        </label>
                        <select
                            id="filter-service"
                            className={SELECT_CLASS}
                            value={filters.service ? String(filters.service) : ''}
                            onChange={(event) => applyFilters({ service: event.target.value })}
                        >
                            <option value="">{t('All services')}</option>
                            {services.map((service) => (
                                <option key={service.id} value={service.id}>
                                    {t(service.name)}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="sr-only" htmlFor="filter-province">
                            {t('Province')}
                        </label>
                        <select
                            id="filter-province"
                            className={SELECT_CLASS}
                            value={filters.province ? String(filters.province) : ''}
                            onChange={(event) => applyFilters({ province: event.target.value })}
                        >
                            <option value="">{t('All provinces')}</option>
                            {provinces.map((province) => (
                                <option key={province.id} value={province.id}>
                                    {province.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {providers.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t('No providers match these filters.')}</p>
                ) : (
                    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {providers.map((provider) => (
                            <li key={provider.id} className="grid content-between gap-3 rounded-xl border p-4">
                                <div className="grid gap-2">
                                    <p className="font-medium">{provider.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {[provider.province, provider.zone].filter(Boolean).join(' · ')}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {provider.services.map((service) => (
                                            <span key={service} className="rounded-full bg-muted px-2.5 py-0.5 text-xs">
                                                {t(service)}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <Button size="sm" asChild>
                                        <Link href={show(provider.id)}>
                                            <Eye /> {t('View profile')}
                                        </Link>
                                    </Button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

ProvidersIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Providers', href: index() },
    ],
};
