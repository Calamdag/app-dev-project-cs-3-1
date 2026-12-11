<?php

namespace App\Http\Controllers;

use App\Models\RoommatePreference;
use Illuminate\Http\Request;

class RoommatePreferenceController extends Controller
{
    public function index(Request $request)
    {
        $preference = $request->user()->roommatePreference()->first();
        return response()->json($preference);
    }

    public function store(Request $request)
    {
        if (! $request->user()->isStudent()) {
            abort(403, 'Only students can set roommate preferences.');
        }

        $request->validate([
            'preferred_gender' => 'nullable|in:male,female,any',
            'budget_min' => 'nullable|numeric|min:0',
            'budget_max' => 'nullable|numeric|min:0',
            'preferred_location' => 'nullable|string|max:255',
            'ok_smoking' => 'sometimes|boolean',
            'ok_pets' => 'sometimes|boolean',
            'ok_quiet_hours' => 'sometimes|boolean',
        ]);

        $preference = $request->user()->roommatePreference()->updateOrCreate(
            ['user_id' => $request->user()->id],
            $request->only([
                'preferred_gender', 'budget_min', 'budget_max',
                'preferred_location', 'ok_smoking', 'ok_pets', 'ok_quiet_hours',
            ])
        );

        return response()->json([
            'message' => 'Roommate preferences saved.',
            'preference' => $preference,
        ]);
    }
}
