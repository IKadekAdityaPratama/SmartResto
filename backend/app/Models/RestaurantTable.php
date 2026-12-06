<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RestaurantTable extends Model
{
    use HasFactory;

    protected $table = 'tables';

    protected $fillable = [
        'nomor_meja',
        'kapasitas',
        'status',
        'catatan',
    ];

    protected function casts(): array
    {
        return [
            'kapasitas' => 'integer',
        ];
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class, 'table_id');
    }

    public function activeTransaction()
    {
        return $this->hasOne(Transaction::class, 'table_id')
            ->where('status', 'pending')
            ->latestOfMany();
    }
}
