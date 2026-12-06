<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RestaurantTable;
use Illuminate\Http\Request;

class TableController extends Controller
{
    public function index()
    {
        $tables = RestaurantTable::with('activeTransaction.details.menu')
            ->orderBy('nomor_meja')
            ->get();

        return response()->json($tables);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nomor_meja' => 'required|string|unique:tables,nomor_meja',
            'kapasitas' => 'required|integer|min:1',
            'status' => 'required|in:kosong,terisi,reservasi',
            'catatan' => 'nullable|string',
        ]);

        $table = RestaurantTable::create($request->all());

        return response()->json([
            'message' => 'Meja berhasil ditambahkan',
            'data' => $table,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $table = RestaurantTable::findOrFail($id);

        $request->validate([
            'nomor_meja' => 'required|string|unique:tables,nomor_meja,' . $table->id,
            'kapasitas' => 'required|integer|min:1',
            'status' => 'required|in:kosong,terisi,reservasi',
            'catatan' => 'nullable|string',
        ]);

        $table->update($request->all());

        return response()->json([
            'message' => 'Data meja berhasil diperbarui',
            'data' => $table,
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $table = RestaurantTable::findOrFail($id);

        $request->validate([
            'status' => 'required|in:kosong,terisi,reservasi',
        ]);

        $table->status = $request->status;
        $table->save();

        return response()->json([
            'message' => 'Status meja berhasil diubah',
            'data' => $table,
        ]);
    }

    public function destroy($id)
    {
        $table = RestaurantTable::findOrFail($id);
        $table->delete();

        return response()->json([
            'message' => 'Meja berhasil dihapus',
        ]);
    }
}
