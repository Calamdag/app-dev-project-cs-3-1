<?php

namespace Database\Factories;

use App\Models\Item;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ItemFactory extends Factory
{
    protected $model = Item::class;

    public function definition(): array
    {
        $categories = ['id_card', 'wallet', 'keys', 'phone', 'laptop', 'bag', 'book', 'other'];
        $locations = ['Library', 'Canteen', 'Covered Court', 'CS Department', 'Main Gate', 'Parking Area', 'Comfort Room'];

        return [
            'user_id' => User::factory(),
            'type' => fake()->randomElement(['lost', 'found']),
            'title' => fake()->randomElement([
                'Lost Student ID',
                'Found Wallet',
                'Missing Keys',
                'Found Laptop',
                'Lost Phone',
                'Missing Bag',
            ]) . ' - ' . fake()->randomElement($locations),
            'description' => fake()->paragraph(2),
            'category' => fake()->randomElement($categories),
            'location' => fake()->randomElement($locations),
            'contact_email' => fake()->safeEmail(),
            'contact_phone' => '+63 ' . fake()->numerify('9## ### ####'),
            'status' => 'open',
        ];
    }
}
