<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Media extends Model
{
    // Jenis media (sama seperti subclass Anime, Drama, Manga, LightNovel di Modul 3)
    public const TYPES = ['anime', 'drama', 'manga', 'light_novel'];

    protected $table = 'media';

    protected $fillable = ['title', 'type', 'genre', 'year', 'total_units', 'score'];

    protected $casts = [
        'year' => 'integer',
        'total_units' => 'integer',
        'score' => 'float',
    ];

    // Relasi many-to-many: satu media dikoleksi oleh banyak pengguna
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'media_user')->withTimestamps();
    }

    // Accessor: pengganti getUnitName() di Modul 3
    protected function unitName(): Attribute
    {
        return Attribute::get(fn () => match ($this->type) {
            'manga' => 'bab',
            'light_novel' => 'volume',
            default => 'episode',
        });
    }

    // Query scope: filter judul (dipakai ?search=...)
    public function scopeSearch(Builder $query, ?string $keyword): Builder
    {
        return $keyword
            ? $query->where('title', 'like', '%' . $keyword . '%')
            : $query;
    }

    // Query scope: filter jenis (dipakai ?type=...)
    public function scopeOfType(Builder $query, ?string $type): Builder
    {
        return $type
            ? $query->where('type', $type)
            : $query;
    }
}