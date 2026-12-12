<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ClaimController;
use App\Http\Controllers\ItemController;
use Illuminate\Support\Facades\Route;

// Public auth
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected auth
Route::middleware('auth:api')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
});

// Public items
Route::get('/items', [ItemController::class, 'index']);
// Must come before /items/{item} to avoid "mine" being treated as an ID
Route::get('/items/mine', [ItemController::class, 'mine'])->middleware('auth:api');
Route::get('/items/{item}', [ItemController::class, 'show'])->whereNumber('item');

// Protected items
Route::middleware('auth:api')->group(function () {
    Route::post('/items', [ItemController::class, 'store']);
    Route::put('/items/{item}', [ItemController::class, 'update']);
    Route::delete('/items/{item}', [ItemController::class, 'destroy']);

    // Claims
    Route::post('/claims', [ClaimController::class, 'store']);
    Route::get('/claims/mine', [ClaimController::class, 'index']);
    Route::get('/items/{item}/claims', [ClaimController::class, 'forItem']);
    Route::put('/claims/{claim}/respond', [ClaimController::class, 'respond']);

    // Admin
    Route::middleware('can:admin')->group(function () {
        Route::get('/admin/stats', [AdminController::class, 'stats']);
        Route::get('/admin/items', [AdminController::class, 'items']);
        Route::put('/admin/items/{item}/resolve', [AdminController::class, 'resolve']);
    });
});
