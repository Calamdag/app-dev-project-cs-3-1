<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RoommatePreference extends Model
{
    use HasFactory;

    #[Fillable([
        'user_id', 'preferred_gender', 'budget_min', 'budget_max',
        'preferred_location', 'ok_smoking', 'ok_pets', 'ok_quiet_hours',
    ])]
    protected $casts = [
        'budget_min' => 'decimal:2',
        'budget_max' => 'decimal:2',
        'ok_smoking' => 'boolean',
        'ok_pets' => 'boolean',
        'ok_quiet_hours' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->BelongsTo(User::class, 'user_id');
    }
}
