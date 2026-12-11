<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Favorite;
use App\Models\Listing;
use App\Models\ListingImage;
use App\Models\Review;
use App\Models\Room;
use App\Models\RoommatePreference;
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
            'email' => 'admin@studenthive.test',
            'password' => bcrypt('password'),
            'role' => 'admin',
        ]);

        // Landlord accounts
        $landlords = User::factory(3)->create(['role' => 'landlord']);

        // Student accounts (created before listings so reviews can reference them)
        $students = User::factory(5)->create(['role' => 'student']);

        // Listings owned by landlords
        $listings = Listing::factory(12)
            ->create()
            ->each(function ($listing) use ($landlords, $students) {
                $listing->update(['landlord_id' => $landlords->random()->id]);
                // Rooms for each listing
                Room::factory(rand(2, 4))->create(['listing_id' => $listing->id]);
                // Images for each listing
                ListingImage::factory(rand(3, 6))->create([
                    'listing_id' => $listing->id,
                ])->each(function ($image, $index) use ($listing) {
                    if ($index === 0) {
                        $image->update(['is_primary' => true]);
                    }
                });
                // Reviews
                Review::factory(rand(1, 4))->create([
                    'listing_id' => $listing->id,
                    'user_id' => $students->random()->id,
                ]);
            });

        // Favorites from students
        foreach ($students as $student) {
            $listings->random(rand(2, 5))->each(function ($listing) use ($student) {
                Favorite::firstOrCreate([
                    'user_id' => $student->id,
                    'listing_id' => $listing->id,
                ]);
            });
        }

        // Bookings
        Booking::factory(8)->create([
            'user_id' => $students->random()->id,
        ]);

        // Roommate preferences
        foreach ($students as $student) {
            RoommatePreference::factory()->create(['user_id' => $student->id]);
        }
    }
}
