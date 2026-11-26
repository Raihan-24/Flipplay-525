<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Pengguna (ID 1, 2, 3)
        User::factory()->create(['name' => 'Budi', 'email' => 'budi@example.com']);
        User::factory()->create(['name' => 'Sari', 'email' => 'sari@example.com']);
        User::factory()->create(['name' => 'Andi', 'email' => 'andi@example.com']);

        // Media (data awal sama seperti demo Modul 3)
        $items = [
            ['title' => 'Demon Slayer', 'type' => 'anime', 'genre' => 'Action', 'year' => 2019, 'total_units' => 26, 'score' => 8.7],
            ['title' => 'Squid Game', 'type' => 'drama', 'genre' => 'Thriller', 'year' => 2021, 'total_units' => 9, 'score' => 8.0],
            ['title' => 'Jujutsu Kaisen', 'type' => 'manga', 'genre' => 'Supernatural', 'year' => 2018, 'total_units' => 271, 'score' => 8.6],
            ['title' => 'Sword Art Online', 'type' => 'light_novel', 'genre' => 'Adventure', 'year' => 2009, 'total_units' => 27, 'score' => 7.6],
        ];

        foreach ($items as $item) {
            Media::create($item);
        }
    }
}