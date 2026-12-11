<?php

namespace App\Http\Controllers;

use App\Models\Listing;
use App\Models\Room;
use Illuminate\Http\Request;

class RoomController extends Controller
{
    public function store(Request $request)
    {
        if (! $request->user()->isLandlord()) {
            abort(403, 'Only landlords can manage rooms.');
        }

        $listing = Listing::where('id', $request->listing_id)
            ->where('landlord_id', $request->user()->id)
            ->firstOrFail();

        $request->validate([
            'room_type' => 'required|in:single,shared,dormitory',
            'capacity' => 'required|integer|min:1',
            'available_slots' => 'required|integer|min:0',
            'monthly_rate' => 'nullable|numeric|min:0',
            'description' => 'nullable|string',
            'status' => 'required|in:available,occupied,maintenance',
        ]);

        $room = $listing->rooms()->create($request->only([
            'room_type', 'capacity', 'available_slots', 'monthly_rate', 'description', 'status',
        ]));

        return response()->json([
            'message' => 'Room added successfully.',
            'room' => $room,
        ], 201);
    }

    public function update(Request $request, Room $room)
    {
        if (! $request->user()->isLandlord()) {
            abort(403, 'Only landlords can manage rooms.');
        }

        if ($room->listing->landlord_id !== $request->user()->id) {
            abort(403, 'You can only edit rooms in your own listings.');
        }

        $request->validate([
            'room_type' => 'sometimes|in:single,shared,dormitory',
            'capacity' => 'sometimes|integer|min:1',
            'available_slots' => 'sometimes|integer|min:0',
            'monthly_rate' => 'nullable|numeric|min:0',
            'description' => 'nullable|string',
            'status' => 'sometimes|in:available,occupied,maintenance',
        ]);

        $room->update($request->only([
            'room_type', 'capacity', 'available_slots', 'monthly_rate', 'description', 'status',
        ]));

        return response()->json([
            'message' => 'Room updated successfully.',
            'room' => $room,
        ]);
    }

    public function destroy(Request $request, Room $room)
    {
        if (! $request->user()->isLandlord()) {
            abort(403, 'Only landlords can manage rooms.');
        }

        if ($room->listing->landlord_id !== $request->user()->id) {
            abort(403, 'You can only delete rooms in your own listings.');
        }

        $room->delete();

        return response()->json(['message' => 'Room deleted successfully.']);
    }
}
