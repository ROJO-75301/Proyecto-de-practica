import { Form, Head } from '@inertiajs/react';
import { Check, CheckCircle2 } from 'lucide-react';
import InputError from '@/components/input-error';
import JobIssues from '@/components/job-issues';
import type { JobIssue } from '@/components/job-issues';
import JobPhotos from '@/components/job-photos';
import type { JobPhoto } from '@/components/job-photos';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { complete, index } from '@/routes/jobs';
import { toggle } from '@/routes/jobs/tasks';

type Task = {
    id: number;
    title: string;
    done: boolean;
};

type Props = {
    job: {
        id: number;
        service: string;
        property: string;
        address: string;
        access_instructions: string | null;
        scheduled_for: string;
        notes: string | null;
        status: 'in_progress' | 'completed';
    };
    tasks: Task[];
    photos: JobPhoto[];
    issues: JobIssue[];
    canWork: boolean;
};

export default function JobShow({ job, tasks, photos, issues, canWork }: Props) {
    const { t, locale } = useTranslation();
    const doneCount = tasks.filter((task) => task.done).length;
    const allDone = doneCount === tasks.length;

    return (
        <>
            <Head title={t('Job')} />
            <div className="flex max-w-2xl flex-col gap-6 p-4">
                <div className="grid gap-1">
                    <h1 className="text-xl font-semibold">{t(job.service)}</h1>
                    <p className="text-sm text-muted-foreground">
                        {job.property} ·{' '}
                        {new Date(`${job.scheduled_for}T00:00:00`).toLocaleDateString(locale, {
                            dateStyle: 'medium',
                        })}
                    </p>
                    <p className="text-sm text-muted-foreground">{job.address}</p>
                </div>

                {job.access_instructions && (
                    <div className="text-sm">
                        <p className="font-medium">{t('Access instructions')}</p>
                        <p className="whitespace-pre-wrap text-muted-foreground">{job.access_instructions}</p>
                    </div>
                )}

                {job.notes && (
                    <div className="text-sm">
                        <p className="font-medium">{t('Notes')}</p>
                        <p className="whitespace-pre-wrap text-muted-foreground">{job.notes}</p>
                    </div>
                )}

                {job.status === 'completed' && (
                    <div className="flex items-center gap-2 rounded-md border border-green-600/40 bg-green-500/10 p-3 text-sm">
                        <CheckCircle2 className="size-4" />
                        {t('This job is completed.')}
                    </div>
                )}

                <div className="grid gap-3">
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
                                <li key={task.id}>
                                    <Form
                                        {...toggle.form({ serviceRequest: job.id, task: task.id })}
                                        options={{ preserveScroll: true }}
                                    >
                                        <button
                                            type="submit"
                                            disabled={!canWork}
                                            className="flex min-h-12 w-full items-center gap-3 rounded-md border p-3 text-left text-sm disabled:cursor-default"
                                        >
                                            <span
                                                className={`flex size-6 shrink-0 items-center justify-center rounded border ${
                                                    task.done
                                                        ? 'border-green-600 bg-green-600 text-white'
                                                        : 'border-input'
                                                }`}
                                            >
                                                {task.done && <Check className="size-4" />}
                                            </span>
                                            <span className={task.done ? 'text-muted-foreground line-through' : ''}>
                                                {t(task.title)}
                                            </span>
                                        </button>
                                    </Form>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <JobPhotos jobId={job.id} photos={photos} canWork={canWork} />

                <JobIssues jobId={job.id} issues={issues} canWork={canWork} />

                {canWork && (
                    <Form
                        {...complete.form(job.id)}
                        onBefore={() => confirm(t('Mark this job as completed?'))}
                        className="grid gap-2"
                    >
                        {({ processing, errors }) => (
                            <>
                                <InputError message={errors.tasks} />
                                {!allDone && (
                                    <p className="text-sm text-muted-foreground">
                                        {t('Complete all the tasks to finish the job.')}
                                    </p>
                                )}
                                <Button type="submit" disabled={processing || !allDone}>
                                    {processing && <Spinner />}
                                    {t('Complete job')}
                                </Button>
                            </>
                        )}
                    </Form>
                )}
            </div>
        </>
    );
}

JobShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'My jobs', href: index() },
        { title: 'Job', href: index() },
    ],
};