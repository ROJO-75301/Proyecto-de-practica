import { Head, Link } from '@inertiajs/react';
import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { index, show } from '@/routes/available';
import { edit as profileEdit } from '@/routes/provider/profile';

type AvailableRequest = {
    id: number;
    service: string;
    property: string;
    bedrooms: number;
    scheduled_for: string;
    notes: string | null;
};

type Props = {
    hasProfile: boolean;
    offersServices: boolean;
    requests: AvailableRequest[];
};

export default function AvailableIndex({ hasProfile, offersServices, requests }: Props) {
    const { t, locale } = useTranslation();

    // Sin perfil o sin servicios elegidos no hay nada que mostrar: se guía al proveedor a su perfil.
    const profileHint = !hasProfile
        ? t('Create your provider profile to see the service requests available for you.')
        : !offersServices
          ? t('Choose the services you offer in your profile to see the requests available for you.')
          : null;

    return (
        <>
            <Head title={t('Available requests')} />
            <div className="flex flex-col gap-6 p-4">
                <h1 className="text-xl font-semibold">{t('Available requests')}</h1>

                {profileHint ? (
                    <div className="grid max-w-xl gap-3 rounded-xl border p-4">
                        <p className="text-sm text-muted-foreground">{profileHint}</p>
                        <div>
                            <Button asChild>
                                <Link href={profileEdit()}>{t('Go to my profile')}</Link>
                            </Button>
                        </div>
                    </div>
                ) : requests.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {t('There are no available requests right now. New requests for the services you offer will show up here.')}
                    </p>
                ) : (
                    <ul className="grid gap-4">
                        {requests.map((item) => (
                            <li
                                key={item.id}
                                className="flex items-start justify-between gap-4 rounded-xl border p-4"
                            >
                                <div className="grid gap-1">
                                    <p className="font-medium">{t(item.service)}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {item.property} ·{' '}
                                        {new Date(`${item.scheduled_for}T00:00:00`).toLocaleDateString(locale, {
                                            dateStyle: 'medium',
                                        })}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {t('Bedrooms')}: {item.bedrooms}
                                    </p>
                                    {item.notes && (
                                        <p className="line-clamp-2 text-sm text-muted-foreground">{item.notes}</p>
                                    )}
                                </div>
                                <Button size="sm" asChild>
                                    <Link href={show(item.id)}>
                                        <Eye /> {t('View request')}
                                    </Link>
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

AvailableIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Available requests', href: index() },
    ],
};
