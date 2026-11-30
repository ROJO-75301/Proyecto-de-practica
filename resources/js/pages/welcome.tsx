import { Head, Link, router, usePage } from '@inertiajs/react';
import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard, home, login, register } from '@/routes';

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

type Coverage = {
    id: number;
    name: string;
    providers_count: number;
    services: string[];
};

type Props = {
    providers: ProviderCard[];
    providers_total: number;
    services: Option[];
    provinces: Option[];
    coverage: Coverage[];
    filters: {
        service: number | null;
        province: number | null;
    };
};

const SELECT_CLASS =
    'h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export default function Welcome({
    providers,
    providers_total,
    services,
    provinces,
    coverage,
    filters,
}: Props) {
    const { auth, name } = usePage().props;
    const { t } = useTranslation();
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const [hostProvince, setHostProvince] = useState('');

    const selectedCoverage = coverage.find(
        (item) => String(item.id) === hostProvince,
    );

    // Recarga solo la lista de proveedores con los filtros elegidos.
    function applyFilters(next: { service?: string; province?: string }) {
        const service =
            next.service ?? (filters.service ? String(filters.service) : '');
        const province =
            next.province ?? (filters.province ? String(filters.province) : '');

        const query: Record<string, string> = {};

        if (service) {
            query.service = service;
        }

        if (province) {
            query.province = province;
        }

        router.get(home.url(), query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['providers', 'providers_total', 'filters'],
        });
    }

    return (
        <>
            <Head title={name} />
            <div className="min-h-screen bg-background text-foreground">
                <header className="border-b">
                    <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
                        <Link href={home()} className="flex items-center gap-3">
                            <AppLogoIcon className="size-10 rounded-md" />
                            <span className="text-lg font-semibold">{name}</span>
                        </Link>

                        <nav className="flex items-center gap-2">
                            {auth.user ? (
                                <Button asChild variant="outline">
                                    <Link href={dashboard()}>{t('Dashboard')}</Link>
                                </Button>
                            ) : (
                                <>
                                    <Button asChild variant="ghost">
                                        <Link href={login()}>{t('Log in')}</Link>
                                    </Button>
                                    <Button asChild>
                                        <Link href={register()}>{t('Register')}</Link>
                                    </Button>
                                </>
                            )}

                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={t('Toggle theme')}
                                title={t('Toggle theme')}
                                onClick={() =>
                                    updateAppearance(
                                        resolvedAppearance === 'dark' ? 'light' : 'dark',
                                    )
                                }
                            >
                                {resolvedAppearance === 'dark' ? <Sun /> : <Moon />}
                            </Button>
                        </nav>
                    </div>
                </header>

                <main className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10">
                    <section className="rounded-lg border bg-card p-6 text-card-foreground md:p-10">
                        <h1 className="mb-4 text-3xl font-semibold md:text-4xl">{name}</h1>
                        <div className="flex max-w-3xl flex-col gap-3 text-base text-muted-foreground">
                            <p>
                                {t(
                                    'Mafron is a web platform that connects accommodation hosts with service providers (cleaning, laundry, maintenance and photography).',
                                )}
                            </p>
                            <p>
                                {t(
                                    'Our goal is to make communication between hosts and their collaborators on hosting platforms easier, giving them a more direct and professional way to communicate with each other.',
                                )}
                            </p>
                            <p>
                                {t(
                                    'We also want people who offer other kinds of maintenance services to find more job opportunities on the platform.',
                                )}
                            </p>
                        </div>
                    </section>

                    <div className="grid gap-6 lg:grid-cols-3">
                        <section className="flex flex-col gap-4 rounded-lg border bg-card p-6 text-card-foreground lg:col-span-2">
                            <div>
                                <h2 className="text-xl font-semibold">{t('Providers')}</h2>
                                <p className="text-sm text-muted-foreground">
                                    {t('Find providers by service and province.')}
                                </p>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="sr-only" htmlFor="filter-service">
                                        {t('Service')}
                                    </label>
                                    <select
                                        id="filter-service"
                                        className={SELECT_CLASS}
                                        value={filters.service ? String(filters.service) : ''}
                                        onChange={(event) =>
                                            applyFilters({ service: event.target.value })
                                        }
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
                                        onChange={(event) =>
                                            applyFilters({ province: event.target.value })
                                        }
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
                                <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                                    {t('No providers match these filters.')}
                                </p>
                            ) : (
                                <>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {providers.map((provider) => (
                                            <article
                                                key={provider.id}
                                                className="flex flex-col gap-2 rounded-md border p-4"
                                            >
                                                <h3 className="font-medium">{provider.name}</h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {[provider.province, provider.zone]
                                                        .filter(Boolean)
                                                        .join(' · ')}
                                                </p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {provider.services.map((service) => (
                                                        <span
                                                            key={service}
                                                            className="rounded-full bg-muted px-2.5 py-0.5 text-xs"
                                                        >
                                                            {t(service)}
                                                        </span>
                                                    ))}
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {t('Showing :shown of :total providers', {
                                            shown: providers.length,
                                            total: providers_total,
                                        })}
                                        {' · '}
                                        {t(
                                            'Contact details are shared inside the platform once a request is created.',
                                        )}
                                    </p>
                                </>
                            )}

                            {!auth.user && (
                                <div>
                                    <Button asChild variant="outline">
                                        <Link href={register()}>{t('Offer your services')}</Link>
                                    </Button>
                                </div>
                            )}
                        </section>

                        <section className="flex flex-col gap-4 rounded-lg border bg-card p-6 text-card-foreground">
                            <div>
                                <h2 className="text-xl font-semibold">{t('Hosts')}</h2>
                                <p className="text-sm text-muted-foreground">
                                    {t('Choose your province to see which services have coverage.')}
                                </p>
                            </div>

                            <div>
                                <label className="sr-only" htmlFor="host-province">
                                    {t('Province')}
                                </label>
                                <select
                                    id="host-province"
                                    className={SELECT_CLASS}
                                    value={hostProvince}
                                    onChange={(event) => setHostProvince(event.target.value)}
                                >
                                    <option value="">{t('Select a province')}</option>
                                    {coverage.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {selectedCoverage &&
                                (selectedCoverage.providers_count === 0 ? (
                                    <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                                        {t('No providers in this province yet.')}
                                    </p>
                                ) : (
                                    <div className="flex flex-col gap-2 rounded-md border p-4">
                                        <p className="text-sm font-medium">
                                            {t('Providers in this province: :count', {
                                                count: selectedCoverage.providers_count,
                                            })}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {t('Services available')}
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {selectedCoverage.services.map((service) => (
                                                <span
                                                    key={service}
                                                    className="rounded-full bg-muted px-2.5 py-0.5 text-xs"
                                                >
                                                    {t(service)}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ))}

                            {!auth.user && (
                                <div>
                                    <Button asChild>
                                        <Link href={register()}>{t('Register as a host')}</Link>
                                    </Button>
                                </div>
                            )}
                        </section>
                    </div>
                </main>
            </div>
        </>
    );
}
