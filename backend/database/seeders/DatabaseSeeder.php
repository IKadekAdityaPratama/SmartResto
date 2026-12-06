<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Ingredient;
use App\Models\Menu;
use App\Models\RestaurantTable;
use App\Models\Transaction;
use App\Models\TransactionDetail;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(LoyaltyTierSeeder::class);

        // 1. Seed Users
        $admin = User::firstOrCreate(
            ['email' => 'admin@smartresto.com'],
            [
                'name' => 'Owner & Manager',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'phone' => '081234567890',
                'is_active' => true,
            ]
        );

        $kasir1 = User::firstOrCreate(
            ['email' => 'kasir@smartresto.com'],
            [
                'name' => 'Kasir Utama (Andi)',
                'password' => Hash::make('password'),
                'role' => 'kasir',
                'phone' => '081298765432',
                'is_active' => true,
            ]
        );

        $kasir2 = User::firstOrCreate(
            ['email' => 'kasir2@smartresto.com'],
            [
                'name' => 'Rina Melati (Kasir Shift 2)',
                'password' => Hash::make('password'),
                'role' => 'kasir',
                'phone' => '081345678901',
                'is_active' => true,
            ]
        );

        // 2. Seed Categories
        $catMakanan = Category::firstOrCreate(
            ['slug' => 'makanan-utama'],
            [
                'nama_kategori' => 'Makanan Utama',
                'tipe' => 'makanan',
                'deskripsi' => 'Aneka hidangan lezat berkelas dari burger, rice bowl hingga pasta creamy khas chef.',
                'icon' => 'Utensils',
            ]
        );

        $catMinuman = Category::firstOrCreate(
            ['slug' => 'minuman-segar'],
            [
                'nama_kategori' => 'Minuman Segar',
                'tipe' => 'minuman',
                'deskripsi' => 'Kopi aromatik nusantara, teh artisanal dingin, dan racikan mocktail penyegar dahaga.',
                'icon' => 'Coffee',
            ]
        );

        $catSnack = Category::firstOrCreate(
            ['slug' => 'snack-sides'],
            [
                'nama_kategori' => 'Snack & Sides',
                'tipe' => 'snack',
                'deskripsi' => 'Camilan gurih dan renyah teman setia ngobrol dan santai bersama.',
                'icon' => 'Pizza',
            ]
        );

        $catDessert = Category::firstOrCreate(
            ['slug' => 'dessert-manis'],
            [
                'nama_kategori' => 'Dessert Manis',
                'tipe' => 'dessert',
                'deskripsi' => 'Pencuci mulut manis memanjakan lidah untuk menyempurnakan santapan.',
                'icon' => 'IceCream',
            ]
        );

        // 3. Seed Menus
        $menusData = [
            [
                'category_id' => $catMakanan->id,
                'nama_menu' => 'Burger Keju Spesial Wagyu',
                'slug' => 'burger-keju-spesial-wagyu',
                'deskripsi' => 'Patty daging sapi wagyu juicy 150g dengan lelehan keju cheddar ganda, selada renyah, tomat segar, dan saus truffle istimewa diapit brioche bun panggang mentega.',
                'harga' => 45000,
                'gambar' => 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
                'stok_tersedia' => 45,
                'is_favorite' => true,
            ],
            [
                'category_id' => $catMakanan->id,
                'nama_menu' => 'Nasi Goreng Wagyu Garlic',
                'slug' => 'nasi-goreng-wagyu-garlic',
                'deskripsi' => 'Nasi goreng harum wangi bawang putih gurih dengan potongan daging sapi wagyu lembut, telur mata sapi setengah matang, dan kerupuk udang.',
                'harga' => 52000,
                'gambar' => 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80',
                'stok_tersedia' => 38,
                'is_favorite' => true,
            ],
            [
                'category_id' => $catMakanan->id,
                'nama_menu' => 'Spaghetti Carbonara Creamy Smoked Beef',
                'slug' => 'spaghetti-carbonara-creamy-smoked-beef',
                'deskripsi' => 'Pasta al dente dalam saus krim telur kaya rasa dengan taburan parmesan asli, oregano aromatik, dan potongan smoked beef gurih renyah.',
                'harga' => 48000,
                'gambar' => 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=800&q=80',
                'stok_tersedia' => 30,
                'is_favorite' => false,
            ],
            [
                'category_id' => $catMakanan->id,
                'nama_menu' => 'Ayam Geprek Crispy Sambal Matah',
                'slug' => 'ayam-geprek-crispy-sambal-matah',
                'deskripsi' => 'Ayam fillet goreng tepung super krispi disiram sambal matah khas Bali segar pedas dengan kecombrang dan perasan jeruk limau segar.',
                'harga' => 35000,
                'gambar' => 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80',
                'stok_tersedia' => 50,
                'is_favorite' => true,
            ],
            [
                'category_id' => $catMakanan->id,
                'nama_menu' => 'Pizza Mini Pepperoni Mozzarella',
                'slug' => 'pizza-mini-pepperoni-mozzarella',
                'deskripsi' => 'Pizza personal crust renyah dilapisi pasta tomat basil homemade, pepperoni sapi gurih, dan keju mozzarella melar berlimpah.',
                'harga' => 49000,
                'gambar' => 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
                'stok_tersedia' => 25,
                'is_favorite' => false,
            ],
            [
                'category_id' => $catMinuman->id,
                'nama_menu' => 'Es Kopi Susu Gula Aren Barista',
                'slug' => 'es-kopi-susu-gula-aren-barista',
                'deskripsi' => 'Double shot espresso blend Arabika & Robusta dengan susu segar creamy dan lelehan gula aren organik murni beraroma pandan lembut.',
                'harga' => 22000,
                'gambar' => 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80',
                'stok_tersedia' => 80,
                'is_favorite' => true,
            ],
            [
                'category_id' => $catMinuman->id,
                'nama_menu' => 'Es Teh Manis Jasmine Segar',
                'slug' => 'es-teh-manis-jasmine-segar',
                'deskripsi' => 'Seduhan daun teh melati pilihan aroma harum menenangkan, disajikan dingin dengan es batu kristal dan tingkat manis pas.',
                'harga' => 10000,
                'gambar' => 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80',
                'stok_tersedia' => 120,
                'is_favorite' => true,
            ],
            [
                'category_id' => $catMinuman->id,
                'nama_menu' => 'Matcha Latte Uji Kyoto',
                'slug' => 'matcha-latte-uji-kyoto',
                'deskripsi' => 'Bubuk matcha murni grade seremonial dari Uji Kyoto berpadu dengan susu segar lembut dan manis alami seimbang.',
                'harga' => 28000,
                'gambar' => 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
                'stok_tersedia' => 40,
                'is_favorite' => false,
            ],
            [
                'category_id' => $catMinuman->id,
                'nama_menu' => 'Lychee Tea Breeze with Fresh Fruit',
                'slug' => 'lychee-tea-breeze-fresh-fruit',
                'deskripsi' => 'Teh hitam harum dengan sirup leci asli disajikan bersama 2 buah leci utuh segar dan daun mint aromatik.',
                'harga' => 25000,
                'gambar' => 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
                'stok_tersedia' => 60,
                'is_favorite' => false,
            ],
            [
                'category_id' => $catSnack->id,
                'nama_menu' => 'French Fries Truffle Herb Mayo',
                'slug' => 'french-fries-truffle-herb-mayo',
                'deskripsi' => 'Kentang goreng impor garing keemasan ditaburi minyak truffle putih, daun peterseli cincang, dan disajikan dengan saus garlic herb mayo.',
                'harga' => 28000,
                'gambar' => 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=800&q=80',
                'stok_tersedia' => 55,
                'is_favorite' => true,
            ],
            [
                'category_id' => $catSnack->id,
                'nama_menu' => 'Crispy Chicken Wings Barbeque Honey',
                'slug' => 'crispy-chicken-wings-bbq-honey',
                'deskripsi' => 'Sayap ayam krispi juicy dilapisi lumuran saus barbeque madu asap manis gurih dengan taburan biji wijen panggang.',
                'harga' => 34000,
                'gambar' => 'https://images.unsplash.com/photo-1527477378407-6c6ad5560940?auto=format&fit=crop&w=800&q=80',
                'stok_tersedia' => 35,
                'is_favorite' => false,
            ],
            [
                'category_id' => $catDessert->id,
                'nama_menu' => 'Warm Choco Lava Cake Vanilla Gelato',
                'slug' => 'warm-choco-lava-cake-vanilla-gelato',
                'deskripsi' => 'Kue cokelat Belgia hangat dengan lelehan cokelat pekat di bagian dalam, disandingkan sempurna dengan 1 scoop gelato vanila Madagaskar.',
                'harga' => 32000,
                'gambar' => 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
                'stok_tersedia' => 20,
                'is_favorite' => true,
            ],
        ];

        $createdMenus = [];
        foreach ($menusData as $mData) {
            $createdMenus[] = Menu::firstOrCreate(['slug' => $mData['slug']], $mData);
        }

        // 4. Seed Restaurant Tables (10 tables with different capacities)
        $tablesData = [
            ['nomor_meja' => 'Meja 01', 'kapasitas' => 2, 'status' => 'terisi', 'catatan' => 'Area Indoor Depan Jendela'],
            ['nomor_meja' => 'Meja 02', 'kapasitas' => 4, 'status' => 'kosong', 'catatan' => 'Area Indoor Tengah'],
            ['nomor_meja' => 'Meja 03', 'kapasitas' => 4, 'status' => 'kosong', 'catatan' => 'Area Indoor Tengah'],
            ['nomor_meja' => 'Meja 04', 'kapasitas' => 6, 'status' => 'reservasi', 'catatan' => 'Reservasi jam 19.00 Pak Hendra'],
            ['nomor_meja' => 'Meja 05', 'kapasitas' => 2, 'status' => 'kosong', 'catatan' => 'Area Outdoor Smoking'],
            ['nomor_meja' => 'Meja 06', 'kapasitas' => 4, 'status' => 'terisi', 'catatan' => 'Area Outdoor'],
            ['nomor_meja' => 'Meja 07', 'kapasitas' => 4, 'status' => 'kosong', 'catatan' => 'Area Outdoor'],
            ['nomor_meja' => 'Meja 08', 'kapasitas' => 8, 'status' => 'kosong', 'catatan' => 'Meja Panjang Keluarga'],
            ['nomor_meja' => 'Meja VIP 1', 'kapasitas' => 10, 'status' => 'kosong', 'catatan' => 'Ruang Private Meeting AC'],
            ['nomor_meja' => 'Meja VIP 2', 'kapasitas' => 8, 'status' => 'kosong', 'catatan' => 'Ruang Private Sofa'],
        ];

        $createdTables = [];
        foreach ($tablesData as $tData) {
            $createdTables[] = RestaurantTable::firstOrCreate(['nomor_meja' => $tData['nomor_meja']], $tData);
        }

        // 5. Seed Ingredients
        $ingredients = [
            ['nama_bahan' => 'Daging Sapi Wagyu Patty', 'stok' => 15.5, 'satuan' => 'kg', 'min_stok' => 5],
            ['nama_bahan' => 'Brioche Burger Bun', 'stok' => 80, 'satuan' => 'pcs', 'min_stok' => 20],
            ['nama_bahan' => 'Keju Cheddar Slice', 'stok' => 12, 'satuan' => 'kg', 'min_stok' => 3],
            ['nama_bahan' => 'Biji Kopi Arabika Espresso', 'stok' => 18.5, 'satuan' => 'kg', 'min_stok' => 4],
            ['nama_bahan' => 'Daun Teh Melati Jasmine', 'stok' => 10, 'satuan' => 'kg', 'min_stok' => 2],
            ['nama_bahan' => 'Susu Segar Fresh Milk', 'stok' => 35, 'satuan' => 'liter', 'min_stok' => 10],
            ['nama_bahan' => 'Beras Pandan Wangi', 'stok' => 60, 'satuan' => 'kg', 'min_stok' => 15],
            ['nama_bahan' => 'Ayam Fillet Segar', 'stok' => 25, 'satuan' => 'kg', 'min_stok' => 5],
            ['nama_bahan' => 'Kentang Goreng Shoestring', 'stok' => 30, 'satuan' => 'kg', 'min_stok' => 8],
            ['nama_bahan' => 'Gelato Vanila', 'stok' => 14, 'satuan' => 'liter', 'min_stok' => 3],
        ];

        foreach ($ingredients as $ing) {
            Ingredient::firstOrCreate(['nama_bahan' => $ing['nama_bahan']], $ing);
        }

        // 6. Seed Realistic Historical Transactions for Statistics & AI Analysis
        // We create 25 transactions spanning the last 7 days
        $burgerMenu = $createdMenus[0];
        $nasgorMenu = $createdMenus[1];
        $pastaMenu = $createdMenus[2];
        $geprekMenu = $createdMenus[3];
        $pizzaMenu = $createdMenus[4];
        $kopiMenu = $createdMenus[5];
        $tehMenu = $createdMenus[6];
        $matchaMenu = $createdMenus[7];
        $lycheeMenu = $createdMenus[8];
        $friesMenu = $createdMenus[9];
        $wingsMenu = $createdMenus[10];
        $lavaCake = $createdMenus[11];

        // Pairing patterns for AI Upselling to learn:
        // Burger often paired with Teh & Fries
        // Nasgor often paired with Es Teh & Geprek
        // Kopi often paired with Lava Cake & Fries
        $sampleBaskets = [
            [
                'customer' => 'Doni Prasetyo',
                'type' => 'dine-in',
                'table' => $createdTables[0],
                'method' => 'qris',
                'items' => [
                    ['menu' => $burgerMenu, 'qty' => 1],
                    ['menu' => $tehMenu, 'qty' => 1],
                    ['menu' => $friesMenu, 'qty' => 1],
                ],
            ],
            [
                'customer' => 'Siti Aisyah',
                'type' => 'dine-in',
                'table' => $createdTables[1],
                'method' => 'cash',
                'items' => [
                    ['menu' => $nasgorMenu, 'qty' => 2],
                    ['menu' => $tehMenu, 'qty' => 2],
                ],
            ],
            [
                'customer' => 'Budi Santoso',
                'type' => 'take-away',
                'table' => null,
                'method' => 'qris',
                'items' => [
                    ['menu' => $burgerMenu, 'qty' => 2],
                    ['menu' => $friesMenu, 'qty' => 1],
                    ['menu' => $tehMenu, 'qty' => 2],
                ],
            ],
            [
                'customer' => 'Rina Wijaya',
                'type' => 'dine-in',
                'table' => $createdTables[2],
                'method' => 'debit',
                'items' => [
                    ['menu' => $pastaMenu, 'qty' => 1],
                    ['menu' => $lycheeMenu, 'qty' => 1],
                    ['menu' => $lavaCake, 'qty' => 1],
                ],
            ],
            [
                'customer' => 'Fajar Nugraha',
                'type' => 'dine-in',
                'table' => $createdTables[5],
                'method' => 'cash',
                'items' => [
                    ['menu' => $geprekMenu, 'qty' => 2],
                    ['menu' => $tehMenu, 'qty' => 2],
                    ['menu' => $wingsMenu, 'qty' => 1],
                ],
            ],
            [
                'customer' => 'Hendra Kusuma',
                'type' => 'dine-in',
                'table' => $createdTables[0],
                'method' => 'qris',
                'items' => [
                    ['menu' => $kopiMenu, 'qty' => 2],
                    ['menu' => $friesMenu, 'qty' => 1],
                    ['menu' => $lavaCake, 'qty' => 1],
                ],
            ],
            [
                'customer' => 'Maya Indah',
                'type' => 'take-away',
                'table' => null,
                'method' => 'qris',
                'items' => [
                    ['menu' => $pizzaMenu, 'qty' => 1],
                    ['menu' => $matchaMenu, 'qty' => 1],
                ],
            ],
            [
                'customer' => 'Kevin Pratama',
                'type' => 'dine-in',
                'table' => $createdTables[6],
                'method' => 'cash',
                'items' => [
                    ['menu' => $burgerMenu, 'qty' => 1],
                    ['menu' => $kopiMenu, 'qty' => 1],
                ],
            ],
            [
                'customer' => 'Dewi Lestari',
                'type' => 'dine-in',
                'table' => $createdTables[7],
                'method' => 'debit',
                'items' => [
                    ['menu' => $nasgorMenu, 'qty' => 3],
                    ['menu' => $wingsMenu, 'qty' => 2],
                    ['menu' => $tehMenu, 'qty' => 3],
                ],
            ],
            [
                'customer' => 'Aris Munandar',
                'type' => 'dine-in',
                'table' => $createdTables[2],
                'method' => 'cash',
                'items' => [
                    ['menu' => $burgerMenu, 'qty' => 2],
                    ['menu' => $tehMenu, 'qty' => 2],
                ],
            ],
        ];

        // Generate transactions distributed across past 7 days
        $daysBack = [6, 5, 4, 3, 2, 1, 0];
        $invCounter = 100;

        foreach ($daysBack as $day) {
            $numOrders = rand(2, 4);
            for ($o = 0; $o < $numOrders; $o++) {
                $basket = $sampleBaskets[array_rand($sampleBaskets)];
                $invCounter++;
                $createdAt = Carbon::now()->subDays($day)->setHour(rand(11, 21))->setMinute(rand(0, 59));

                $total = 0;
                foreach ($basket['items'] as $it) {
                    $total += $it['menu']->harga * $it['qty'];
                }

                $uangBayar = ($basket['method'] === 'cash') ? (ceil($total / 50000) * 50000) : $total;
                $kembalian = max(0, $uangBayar - $total);

                $tx = Transaction::create([
                    'invoice_code' => 'INV-' . $createdAt->format('Ymd') . '-' . str_pad($invCounter, 4, '0', STR_PAD_LEFT),
                    'user_id' => (rand(0, 1) === 0) ? $kasir1->id : $kasir2->id,
                    'table_id' => ($basket['type'] === 'dine-in' && $basket['table']) ? $basket['table']->id : null,
                    'customer_name' => $basket['customer'],
                    'tipe_pesanan' => $basket['type'],
                    'total_harga' => $total,
                    'metode_bayar' => $basket['method'],
                    'uang_bayar' => $uangBayar,
                    'uang_kembalian' => $kembalian,
                    'status' => 'completed',
                    'catatan' => 'Pesanan reguler',
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ]);

                foreach ($basket['items'] as $it) {
                    TransactionDetail::create([
                        'transaction_id' => $tx->id,
                        'menu_id' => $it['menu']->id,
                        'qty' => $it['qty'],
                        'harga_satuan' => $it['menu']->harga,
                        'subtotal' => $it['menu']->harga * $it['qty'],
                        'catatan' => null,
                        'created_at' => $createdAt,
                        'updated_at' => $createdAt,
                    ]);
                }
            }
        }
    }
}
