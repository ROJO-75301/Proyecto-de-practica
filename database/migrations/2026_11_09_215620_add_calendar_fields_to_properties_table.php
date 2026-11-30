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
        Schema::table('properties', function (Blueprint $table) {
            $table->text('ical_url')->nullable()->after('access_instructions');
            $table->decimal('cleaning_price', 10, 2)->nullable()->after('ical_url');
            $table->timestamp('ical_synced_at')->nullable()->after('cleaning_price');
            $table->string('ical_sync_error')->nullable()->after('ical_synced_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn(['ical_url', 'cleaning_price', 'ical_synced_at', 'ical_sync_error']);
        });
    }
};
