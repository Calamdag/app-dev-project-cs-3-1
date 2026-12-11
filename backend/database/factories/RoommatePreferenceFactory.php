<?php

namespace Database\Factories;

use App\Models\RoommatePreference;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class RoommatePreferenceFactory extends Factory
{
    protected $model = RoommatePreference::class;

    public function definition(): array
    {
        return [
            'user_id' => User::where('role', 'student')->inRandomOrder()->first()->id
                ?? User::factory()->create(['role' => 'student'])->id,
            'preferred_gender' => fake()->randomElement(['male', 'female', 'any']),
            'budget_min' => fake()->randomElement([3000, 4000, 5000]),
            'budget_max' => fake()->randomElement([7000, 8000, 9000]),
            'preferred_location' => fake()->randomElement(['Quezon City', 'Pasig', 'Makati', 'Cebu City', 'Davao City', 'Baguio', 'Antipolo', 'Cainta']),
            'ok_smoking' => fake()->boolean(),
            'ok_pets' => fake()->boolean(),
            'ok_quiet_hours' => fake()->boolean(80),
        ];
    }
}
