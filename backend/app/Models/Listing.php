<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Listing extends Model
{
    use HasFactory;

    #[Fillable([
        'landlord_id', 'title', 'description', 'address', 'city', 'province',
        'property_type', 'price_per_month', 'amenities', 'contact_phone',
        'contact_email', 'status', 'is_available',
    ])]
    protected $casts = [
        'price_per_month' => 'decimal:2',
        'amenities' => 'array',
        'is_available' => 'boolean',
    ];

    public function landlord(): BelongsTo
    {
        return $this->BelongsTo(User::class, 'landlord_id');
    }

    public function rooms(): HasMany
    {
        return $this->HasMany(Room::class, 'listing_id');
    }

    public function images(): HasMany
    {
        return $this->HasMany(ListingImage::class, 'listing_id')->orderBy('is_primary', 'desc');
    }

    public function favorites(): HasMany
    {
        return $this->HasMany(Favorite::class, 'listing_id');
    }

    public function bookings(): HasMany
    {
        return $this->HasMany(Booking::class, 'listing_id');
    }

    public function reviews(): HasMany
    {
        return $this->HasMany(Review::class, 'listing_id');
    }

    public function primaryImage(): ?ListingImage
    {
        return $this->images()->where('is_primary', true)->first();
    }
}
