<?php

namespace App\Http\Controllers;

use App\Models\Item;
use Illuminate\Http\Request;

class ItemController extends Controller
{
    public function index(Request $request)
    {
        $query = Item::with(['user', 'images'])
            ->where('status', 'open')
            ->latest();

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }
        if ($request->filled('location')) {
            $query->where('location', 'LIKE', '%'.$request->location.'%');
        }

        return response()->json($query->paginate(12));
    }

    public function show(Request $request, Item $item)
    {
        // Only show claims to the item owner or admin
        $authUser = $request->user();
        $claims = $authUser && ($authUser->id === $item->user_id || $authUser->isAdmin())
            ? $item->claims()->with('user')->latest()->get()
            : collect();

        return response()->json($item->load(['user', 'images'])->setRelation('claims', $claims));
    }

    public function store(Request $request)
    {
        $request->validate([
            'type' => 'required|in:lost,found',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'category' => 'required|in:id_card,wallet,keys,phone,laptop,bag,book,other',
            'location' => 'required|string|max:255',
            'contact_email' => 'required|email|max:255',
            'contact_phone' => 'nullable|string|max:20',
            'images' => 'nullable|array',
            'images.*' => 'string',
        ]);

        $item = $request->user()->items()->create(array_merge(
            $request->only([
                'type', 'title', 'description', 'category', 'location',
                'contact_email', 'contact_phone',
            ]),
            ['status' => 'open']
        ));

        if ($request->filled('images')) {
            foreach ($request->images as $imagePath) {
                $item->images()->create(['image_path' => $imagePath]);
            }
        }

        return response()->json([
            'message' => 'Item posted successfully.',
            'item' => $item->load('images'),
        ], 201);
    }

    public function update(Request $request, Item $item)
    {
        if ($item->user_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403, 'You can only edit your own items.');
        }

        $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'category' => 'sometimes|in:id_card,wallet,keys,phone,laptop,bag,book,other',
            'location' => 'sometimes|string|max:255',
            'contact_email' => 'sometimes|email|max:255',
            'contact_phone' => 'nullable|string|max:20',
            'status' => 'sometimes|in:open,claimed,resolved',
        ]);

        $item->update($request->only([
            'title', 'description', 'category', 'location',
            'contact_email', 'contact_phone', 'status',
        ]));

        return response()->json([
            'message' => 'Item updated successfully.',
            'item' => $item->load('images'),
        ]);
    }

    public function destroy(Request $request, Item $item)
    {
        if ($item->user_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403, 'You can only delete your own items.');
        }

        $item->delete();

        return response()->json(['message' => 'Item deleted successfully.']);
    }

    public function mine(Request $request)
    {
        $items = $request->user()->items()->with('images')->latest()->paginate(12);
        return response()->json($items);
    }
}
