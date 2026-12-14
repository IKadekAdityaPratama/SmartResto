<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MenuResource;
use App\Models\Menu;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MenuController extends Controller
{
    public function index(Request $request)
    {
        $query = Menu::with('category');

        // Optional filtering by category
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // Optional filtering by type
        if ($request->filled('tipe')) {
            $query->whereHas('category', function ($q) use ($request) {
                $q->where('tipe', $request->tipe);
            });
        }

        // Optional search query
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nama_menu', 'like', "%{$search}%")
                    ->orWhere('deskripsi', 'like', "%{$search}%");
            });
        }

        // Filter active only for public
        if ($request->boolean('public_only', false)) {
            $query->where('is_active', true);
        }

        $query->orderByDesc('is_favorite')
            ->orderBy('nama_menu');

        if ($request->filled('page') || $request->filled('limit')) {
            $limit = (int) $request->input('limit', 10);
            $menus = $query->paginate(max(1, min($limit, 100)));
            return MenuResource::collection($menus);
        }

        $menus = $query->get();

        return response()->json(MenuResource::collection($menus)->resolve());
    }

    public function show($idOrSlug)
    {
        $menu = Menu::with('category')
            ->where('id', $idOrSlug)
            ->orWhere('slug', $idOrSlug)
            ->firstOrFail();

        // Also fetch related menus in same category for recommendations
        $relatedMenus = Menu::where('category_id', $menu->category_id)
            ->where('id', '!=', $menu->id)
            ->where('is_active', true)
            ->take(3)
            ->get();

        return response()->json([
            'menu' => (new MenuResource($menu))->resolve(),
            'related' => MenuResource::collection($relatedMenus)->resolve(),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'nama_menu' => 'required|string|max:150',
            'deskripsi' => 'nullable|string',
            'harga' => 'required|numeric|min:0',
            'gambar' => 'nullable|string',
            'img' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'stok_tersedia' => 'required|integer|min:0',
            'is_favorite' => 'boolean',
            'is_active' => 'boolean',
        ]);

        $slug = Str::slug($request->nama_menu);
        $originalSlug = $slug;
        $counter = 1;
        while (Menu::where('slug', $slug)->exists()) {
            $slug = "{$originalSlug}-{$counter}";
            $counter++;
        }

        $imagePath = $request->gambar;
        if ($request->hasFile('img')) {
            $imagePath = $request->file('img')->store('menus', 'public');
        }
        if (empty($imagePath)) {
            $imagePath = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
        }

        $menu = Menu::create([
            'category_id' => $request->category_id,
            'nama_menu' => $request->nama_menu,
            'slug' => $slug,
            'deskripsi' => $request->deskripsi,
            'harga' => $request->harga,
            'gambar' => $imagePath,
            'stok_tersedia' => $request->stok_tersedia,
            'is_favorite' => $request->boolean('is_favorite', false),
            'is_active' => $request->boolean('is_active', true),
        ]);

        return response()->json([
            'message' => 'Menu berhasil ditambahkan',
            'data' => new MenuResource($menu->load('category')),
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $menu = Menu::findOrFail($id);

        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'nama_menu' => 'required|string|max:150',
            'deskripsi' => 'nullable|string',
            'harga' => 'required|numeric|min:0',
            'gambar' => 'nullable|string',
            'img' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'stok_tersedia' => 'required|integer|min:0',
            'is_favorite' => 'boolean',
            'is_active' => 'boolean',
        ]);

        $slug = Str::slug($request->nama_menu);
        if ($slug !== $menu->slug) {
            $originalSlug = $slug;
            $counter = 1;
            while (Menu::where('slug', $slug)->where('id', '!=', $menu->id)->exists()) {
                $slug = "{$originalSlug}-{$counter}";
                $counter++;
            }
        }

        $imagePath = $menu->gambar;
        if ($request->hasFile('img')) {
            if ($menu->gambar && !Str::startsWith($menu->gambar, ['http://', 'https://'])) {
                Storage::disk('public')->delete($menu->gambar);
            }
            $imagePath = $request->file('img')->store('menus', 'public');
        } elseif ($request->filled('gambar')) {
            $imagePath = $request->gambar;
            if (Str::startsWith($imagePath, '/storage/')) {
                $imagePath = Str::after($imagePath, '/storage/');
            }
        }

        $menu->update([
            'category_id' => $request->category_id,
            'nama_menu' => $request->nama_menu,
            'slug' => $slug,
            'deskripsi' => $request->deskripsi,
            'harga' => $request->harga,
            'gambar' => $imagePath,
            'stok_tersedia' => $request->stok_tersedia,
            'is_favorite' => $request->boolean('is_favorite', $menu->is_favorite),
            'is_active' => $request->boolean('is_active', $menu->is_active),
        ]);

        return response()->json([
            'message' => 'Menu berhasil diperbarui',
            'data' => new MenuResource($menu->load('category')),
        ]);
    }

    public function destroy($id)
    {
        $menu = Menu::findOrFail($id);
        if ($menu->gambar && !Str::startsWith($menu->gambar, ['http://', 'https://'])) {
            Storage::disk('public')->delete($menu->gambar);
        }
        $menu->delete();

        return response()->json([
            'message' => 'Menu berhasil dihapus',
        ]);
    }

    public function toggleFavorite($id)
    {
        $menu = Menu::findOrFail($id);
        $menu->is_favorite = !$menu->is_favorite;
        $menu->save();

        return response()->json([
            'message' => 'Status favorit menu diperbarui',
            'is_favorite' => $menu->is_favorite,
        ]);
    }
}
