<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Media extends Model
{
    public const TYPES = ['anime', 'drama', 'manga', 'light_novel'];

    protected $table = 'media';

    protected $fillable = ['title', 'type', 'genre', 'year', 'total_units', 'score', 'thumbnail_path'];

    protected $casts = [
        'year' => 'integer',
        'total_units' => 'integer',
        'score' => 'float',
    ];

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'media_user')->withTimestamps();
    }

    protected function unitName(): Attribute
    {
        return Attribute::get(fn () => match ($this->type) {
            'manga' => 'bab',
            'light_novel' => 'volume',
            default => 'episode',
        });
    }

    public function scopeSearch(Builder $query, ?string $keyword): Builder
    {
        return $keyword
            ? $query->where('title', 'like', '%' . $keyword . '%')
            : $query;
    }

    public function scopeOfType(Builder $query, ?string $type): Builder
    {
        return $type
            ? $query->where('type', $type)
            : $query;
    }
}
