<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LoyaltyTier;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class LoyaltyTierController extends Controller
{
    /**
     * Publicly list active loyalty tiers & benefits.
     */
    public function publicIndex()
    {
        $tiers = LoyaltyTier::where('is_active', true)
            ->orderBy('discount_percentage')
            ->orderBy('sort_order')
            ->get();

        return response()->json($tiers);
    }

    /**
     * Admin: list all loyalty tiers (active & inactive).
     */
    public function index()
    {
        $tiers = LoyaltyTier::orderBy('sort_order')
            ->orderBy('discount_percentage')
            ->get();

        return response()->json($tiers);
    }

    /**
     * Admin: create a new loyalty tier.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:50',
            'min_transactions' => 'required|integer|min:0',
            'min_spent' => 'required|numeric|min:0',
            'discount_percentage' => 'required|numeric|min:0|max:100',
            'benefit_description' => 'nullable|string|max:500',
            'badge_color' => 'nullable|string|max:30',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'boolean',
        ]);

        $slug = Str::slug($validated['name']);
        if (LoyaltyTier::where('slug', $slug)->exists()) {
            $slug .= '-' . substr(uniqid(), -4);
        }

        $tier = LoyaltyTier::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'min_transactions' => $validated['min_transactions'],
            'min_spent' => $validated['min_spent'],
            'discount_percentage' => $validated['discount_percentage'],
            'benefit_description' => $validated['benefit_description'] ?? null,
            'badge_color' => $validated['badge_color'] ?? 'amber',
            'sort_order' => $validated['sort_order'] ?? (LoyaltyTier::max('sort_order') + 1),
            'is_active' => $request->boolean('is_active', true),
        ]);

        return response()->json([
            'message' => 'Tingkatan loyalitas berhasil ditambahkan',
            'data' => $tier,
        ], 201);
    }

    /**
     * Admin: update loyalty tier criteria and discount percentage.
     */
    public function update(Request $request, $id)
    {
        $tier = LoyaltyTier::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:50',
            'min_transactions' => 'required|integer|min:0',
            'min_spent' => 'required|numeric|min:0',
            'discount_percentage' => 'required|numeric|min:0|max:100',
            'benefit_description' => 'nullable|string|max:500',
            'badge_color' => 'nullable|string|max:30',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'boolean',
        ]);

        $tier->update([
            'name' => $validated['name'],
            'min_transactions' => $validated['min_transactions'],
            'min_spent' => $validated['min_spent'],
            'discount_percentage' => $validated['discount_percentage'],
            'benefit_description' => $validated['benefit_description'] ?? $tier->benefit_description,
            'badge_color' => $validated['badge_color'] ?? $tier->badge_color,
            'sort_order' => $validated['sort_order'] ?? $tier->sort_order,
            'is_active' => $request->boolean('is_active', $tier->is_active),
        ]);

        return response()->json([
            'message' => 'Aturan tingkatan loyalitas berhasil diperbarui',
            'data' => $tier,
        ]);
    }

    /**
     * Admin: delete a loyalty tier.
     */
    public function destroy($id)
    {
        $tier = LoyaltyTier::findOrFail($id);

        if (LoyaltyTier::count() <= 1) {
            return response()->json([
                'message' => 'Minimal harus ada satu tingkatan loyalitas aktif.',
            ], 422);
        }

        $tier->delete();

        return response()->json([
            'message' => 'Tingkatan loyalitas berhasil dihapus',
        ]);
    }
}
