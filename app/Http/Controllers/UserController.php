<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddToCollectionRequest;
use App\Http\Resources\MediaResource;
use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;

class UserController extends Controller
{
    // GET /api/users
    public function index()
    {
        return UserResource::collection(User::paginate(10));
    }

    // GET /api/users/{user}  (beserta koleksi media miliknya)
    public function show(User $user)
    {
        return new UserResource($user->load('media'));
    }

    // GET /api/users/{user}/collection  (menampilkan koleksi media pengguna)
    public function collection(User $user)
    {
        return MediaResource::collection($user->media()->paginate(10));
    }

    // POST /api/users/{user}/collection  (custom action: attach)
    public function addToCollection(AddToCollectionRequest $request, User $user)
    {
        $mediaId = $request->validated()['media_id'];

        // cegah duplikat -> 409 Conflict
        if ($user->media()->where('media.id', $mediaId)->exists()) {
            return response()->json(['message' => 'Media sudah ada di koleksi'], 409);
        }

        $user->media()->attach($mediaId);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi',
            'data' => new MediaResource(Media::findOrFail($mediaId)),
        ], 201);
    }

    // DELETE /api/users/{user}/collection/{media}  (custom action: detach)
    public function removeFromCollection(User $user, Media $media)
    {
        if (! $user->media()->where('media.id', $media->id)->exists()) {
            return response()->json(['message' => 'Media tidak ada di koleksi'], 404);
        }

        $user->media()->detach($media->id);

        return response()->json(['message' => 'Media berhasil dihapus dari koleksi']);
    }
}