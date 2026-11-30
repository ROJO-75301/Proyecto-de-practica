<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class SafeCalendarUrl implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $problem = self::problem((string) $value);

        if ($problem !== null) {
            $fail($problem);
        }
    }

    /**
     * Devuelve el motivo por el que el enlace no es aceptable, o null si lo es.
     */
    public static function problem(string $url): ?string
    {
        $parts = parse_url($url);
        $scheme = strtolower($parts['scheme'] ?? '');
        $host = $parts['host'] ?? '';
        $local = app()->environment('local');

        // En desarrollo se permite http y direcciones locales para probar con un calendario falso.
        if ($host === '' || ! in_array($scheme, $local ? ['http', 'https'] : ['https'], true)) {
            return __('The calendar link must be a valid https link.');
        }

        if (! $local && ! self::isPublicHost($host)) {
            return __('The calendar link must point to a public website.');
        }

        return null;
    }

    /**
     * Evita que el servidor sea usado para leer direcciones internas (localhost, redes privadas...).
     */
    public static function isPublicHost(string $host): bool
    {
        $addresses = filter_var($host, FILTER_VALIDATE_IP) ? [$host] : (gethostbynamel($host) ?: []);

        if ($addresses === []) {
            return false;
        }

        foreach ($addresses as $address) {
            if (! filter_var($address, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
                return false;
            }
        }

        return true;
    }
}