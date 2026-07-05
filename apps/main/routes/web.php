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

use App\Http\Controllers\AdminApiController;

Route::prefix('admin/api')->group(function () {
    // Auth
    Route::post('/login', [AdminApiController::class, 'login']);
    Route::post('/logout', [AdminApiController::class, 'logout']);
    Route::post('/forgot-password', [AdminApiController::class, 'forgotPassword']);
    Route::post('/reset-password', [AdminApiController::class, 'resetPassword']);
    Route::get('/me', [AdminApiController::class, 'me']);
    Route::post('/settings/password', [AdminApiController::class, 'updatePassword']);

    // Analytics
    Route::get('/analytics/dashboard', [AdminApiController::class, 'getDashboardSummary']);
    Route::get('/analytics/summary', [AdminApiController::class, 'getAnalyticsSummary']);

    // Applications
    Route::get('/applications', [AdminApiController::class, 'getApplications']);
    Route::get('/applications/stats', [AdminApiController::class, 'getApplicationsStats']);
    Route::get('/applications/{id}', [AdminApiController::class, 'getApplicationById']);
    Route::patch('/applications/{id}/status', [AdminApiController::class, 'updateApplicationStatus']);

    // Programs
    Route::get('/programs', [AdminApiController::class, 'getPrograms']);
    Route::get('/programs/stats', [AdminApiController::class, 'getProgramsStats']);
    Route::post('/programs', [AdminApiController::class, 'createProgram']);
    Route::delete('/programs/{id}', [AdminApiController::class, 'deleteProgram']);

    // Students
    Route::get('/students', [AdminApiController::class, 'getStudents']);
    Route::get('/students/stats', [AdminApiController::class, 'getStudentsStats']);
    Route::post('/students', [AdminApiController::class, 'createStudent']);
    Route::get('/students/{id}', [AdminApiController::class, 'getStudentById']);

    // Interviews
    Route::get('/interviews', [AdminApiController::class, 'getInterviews']);
    Route::get('/interviews/stats', [AdminApiController::class, 'getInterviewsStats']);
    Route::post('/interviews', [AdminApiController::class, 'createInterview']);
    Route::patch('/interviews/{id}/status', [AdminApiController::class, 'updateInterviewStatus']);

    // Recruiters
    Route::get('/recruiters', [AdminApiController::class, 'getRecruiters']);
    Route::get('/recruiters/stats', [AdminApiController::class, 'getRecruitersStats']);
    Route::post('/recruiters/invite', [AdminApiController::class, 'inviteRecruiter']);

    // Blog
    Route::get('/blog', [AdminApiController::class, 'getPosts']);
    Route::get('/blog/stats', [AdminApiController::class, 'getPostStats']);
    Route::post('/blog', [AdminApiController::class, 'createPost']);
    Route::get('/blog/{id}', [AdminApiController::class, 'getPostById']);
    Route::put('/blog/{id}', [AdminApiController::class, 'updatePost']);
    Route::delete('/blog/{id}', [AdminApiController::class, 'deletePost']);

    // Announcements
    Route::get('/announcements', [AdminApiController::class, 'getAnnouncements']);
    Route::get('/announcements/stats', [AdminApiController::class, 'getAnnouncementsStats']);
    Route::post('/announcements', [AdminApiController::class, 'createAnnouncement']);

    // Notifications
    Route::get('/notifications', [AdminApiController::class, 'getNotifications']);
    Route::post('/notifications/read-all', [AdminApiController::class, 'markAllRead']);
    Route::post('/notifications/{id}/read', [AdminApiController::class, 'markRead']);

    // Roles
    Route::get('/roles/matrix', [AdminApiController::class, 'getMatrix']);
    Route::get('/roles/permissions', [AdminApiController::class, 'getPermissions']);
    Route::get('/roles', [AdminApiController::class, 'getRoles']);
    Route::match(['post', 'put', 'patch'], '/roles/matrix', [AdminApiController::class, 'updatePermission']);

    // Settings
    Route::get('/settings/organization', [AdminApiController::class, 'getOrganization']);
    Route::post('/settings/organization', [AdminApiController::class, 'updateOrganization']);
    Route::get('/settings/appearance', [AdminApiController::class, 'getAppearance']);
    Route::post('/settings/appearance', [AdminApiController::class, 'updateAppearance']);
    Route::get('/settings/notifications', [AdminApiController::class, 'getNotificationSettings']);
    Route::post('/settings/notifications', [AdminApiController::class, 'updateNotificationSettings']);
    Route::delete('/settings/workspace', [AdminApiController::class, 'deleteWorkspace']);

    // Website content
    Route::get('/website/hero', [AdminApiController::class, 'getHero']);
    Route::post('/website/hero', [AdminApiController::class, 'updateHero']);
    Route::get('/website/seo', [AdminApiController::class, 'getSeo']);
    Route::post('/website/seo', [AdminApiController::class, 'updateSeo']);
    Route::get('/website/sections', [AdminApiController::class, 'getSections']);
    Route::get('/website/media', [AdminApiController::class, 'getMedia']);
    Route::post('/website/media', [AdminApiController::class, 'uploadMedia']);
});

Route::get('/admin/{any?}', function ($any = null) {
    $path = public_path('admin/index.html');

    if (! File::exists($path)) {
        abort(404);
    }

    return response(File::get($path))
        ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
})->where('any', '.*');
