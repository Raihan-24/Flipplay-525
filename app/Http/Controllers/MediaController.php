<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;

class MediaController extends Controller
{
    // GET /api/media  (filter: ?search=judul  &type=anime)
    public function index(Request $request)
    {
        $media = Media::with('users')              // eager loading
            ->search($request->query('search'))    // query scope
            ->ofType($request->query('type'))      // query scope
            ->orderBy('id')
            ->paginate(10);

        return MediaResource::collection($media);
    }

    // GET /api/media/{media}  (404 otomatis lewat Route Model Binding)
    public function show(Media $media)
    {
        return new MediaResource($media->load('users'));
    }

    // POST /api/media  -> 201 Created
    public function store(StoreMediaRequest $request)
    {
        $media = Media::create($request->validated());

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    // PATCH /api/media/{media}
    public function update(StoreMediaRequest $request, Media $media)
    {
        $media->update($request->validated());

        return new MediaResource($media);
    }

    // DELETE /api/media/{media}
    public function destroy(Media $media)
    {
        $media->delete();

        return response()->json(['message' => 'Media berhasil dihapus']);
    }
}