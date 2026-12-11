<?php

namespace Database\Factories;

use App\Models\Booking;
use App\Models\Listing;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class BookingFactory extends Factory
{
    protected $model = Booking::class;

    public function definition(): array
    {
        return [
            'user_id' => User::where('role', 'student')->inRandomOrder()->first()->id
                ?? User::factory()->create(['role' => 'student'])->id,
            'listing_id' => Listing::factory(),
            'room_id' => null,
            'status' => fake()->randomElement(['pending', 'approved', 'rejected', 'cancelled']),
            'message' => fake()->optional()->sentence(),
            'move_in_date' => fake()->optional()->date(),
        ];
    }
}
