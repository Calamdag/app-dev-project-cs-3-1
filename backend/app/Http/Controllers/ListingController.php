<?php

namespace App\Http\Controllers;

use App\Models\Listing;
use Illuminate\Http\Request;

class ListingController extends Controller
{
    public function index(Request $request)
    {
        $query = Listing::with(['landlord', 'images', 'rooms'])
            ->where('status', 'published')
            ->where('is_available', true);

        if ($request->filled('city')) {
            $query->where('city', 'LIKE', '%'.$request->city.'%');
        }
        if ($request->filled('property_type')) {
            $query->where('property_type', $request->property_type);
        }
        if ($request->filled('min_price')) {
            $query->where('price_per_month', '>=', $request->min_price);
        }
        if ($request->filled('max_price')) {
            $query->where('price_per_month', '<=', $request->max_price);
        }

        $listings = $query->latest()->paginate(12);

        return response()->json($listings);
    }

    public function show(Listing $listing)
    {
        if ($listing->status !== 'published') {
            abort(404, 'Listing not found.');
        }

        return response()->json($listing->load(['landlord', 'images', 'rooms', 'reviews.user']));
    }

    public function mine(Request $request)
    {
        $listings = $request->user()->listings()->with(['images', 'rooms'])->latest()->paginate(12);
        return response()->json($listings);
    }

    public function store(Request $request)
    {
        $this->authorizeLandlord($request);

        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'address' => 'required|string|max:255',
            'city' => 'required|string|max:255',
            'province' => 'required|string|max:255',
            'property_type' => 'required|in:dorm,boarding_house,apartment,studio',
            'price_per_month' => 'required|numeric|min:0',
            'amenities' => 'nullable|array',
            'contact_phone' => 'nullable|string|max:20',
            'contact_email' => 'nullable|email|max:255',
            'status' => 'required|in:draft,published,archived',
            'is_available' => 'sometimes|boolean',
        ]);

        $listing = $request->user()->listings()->create($request->only([
            'title', 'description', 'address', 'city', 'province',
            'property_type', 'price_per_month', 'amenities', 'contact_phone',
            'contact_email', 'status', 'is_available',
        ]));

        return response()->json([
            'message' => 'Listing created successfully.',
            'listing' => $listing->load('images'),
        ], 201);
    }

    public function update(Request $request, Listing $listing)
    {
        $this->authorizeLandlord($request);

        if ($listing->landlord_id !== $request->user()->id) {
            abort(403, 'You can only edit your own listings.');
        }

        $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'address' => 'sometimes|string|max:255',
            'city' => 'sometimes|string|max:255',
            'province' => 'sometimes|string|max:255',
            'property_type' => 'sometimes|in:dorm,boarding_house,apartment,studio',
            'price_per_month' => 'sometimes|numeric|min:0',
            'amenities' => 'sometimes|array',
            'contact_phone' => 'nullable|string|max:20',
            'contact_email' => 'nullable|email|max:255',
            'status' => 'sometimes|in:draft,published,archived',
            'is_available' => 'sometimes|boolean',
        ]);

        $listing->update($request->only([
            'title', 'description', 'address', 'city', 'province',
            'property_type', 'price_per_month', 'amenities', 'contact_phone',
            'contact_email', 'status', 'is_available',
        ]));

        return response()->json([
            'message' => 'Listing updated successfully.',
            'listing' => $listing->load('images'),
        ]);
    }

    public function destroy(Request $request, Listing $listing)
    {
        $this->authorizeLandlord($request);

        if ($listing->landlord_id !== $request->user()->id) {
            abort(403, 'You can only delete your own listings.');
        }

        $listing->delete();

        return response()->json(['message' => 'Listing deleted successfully.']);
    }

    protected function authorizeLandlord(Request $request): void
    {
        if (! $request->user()->isLandlord()) {
            abort(403, 'Only landlords can manage listings.');
        }
    }
}
