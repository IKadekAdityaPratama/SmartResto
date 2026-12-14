<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Menu;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AiRecommendationTest extends TestCase
{
    use RefreshDatabase;

    private Menu $ayamGeprek;
    private Menu $esTeh;
    private Menu $kopiAren;
    private Menu $wagyuBurger;
    private Menu $lavaCake;
    private Menu $inactiveMenu;

    protected function setUp(): void
    {
        parent::setUp();

        $catMakanan = Category::create(['nama_kategori' => 'Makanan Utama', 'slug' => 'makanan-utama', 'tipe' => 'makanan']);
        $catMinuman = Category::create(['nama_kategori' => 'Minuman Segar', 'slug' => 'minuman-segar', 'tipe' => 'minuman']);
        $catDessert = Category::create(['nama_kategori' => 'Dessert', 'slug' => 'dessert', 'tipe' => 'dessert']);

        $this->ayamGeprek = Menu::create([
            'category_id' => $catMakanan->id,
            'nama_menu' => 'Ayam Geprek Crispy Sambal Matah',
            'slug' => 'ayam-geprek-crispy-sambal-matah',
            'deskripsi' => 'Ayam goreng renyah dengan sambal matah pedas segar dan nasi hangat.',
            'harga' => 25000,
            'gambar' => 'menus/geprek.jpg',
            'stok_tersedia' => 20,
            'is_favorite' => true,
            'is_active' => true,
        ]);

        $this->wagyuBurger = Menu::create([
            'category_id' => $catMakanan->id,
            'nama_menu' => 'Burger Keju Spesial Wagyu',
            'slug' => 'burger-keju-spesial-wagyu',
            'deskripsi' => 'Patty daging wagyu juicy dengan keju lumer yang mengenyangkan.',
            'harga' => 65000,
            'gambar' => 'menus/burger.jpg',
            'stok_tersedia' => 15,
            'is_favorite' => true,
            'is_active' => true,
        ]);

        $this->esTeh = Menu::create([
            'category_id' => $catMinuman->id,
            'nama_menu' => 'Es Teh Manis Jasmine Segar',
            'slug' => 'es-teh-manis-jasmine-segar',
            'deskripsi' => 'Minuman teh melati dingin pelepas dahaga yang menyegarkan.',
            'harga' => 10000,
            'gambar' => 'menus/esteh.jpg',
            'stok_tersedia' => 50,
            'is_favorite' => false,
            'is_active' => true,
        ]);

        $this->kopiAren = Menu::create([
            'category_id' => $catMinuman->id,
            'nama_menu' => 'Es Kopi Susu Gula Aren',
            'slug' => 'es-kopi-susu-gula-aren',
            'deskripsi' => 'Perpaduan espresso arabika dan susu segar dengan gula aren manis.',
            'harga' => 22000,
            'gambar' => 'menus/kopi.jpg',
            'stok_tersedia' => 30,
            'is_favorite' => true,
            'is_active' => true,
        ]);

        $this->lavaCake = Menu::create([
            'category_id' => $catDessert->id,
            'nama_menu' => 'Choco Lava Cake',
            'slug' => 'choco-lava-cake',
            'deskripsi' => 'Dessert kue coklat hangat manis dengan lelehan coklat di dalam.',
            'harga' => 28000,
            'gambar' => 'menus/cake.jpg',
            'stok_tersedia' => 10,
            'is_favorite' => true,
            'is_active' => true,
        ]);

        $this->inactiveMenu = Menu::create([
            'category_id' => $catMakanan->id,
            'nama_menu' => 'Menu Nonaktif',
            'slug' => 'menu-nonaktif',
            'deskripsi' => 'Pedas namun nonaktif',
            'harga' => 15000,
            'stok_tersedia' => 10,
            'is_active' => false,
        ]);
    }

    public function test_all_eight_prompt_scenarios_with_fallback(): void
    {
        Config::set('services.gemini.key', null);

        // 1. Pedas
        $res1 = $this->postJson('/api/ai/recommend-menu', ['query' => 'Saya ingin makanan pedas.'])->assertStatus(200);
        $this->assertEquals($this->ayamGeprek->id, $res1->json('data.menus.0.id'));

        // 2. Murah
        $res2 = $this->postJson('/api/ai/recommend-menu', ['query' => 'Rekomendasikan makanan yang murah.'])->assertStatus(200);
        $this->assertNotEmpty($res2->json('data.menus'));
        $this->assertLessThanOrEqual(30000, $res2->json('data.menus.0.harga'));

        // 3. Haus / Minuman segar
        $res3 = $this->postJson('/api/ai/recommend-menu', ['query' => 'Saya sedang haus, ingin minuman segar.'])->assertStatus(200);
        $this->assertEquals($this->esTeh->id, $res3->json('data.menus.0.id'));

        // 4. Mengenyangkan
        $res4 = $this->postJson('/api/ai/recommend-menu', ['query' => 'Saya ingin makanan yang mengenyangkan.'])->assertStatus(200);
        $ids4 = collect($res4->json('data.menus'))->pluck('id')->all();
        $this->assertTrue(in_array($this->wagyuBurger->id, $ids4) || in_array($this->ayamGeprek->id, $ids4));

        // 5. Manis / Dessert
        $res5 = $this->postJson('/api/ai/recommend-menu', ['query' => 'Saya ingin makanan manis untuk dessert.'])->assertStatus(200);
        $this->assertEquals($this->lavaCake->id, $res5->json('data.menus.0.id'));

        // 6. Kopi
        $res6 = $this->postJson('/api/ai/recommend-menu', ['query' => 'Apakah ada rekomendasi kopi?'])->assertStatus(200);
        $this->assertEquals($this->kopiAren->id, $res6->json('data.menus.0.id'));

        // 7. Makanan Jepang (not available -> must return empty, NOT irrelevant menus)
        $res7 = $this->postJson('/api/ai/recommend-menu', ['query' => 'Saya ingin makanan Jepang.'])->assertStatus(200);
        $this->assertEmpty($res7->json('data.menus'));

        // 8. Random gibberish (must return empty, NOT random favorites)
        $res8 = $this->postJson('/api/ai/recommend-menu', ['query' => 'asdfgh random tidak jelas.'])->assertStatus(200);
        $this->assertEmpty($res8->json('data.menus'));
    }

    public function test_gemini_validates_active_ids_and_handles_http_failure(): void
    {
        Config::set('services.gemini.key', 'fake-test-key');
        Config::set('services.gemini.model', 'gemini-2.5-flash');

        // Mock Gemini returning 1 valid ID, 1 inactive ID, 1 non-existent ID
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::sequence()
                ->push([
                    'candidates' => [[
                        'content' => ['parts' => [[
                            'text' => json_encode([
                                'recommended_ids' => [$this->inactiveMenu->id, 99999, $this->kopiAren->id],
                                'reasoning' => 'Es Kopi Susu Gula Aren cocok untuk Anda.',
                            ]),
                        ]]],
                    ]],
                ], 200)
                ->push('Server Error', 500),
        ]);

        // First call: only active valid ID ($this->kopiAren->id) should survive, formatted with /storage/...
        $res = $this->postJson('/api/ai/recommend-menu', ['query' => 'Saya mau kopi'])->assertStatus(200);
        $this->assertCount(1, $res->json('data.menus'));
        $this->assertEquals($this->kopiAren->id, $res->json('data.menus.0.id'));
        $this->assertEquals('/storage/menus/kopi.jpg', $res->json('data.menus.0.gambar'));

        // Second call: Gemini returns 500 -> gracefully falls back to local keyword matching
        $resFallback = $this->postJson('/api/ai/recommend-menu', ['query' => 'Saya mau kopi'])->assertStatus(200);
        $this->assertEquals('fallback', $resFallback->json('data.source'));
        $this->assertEquals($this->kopiAren->id, $resFallback->json('data.menus.0.id'));
    }

    public function test_upsell_excludes_cart_items_and_does_not_fabricate_confidence(): void
    {
        Config::set('services.gemini.key', null);

        $kasir = User::create([
            'name' => 'Kasir',
            'email' => 'kasir@ai-test.com',
            'password' => Hash::make('password'),
            'role' => 'kasir',
            'is_active' => true,
        ]);

        $res = $this->actingAs($kasir, 'sanctum')
            ->postJson('/api/ai/upsell', ['menu_ids' => [$this->wagyuBurger->id]])
            ->assertStatus(200);

        $this->assertTrue($res->json('success'));
        $this->assertNotEquals($this->wagyuBurger->id, $res->json('data.menu.id'));
        $this->assertNull($res->json('data.confidence'));
    }
}
