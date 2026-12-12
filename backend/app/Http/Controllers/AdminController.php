<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function stats(Request $request)
    {
        if (! $request->user()->isAdmin()) {
            abort(403, 'Admin access required.');
        }

        return response()->json([
            'total_items' => Item::count(),
            'open_items' => Item::where('status', 'open')->count(),
            'claimed_items' => Item::where('status', 'claimed')->count(),
            'resolved_items' => Item::where('status', 'resolved')->count(),
            'total_users' => User::count(),
            'total_students' => User::where('role', 'student')->count(),
        ]);
    }

    public function items(Request $request)
    {
        if (! $request->user()->isAdmin()) {
            abort(403, 'Admin access required.');
        }

        $items = Item::with(['user', 'images'])->latest()->paginate(12);
        return response()->json($items);
    }

    public function resolve(Request $request, Item $item)
    {
        if (! $request->user()->isAdmin()) {
            abort(403, 'Admin access required.');
        }

        $request->validate([
            'status' => 'required|in:resolved',
        ]);

        $item->update(['status' => 'resolved']);

        return response()->json([
            'message' => 'Item marked as resolved.',
            'item' => $item->load('user', 'images'),
        ]);
    }
}
