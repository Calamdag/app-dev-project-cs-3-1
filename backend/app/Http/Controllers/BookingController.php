<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Listing;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    public function store(Request $request)
    {
        if (! $request->user()->isStudent()) {
            abort(403, 'Only students can make bookings.');
        }

        $request->validate([
            'listing_id' => 'required|exists:listings,id',
            'room_id' => 'nullable|exists:rooms,id',
            'message' => 'nullable|string|max:1000',
            'move_in_date' => 'nullable|date|after:today',
        ]);

        $booking = $request->user()->bookings()->create($request->only([
            'listing_id', 'room_id', 'message', 'move_in_date',
        ]));

        return response()->json([
            'message' => 'Booking request sent successfully.',
            'booking' => $booking->load('listing'),
        ], 201);
    }

    public function index(Request $request)
    {
        $user = $request->user();

        $query = Booking::with('listing.images');

        if ($user->isStudent()) {
            $query->where('user_id', $user->id);
        } elseif ($user->isLandlord()) {
            $query->whereHas('listing', fn ($q) => $q->where('landlord_id', $user->id));
        }

        $bookings = $query->latest()->paginate(12);
        return response()->json($bookings);
    }

    public function respond(Request $request, Booking $booking)
    {
        if (! $request->user()->isLandlord()) {
            abort(403, 'Only landlords can respond to bookings.');
        }

        if ($booking->listing->landlord_id !== $request->user()->id) {
            abort(403, 'You can only respond to bookings for your own listings.');
        }

        $request->validate([
            'status' => 'required|in:approved,rejected',
        ]);

        $booking->update(['status' => $request->status]);

        return response()->json([
            'message' => 'Booking ' . $request->status . ' successfully.',
            'booking' => $booking->load('user', 'listing'),
        ]);
    }
}
