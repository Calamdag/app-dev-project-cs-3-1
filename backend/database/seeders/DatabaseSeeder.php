<?php

namespace Database\Seeders;

use App\Models\Item;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // Admin account
        User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@lostfound.test',
            'password' => bcrypt('password'),
            'role' => 'admin',
        ]);

        // Student accounts
        $students = User::factory(5)->create(['role' => 'student']);

        // Sample items
        Item::factory(15)->create()->each(function ($item) use ($students) {
            $item->update(['user_id' => $students->random()->id]);
            // Add images
            \App\Models\ItemImage::factory(rand(1, 3))->create(['item_id' => $item->id]);
        });
    }
}
