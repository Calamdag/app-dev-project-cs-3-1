<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('type'); // lost, found
            $table->string('title');
            $table->text('description');
            $table->string('category'); // id_card, wallet, keys, phone, laptop, bag, book, other
            $table->string('location'); // where it was lost or found
            $table->string('contact_email');
            $table->string('contact_phone')->nullable();
            $table->string('status')->default('open'); // open, claimed, resolved
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('items');
    }
};
