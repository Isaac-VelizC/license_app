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
        Schema::create('receipts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->unique()->constrained('orders')->restrictOnDelete();

            $table->string('receipt_number', 30)->unique();

            $table->string('status', 20)->default('issued');

            $table->unsignedInteger('amount_cents');
            $table->char('currency', 3);

            $table->json('snapshot');

            $table->foreignId('issued_by')->nullable()->constrained('users')->restrictOnDelete();

            $table->timestamp('issued_at');

            $table->foreignId('voided_by')->nullable()->constrained('users')->restrictOnDelete();

            $table->timestamp('voided_at')->nullable();

            $table->text('voided_reason')->nullable();

            $table->timestamps();

            $table->index('status');
            $table->index('issued_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('receipts');
    }
};
