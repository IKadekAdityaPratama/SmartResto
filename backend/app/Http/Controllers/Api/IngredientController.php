<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use Illuminate\Http\Request;

class IngredientController extends Controller
{
    public function index()
    {
        $ingredients = Ingredient::orderBy('nama_bahan')->get();
        return response()->json($ingredients);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama_bahan' => 'required|string|max:100',
            'stok' => 'required|numeric|min:0',
            'satuan' => 'required|string|max:20',
            'min_stok' => 'required|numeric|min:0',
        ]);

        $ingredient = Ingredient::create($request->all());

        return response()->json([
            'message' => 'Bahan baku berhasil ditambahkan',
            'data' => $ingredient,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $ingredient = Ingredient::findOrFail($id);

        $request->validate([
            'nama_bahan' => 'required|string|max:100',
            'stok' => 'required|numeric|min:0',
            'satuan' => 'required|string|max:20',
            'min_stok' => 'required|numeric|min:0',
        ]);

        $ingredient->update($request->all());

        return response()->json([
            'message' => 'Bahan baku berhasil diperbarui',
            'data' => $ingredient,
        ]);
    }

    public function destroy($id)
    {
        $ingredient = Ingredient::findOrFail($id);
        $ingredient->delete();

        return response()->json([
            'message' => 'Bahan baku berhasil dihapus',
        ]);
    }
}
