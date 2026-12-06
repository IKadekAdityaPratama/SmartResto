<?php

namespace Database\Seeders;

use App\Models\LoyaltyTier;
use Illuminate\Database\Seeder;

class LoyaltyTierSeeder extends Seeder
{
    /**
     * Seed default loyalty tiers for SmartResto customers.
     */
    public function run(): void
    {
        $tiers = [
            [
                'slug' => 'regular',
                'name' => 'Regular',
                'min_transactions' => 0,
                'min_spent' => 0,
                'discount_percentage' => 0,
                'benefit_description' => 'Member baru SmartResto. Kumpulkan transaksi untuk naik level dan dapatkan diskon otomatis.',
                'badge_color' => 'stone',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'slug' => 'silver',
                'name' => 'Silver',
                'min_transactions' => 3,
                'min_spent' => 150000,
                'discount_percentage' => 5,
                'benefit_description' => 'Diskon otomatis 5% untuk setiap transaksi tanpa minimum order.',
                'badge_color' => 'slate',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'slug' => 'gold',
                'name' => 'Gold',
                'min_transactions' => 7,
                'min_spent' => 500000,
                'discount_percentage' => 10,
                'benefit_description' => 'Diskon otomatis 10% di setiap pembelian + prioritas promo spesial SmartResto.',
                'badge_color' => 'amber',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'slug' => 'platinum',
                'name' => 'Platinum',
                'min_transactions' => 15,
                'min_spent' => 1200000,
                'discount_percentage' => 15,
                'benefit_description' => 'Diskon otomatis 15% untuk seluruh menu & benefit eksklusif VIP SmartResto.',
                'badge_color' => 'indigo',
                'sort_order' => 4,
                'is_active' => true,
            ],
        ];

        foreach ($tiers as $tier) {
            LoyaltyTier::firstOrCreate(
                ['slug' => $tier['slug']],
                $tier
            );
        }
    }
}
