<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'type' => $this->type,
            'genre' => $this->genre,
            'year' => $this->year,
            'total_units' => $this->total_units,
            'unit_name' => $this->unit_name,
            'score' => $this->score,
            'thumbnail_path' => $this->thumbnail_path,
            'thumbnail_url' => $this->thumbnail_path
                ? asset('storage/' . $this->thumbnail_path)
                : null,
            'users' => UserResource::collection($this->whenLoaded('users')),
        ];
    }
}
