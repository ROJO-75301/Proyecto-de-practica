<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('service_photos', function (Blueprint $table) {
            // Foto adjunta a un reporte de problema; queda vacía en las fotos de antes y después.
            $table->unsignedBigInteger('service_issue_id')->nullable()->index()->after('service_request_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('service_photos', function (Blueprint $table) {
            $table->dropIndex(['service_issue_id']);
            $table->dropColumn('service_issue_id');
        });
    }
};
