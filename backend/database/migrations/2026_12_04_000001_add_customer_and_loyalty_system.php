<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Loyalty Tiers table
        Schema::create('loyalty_tiers', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->unsignedInteger('min_transactions')->default(0);
            $table->decimal('min_spent', 14, 2)->default(0);
            $table->decimal('discount_percentage', 5, 2)->default(0);
            $table->text('benefit_description')->nullable();
            $table->string('badge_color')->default('stone');
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 2. Extend users table for Customer auth & loyalty tracking
        Schema::table('users', function (Blueprint $table) {
            $table->string('email')->nullable()->change();
            $table->unique('phone');
            $table->unsignedInteger('total_transactions')->default(0)->after('is_active');
            $table->decimal('total_spent', 14, 2)->default(0)->after('total_transactions');
            $table->foreignId('loyalty_tier_id')
                ->nullable()
                ->after('total_spent')
                ->constrained('loyalty_tiers')
                ->nullOnDelete();
        });

        // Expand role enum to support 'customer' without losing existing data
        $driver = DB::getDriverName();
        if ($driver === 'mysql' || $driver === 'mariadb') {
            DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'kasir', 'customer') NOT NULL DEFAULT 'kasir'");
        }

        // 3. Extend transactions table for customer ownership & loyalty discount snapshot
        Schema::table('transactions', function (Blueprint $table) {
            $table->foreignId('customer_id')
                ->nullable()
                ->after('user_id')
                ->constrained('users')
                ->nullOnDelete();
            $table->decimal('subtotal_harga', 12, 2)->default(0)->after('tipe_pesanan');
            $table->decimal('discount_percentage', 5, 2)->default(0)->after('subtotal_harga');
            $table->decimal('discount_amount', 12, 2)->default(0)->after('discount_percentage');
            $table->string('loyalty_tier_name')->nullable()->after('discount_amount');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropConstrainedForeignId('customer_id');
            $table->dropColumn([
                'subtotal_harga',
                'discount_percentage',
                'discount_amount',
                'loyalty_tier_name',
            ]);
        });

        $driver = DB::getDriverName();
        if ($driver === 'mysql' || $driver === 'mariadb') {
            DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'kasir') NOT NULL DEFAULT 'kasir'");
        }

        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('loyalty_tier_id');
            $table->dropColumn(['total_transactions', 'total_spent']);
            $table->dropUnique(['phone']);
            $table->string('email')->nullable(false)->change();
        });

        Schema::dropIfExists('loyalty_tiers');
    }
};
