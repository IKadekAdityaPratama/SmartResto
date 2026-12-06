<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::withCount('menus')->get();
        return response()->json($categories);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama_kategori' => 'required|string|max:100',
            'tipe' => 'required|in:makanan,minuman,snack,dessert',
            'deskripsi' => 'nullable|string',
            'icon' => 'nullable|string',
        ]);

        $slug = Str::slug($request->nama_kategori);
        $originalSlug = $slug;
        $counter = 1;
        while (Category::where('slug', $slug)->exists()) {
            $slug = "{$originalSlug}-{$counter}";
            $counter++;
        }

        $category = Category::create([
            'nama_kategori' => $request->nama_kategori,
            'slug' => $slug,
            'tipe' => $request->tipe,
            'deskripsi' => $request->deskripsi,
            'icon' => $request->icon ?? 'Utensils',
        ]);

        return response()->json([
            'message' => 'Kategori berhasil ditambahkan',
            'data' => $category,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $category = Category::findOrFail($id);

        $request->validate([
            'nama_kategori' => 'required|string|max:100',
            'tipe' => 'required|in:makanan,minuman,snack,dessert',
            'deskripsi' => 'nullable|string',
            'icon' => 'nullable|string',
        ]);

        $slug = Str::slug($request->nama_kategori);
        if ($slug !== $category->slug) {
            $originalSlug = $slug;
            $counter = 1;
            while (Category::where('slug', $slug)->where('id', '!=', $category->id)->exists()) {
                $slug = "{$originalSlug}-{$counter}";
                $counter++;
            }
        }

        $category->update([
            'nama_kategori' => $request->nama_kategori,
            'slug' => $slug,
            'tipe' => $request->tipe,
            'deskripsi' => $request->deskripsi,
            'icon' => $request->icon ?? $category->icon,
        ]);

        return response()->json([
            'message' => 'Kategori berhasil diperbarui',
            'data' => $category,
        ]);
    }

    public function destroy($id)
    {
        $category = Category::findOrFail($id);
        $category->delete();

        return response()->json([
            'message' => 'Kategori berhasil dihapus',
        ]);
    }
}
