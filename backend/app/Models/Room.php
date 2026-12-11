<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Room extends Model
{
    use HasFactory;

    #[Fillable(['listing_id', 'room_type', 'capacity', 'available_slots', 'monthly_rate', 'description', 'status'])]
    protected $casts = [
        'capacity' => 'integer',
        'available_slots' => 'integer',
        'monthly_rate' => 'decimal:2',
    ];

    public function listing(): BelongsTo
    {
        return $this->BelongsTo(Listing::class, 'listing_id');
    }
}
