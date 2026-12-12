<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Item extends Model
{
    use HasFactory;

    #[Fillable([
        'user_id', 'type', 'title', 'description', 'category',
        'location', 'contact_email', 'contact_phone', 'status',
    ])]
    protected $casts = [
        'status' => 'string',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function images(): HasMany
    {
        return $this->hasMany(ItemImage::class, 'item_id')->latest();
    }

    public function claims(): HasMany
    {
        return $this->hasMany(Claim::class, 'item_id')->latest();
    }
}
