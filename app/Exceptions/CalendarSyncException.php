<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * Error previsto de la sincronización del calendario. Su mensaje es seguro de mostrar al anfitrión.
 */
class CalendarSyncException extends RuntimeException {}