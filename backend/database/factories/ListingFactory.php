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

        $propertyNames = [
            'Greenview Student Dormitory',
            'Sunrise Boarding House',
            'CampusEdge Apartments',
            'Scholar\'s Haven',
            'Pine Hall Residences',
            'The Study Hub Boarding',
            'Blue Ridge Dorm',
            'Golden Gate Boarding',
            'Maple Leaf Apartments',
            'Starview Residences',
        ];

        $cities = ['Quezon City', 'Manila', 'Pasig', 'Makati', 'Taguig', 'Cebu City', 'Davao City', 'Baguio', 'Iloilo City', 'Bacolod', 'Antipolo', 'Cainta', 'Marikina', 'Caloocan', 'Las Piñas', 'Muntinlupa', 'Parañaque', 'Pasay', 'San Juan', 'Valenzuela', 'Malabon', 'Navotas', 'Tagaytay', 'Lipa', 'Batangas City'];
        $provinces = ['Metro Manila', 'Laguna', 'Cavite', 'Rizal', 'Bulacan', 'Pampanga', 'Cebu', 'Davao del Sur', 'Benguet', 'Iloilo', 'Negros Occidental', 'Batangas', 'Quezon', 'Tarlac', 'Nueva Ecija'];

        return [
            'landlord_id' => User::where('role', 'landlord')->inRandomOrder()->first()->id
                ?? User::factory()->create(['role' => 'landlord'])->id,
            'title' => fake()->randomElement($propertyNames) . ', Brgy. ' . fake()->randomElement(['Commonwealth', 'San Antonio', 'Loyola Heights', 'Bagong Lipunan', 'Central', 'Poblacion', 'San Isidro', 'Santa Cruz', 'San Roque', 'San Vicente']),
            'description' => fake()->paragraph(3),
            'address' => fake()->randomElement([
                'Lot 12 Block 3, Brgy. Commonwealth, Quezon City',
                'Block 5, San Antonio Village, Pasig City',
                'Loyola Heights, Katipunan Avenue, Quezon City',
                'Brgy. Poblacion, Makati City',
                'Bonifacio Global City, Taguig',
                'Brgy. Lahug, Cebu City',
                'Brgy. San Pedro, Davao City',
                'Brgy. Camp 7, Baguio City',
                'Brgy. Mabolo, Cebu City',
                'Brgy. Singcang, Bacolod City',
            ]),
            'city' => fake()->randomElement($cities),
            'province' => fake()->randomElement($provinces),
            'property_type' => fake()->randomElement($propertyTypes),
            'price_per_month' => fake()->randomElement([4000, 4500, 5000, 5500, 6000, 6500, 7000, 7500, 8000, 8500, 9000, 9500, 10000]),
            'amenities' => $amenities,
            'contact_phone' => fake()->phoneNumber(),
            'contact_email' => fake()->companyEmail(),
            'status' => 'published',
            'is_available' => true,
        ];
    }
}
