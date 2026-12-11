<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\ListingController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\RoommatePreferenceController;
use Illuminate\Support\Facades\Route;

// Public auth
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected auth
Route::middleware('auth:api')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
});

// Public listings
Route::get('/listings', [ListingController::class, 'index']);
Route::get('/listings/{listing}', [ListingController::class, 'show']);
Route::get('/listings/{listing}/reviews', [ReviewController::class, 'forListing']);

// Landlord listings
Route::middleware('auth:api')->group(function () {
    Route::get('/listings/mine', [ListingController::class, 'mine']);
    Route::post('/listings', [ListingController::class, 'store']);
    Route::put('/listings/{listing}', [ListingController::class, 'update']);
    Route::delete('/listings/{listing}', [ListingController::class, 'destroy']);

    Route::post('/rooms', [RoomController::class, 'store']);
    Route::put('/rooms/{room}', [RoomController::class, 'update']);
    Route::delete('/rooms/{room}', [RoomController::class, 'destroy']);

    Route::post('/bookings/{booking}/respond', [BookingController::class, 'respond']);
});

// Student favorites
Route::middleware('auth:api')->group(function () {
    Route::get('/favorites', [FavoriteController::class, 'index']);
    Route::post('/favorites', [FavoriteController::class, 'store']);
    Route::delete('/favorites/{listing}', [FavoriteController::class, 'destroy']);
});

// Student bookings
Route::middleware('auth:api')->group(function () {
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::get('/bookings', [BookingController::class, 'index']);
});

// Student reviews
Route::middleware('auth:api')->group(function () {
    Route::post('/reviews', [ReviewController::class, 'store']);
});

// Student roommate preferences
Route::middleware('auth:api')->group(function () {
    Route::get('/roommate-preferences', [RoommatePreferenceController::class, 'index']);
    Route::post('/roommate-preferences', [RoommatePreferenceController::class, 'store']);
});
