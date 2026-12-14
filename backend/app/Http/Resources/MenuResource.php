<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class MenuResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $imageUrl = $this->gambar;
        if ($imageUrl) {
            // Normalize local localhost/127.0.0.1 storage URLs to relative /storage/... path
            if (preg_match('#^https?://(127\.0\.0\.1|localhost)(:\d+)?(/storage/.*)$#i', $imageUrl, $matches)) {
                $imageUrl = $matches[3];
            } elseif (Str::startsWith($imageUrl, ['/storage/', 'storage/'])) {
                $imageUrl = '/' . ltrim($imageUrl, '/');
            } elseif (!Str::startsWith($imageUrl, ['http://', 'https://'])) {
                $imageUrl = '/storage/' . ltrim($imageUrl, '/');
            }
        }

        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'nama_menu' => $this->nama_menu,
            'slug' => $this->slug,
            'deskripsi' => $this->deskripsi,
            'harga' => (float) $this->harga,
            'gambar' => $imageUrl,
            'img_url' => $imageUrl,
            'stok_tersedia' => (int) $this->stok_tersedia,
            'is_favorite' => (bool) $this->is_favorite,
            'is_active' => (bool) $this->is_active,
            'category' => $this->whenLoaded('category', function () {
                return [
                    'id' => $this->category->id,
                    'nama_kategori' => $this->category->nama_kategori,
                    'tipe' => $this->category->tipe,
                ];
            }),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
