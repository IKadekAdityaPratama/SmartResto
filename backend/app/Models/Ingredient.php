<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Ingredient extends Model
{
    use HasFactory;

    protected $fillable = [
        'nama_bahan',
        'stok',
        'satuan',
        'min_stok',
    ];

    protected function casts(): array
    {
        return [
            'stok' => 'decimal:2',
            'min_stok' => 'decimal:2',
        ];
    }
}
