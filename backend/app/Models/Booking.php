<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Booking extends Model
{
    use HasFactory;

    #[Fillable(['user_id', 'listing_id', 'room_id', 'status', 'message', 'move_in_date'])]
    protected $casts = [
        'move_in_date' => 'date',
    ];

    public function user(): BelongsTo
    {
        return $this->BelongsTo(User::class, 'user_id');
    }

    public function listing(): BelongsTo
    {
        return $this->BelongsTo(Listing::class, 'listing_id');
    }

    public function room(): BelongsTo
    {
        return $this->BelongsTo(Room::class, 'room_id');
    }
}
