<?php

namespace App\Http\Controllers;

use App\Models\Favorite;
use App\Models\Listing;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request)
    {
        $favorites = $request->user()->favorites()->with('listing.images')->latest()->paginate(12);
        return response()->json($favorites);
    }

    public function store(Request $request)
    {
        $request->validate([
            'listing_id' => 'required|exists:listings,id',
        ]);

        $favorite = $request->user()->favorites()->firstOrCreate([
            'listing_id' => $request->listing_id,
        ]);

        return response()->json([
            'message' => 'Added to favorites.',
            'favorite' => $favorite->load('listing'),
        ], 201);
    }

    public function destroy(Request $request, Listing $listing)
    {
        $request->user()->favorites()->where('listing_id', $listing->id)->delete();

        return response()->json(['message' => 'Removed from favorites.']);
    }
}
