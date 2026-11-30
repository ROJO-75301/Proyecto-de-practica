import { Form, Head, Link } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Property } from '@/components/property-form';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { create, destroy, edit, index } from '@/routes/properties';

export default function PropertiesIndex({ properties }: { properties: Property[] }) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Properties')} />
            <div className="flex flex-col gap-6 p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold">{t('My properties')}</h1>
                    <Button asChild>
                        <Link href={create()}>
                            <Plus /> {t('Add property')}
                        </Link>
                    </Button>
                </div>

                {properties.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {t("You haven't added any properties yet.")}
                    </p>
                ) : (
                    <ul className="divide-y rounded-xl border">
                        {properties.map((property) => (
                            <li key={property.id} className="flex items-center justify-between gap-4 p-4">
                                <div>
                                    <p className="font-medium">{property.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {property.address} · {property.bedrooms}{' '}
                                        {property.bedrooms === 1 ? t('bedroom') : t('bedrooms')}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="icon" asChild>
                                        <Link href={edit(property.id)} aria-label={t('Edit property')}>
                                            <Pencil />
                                        </Link>
                                    </Button>
                                    <Form
                                        {...destroy.form(property.id)}
                                        onBefore={() => confirm(t('Delete :name?', { name: property.name }))}
                                    >
                                        <Button
                                            type="submit"
                                            variant="outline"
                                            size="icon"
                                            aria-label={t('Delete property')}
                                        >
                                            <Trash2 />
                                        </Button>
                                    </Form>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

PropertiesIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Properties', href: index() },
    ],
};