import { Form, useForm } from '@inertiajs/react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { resizeImage } from '@/lib/resize-image';
import { destroy, store } from '@/routes/jobs/issues';

export type IssueType = 'broken' | 'missing' | 'misplaced';

export type JobIssue = {
    id: number;
    type: IssueType;
    description: string;
    created_at: string;
    photo_url: string | null;
    can_delete: boolean;
};

type Props = {
    jobId: number;
    issues: JobIssue[];
    canWork: boolean;
};

const FIELD_CLASS =
    'w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export default function JobIssues({ jobId, issues, canWork }: Props) {
    const { t, locale } = useTranslation();
    const [fileKey, setFileKey] = useState(0);

    const form = useForm<{ type: string; description: string; photo: File | null }>({
        type: '',
        description: '',
        photo: null,
    });

    const typeLabels: Record<IssueType, string> = {
        broken: t('Something broken'),
        missing: t('Something missing'),
        misplaced: t('Something out of place'),
    };

    function submit(event: FormEvent) {
        event.preventDefault();

        form.post(store.url(jobId), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setFileKey((key) => key + 1);
            },
        });
    }

    return (
        <div className="grid gap-4">
            <h2 className="font-medium">{t('Problems')}</h2>

            {issues.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t('No problems reported.')}</p>
            ) : (
                <ul className="grid gap-2">
                    {issues.map((issue) => (
                        <li key={issue.id} className="flex items-start justify-between gap-3 rounded-md border p-3 text-sm">
                            <div className="grid gap-1">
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
                                {issue.photo_url && (
                                    <a href={issue.photo_url} target="_blank" rel="noopener noreferrer">
                                        <img
                                            src={issue.photo_url}
                                            alt={t('Photo')}
                                            loading="lazy"
                                            className="mt-1 h-24 w-24 rounded-md border object-cover"
                                        />
                                    </a>
                                )}
                            </div>
                            {issue.can_delete && (
                                <Form
                                    {...destroy.form({ serviceRequest: jobId, issue: issue.id })}
                                    onBefore={() => confirm(t('Delete this report?'))}
                                    options={{ preserveScroll: true }}
                                >
                                    <Button type="submit" size="icon" variant="outline" aria-label={t('Delete report')}>
                                        <Trash2 />
                                    </Button>
                                </Form>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {canWork && (
                <form onSubmit={submit} className="grid gap-3 rounded-md border p-4">
                    <h3 className="text-sm font-medium">{t('Report a problem')}</h3>

                    <div className="grid gap-2">
                        <select
                            aria-label={t('Problem type')}
                            required
                            value={form.data.type}
                            onChange={(event) => form.setData('type', event.target.value)}
                            className={`h-9 ${FIELD_CLASS}`}
                        >
                            <option value="" disabled>
                                {t('Select a type')}
                            </option>
                            <option value="broken">{typeLabels.broken}</option>
                            <option value="missing">{typeLabels.missing}</option>
                            <option value="misplaced">{typeLabels.misplaced}</option>
                        </select>
                        <InputError message={form.errors.type} />
                    </div>

                    <div className="grid gap-2">
                        <textarea
                            aria-label={t('Describe the problem')}
                            required
                            rows={3}
                            maxLength={1000}
                            placeholder={t('Describe the problem')}
                            value={form.data.description}
                            onChange={(event) => form.setData('description', event.target.value)}
                            className={FIELD_CLASS}
                        />
                        <InputError message={form.errors.description} />
                    </div>

                    <div className="grid gap-2">
                        <label className="grid gap-1 text-sm">
                            <span>{form.data.photo ? t('Photo attached') : t('Photo (optional)')}</span>
                            <input
                                key={fileKey}
                                type="file"
                                accept="image/*"
                                onChange={async (event) => {
                                    const file = event.target.files?.[0];

                                    form.setData('photo', file ? await resizeImage(file) : null);
                                }}
                                className="text-sm"
                            />
                        </label>
                        <InputError message={form.errors.photo} />
                    </div>

                    <div>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing && <Spinner />}
                            {t('Send report')}
                        </Button>
                    </div>
                </form>
            )}
        </div>
    );
}