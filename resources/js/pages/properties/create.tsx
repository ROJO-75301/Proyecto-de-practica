import { Head } from '@inertiajs/react';
import PropertyForm from '@/components/property-form';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { create, index, store } from '@/routes/properties';

export default function CreateProperty() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Add property')} />
            <div className="flex flex-col gap-6 p-4">
                <h1 className="text-xl font-semibold">{t('Add property')}</h1>
                <PropertyForm action={store.form()} submitLabel={t('Save property')} />
            </div>
        </>
    );
}

CreateProperty.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Properties', href: index() },
        { title: 'Add property', href: create() },
    ],
};