<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'invoice_code',
        'user_id',
        'customer_id',
        'table_id',
        'customer_name',
        'tipe_pesanan',
        'subtotal_harga',
        'discount_percentage',
        'discount_amount',
        'loyalty_tier_name',
        'total_harga',
        'metode_bayar',
        'uang_bayar',
        'uang_kembalian',
        'status',
        'catatan',
    ];

    protected function casts(): array
    {
        return [
            'subtotal_harga' => 'decimal:2',
            'discount_percentage' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'total_harga' => 'decimal:2',
            'uang_bayar' => 'decimal:2',
            'uang_kembalian' => 'decimal:2',
        ];
    }

    public function cashier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function table(): BelongsTo
    {
        return $this->belongsTo(RestaurantTable::class, 'table_id');
    }

    public function details(): HasMany
    {
        return $this->hasMany(TransactionDetail::class, 'transaction_id');
    }

    public function aiRecommendations(): HasMany
    {
        return $this->hasMany(AiRecommendationLog::class, 'transaction_id');
    }
}
