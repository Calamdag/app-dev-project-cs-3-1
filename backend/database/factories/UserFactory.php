<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            'role' => fake()->randomElement(['student', 'landlord']),
            'phone' => '+63 ' . fake()->numerify('9## ### ####'),
            'address' => fake()->randomElement([
                'Brgy. Commonwealth, Quezon City, Metro Manila',
                'Brgy. San Antonio, Pasig City, Metro Manila',
                'Brgy. Poblacion, Makati City, Metro Manila',
                'Brgy. Central, Cebu City, Cebu',
                'Brgy. Camp 7, Baguio City, Benguet',
            ]),
        ];
    }

    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
