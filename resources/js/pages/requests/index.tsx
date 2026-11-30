import { Form, Head, Link } from '@inertiajs/react';
import { FileText, MessageCircle, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { cancel, create, index, report } from '@/routes/requests';
import { show as chatShow } from '@/routes/chats';

type Status = 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';

type RequestRow = {
    id: number;
    property: string;
    service: string;
    provider: string | null;
    scheduled_for: string;
    status: Status;
    can_cancel: boolean;
    can_chat: boolean;
    can_report: boolean;
};

const STATUS_STYLES: Record<Status, string> = {
    pending: 'border-amber-500/40 bg-amber-500/10',
    assigned: 'border-sky-500/40 bg-sky-500/10',
    in_progress: 'border-indigo-500/40 bg-indigo-500/10',
    completed: 'border-green-600/40 bg-green-500/10',
    cancelled: 'border-border bg-muted/40 text-muted-foreground',
};

export default function RequestsIndex({ requests }: { requests: RequestRow[] }) {
    const { t, locale } = useTranslation();

    const statusLabels: Record<Status, string> = {
        pending: t('Pending'),
        assigned: t('Assigned'),
        in_progress: t('In progress'),
        completed: t('Completed'),
        cancelled: t('Cancelled'),
    };

    return (
        <>
            <Head title={t('Service requests')} />
            <div className="flex flex-col gap-6 p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold">{t('Service requests')}</h1>
                    <Button asChild>
                        <Link href={create()}>
                            <Plus /> {t('New request')}
                        </Link>
                    </Button>
                </div>

                {requests.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {t("You haven't made any requests yet.")}
                    </p>
                ) : (
                    <ul className="divide-y rounded-xl border">
                        {requests.map((row) => (
                            <li key={row.id} className="flex items-start justify-between gap-4 p-4">
                                <div className="grid gap-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-medium">{t(row.service)}</p>
                                        <span
                                            className={`rounded-full border px-2 py-0.5 text-xs ${STATUS_STYLES[row.status]}`}
                                        >
                                            {statusLabels[row.status]}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        {row.property} ·{' '}
                                        {new Date(`${row.scheduled_for}T00:00:00`).toLocaleDateString(locale, {
                                            dateStyle: 'medium',
                                        })}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {row.provider
                                            ? `${t('Provider')}: ${row.provider}`
                                            : t('No provider assigned yet')}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {row.can_report && (
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={report(row.id)}>
                                                <FileText /> {t('Report')}
                                            </Link>
                                        </Button>
                                    )}
                                    {row.can_chat && (
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={chatShow(row.id)}>
                                                <MessageCircle /> {t('Chat')}
                                            </Link>
                                        </Button>
                                    )}
                                    {row.can_cancel && (
                                        <Form {...cancel.form(row.id)} onBefore={() => confirm(t('Cancel this request?'))}>
                                            <Button type="submit" variant="outline" size="icon" aria-label={t('Cancel request')}>
                                                <X />
                                            </Button>
                                        </Form>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

RequestsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Service requests', href: index() },
    ],
};