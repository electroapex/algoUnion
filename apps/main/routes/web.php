<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/admin/{any?}', function ($any = null) {
    $path = public_path('admin-app/index.html');

    if (! File::exists($path)) {
        abort(404);
    }

    return File::get($path);
})->where('any', '.*');

// Route::fallback(function (Request $request) {
//    if (str_starts_with($request->getRequestUri(), '/admin/')) {
//        $path = public_path('admin-app/index.html');
//        if (File::exists($path)) {
//            return File::get($path);
//        }
//    }
//    abort(404);
// });
