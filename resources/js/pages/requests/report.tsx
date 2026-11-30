import { Head } from '@inertiajs/react';
import { AlertTriangle, Check, Circle } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { index } from '@/routes/requests';

type Photo = {
    id: number;
    url: string;
};

type Props = {
    report: {
        id: number;
        service: string;
        property: string;
        address: string;
        provider: string | null;
        scheduled_for: string;
        status: 'in_progress' | 'completed';
    };
    tasks: { id: number; title: string; done: boolean }[];
    photos: (Photo & { kind: 'before' | 'after' })[];
    issues: {
        id: number;
        type: 'broken' | 'missing' | 'misplaced';
        description: string;
        created_at: string;
        photos: Photo[];
    }[];
};

function PhotoGrid({ photos, alt }: { photos: Photo[]; alt: string }) {
    return (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {photos.map((photo) => (
                <a
                    key={photo.id}
                    href={photo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="overflow-hidden rounded-md border"
                >
                    <img src={photo.url} alt={alt} loading="lazy" className="aspect-square w-full object-cover" />
                </a>
            ))}
        </div>
    );
}

export default function ServiceReport({ report, tasks, photos, issues }: Props) {
    const { t, locale } = useTranslation();

    const doneCount = tasks.filter((task) => task.done).length;
    const before = photos.filter((photo) => photo.kind === 'before');
    const after = photos.filter((photo) => photo.kind === 'after');

    const typeLabels = {
        broken: t('Something broken'),
        missing: t('Something missing'),
        misplaced: t('Something out of place'),
    };

    return (
        <>
            <Head title={t('Service report')} />
            <div className="flex max-w-3xl flex-col gap-8 p-4">
                <div className="grid gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-xl font-semibold">{t(report.service)}</h1>
                        <span
                            className={`rounded-full border px-2 py-0.5 text-xs ${
                                report.status === 'completed'
                                    ? 'border-green-600/40 bg-green-500/10'
                                    : 'border-indigo-500/40 bg-indigo-500/10'
                            }`}
                        >
                            {report.status === 'completed' ? t('Completed') : t('In progress')}
                        </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        {report.property} · {report.address}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        {new Date(`${report.scheduled_for}T00:00:00`).toLocaleDateString(locale, {
                            dateStyle: 'medium',
                        })}
                    </p>
                    {report.provider && (
                        <p className="text-sm text-muted-foreground">
                            {t('Provider')}: {report.provider}
                        </p>
                    )}
                </div>

                <section className="grid gap-3">
                    <div className="flex items-center justify-between">
                        <h2 className="font-medium">{t('Checklist')}</h2>
                        <span className="text-sm text-muted-foreground">
                            {t(':done of :total tasks done', { done: doneCount, total: tasks.length })}
                        </span>
                    </div>
                    {tasks.length === 0 ? (
                        <p className="text-sm text-muted-foreground">{t('This service has no checklist.')}</p>
                    ) : (
                        <ul className="grid gap-2">
                            {tasks.map((task) => (
                                <li key={task.id} className="flex items-center gap-3 rounded-md border p-3 text-sm">
                                    {task.done ? (
                                        <Check className="size-4 text-green-600" />
                                    ) : (
                                        <Circle className="size-4 text-muted-foreground" />
                                    )}
                                    <span className={task.done ? '' : 'text-muted-foreground'}>{t(task.title)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="grid gap-4">
                    <h2 className="font-medium">{t('Photos')}</h2>
                    <div className="grid gap-2">
                        <h3 className="text-sm font-medium">{t('Before photos')}</h3>
                        {before.length === 0 ? (
                            <p className="text-sm text-muted-foreground">{t('No photos yet.')}</p>
                        ) : (
                            <PhotoGrid photos={before} alt={t('Photo')} />
                        )}
                    </div>
                    <div className="grid gap-2">
                        <h3 className="text-sm font-medium">{t('After photos')}</h3>
                        {after.length === 0 ? (
                            <p className="text-sm text-muted-foreground">{t('No photos yet.')}</p>
                        ) : (
                            <PhotoGrid photos={after} alt={t('Photo')} />
                        )}
                    </div>
                </section>

                <section className="grid gap-3">
                    <h2 className="font-medium">{t('Problems')}</h2>
                    {issues.length === 0 ? (
                        <p className="text-sm text-muted-foreground">{t('No problems reported.')}</p>
                    ) : (
                        <ul className="grid gap-3">
                            {issues.map((issue) => (
                                <li key={issue.id} className="grid gap-2 rounded-md border p-3 text-sm">
                                    <p className="flex items-center gap-2 font-medium">
                                        <AlertTriangle className="size-4 text-amber-600" />
                                        {typeLabels[issue.type]}
                                    </p>
                                    <p className="whitespace-pre-wrap text-muted-foreground">{issue.description}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {new Date(issue.created_at).toLocaleString(locale, {
                                            dateStyle: 'short',
                                            timeStyle: 'short',
                                        })}
                                    </p>
                                    {issue.photos.length > 0 && <PhotoGrid photos={issue.photos} alt={t('Photo')} />}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </>
    );
}

ServiceReport.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Service requests', href: index() },
        { title: 'Service report', href: index() },
    ],
};