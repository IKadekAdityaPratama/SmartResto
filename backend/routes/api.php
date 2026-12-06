<?php

use App\Http\Controllers\Api\AiController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CustomerAuthController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\IngredientController;
use App\Http\Controllers\Api\LoyaltyTierController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\TableController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public API Routes
|--------------------------------------------------------------------------
*/
// Health Check untuk Render
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'message' => 'SmartResto API is running'
    ]);
});

// Staff Auth (Email & Password)
Route::post('/auth/login', [AuthController::class, 'login']);

// Customer Auth (Phone & Password)
Route::post('/customer/register', [CustomerAuthController::class, 'register']);
Route::post('/customer/login', [CustomerAuthController::class, 'login']);

// Public Menus, Categories, Tables & Loyalty Info
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/menus', [MenuController::class, 'index']);
Route::get('/menus/{idOrSlug}', [MenuController::class, 'show']);
Route::get('/tables', [TableController::class, 'index']);
Route::get('/loyalty-tiers', [LoyaltyTierController::class, 'publicIndex']);

// Public AI Natural Language Recommender
Route::post('/ai/recommend-menu', [AiController::class, 'recommendMenu']);
Route::get('/ai/recommend-menu', [AiController::class, 'recommendMenu']);

/*
|--------------------------------------------------------------------------
| Protected API Routes (Sanctum)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    // Current User & Logout (All authenticated roles)
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Customer-Only Routes
    Route::middleware('role:customer')->prefix('customer')->group(function () {
        Route::get('/profile', [CustomerAuthController::class, 'profile']);
        Route::put('/profile', [CustomerAuthController::class, 'updateProfile']);
        Route::get('/dashboard', [CustomerController::class, 'dashboard']);
        Route::get('/transactions', [CustomerController::class, 'transactions']);
        Route::get('/transactions/{idOrInvoice}', [CustomerController::class, 'transactionDetail']);
        Route::post('/checkout', [CustomerController::class, 'checkout']);
    });

    // POS & Staff Routes (Kasir & Admin)
    Route::middleware('role:kasir,admin')->group(function () {
        Route::post('/ai/upsell', [AiController::class, 'upsell']);
        Route::patch('/tables/{id}/status', [TableController::class, 'updateStatus']);

        Route::get('/transactions', [TransactionController::class, 'index']);
        Route::get('/transactions/{idOrInvoice}', [TransactionController::class, 'show']);
        Route::post('/transactions', [TransactionController::class, 'store']);
    });

    // Admin Only Management Routes
    Route::middleware('role:admin')->group(function () {
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{id}', [CategoryController::class, 'update']);
        Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

        Route::post('/menus', [MenuController::class, 'store']);
        Route::put('/menus/{id}', [MenuController::class, 'update']);
        Route::delete('/menus/{id}', [MenuController::class, 'destroy']);
        Route::patch('/menus/{id}/favorite', [MenuController::class, 'toggleFavorite']);

        Route::post('/tables', [TableController::class, 'store']);
        Route::put('/tables/{id}', [TableController::class, 'update']);
        Route::delete('/tables/{id}', [TableController::class, 'destroy']);

        Route::get('/ingredients', [IngredientController::class, 'index']);
        Route::post('/ingredients', [IngredientController::class, 'store']);
        Route::put('/ingredients/{id}', [IngredientController::class, 'update']);
        Route::delete('/ingredients/{id}', [IngredientController::class, 'destroy']);

        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{id}', [UserController::class, 'update']);
        Route::delete('/users/{id}', [UserController::class, 'destroy']);

        Route::get('/admin/loyalty-tiers', [LoyaltyTierController::class, 'index']);
        Route::post('/admin/loyalty-tiers', [LoyaltyTierController::class, 'store']);
        Route::put('/admin/loyalty-tiers/{id}', [LoyaltyTierController::class, 'update']);
        Route::delete('/admin/loyalty-tiers/{id}', [LoyaltyTierController::class, 'destroy']);

        Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    });
});
