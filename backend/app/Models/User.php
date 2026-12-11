<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password', 'role', 'phone', 'address', 'api_token'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function isStudent(): bool
    {
        return $this->role === 'student';
    }

    public function isLandlord(): bool
    {
        return $this->role === 'landlord';
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function listings(): HasMany
    {
        return $this->HasMany(Listing::class, 'landlord_id');
    }

    public function bookings(): HasMany
    {
        return $this->HasMany(Booking::class, 'user_id');
    }

    public function favorites(): HasMany
    {
        return $this->HasMany(Favorite::class, 'user_id');
    }

    public function reviews(): HasMany
    {
        return $this->HasMany(Review::class, 'user_id');
    }

    public function roommatePreference(): HasMany
    {
        return $this->HasMany(RoommatePreference::class, 'user_id');
    }

    public function favoritedListings(): BelongsToMany
    {
        return $this->BelongsToMany(Listing::class, 'favorites', 'user_id', 'listing_id');
    }
}
