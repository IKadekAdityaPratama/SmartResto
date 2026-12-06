<?php

namespace App\Services;

use App\Models\LoyaltyTier;
use App\Models\User;

class LoyaltyService
{
    /**
     * Resolve the highest active loyalty tier a customer qualifies for.
     */
    public function resolveTierForStats(int $totalTransactions, float $totalSpent): ?LoyaltyTier
    {
        $tiers = LoyaltyTier::where('is_active', true)
            ->orderByDesc('discount_percentage')
            ->orderByDesc('sort_order')
            ->get();

        foreach ($tiers as $tier) {
            $isBaseTier = $tier->min_transactions === 0 && floatval($tier->min_spent) <= 0;
            $meetsTx = $tier->min_transactions > 0 && $totalTransactions >= $tier->min_transactions;
            $meetsSpent = floatval($tier->min_spent) > 0 && $totalSpent >= floatval($tier->min_spent);

            if ($isBaseTier || $meetsTx || $meetsSpent) {
                return $tier;
            }
        }

        return LoyaltyTier::where('is_active', true)
            ->orderBy('sort_order')
            ->first();
    }

    /**
     * Calculate loyalty discount on the backend for a given customer and subtotal.
     */
    public function calculateDiscount(?User $customer, float $subtotal): array
    {
        if (!$customer || !$customer->isCustomer()) {
            return [
                'tier' => null,
                'tier_name' => null,
                'discount_percentage' => 0.0,
                'discount_amount' => 0.0,
                'total_harga' => round($subtotal, 2),
            ];
        }

        $tier = $this->resolveTierForStats(
            (int) $customer->total_transactions,
            (float) $customer->total_spent
        );

        $discountPct = $tier ? (float) $tier->discount_percentage : 0.0;
        $discountAmount = round($subtotal * ($discountPct / 100), 2);
        $finalTotal = max(0.0, round($subtotal - $discountAmount, 2));

        return [
            'tier' => $tier,
            'tier_name' => $tier?->name ?? 'Regular',
            'discount_percentage' => $discountPct,
            'discount_amount' => $discountAmount,
            'total_harga' => $finalTotal,
        ];
    }

    /**
     * Update customer's transaction count, total spent, and loyalty tier after checkout.
     */
    public function recordCompletedTransaction(User $customer, float $finalTotal): User
    {
        $newTotalTx = (int) $customer->total_transactions + 1;
        $newTotalSpent = round((float) $customer->total_spent + $finalTotal, 2);
        $newTier = $this->resolveTierForStats($newTotalTx, $newTotalSpent);

        $customer->update([
            'total_transactions' => $newTotalTx,
            'total_spent' => $newTotalSpent,
            'loyalty_tier_id' => $newTier?->id,
        ]);

        return $customer->fresh('loyaltyTier');
    }

    /**
     * Build loyalty summary & next-tier progress for customer dashboard.
     */
    public function getCustomerLoyaltySummary(User $customer): array
    {
        $currentTier = $this->resolveTierForStats(
            (int) $customer->total_transactions,
            (float) $customer->total_spent
        );

        if ($currentTier && $customer->loyalty_tier_id !== $currentTier->id) {
            $customer->update(['loyalty_tier_id' => $currentTier->id]);
        }

        $allActiveTiers = LoyaltyTier::where('is_active', true)
            ->orderBy('discount_percentage')
            ->orderBy('sort_order')
            ->get();

        $nextTier = $allActiveTiers->first(function ($tier) use ($currentTier) {
            if (!$currentTier) {
                return true;
            }
            return (float) $tier->discount_percentage > (float) $currentTier->discount_percentage;
        });

        return [
            'current_tier' => $currentTier,
            'next_tier' => $nextTier,
            'discount_percentage' => $currentTier ? (float) $currentTier->discount_percentage : 0.0,
            'total_transactions' => (int) $customer->total_transactions,
            'total_spent' => (float) $customer->total_spent,
            'transactions_to_next' => $nextTier
                ? max(0, $nextTier->min_transactions - (int) $customer->total_transactions)
                : 0,
            'spent_to_next' => $nextTier
                ? max(0, (float) $nextTier->min_spent - (float) $customer->total_spent)
                : 0,
            'all_tiers' => $allActiveTiers,
        ];
    }
}
