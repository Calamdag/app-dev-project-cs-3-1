<?php

namespace App\Http\Controllers;

use App\Models\Listing;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function store(Request $request)
    {
        if (! $request->user()->isStudent()) {
            abort(403, 'Only students can leave reviews.');
        }

        $request->validate([
            'listing_id' => 'required|exists:listings,id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $review = $request->user()->reviews()->updateOrCreate(
            ['listing_id' => $request->listing_id],
            ['rating' => $request->rating, 'comment' => $request->comment]
        );

        return response()->json([
            'message' => 'Review saved successfully.',
            'review' => $review->load('user'),
        ], 201);
    }

    public function forListing(Listing $listing)
    {
        $reviews = $listing->reviews()->with('user')->latest()->paginate(10);
        return response()->json($reviews);
    }
}
