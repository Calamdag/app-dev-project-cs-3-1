<?php

namespace Database\Factories;

use App\Models\Listing;
use App\Models\ListingImage;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ListingImageFactory extends Factory
{
    protected $model = ListingImage::class;

    public function definition(): array
    {
        return [
            'listing_id' => Listing::factory(),
            'image_path' => 'listings/' . Str::uuid() . '.jpg',
            'is_primary' => fake()->boolean(20),
        ];
    }
}
