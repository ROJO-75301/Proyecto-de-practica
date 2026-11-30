import { Form, Head, usePoll } from '@inertiajs/react';
import { Send } from 'lucide-react';
import { useEffect, useRef } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { store } from '@/routes/chats';


type Message = {
    id: number;
    body: string;
    mine: boolean;
    author: string;
    created_at: string;
};

type Props = {
    serviceRequest: {
        id: number;
        service: string;
        property: string;
        counterpart: string;
    };
    messages: Message[];
    canSend: boolean;
};

export default function ChatShow({ serviceRequest, messages, canSend }: Props) {
    const { t, locale } = useTranslation();
    const listRef = useRef<HTMLDivElement>(null);

    // Consulta mensajes nuevos cada 4 segundos, sin recargar el resto de la página.
    usePoll(4000, { only: ['messages'] });

    useEffect(() => {
        if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight;
        }
    }, [messages.length]);

    return (
        <>
            <Head title={t('Chat')} />
            <div className="flex max-w-2xl flex-col gap-4 p-4">
                <div>
                    <h1 className="text-xl font-semibold">
                        {t(serviceRequest.service)} · {serviceRequest.property}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {t('With :name', { name: serviceRequest.counterpart })}
                    </p>
                </div>

                <div
                    ref={listRef}
                    className="flex h-[55vh] flex-col gap-3 overflow-y-auto rounded-xl border p-4"
                >
                    {messages.length === 0 ? (
                        <p className="m-auto text-sm text-muted-foreground">
                            {t('No messages yet. Say hello!')}
                        </p>
                    ) : (
                        messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex flex-col gap-1 ${message.mine ? 'items-end' : 'items-start'}`}
                            >
                                <div
                                    className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm ${
                                        message.mine ? 'bg-primary text-primary-foreground' : 'bg-muted'
                                    }`}
                                >
                                    {message.body}
                                </div>
                                <span className="text-xs text-muted-foreground">
                                    {message.mine ? '' : `${message.author} · `}
                                    {new Date(message.created_at).toLocaleString(locale, {
                                        dateStyle: 'short',
                                        timeStyle: 'short',
                                    })}
                                </span>
                            </div>
                        ))
                    )}
                </div>

                {canSend ? (
                    <Form
                        {...store.form(serviceRequest.id)}
                        resetOnSuccess
                        disableWhileProcessing
                        options={{ preserveScroll: true }}
                        className="flex flex-col gap-2"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="flex items-end gap-2">
                                    <textarea
                                        name="body"
                                        rows={2}
                                        required
                                        maxLength={1000}
                                        placeholder={t('Write a message…')}
                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    />
                                    <Button type="submit" aria-label={t('Send')}>
                                        {processing ? <Spinner /> : <Send />}
                                    </Button>
                                </div>
                                <InputError message={errors.body} />
                            </>
                        )}
                    </Form>
                ) : (
                    <p className="text-sm text-muted-foreground">{t('This conversation is closed.')}</p>
                )}
            </div>
        </>
    );
}

ChatShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Chat', href: dashboard() },
    ],
};