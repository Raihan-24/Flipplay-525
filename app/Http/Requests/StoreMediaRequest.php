<?php

namespace App\Http\Requests;

use App\Models\Media;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // POST: semua wajib diisi. PATCH: hanya field yang dikirim yang divalidasi.
        $required = $this->isMethod('PATCH') ? 'sometimes' : 'required';

        return [
            'title' => [
                $required,
                'string',
                'max:255',
                // judul tidak boleh duplikat (saat update, abaikan media itu sendiri)
                Rule::unique('media', 'title')->ignore($this->route('media')),
            ],
            'type' => [$required, Rule::in(Media::TYPES)],
            'genre' => [$required, 'string', 'max:100'],
            'year' => [$required, 'integer', 'between:1900,2100'],
            'total_units' => [$required, 'integer', 'min:1'],
            'score' => ['nullable', 'numeric', 'between:0,10'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi',
            'title.unique' => 'Judul media sudah ada',
            'type.required' => 'Jenis media wajib diisi',
            'type.in' => 'Jenis media harus salah satu dari: anime, drama, manga, light_novel',
            'genre.required' => 'Genre wajib diisi',
            'year.required' => 'Tahun rilis wajib diisi',
            'year.between' => 'Tahun rilis harus antara 1900 dan 2100',
            'total_units.required' => 'Jumlah episode/bab/volume wajib diisi',
            'total_units.min' => 'Jumlah minimal 1',
            'score.between' => 'Skor harus antara 0 dan 10',
        ];
    }
}