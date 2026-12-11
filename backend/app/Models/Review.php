<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Review extends Model
{
    use HasFactory;

    #[Fillable(['listing_id', 'user_id', 'rating', 'comment'])]
    protected $casts = [
        'rating' => 'integer',
    ];

    public function listing(): BelongsTo
    {
        return $this->BelongsTo(Listing::class, 'listing_id');
    }

    public function user(): BelongsTo
    {
        return $this->BelongsTo(User::class, 'user_id');
    }
}
