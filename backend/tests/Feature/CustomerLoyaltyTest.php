<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\LoyaltyTier;
use App\Models\Menu;
use App\Models\User;
use Database\Seeders\LoyaltyTierSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class CustomerLoyaltyTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $kasir;
    private Menu $menu;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(LoyaltyTierSeeder::class);

        $this->admin = User::create([
            'name' => 'Admin Test',
            'email' => 'admin@test.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'phone' => '08110000001',
            'is_active' => true,
        ]);

        $this->kasir = User::create([
            'name' => 'Kasir Test',
            'email' => 'kasir@test.com',
            'password' => Hash::make('password'),
            'role' => 'kasir',
            'phone' => '08110000002',
            'is_active' => true,
        ]);

        $category = Category::create([
            'nama_kategori' => 'Makanan Utama',
            'slug' => 'makanan-utama',
            'tipe' => 'makanan',
        ]);

        $this->menu = Menu::create([
            'category_id' => $category->id,
            'nama_menu' => 'Burger Wagyu',
            'slug' => 'burger-wagyu',
            'deskripsi' => 'Burger keju spesial',
            'harga' => 100000,
            'stok_tersedia' => 50,
            'is_active' => true,
        ]);
    }

    public function test_customer_can_register_and_login_with_phone_and_password(): void
    {
        // 1. Register
        $regRes = $this->postJson('/api/customer/register', [
            'name' => 'Budi Santoso',
            'phone' => '081234567890',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ]);

        $regRes->assertStatus(201)
            ->assertJsonPath('user.role', 'customer')
            ->assertJsonPath('user.phone', '081234567890')
            ->assertJsonStructure(['token', 'user']);

        // Duplicate phone rejected
        $dupRes = $this->postJson('/api/customer/register', [
            'name' => 'Budi Duplicate',
            'phone' => '081234567890',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ]);
        $dupRes->assertStatus(422);

        // 2. Login with phone
        $loginRes = $this->postJson('/api/customer/login', [
            'phone' => '081234567890',
            'password' => 'secret123',
        ]);
        $loginRes->assertStatus(200)
            ->assertJsonPath('user.name', 'Budi Santoso')
            ->assertJsonStructure(['token']);

        // 3. Login with wrong password
        $badLogin = $this->postJson('/api/customer/login', [
            'phone' => '081234567890',
            'password' => 'wrongpass',
        ]);
        $badLogin->assertStatus(422);
    }

    public function test_customer_cannot_access_admin_or_pos_routes(): void
    {
        $customer = User::create([
            'name' => 'Ani',
            'phone' => '081299988877',
            'password' => Hash::make('password'),
            'role' => 'customer',
            'is_active' => true,
        ]);

        $this->actingAs($customer, 'sanctum')
            ->getJson('/api/dashboard/stats')
            ->assertStatus(403);

        $this->actingAs($customer, 'sanctum')
            ->getJson('/api/users')
            ->assertStatus(403);

        $this->actingAs($customer, 'sanctum')
            ->getJson('/api/admin/loyalty-tiers')
            ->assertStatus(403);
    }

    public function test_customer_checkout_applies_loyalty_discount_server_side_and_isolates_history(): void
    {
        $silverTier = LoyaltyTier::where('slug', 'silver')->first();

        $customer1 = User::create([
            'name' => 'Member Silver',
            'phone' => '081311112222',
            'password' => Hash::make('password'),
            'role' => 'customer',
            'is_active' => true,
            'total_transactions' => 3,
            'total_spent' => 200000,
            'loyalty_tier_id' => $silverTier->id,
        ]);

        $customer2 = User::create([
            'name' => 'Member Lain',
            'phone' => '081333334444',
            'password' => Hash::make('password'),
            'role' => 'customer',
            'is_active' => true,
        ]);

        // Attempt checkout even if frontend tries to send fake discount_percentage=90
        $checkoutRes = $this->actingAs($customer1, 'sanctum')
            ->postJson('/api/customer/checkout', [
                'tipe_pesanan' => 'take-away',
                'metode_bayar' => 'qris',
                'discount_percentage' => 90,
                'total_harga' => 1000,
                'items' => [
                    ['menu_id' => $this->menu->id, 'qty' => 2], // 2 x 100.000 = 200.000
                ],
            ]);

        // Silver is 5% => 200.000 - 10.000 = 190.000
        $checkoutRes->assertStatus(201)
            ->assertJsonPath('data.subtotal_harga', '200000.00')
            ->assertJsonPath('data.discount_percentage', '5.00')
            ->assertJsonPath('data.discount_amount', '10000.00')
            ->assertJsonPath('data.total_harga', '190000.00');

        $invoiceCode = $checkoutRes->json('data.invoice_code');

        // Customer 1 sees own history
        $this->actingAs($customer1, 'sanctum')
            ->getJson('/api/customer/transactions')
            ->assertStatus(200)
            ->assertJsonFragment(['invoice_code' => $invoiceCode]);

        // Customer 2 CANNOT see Customer 1's transaction
        $this->actingAs($customer2, 'sanctum')
            ->getJson("/api/customer/transactions/{$invoiceCode}")
            ->assertStatus(403);
    }

    public function test_admin_can_configure_loyalty_tiers_and_pos_still_works(): void
    {
        $goldTier = LoyaltyTier::where('slug', 'gold')->first();

        // Admin updates Gold tier discount from 10% to 12%
        $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/admin/loyalty-tiers/{$goldTier->id}", [
                'name' => 'Gold',
                'min_transactions' => 6,
                'min_spent' => 450000,
                'discount_percentage' => 12,
                'is_active' => true,
            ])
            ->assertStatus(200)
            ->assertJsonPath('data.discount_percentage', '12.00');

        // Kasir POS walk-in checkout still works normally
        $this->actingAs($this->kasir, 'sanctum')
            ->postJson('/api/transactions', [
                'customer_name' => 'Pelanggan Walk-in',
                'tipe_pesanan' => 'take-away',
                'metode_bayar' => 'cash',
                'uang_bayar' => 100000,
                'items' => [
                    ['menu_id' => $this->menu->id, 'qty' => 1],
                ],
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.total_harga', '100000.00');
    }

    public function test_unauthenticated_access_is_blocked_and_logout_revokes_token(): void
    {
        $this->getJson('/api/auth/me')->assertStatus(401);
        $this->getJson('/api/customer/dashboard')->assertStatus(401);
        $this->getJson('/api/dashboard/stats')->assertStatus(401);

        $loginRes = $this->postJson('/api/auth/login', [
            'email' => 'admin@test.com',
            'password' => 'password',
        ])->assertStatus(200);

        $token = $loginRes->json('token');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/auth/me')
            ->assertStatus(200);

        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/auth/logout')
            ->assertStatus(200);

        // Clear resolved auth guard in test app so next request re-checks Sanctum token
        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/auth/me')
            ->assertStatus(401);
    }
}
