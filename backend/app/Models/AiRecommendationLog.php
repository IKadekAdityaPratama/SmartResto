<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiRecommendationLog extends Model
{
    use HasFactory;

    protected $table = 'ai_recommendations_log';

    protected $fillable = [
        'transaction_id',
        'context_type',
        'prompt',
        'input_items',
        'recommended_items',
        'ai_response',
        'was_accepted',
    ];

    protected function casts(): array
    {
        return [
            'input_items' => 'array',
            'recommended_items' => 'array',
            'was_accepted' => 'boolean',
        ];
    }

    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class, 'transaction_id');
    }
}
