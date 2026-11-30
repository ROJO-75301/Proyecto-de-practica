import { usePage } from '@inertiajs/react';

type SharedProps = {
    locale: string;
    translations: Record<string, string>;
};

export function useTranslation() {
    const { locale, translations } = usePage<SharedProps>().props;

    function t(key: string, replacements: Record<string, string | number> = {}): string {
        let text = translations[key] ?? key;

        for (const [name, value] of Object.entries(replacements)) {
            text = text.replaceAll(`:${name}`, String(value));
        }

        return text;
    }

    return { t, locale };
}