<?php

use App\Http\Controllers\MainController as C;
use Illuminate\Support\Facades\Route;

Route::get('/', [C::class, 'studio']);
Route::get('/play/{game}', [C::class, 'play']);

Route::get('/api/games', [C::class, 'games']);
Route::get('/api/games/{game}', [C::class, 'show']);
Route::post('/api/games', [C::class, 'save']);

Route::get('/admin/login', [C::class, 'loginForm']);
Route::post('/admin/login', [C::class, 'login'])->middleware('throttle:5,1');
Route::post('/admin/logout', [C::class, 'logout']);
Route::get('/admin', [C::class, 'admin']);
Route::post('/admin/assets', [C::class, 'upload']);
Route::delete('/admin/assets/{asset}', [C::class, 'removeAsset']);
Route::delete('/admin/games/{game}', [C::class, 'removeGame']);
