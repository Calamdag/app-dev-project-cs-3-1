<?php

namespace Database\Factories;

use App\Models\Listing;
use App\Models\Room;
use Illuminate\Database\Eloquent\Factories\Factory;

class RoomFactory extends Factory
{
    protected $model = Room::class;

    public function definition(): array
    {
        $roomTypes = ['single', 'shared', 'dormitory'];

        return [
            'listing_id' => Listing::factory(),
            'room_type' => fake()->randomElement($roomTypes),
            'capacity' => fake()->randomElement([1, 2, 3, 4]),
            'available_slots' => fake()->numberBetween(0, 4),
            'monthly_rate' => fake()->randomElement([3500, 4500, 5500, 6500]),
            'description' => fake()->optional()->sentence(),
            'status' => 'available',
        ];
    }
}
