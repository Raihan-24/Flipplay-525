<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('title')->unique();
            $table->string('type');                          // anime, drama, manga, light_novel
            $table->string('genre');
            $table->unsignedSmallInteger('year');
            $table->unsignedInteger('total_units')->default(1); // jumlah episode / bab / volume
            $table->decimal('score', 3, 1)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};