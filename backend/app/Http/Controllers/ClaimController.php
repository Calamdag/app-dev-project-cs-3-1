<?php

namespace App\Http\Controllers;

use App\Models\Claim;
use App\Models\Item;
use Illuminate\Http\Request;

class ClaimController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'item_id' => 'required|exists:items,id',
            'message' => 'nullable|string|max:1000',
        ]);

        $item = Item::findOrFail($request->item_id);

        if ($item->user_id === $request->user()->id) {
            abort(403, 'You cannot claim your own item.');
        }

        if ($item->status !== 'open') {
            abort(403, 'This item is no longer available for claims.');
        }

        $existingClaim = $request->user()->claims()->where('item_id', $request->item_id)->first();
        if ($existingClaim) {
            abort(403, 'You have already submitted a claim for this item.');
        }

        $claim = $request->user()->claims()->create([
            'item_id' => $request->item_id,
            'message' => $request->message,
            'status' => 'pending',
        ]);

        return response()->json([
            'message' => 'Claim submitted successfully.',
            'claim' => $claim->load('item'),
        ], 201);
    }

    public function index(Request $request)
    {
        $claims = $request->user()->claims()->with('item.images')->latest()->paginate(12);
        return response()->json($claims);
    }

    public function forItem(Request $request, Item $item)
    {
        if ($item->user_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403, 'You can only view claims for your own items.');
        }

        $claims = $item->claims()->with('user')->latest()->paginate(12);
        return response()->json($claims);
    }

    public function respond(Request $request, Claim $claim)
    {
        if ($claim->item->user_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403, 'You can only respond to claims for your own items.');
        }

        if ($claim->status !== 'pending') {
            abort(403, 'This claim has already been decided.');
        }

        $request->validate([
            'status' => 'required|in:approved,rejected',
        ]);

        $claim->update(['status' => $request->status]);

        if ($request->status === 'approved') {
            $claim->item->update(['status' => 'claimed']);
            // Reject all other pending claims for this item
            $claim->item->claims()->where('id', '!=', $claim->id)->where('status', 'pending')->update(['status' => 'rejected']);
        }

        return response()->json([
            'message' => 'Claim ' . $request->status . ' successfully.',
            'claim' => $claim->load('item', 'user'),
        ]);
    }
}
