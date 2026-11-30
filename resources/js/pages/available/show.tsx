import { Form, Head, Link } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { accept, index } from '@/routes/available';

type Props = {
    serviceRequest: {
        id: number;
        service: string;
        property: string;
        bedrooms: number;
        scheduled_for: string;
        notes: string | null;
    };
};

export default function AvailableShow({ serviceRequest }: Props) {
    const { t, locale } = useTranslation();

    return (
        <>
            <Head title={t('Request details')} />
            <div className="flex max-w-2xl flex-col gap-6 p-4">
                <h1 className="text-xl font-semibold">{t('Request details')}</h1>

                <dl className="grid gap-4 rounded-xl border p-4 text-sm">
                    <div>
                        <dt className="font-medium">{t('Service')}</dt>
                        <dd className="text-muted-foreground">{t(serviceRequest.service)}</dd>
                    </div>
                    <div>
                        <dt className="font-medium">{t('Property')}</dt>
                        <dd className="text-muted-foreground">{serviceRequest.property}</dd>
                    </div>
                    <div>
                        <dt className="font-medium">{t('Bedrooms')}</dt>
                        <dd className="text-muted-foreground">{serviceRequest.bedrooms}</dd>
                    </div>
                    <div>
                        <dt className="font-medium">{t('Date')}</dt>
                        <dd className="text-muted-foreground">
                            {new Date(`${serviceRequest.scheduled_for}T00:00:00`).toLocaleDateString(locale, {
                                dateStyle: 'full',
                            })}
                        </dd>
                    </div>
                    {serviceRequest.notes && (
                        <div>
                            <dt className="font-medium">{t('Notes')}</dt>
                            <dd className="whitespace-pre-line text-muted-foreground">{serviceRequest.notes}</dd>
                        </div>
                    )}
                </dl>

                <p className="text-sm text-muted-foreground">
                    {t('The address and access instructions are shown once you accept the request.')}
                </p>

                <div className="flex gap-3">
                    <Form
                        {...accept.form(serviceRequest.id)}
                        disableWhileProcessing
                        onBefore={() => confirm(t('Accept this request? It will move to your jobs.'))}
                    >
                        {({ processing }) => (
                            <Button type="submit">
                                {processing ? <Spinner /> : <Check />} {t('Accept request')}
                            </Button>
                        )}
                    </Form>
                    <Button variant="outline" asChild>
                        <Link href={index()}>{t('Back to available requests')}</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}

AvailableShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Available requests', href: index() },
        { title: 'Request details', href: index() },
    ],
};
