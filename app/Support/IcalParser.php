<?php

namespace App\Support;

use Carbon\CarbonImmutable;

class IcalParser
{
    /**
     * Lee los eventos (VEVENT) de un calendario iCal.
     *
     * @return array<int, array{uid: string, start: CarbonImmutable, end: CarbonImmutable, summary: string, cancelled: bool}>
     */
    public static function events(string $ics): array
    {
        // Unifica los saltos de línea y "desdobla" las líneas largas,
        // que en iCal continúan en la siguiente línea con un espacio o tabulador.
        $ics = str_replace(["\r\n", "\r"], "\n", $ics);
        $ics = preg_replace("/\n[ \t]/", '', $ics) ?? $ics;

        $events = [];
        $current = null;

        foreach (explode("\n", $ics) as $line) {
            $line = trim($line);

            if ($line === 'BEGIN:VEVENT') {
                $current = [];

                continue;
            }

            if ($line === 'END:VEVENT') {
                $event = $current === null ? null : self::build($current);

                if ($event !== null) {
                    $events[] = $event;
                }

                $current = null;

                continue;
            }

            if ($current === null || ! str_contains($line, ':')) {
                continue;
            }

            [$left, $value] = explode(':', $line, 2);
            $name = strtoupper(explode(';', $left, 2)[0]);

            // Solo importa el primer valor de cada propiedad.
            $current[$name] ??= $value;
        }

        return $events;
    }

    /**
     * @param  array<string, string>  $properties
     */
    private static function build(array $properties): ?array
    {
        $start = self::date($properties['DTSTART'] ?? null);

        if ($start === null) {
            return null;
        }

        $end = self::date($properties['DTEND'] ?? null);

        // En los eventos de día completo el fin es exclusivo: es el día de salida.
        if ($end === null || $end->lessThanOrEqualTo($start)) {
            $end = $start->addDay();
        }

        $uid = trim($properties['UID'] ?? '');

        if ($uid === '') {
            $uid = sha1($start->toDateString().'|'.$end->toDateString());
        }

        return [
            'uid' => substr($uid, 0, 250),
            'start' => $start,
            'end' => $end,
            'summary' => trim($properties['SUMMARY'] ?? ''),
            'cancelled' => strtoupper(trim($properties['STATUS'] ?? '')) === 'CANCELLED',
        ];
    }

    private static function date(?string $value): ?CarbonImmutable
    {
        if ($value === null || ! preg_match('/^(\d{4})(\d{2})(\d{2})/', trim($value), $matches)) {
            return null;
        }

        [, $year, $month, $day] = array_map('intval', $matches);

        if (! checkdate($month, $day, $year)) {
            return null;
        }

        return CarbonImmutable::create($year, $month, $day)->startOfDay();
    }
}