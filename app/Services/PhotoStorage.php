<?php

namespace App\Services;

use App\Models\ServiceRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PhotoStorage
{
    private const MAX_SIDE = 2000;

    private const MAX_PIXELS = 40_000_000;

    /**
     * Procesa la imagen y la guarda en el almacenamiento privado. Devuelve su ruta.
     */
    public function store(UploadedFile $file, ServiceRequest $serviceRequest): string
    {
        $contents = $this->reencode($file);

        // Los nombres son aleatorios: la dirección de un archivo no revela nada ni se puede adivinar.
        $path = "service-photos/{$serviceRequest->id}/".Str::uuid().'.jpg';

        Storage::disk('local')->put($path, $contents);

        return $path;
    }

    /**
     * Comprueba que sea una imagen real, respeta la orientación de la cámara, la reduce
     * y la guarda como JPEG nuevo, sin metadatos (incluida la ubicación GPS).
     */
    private function reencode(UploadedFile $file): string
    {
        $path = $file->getRealPath();
        $info = $path ? @getimagesize($path) : false;

        if ($info === false || $info[0] * $info[1] > self::MAX_PIXELS) {
            throw ValidationException::withMessages(['photo' => __('The file is not a valid image.')]);
        }

        $image = @imagecreatefromstring((string) file_get_contents($path));

        if ($image === false) {
            throw ValidationException::withMessages(['photo' => __('The file is not a valid image.')]);
        }

        if (function_exists('exif_read_data') && $info[2] === IMAGETYPE_JPEG) {
            $exif = @exif_read_data($path);
            $orientation = is_array($exif) ? ($exif['Orientation'] ?? 1) : 1;

            $angle = match ($orientation) {
                3 => 180,
                6 => -90,
                8 => 90,
                default => 0,
            };

            if ($angle !== 0) {
                $rotated = imagerotate($image, $angle, 0);

                if ($rotated !== false) {
                    $image = $rotated;
                }
            }
        }

        $width = imagesx($image);
        $height = imagesy($image);
        $scale = min(1, self::MAX_SIDE / max($width, $height));

        if ($scale < 1) {
            $scaled = imagescale($image, max(1, (int) round($width * $scale)), max(1, (int) round($height * $scale)));

            if ($scaled !== false) {
                $image = $scaled;
            }
        }

        ob_start();
        imagejpeg($image, null, 82);

        return (string) ob_get_clean();
    }
}