<?php

use App\Http\Controllers\ApplyController;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('pages.home', [
        'title' => 'Algo Union — Internship Program for Future Engineers',
        'description' => 'Join the Algo Union Internship Program. Hands-on training in web, mobile, AI, and cloud engineering with elite mentors and real-world projects.',
    ]);
});

Route::get('/about', function () {
    return view('pages.about', [
        'title' => 'About — Algo Union',
        'description' => 'The story, mission, and team behind Algo Union — a software house training the next generation of engineers.',
    ]);
});

Route::get('/programs', function () {
    return view('pages.programs', [
        'title' => 'Internship Programs — Algo Union',
        'description' => 'Ten specialized internship tracks across web, mobile, AI/ML, DevOps, design, and QA. Find your path.',
    ]);
});

Route::get('/process', function () {
    return view('pages.process', [
        'title' => 'Internship Process — Algo Union',
        'description' => 'The six-step Algo Union selection and onboarding process. Transparent, rigorous, and human.',
    ]);
});

Route::get('/apply', function () {
    return view('pages.apply', [
        'title' => 'Apply — Algo Union Internship',
        'description' => 'Apply to the Algo Union Internship Program. A short multi-step application, roughly 10 minutes.',
    ]);
});

Route::post('/apply', [ApplyController::class, 'submit'])->name('apply.submit');

Route::get('/contact', function () {
    return view('pages.contact', [
        'title' => 'Contact — Algo Union',
        'description' => 'Get in touch with the Algo Union team. We reply within one business day.',
    ]);
});

Route::get('/admin/{any?}', function ($any = null) {
    $path = public_path('admin-app/index.html');

    if (! File::exists($path)) {
        abort(404);
    }

    return File::get($path);
})->where('any', '.*');
