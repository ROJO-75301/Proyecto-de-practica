import { Form, Head, Link } from '@inertiajs/react';
import { Check, ClipboardCheck, MessageCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { show as chatShow } from '@/routes/chats';
import { accept, index, reject, show as jobShow } from '@/routes/jobs';

type Status = 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';

type Job = {
    id: number;
    service: string;
    property: string;
    address: string;
    scheduled_for: string;
    notes: string | null;
    status: Status;
    access_instructions: string | null;
    can_respond: boolean;
    can_chat: boolean;
    can_open: boolean;
};

const STATUS_STYLES: Record<Status, string> = {
    pending: 'border-amber-500/40 bg-amber-500/10',
    assigned: 'border-sky-500/40 bg-sky-500/10',
    in_progress: 'border-indigo-500/40 bg-indigo-500/10',
    completed: 'border-green-600/40 bg-green-500/10',
    cancelled: 'border-border bg-muted/40 text-muted-foreground',
};

export default function JobsIndex({ jobs }: { jobs: Job[] }) {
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
            <Head title={t('My jobs')} />
            <div className="flex flex-col gap-6 p-4">
                <h1 className="text-xl font-semibold">{t('My jobs')}</h1>

                {jobs.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {t('You have no jobs yet. When an administrator assigns you one, it will show up here.')}
                    </p>
                ) : (
                    <ul className="grid gap-4">
                        {jobs.map((job) => (
                            <li key={job.id} className="grid gap-3 rounded-xl border p-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="grid gap-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="font-medium">{t(job.service)}</p>
                                            <span
                                                className={`rounded-full border px-2 py-0.5 text-xs ${STATUS_STYLES[job.status]}`}
                                            >
                                                {statusLabels[job.status]}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            {job.property} ·{' '}
                                            {new Date(`${job.scheduled_for}T00:00:00`).toLocaleDateString(locale, {
                                                dateStyle: 'medium',
                                            })}
                                        </p>
                                        <p className="text-sm text-muted-foreground">{job.address}</p>
                                    </div>

                                    {job.can_respond && (
                                        <div className="flex items-center gap-2">
                                            <Form {...accept.form(job.id)}>
                                                <Button type="submit" size="sm">
                                                    <Check /> {t('Accept')}
                                                </Button>
                                            </Form>
                                            <Form
                                                {...reject.form(job.id)}
                                                onBefore={() =>
                                                    confirm(
                                                        t(
                                                            'Reject this job? It will go back to the administrator to be reassigned.',
                                                        ),
                                                    )
                                                }
                                            >
                                                <Button type="submit" variant="outline" size="sm">
                                                    <X /> {t('Reject')}
                                                </Button>
                                            </Form>
                                        </div>
                                    )}
                                </div>

                                {job.notes && (
                                    <div className="text-sm">
                                        <p className="font-medium">{t('Notes')}</p>
                                        <p className="text-muted-foreground">{job.notes}</p>
                                    </div>
                                )}

                                {job.access_instructions ? (
                                    <div className="text-sm">
                                        <p className="font-medium">{t('Access instructions')}</p>
                                        <p className="text-muted-foreground">{job.access_instructions}</p>
                                    </div>
                                ) : (
                                    job.status === 'assigned' && (
                                        <p className="text-sm text-muted-foreground">
                                            {t('Access instructions are shown once you accept the job.')}
                                        </p>
                                    )
                                )}

                                {(job.can_open || job.can_chat) && (
                                    <div className="flex flex-wrap gap-2">
                                        {job.can_open && (
                                            <Button size="sm" asChild>
                                                <Link href={jobShow(job.id)}>
                                                    <ClipboardCheck /> {t('Open job')}
                                                </Link>
                                            </Button>
                                        )}
                                        {job.can_chat && (
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={chatShow(job.id)}>
                                                    <MessageCircle /> {t('Chat')}
                                                </Link>
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

JobsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'My jobs', href: index() },
    ],
};