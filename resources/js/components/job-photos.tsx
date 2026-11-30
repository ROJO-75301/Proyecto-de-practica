import { Form, router } from '@inertiajs/react';
import { Camera, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { resizeImage } from '@/lib/resize-image';
import { destroy, store } from '@/routes/jobs/photos';

export type JobPhoto = {
    id: number;
    kind: 'before' | 'after';
    url: string;
    can_delete: boolean;
};

type Props = {
    jobId: number;
    photos: JobPhoto[];
    canWork: boolean;
};

type Kind = JobPhoto['kind'];

export default function JobPhotos({ jobId, photos, canWork }: Props) {
    const { t } = useTranslation();
    const [uploading, setUploading] = useState<Kind | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function upload(kind: Kind, file: File) {
        setError(null);
        setUploading(kind);

        const photo = await resizeImage(file);

        router.post(
            store.url(jobId),
            { kind, photo },
            {
                forceFormData: true,
                preserveScroll: true,
                onError: (errors) => setError(errors.photo ?? errors.kind ?? t('The photo could not be uploaded.')),
                onFinish: () => setUploading(null),
            },
        );
    }

    return (
        <div className="grid gap-4">
            <h2 className="font-medium">{t('Photos')}</h2>

            {(['before', 'after'] as const).map((kind) => {
                const items = photos.filter((photo) => photo.kind === kind);

                return (
                    <div key={kind} className="grid gap-2">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-medium">
                                {kind === 'before' ? t('Before photos') : t('After photos')}
                            </h3>
                            {canWork && (
                                <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-input px-3 text-sm shadow-xs hover:bg-accent">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="sr-only"
                                        disabled={uploading !== null}
                                        onChange={(event) => {
                                            const file = event.target.files?.[0];
                                            event.target.value = '';

                                            if (file) {
                                                void upload(kind, file);
                                            }
                                        }}
                                    />
                                    {uploading === kind ? <Spinner /> : <Camera className="size-4" />}
                                    {t('Add photo')}
                                </label>
                            )}
                        </div>

                        {items.length === 0 ? (
                            <p className="text-sm text-muted-foreground">{t('No photos yet.')}</p>
                        ) : (
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {items.map((photo) => (
                                    <div key={photo.id} className="relative overflow-hidden rounded-md border">
                                        <a href={photo.url} target="_blank" rel="noopener noreferrer">
                                            <img
                                                src={photo.url}
                                                alt={t('Photo')}
                                                loading="lazy"
                                                className="aspect-square w-full object-cover"
                                            />
                                        </a>
                                        {photo.can_delete && (
                                            <Form
                                                {...destroy.form({ serviceRequest: jobId, photo: photo.id })}
                                                onBefore={() => confirm(t('Delete this photo?'))}
                                                options={{ preserveScroll: true }}
                                                className="absolute top-1 right-1"
                                            >
                                                <Button
                                                    type="submit"
                                                    size="icon"
                                                    variant="secondary"
                                                    aria-label={t('Delete photo')}
                                                >
                                                    <Trash2 />
                                                </Button>
                                            </Form>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            })}

            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}