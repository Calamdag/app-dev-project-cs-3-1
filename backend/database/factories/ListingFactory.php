<?php

namespace Database\Factories;

use App\Models\Listing;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ListingFactory extends Factory
{
    protected $model = Listing::class;

    public function definition(): array
    {
        $propertyTypes = ['dorm', 'boarding_house', 'apartment', 'studio'];
        $amenitiesPool = [
            'wifi', 'laundry', 'air_conditioning', 'kitchen', 'parking',
            'study_area', 'security_guard', 'cctv', 'water_heater',
        ];

        $amenities = fake()->randomElements($amenitiesPool, random_int(3, 6), false);

        return [
            'landlord_id' => User::where('role', 'landlord')->inRandomOrder()->first()->id
                ?? User::factory()->create(['role' => 'landlord'])->id,
            'title' => fake()->randomElement([
                'Greenview Student Dormitory',
                'Sunrise Boarding House',
                'CampusEdge Apartments',
                'Scholar\'s Haven',
                'Pine Hall Residences',
                'The Study Hub Boarding',
            ]) . ' ' . fake()->city(),
            'description' => fake()->paragraph(3),
            'address' => fake()->streetAddress(),
            'city' => fake()->city(),
            'province' => fake()->randomElement([
                'Laguna', 'Cavite', 'Rizal', 'Bulacan', 'Pampanga', 'Quezon',
            ]),
            'property_type' => fake()->randomElement($propertyTypes),
            'price_per_month' => fake()->randomElement([4500, 5500, 6500, 7500, 8500, 9500]),
            'amenities' => $amenities,
            'contact_phone' => fake()->phoneNumber(),
            'contact_email' => fake()->companyEmail(),
            'status' => 'published',
            'is_available' => true,
        ];
    }
}
