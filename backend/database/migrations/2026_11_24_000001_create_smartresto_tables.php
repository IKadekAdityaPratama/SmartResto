<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Categories
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('nama_kategori');
            $table->string('slug')->unique();
            $table->enum('tipe', ['makanan', 'minuman', 'snack', 'dessert'])->default('makanan');
            $table->text('deskripsi')->nullable();
            $table->string('icon')->nullable();
            $table->timestamps();
        });

        // 2. Menus
        Schema::create('menus', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('categories')->cascadeOnDelete();
            $table->string('nama_menu');
            $table->string('slug')->unique();
            $table->text('deskripsi')->nullable();
            $table->decimal('harga', 12, 2);
            $table->string('gambar')->nullable();
            $table->integer('stok_tersedia')->default(50);
            $table->boolean('is_favorite')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 3. Tables (Restaurant Seating)
        Schema::create('tables', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_meja')->unique();
            $table->integer('kapasitas')->default(4);
            $table->enum('status', ['kosong', 'terisi', 'reservasi'])->default('kosong');
            $table->string('catatan')->nullable();
            $table->timestamps();
        });

        // 4. Transactions
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_code')->unique();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('table_id')->nullable()->constrained('tables')->nullOnDelete();
            $table->string('customer_name')->default('Pelanggan Walk-in');
            $table->enum('tipe_pesanan', ['dine-in', 'take-away'])->default('dine-in');
            $table->decimal('total_harga', 12, 2)->default(0);
            $table->enum('metode_bayar', ['cash', 'qris', 'debit'])->default('cash');
            $table->decimal('uang_bayar', 12, 2)->default(0);
            $table->decimal('uang_kembalian', 12, 2)->default(0);
            $table->enum('status', ['completed', 'pending', 'cancelled'])->default('completed');
            $table->text('catatan')->nullable();
            $table->timestamps();
        });

        // 5. Transaction Details (Pivot Table Many-to-Many with attributes)
        Schema::create('transaction_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transaction_id')->constrained('transactions')->cascadeOnDelete();
            $table->foreignId('menu_id')->constrained('menus')->cascadeOnDelete();
            $table->integer('qty')->default(1);
            $table->decimal('harga_satuan', 12, 2);
            $table->decimal('subtotal', 12, 2);
            $table->string('catatan')->nullable();
            $table->timestamps();
        });

        // 6. Ingredients / Stock Management (Bonus/Advanced value)
        Schema::create('ingredients', function (Blueprint $table) {
            $table->id();
            $table->string('nama_bahan');
            $table->decimal('stok', 10, 2);
            $table->string('satuan');
            $table->decimal('min_stok', 10, 2)->default(5);
            $table->timestamps();
        });

        // 7. AI Recommendations Log
        Schema::create('ai_recommendations_log', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transaction_id')->nullable()->constrained('transactions')->nullOnDelete();
            $table->string('context_type'); // 'pos_upsell' or 'catalog_search'
            $table->text('prompt');
            $table->json('input_items')->nullable();
            $table->json('recommended_items')->nullable();
            $table->text('ai_response')->nullable();
            $table->boolean('was_accepted')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ai_recommendations_log');
        Schema::dropIfExists('ingredients');
        Schema::dropIfExists('transaction_details');
        Schema::dropIfExists('transactions');
        Schema::dropIfExists('tables');
        Schema::dropIfExists('menus');
        Schema::dropIfExists('categories');
    }
};
