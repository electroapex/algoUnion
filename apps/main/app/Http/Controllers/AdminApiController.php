<?php

namespace App\Http\Controllers;

use App\Helpers\JwtHelper;
use App\Models\User;
use Carbon\Carbon;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class AdminApiController extends Controller
{
    // Helpers for Settings table
    private function getSetting($key, $default = null)
    {
        $setting = DB::table('settings')->where('key', $key)->first();

        return $setting ? json_decode($setting->value, true) : $default;
    }

    private function setSetting($key, $value)
    {
        DB::table('settings')->updateOrInsert(
            ['key' => $key],
            ['value' => json_encode($value), 'updated_at' => now()]
        );
    }

    public function __construct()
    {
        $authHeader = request()->header('Authorization');
        if ($authHeader && preg_match('/Bearer\s(\S+)/i', $authHeader, $matches)) {
            $token = $matches[1];
            $payload = JwtHelper::verify($token);
            if ($payload && isset($payload['sub'])) {
                $user = User::find($payload['sub']);
                if ($user) {
                    Auth::setUser($user);
                }
            }
        }
    }

    // --- Authentication ---
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        // Plain text password comparison per per-project rules
        if ($user && $user->password === $request->password) {
            Auth::login($user);

            $token = JwtHelper::generate([
                'sub' => $user->id,
                'email' => $user->email,
                'role' => $user->role,
                'exp' => time() + 86400,
            ]);

            return response()->json([
                'token' => $token,
                'session' => [
                    'user' => [
                        'id' => (string) $user->id,
                        'email' => $user->email,
                        'name' => $user->name,
                        'role' => $user->role,
                    ],
                ],
                'user' => [
                    'id' => (string) $user->id,
                    'email' => $user->email,
                    'name' => $user->name,
                    'role' => $user->role,
                ],
            ]);
        }

        return response()->json(['message' => 'Invalid email or password.'], 401);
    }

    public function logout()
    {
        Auth::logout();

        return response()->json(['success' => true]);
    }

    public function forgotPassword(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        $user = User::where('email', $request->email)->first();
        if (! $user) {
            // Return success anyway to prevent email enumeration
            return response()->json(['success' => true]);
        }

        $token = Str::random(64);
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $user->email],
            ['token' => $token, 'created_at' => now()]
        );

        // Mocking email sending for now as per plan
        Log::info("Password reset token for {$user->email}: {$token}");

        return response()->json(['success' => true]);
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'token' => 'required',
            'password' => 'required|min:6',
        ]);

        $reset = DB::table('password_reset_tokens')
            ->where('email', $request->email)
            ->where('token', $request->token)
            ->first();

        if (! $reset) {
            return response()->json(['message' => 'Invalid or expired reset token.'], 400);
        }

        $user = User::where('email', $request->email)->first();
        if ($user) {
            $user->password = $request->password; // Plain text per project rules
            $user->save();
        }

        DB::table('password_reset_tokens')->where('email', $request->email)->delete();

        return response()->json(['success' => true]);
    }

    public function me()
    {
        if (Auth::check()) {
            $user = Auth::user();

            return response()->json([
                'user' => [
                    'id' => (string) $user->id,
                    'email' => $user->email,
                    'name' => $user->name,
                    'role' => $user->role,
                ],
            ]);
        }

        return response()->json(['message' => 'Unauthenticated.'], 401);
    }

    public function updatePassword(Request $request)
    {
        $request->validate([
            'currentPassword' => 'required',
            'newPassword' => 'required|min:6',
        ]);

        $user = Auth::user();
        if ($user->password !== $request->currentPassword) {
            return response()->json(['message' => 'Incorrect current password.'], 400);
        }

        $user->password = $request->newPassword;
        $user->save();

        return response()->json(['success' => true]);
    }

    // --- Analytics ---
    public function getDashboardSummary(Request $request)
    {
        $timeframe = $request->input('timeframe', 'monthly'); // daily, weekly, monthly, yearly, custom
        $now = Carbon::now();

        if ($timeframe === 'custom') {
            $startDate = $request->input('start_date');
            $endDate = $request->input('end_date');
            $currentStart = $startDate ? Carbon::parse($startDate) : $now->copy()->startOfMonth();
            $currentEnd = $endDate ? Carbon::parse($endDate) : $now->copy()->endOfMonth();

            $diffInSeconds = $currentEnd->diffInSeconds($currentStart);
            $previousStart = $currentStart->copy()->subSeconds($diffInSeconds);
            $previousEnd = $currentStart->copy()->subSecond();
        } elseif ($timeframe === 'daily') {
            $currentStart = $now->copy()->startOfDay();
            $currentEnd = $now->copy()->endOfDay();
            $previousStart = $now->copy()->subDay()->startOfDay();
            $previousEnd = $now->copy()->subDay()->endOfDay();
        } elseif ($timeframe === 'weekly') {
            $currentStart = $now->copy()->startOfWeek();
            $currentEnd = $now->copy()->endOfWeek();
            $previousStart = $now->copy()->subWeek()->startOfWeek();
            $previousEnd = $now->copy()->subWeek()->endOfWeek();
        } elseif ($timeframe === 'yearly') {
            $currentStart = $now->copy()->startOfYear();
            $currentEnd = $now->copy()->endOfYear();
            $previousStart = $now->copy()->subYear()->startOfYear();
            $previousEnd = $now->copy()->subYear()->endOfYear();
        } else {
            $currentStart = $now->copy()->startOfMonth();
            $currentEnd = $now->copy()->endOfMonth();
            $previousStart = $now->copy()->subMonth()->startOfMonth();
            $previousEnd = $now->copy()->subMonth()->endOfMonth();
        }

        $calcDelta = function ($status = null) use ($currentStart, $currentEnd, $previousStart, $previousEnd) {
            $queryCurrent = DB::table('applications')->whereBetween('created_at', [$currentStart, $currentEnd]);
            $queryPrev = DB::table('applications')->whereBetween('created_at', [$previousStart, $previousEnd]);
            if ($status) {
                $queryCurrent->where('status', $status);
                $queryPrev->where('status', $status);
            }
            $current = $queryCurrent->count();
            $prev = $queryPrev->count();
            if ($prev === 0) {
                return $current > 0 ? '+100%' : '0%';
            }
            $diff = (($current - $prev) / $prev) * 100;

            return ($diff >= 0 ? '+' : '').number_format($diff, 1).'%';
        };

        $totalApps = DB::table('applications')->count();
        $shortlisted = DB::table('applications')->where('status', 'shortlisted')->count();
        $interview = DB::table('applications')->where('status', 'interview')->count();
        $approved = DB::table('applications')->where('status', 'approved')->count();

        $trend = [];
        if ($timeframe === 'custom') {
            $days = max(1, $currentStart->diffInDays($currentEnd));
            $step = max(1, ceil($days / 30)); // max 30 points
        } else {
            $days = $timeframe === 'weekly' ? 7 : ($timeframe === 'yearly' ? 365 : 30);
            $step = $timeframe === 'yearly' ? 30 : 1;
        }

        for ($i = $days; $i >= 0; $i -= $step) {
            $date = ($timeframe === 'custom') ? $currentEnd->copy()->subDays($i) : $now->copy()->subDays($i);
            if ($timeframe === 'yearly') {
                $appsCount = DB::table('applications')->whereYear('created_at', $date->year)->whereMonth('created_at', $date->month)->count();
                $intsCount = DB::table('interviews')->whereYear('created_at', $date->year)->whereMonth('created_at', $date->month)->count();
                $trend[] = ['day' => $date->format('M Y'), 'applications' => $appsCount, 'interviews' => $intsCount];
            } else {
                $appsCount = DB::table('applications')->whereDate('created_at', $date->toDateString())->count();
                $intsCount = DB::table('interviews')->whereDate('created_at', $date->toDateString())->count();
                $trend[] = ['day' => $date->format('d M'), 'applications' => $appsCount, 'interviews' => $intsCount];
            }
        }

        $monthly = [];
        for ($i = 5; $i >= 0; $i--) {
            $monthStart = $now->copy()->subMonths($i)->startOfMonth();
            $monthly[] = [
                'month' => $monthStart->format('M'),
                'apps' => DB::table('applications')->whereMonth('created_at', $monthStart->month)->whereYear('created_at', $monthStart->year)->count(),
            ];
        }

        $cities = DB::table('applications')
            ->select('city as name', DB::raw('count(*) as value'))
            ->whereNotNull('city')->where('city', '!=', '')
            ->groupBy('city')->orderBy('value', 'desc')->limit(10)->get();

        $apps = DB::table('applications')->select('technical_skills')->get();
        $skillsCount = [];
        foreach ($apps as $app) {
            if (! $app->technical_skills) {
                continue;
            }
            $skills = array_map('trim', explode(',', $app->technical_skills));
            foreach ($skills as $s) {
                if ($s) {
                    $skillsCount[$s] = ($skillsCount[$s] ?? 0) + 1;
                }
            }
        }
        arsort($skillsCount);
        $skillsData = [];
        foreach (array_slice($skillsCount, 0, 5, true) as $name => $value) {
            $skillsData[] = ['name' => $name, 'value' => (int) $value];
        }

        $education = DB::table('education_histories')
            ->select('type as name', DB::raw('count(*) as value'))
            ->whereNotNull('type')->where('type', '!=', '')
            ->groupBy('type')->orderBy('value', 'desc')->limit(5)->get();

        // Compile real activities
        $activities = [];
        $recentApps = DB::table('applications')->orderBy('created_at', 'desc')->limit(5)->get();
        foreach ($recentApps as $ra) {
            $activities[] = [
                'id' => 'app-'.$ra->id,
                'tone' => 'primary',
                'who' => $ra->full_name,
                'what' => 'submitted an application for '.$ra->domain,
                'time' => $ra->created_at ? Carbon::parse($ra->created_at)->diffForHumans() : 'Just now',
                'timestamp' => $ra->created_at,
            ];
        }
        $recentInts = DB::table('interviews')->orderBy('created_at', 'desc')->limit(5)->get();
        foreach ($recentInts as $ri) {
            $activities[] = [
                'id' => 'int-'.$ri->id,
                'tone' => 'secondary',
                'who' => $ri->interviewer,
                'what' => 'scheduled an interview with '.$ri->candidate_name,
                'time' => $ri->created_at ? Carbon::parse($ri->created_at)->diffForHumans() : 'Just now',
                'timestamp' => $ri->created_at,
            ];
        }
        usort($activities, function ($a, $b) {
            return strtotime($b['timestamp'] ?? '0') - strtotime($a['timestamp'] ?? '0');
        });
        $activities = array_slice($activities, 0, 6);

        $recentApplications = DB::table('applications')->orderBy('created_at', 'desc')->limit(5)->get()
            ->map(function ($app) {
                return [
                    'id' => $app->id, 'name' => $app->full_name, 'email' => $app->email,
                    'domain' => $app->domain, 'city' => $app->city, // Fix frontend key mapping
                    'date' => $app->created_at ? Carbon::parse($app->created_at)->toDateString() : now()->toDateString(),
                    'status' => $app->status,
                ];
            });

        return response()->json([
            'stats' => [
                ['label' => 'Total Applications', 'value' => $totalApps, 'delta' => $calcDelta(), 'up' => floatval($calcDelta()) >= 0, 'tint' => 'primary'],
                ['label' => 'Shortlisted', 'value' => $shortlisted, 'delta' => $calcDelta('shortlisted'), 'up' => floatval($calcDelta('shortlisted')) >= 0, 'tint' => 'accent'],
                ['label' => 'Interviews Scheduled', 'value' => $interview, 'delta' => $calcDelta('interview'), 'up' => floatval($calcDelta('interview')) >= 0, 'tint' => 'secondary'],
                ['label' => 'Approved Interns', 'value' => $approved, 'delta' => $calcDelta('approved'), 'up' => floatval($calcDelta('approved')) >= 0, 'tint' => 'success'],
            ],
            'trend' => $trend,
            'monthly' => $monthly,
            'cities' => $cities,
            'skills' => $skillsData,
            'education' => $education,
            'activity' => $activities,
            'recentApplications' => $recentApplications,
        ]);
    }

    public function getAnalyticsSummary(Request $request)
    {
        $timeframe = $request->input('timeframe', '30d');
        $now = Carbon::now();

        if ($timeframe === 'custom') {
            $startDate = $request->input('start_date') ? Carbon::parse($request->input('start_date')) : $now->copy()->subDays(30);
            $endDate = $request->input('end_date') ? Carbon::parse($request->input('end_date')) : $now->copy();
        } elseif ($timeframe === '7d') {
            $startDate = $now->copy()->subDays(7);
            $endDate = $now->copy();
        } elseif ($timeframe === '30d') {
            $startDate = $now->copy()->subDays(30);
            $endDate = $now->copy();
        } elseif ($timeframe === '90d') {
            $startDate = $now->copy()->subDays(90);
            $endDate = $now->copy();
        } elseif ($timeframe === '1y') {
            $startDate = $now->copy()->subYear();
            $endDate = $now->copy();
        } else {
            $startDate = clone $now->subDays(30);
            $endDate = $now->copy();
        }

        $query = DB::table('applications')->whereBetween('created_at', [$startDate, $endDate]);

        $totalApps = (clone $query)->count();
        $shortlisted = (clone $query)->where('status', 'shortlisted')->count();
        $interview = (clone $query)->where('status', 'interview')->count();
        $approved = (clone $query)->where('status', 'approved')->count();

        $conversionRate = $totalApps > 0 ? round(($approved / $totalApps) * 100, 1) : 0;

        $funnel = [
            ['stage' => 'Applied', 'count' => $totalApps],
            ['stage' => 'Shortlisted', 'count' => $shortlisted + $interview + $approved],
            ['stage' => 'Interviewed', 'count' => $interview + $approved],
            ['stage' => 'Approved', 'count' => $approved],
        ];

        // Generate line chart data based on timeframe
        $conversion = [];
        if ($timeframe === '7d' || $timeframe === '30d') {
            $days = $timeframe === '7d' ? 7 : 30;
            for ($i = $days; $i >= 0; $i--) {
                $date = $now->copy()->subDays($i);
                $appCount = DB::table('applications')->whereDate('created_at', $date->toDateString())->count();
                $hireCount = DB::table('applications')->where('status', 'approved')->whereDate('updated_at', $date->toDateString())->count();
                $conversion[] = ['month' => $date->format('d M'), 'applied' => $appCount, 'hired' => $hireCount];
            }
        } elseif ($timeframe === '90d' || $timeframe === '1y') {
            $months = $timeframe === '90d' ? 3 : 12;
            for ($i = $months; $i >= 0; $i--) {
                $monthStart = $now->copy()->subMonths($i)->startOfMonth();
                $appCount = DB::table('applications')->whereYear('created_at', $monthStart->year)->whereMonth('created_at', $monthStart->month)->count();
                $hireCount = DB::table('applications')->where('status', 'approved')->whereYear('updated_at', $monthStart->year)->whereMonth('updated_at', $monthStart->month)->count();
                $conversion[] = ['month' => $monthStart->format('M'), 'applied' => $appCount, 'hired' => $hireCount];
            }
        }

        return response()->json([
            'stats' => [
                'totalApplications' => (string) $totalApps,
                'conversionRate' => $conversionRate.'%',
                'avgTimeToHire' => '8.4 Days',
                'offerAcceptance' => '94.2%',
            ],
            'funnel' => $funnel,
            'conversion' => $conversion,
            'sources' => [
                ['name' => 'LinkedIn', 'value' => 42],
                ['name' => 'Referral', 'value' => 28],
                ['name' => 'University Portals', 'value' => 18],
                ['name' => 'Direct Search', 'value' => 12],
            ],
            'traffic' => [
                ['date' => 'Mon', 'visitors' => 240, 'views' => 480],
                ['date' => 'Tue', 'visitors' => 310, 'views' => 620],
                ['date' => 'Wed', 'visitors' => 280, 'views' => 590],
                ['date' => 'Thu', 'visitors' => 350, 'views' => 700],
                ['date' => 'Fri', 'visitors' => 320, 'views' => 640],
                ['date' => 'Sat', 'visitors' => 150, 'views' => 300],
                ['date' => 'Sun', 'visitors' => 120, 'views' => 240],
            ],
        ]);
    }

    // --- Applications ---
    public function getApplications(Request $request)
    {
        $query = DB::table('applications');

        if ($request->has('q') && ! empty($request->input('q'))) {
            $q = $request->input('q');
            $query->where(function ($b) use ($q) {
                $b->where('full_name', 'like', "%{$q}%")
                    ->orWhere('email', 'like', "%{$q}%")
                    ->orWhere('id', 'like', "%{$q}%");
            });
        }

        if ($request->has('status') && $request->input('status') !== 'all') {
            $query->where('status', $request->input('status'));
        }

        if ($request->has('program') && $request->input('program') !== 'all') {
            $query->where('domain', $request->input('program'));
        }

        $sortBy = $request->input('sortBy', 'created_at');
        $order = $request->input('order', 'desc');

        // simple safeguard
        $allowedSorts = ['created_at', 'full_name', 'score', 'status', 'domain'];
        if (! in_array($sortBy, $allowedSorts)) {
            $sortBy = 'created_at';
        }

        $paginator = $query->orderBy($sortBy, $order)->paginate($request->input('limit', 15));

        $paginator->getCollection()->transform(function ($app) {
            return [
                'id' => $app->id,
                'name' => $app->full_name,
                'email' => $app->email,
                'program' => $app->domain,
                'city' => $app->city,
                'applied' => $app->created_at ? Carbon::parse($app->created_at)->toDateString() : now()->toDateString(),
                'status' => $app->status,
                'score' => $app->score,
                'skills' => array_filter(array_map('trim', explode(',', $app->technical_skills))),
                'cv' => $app->cv,
            ];
        });

        return response()->json($paginator);
    }

    public function getApplicationsStats()
    {
        $total = DB::table('applications')->count();
        $pending = DB::table('applications')->where('status', 'pending')->count();
        $interview = DB::table('applications')->where('status', 'interview')->count();
        $approved = DB::table('applications')->where('status', 'approved')->count();

        return response()->json([
            'total' => $total,
            'pending' => $pending,
            'interview' => $interview,
            'approved' => $approved,
        ]);
    }

    public function getApplicationById($id)
    {
        $app = DB::table('applications')->where('id', $id)->first();
        if (! $app) {
            return response()->json(['message' => 'Application not found'], 404);
        }

        $education = DB::table('education_histories')
            ->where('application_id', $id)
            ->get()
            ->map(function ($edu) {
                return [
                    'type' => $edu->type,
                    'school_name' => $edu->school_name,
                    'board' => $edu->board,
                    'group' => $edu->group,
                    'grade' => $edu->grade,
                    'completion_year' => $edu->completion_year,
                    'college_name' => $edu->college_name,
                    'university_name' => $edu->university_name,
                    'degree_title' => $edu->degree_title,
                    'semester' => $edu->semester,
                    'cgpa' => $edu->cgpa,
                    'major' => $edu->major,
                    'institute_name' => $edu->institute_name,
                    'diploma_title' => $edu->diploma_title,
                    'duration' => $edu->duration,
                ];
            });

        return response()->json([
            'id' => $app->id,
            'first_name' => $app->first_name,
            'full_name' => $app->full_name,
            'email' => $app->email,
            'phone' => $app->phone,
            'cnic' => $app->cnic,
            'dob' => $app->dob,
            'gender' => $app->gender,
            'city' => $app->city,
            'country' => $app->country,
            'address' => $app->address,
            'profile_picture' => $app->profile_picture,
            'technical_skills' => array_filter(array_map('trim', explode(',', $app->technical_skills))),
            'languages' => array_filter(array_map('trim', explode(',', $app->languages))),
            'github_profile' => $app->github_profile,
            'project_description' => $app->project_description,
            'portfolio_url' => $app->portfolio_url,
            'cv' => $app->cv,
            'resume' => $app->resume,
            'cover_letter' => $app->cover_letter,
            'certificates' => $app->certificates,
            'why_join' => $app->why_join,
            'domain' => $app->domain,
            'program_id' => $app->program_id,
            'status' => $app->status,
            'score' => $app->score,
            'prev_internship' => $app->prev_internship,
            'freelancing' => $app->freelancing,
            'work_experience' => $app->work_experience,
            'years_experience' => $app->years_experience,
            'education' => $education,
        ]);
    }

    public function updateApplicationStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|string']);

        $app = DB::table('applications')->where('id', $id)->first();
        if (! $app) {
            return response()->json(['message' => 'Application not found'], 404);
        }

        DB::table('applications')->where('id', $id)->update([
            'status' => $request->status,
            'updated_at' => now(),
        ]);

        // If approved, automatically onboard them as a Student
        if ($request->status === 'approved') {
            $studentId = 'S-'.(1000 + DB::table('students')->count() + 1);

            // Get university details from education history
            $edu = DB::table('education_histories')
                ->where('application_id', $id)
                ->where('type', 'university')
                ->first();

            DB::table('students')->insertOrIgnore([
                'id' => $studentId,
                'application_id' => $id,
                'name' => $app->full_name,
                'email' => $app->email,
                'university' => $edu ? $edu->university_name : 'Unknown',
                'degree' => $edu ? $edu->degree_title : 'Unknown',
                'batch' => 'Batch '.date('Y'),
                'status' => 'active',
                'cgpa' => $edu ? (float) $edu->cgpa : null,
                'skills' => $app->technical_skills,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        return response()->json($this->getApplicationById($id)->original);
    }

    // --- Programs ---
    public function getPrograms(Request $request)
    {
        return response()->json($this->paginateTable($request, 'programs', ['name', 'track', 'location']));
    }

    public function getProgramsStats()
    {
        $total = DB::table('programs')->whereNull('deleted_at')->count();
        $open = DB::table('programs')->whereNull('deleted_at')->where('status', 'open')->count();
        $seats = DB::table('programs')->whereNull('deleted_at')->sum('seats');
        $applied = DB::table('programs')->whereNull('deleted_at')->sum('applied_count');

        return response()->json([
            'totalPrograms' => $total,
            'openPositions' => $open,
            'totalSeats' => $seats,
            'totalApplied' => $applied,
        ]);
    }

    public function createProgram(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'track' => 'required|string',
            'location' => 'required|string',
            'seats' => 'required|integer',
            'starts_at' => 'required|date',
            'duration' => 'required|string',
            'status' => 'required|string',
        ]);

        $id = 'P-'.sprintf('%02d', DB::table('programs')->count() + 1);

        DB::table('programs')->insert([
            'id' => $id,
            'name' => $request->name,
            'track' => $request->track,
            'location' => $request->location,
            'seats' => $request->seats,
            'starts_at' => $request->starts_at,
            'duration' => $request->duration,
            'status' => $request->status,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(DB::table('programs')->where('id', $id)->first());
    }

    public function deleteProgram($id)
    {
        DB::table('programs')->where('id', $id)->update(['deleted_at' => now()]);

        return response()->json(['success' => true]);
    }

    // --- Students ---
    public function getStudents(Request $request)
    {
        return response()->json($this->paginateTable(
            $request,
            'students',
            ['name', 'email', 'university', 'id']
        ));
    }

    public function getStudentsStats()
    {
        $total = DB::table('students')->whereNull('deleted_at')->count();
        $active = DB::table('students')->whereNull('deleted_at')->where('status', 'active')->count();
        $graduated = DB::table('students')->whereNull('deleted_at')->where('status', 'graduated')->count();
        $avgCgpa = round(DB::table('students')->whereNull('deleted_at')->avg('cgpa') ?? 3.5, 2);

        return response()->json([
            'totalStudents' => $total,
            'activeInterns' => $active,
            'graduatedCount' => $graduated,
            'avgCgpa' => $avgCgpa,
        ]);
    }

    public function createStudent(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'email' => 'required|email',
            'university' => 'required|string',
            'degree' => 'required|string',
            'batch' => 'required|string',
            'status' => 'required|string',
            'cgpa' => 'nullable|numeric',
            'skills' => 'nullable|string',
        ]);

        $id = 'S-'.(1000 + DB::table('students')->count() + 1);

        DB::table('students')->insert([
            'id' => $id,
            'name' => $request->name,
            'email' => $request->email,
            'university' => $request->university,
            'degree' => $request->degree,
            'batch' => $request->batch,
            'status' => $request->status,
            'cgpa' => $request->cgpa,
            'skills' => $request->skills,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(DB::table('students')->where('id', $id)->first());
    }

    public function getStudentById($id)
    {
        $student = DB::table('students')->where('id', $id)->first();
        if (! $student) {
            return response()->json(['message' => 'Student not found'], 404);
        }

        return response()->json($student);
    }

    // --- Interviews ---
    public function getInterviews(Request $request)
    {
        return response()->json($this->paginateTable($request, 'interviews', ['candidate_name', 'role', 'interviewer']));
    }

    public function getInterviewsStats()
    {
        $total = DB::table('interviews')->count();
        $scheduled = DB::table('interviews')->where('status', 'scheduled')->count();
        $completed = DB::table('interviews')->where('status', 'completed')->count();

        return response()->json([
            'total' => $total,
            'scheduled' => $scheduled,
            'completed' => $completed,
        ]);
    }

    public function createInterview(Request $request)
    {
        $request->validate([
            'candidate' => 'required|string',
            'role' => 'required|string',
            'interviewer' => 'required|string',
            'date' => 'required|date',
            'time' => 'required|string',
            'mode' => 'required|string',
        ]);

        $id = 'I-'.(400 + DB::table('interviews')->count() + 1);

        DB::table('interviews')->insert([
            'id' => $id,
            'candidate_name' => $request->candidate,
            'role' => $request->role,
            'interviewer' => $request->interviewer,
            'date' => $request->date,
            'time' => $request->time,
            'mode' => $request->mode,
            'status' => 'scheduled',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(DB::table('interviews')->where('id', $id)->first());
    }

    public function updateInterviewStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|string']);

        DB::table('interviews')->where('id', $id)->update([
            'status' => $request->status,
            'updated_at' => now(),
        ]);

        return response()->json(DB::table('interviews')->where('id', $id)->first());
    }

    // --- Recruiters ---
    public function getRecruiters(Request $request)
    {
        return response()->json($this->paginateTable($request, 'recruiters', ['name', 'company', 'email']));
    }

    public function getRecruitersStats()
    {
        $total = DB::table('recruiters')->count();
        $hired = DB::table('recruiters')->sum('hired');

        return response()->json([
            'totalPartners' => $total,
            'totalHired' => $hired,
        ]);
    }

    public function inviteRecruiter(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'company' => 'required|string',
            'email' => 'required|email',
            'phone' => 'required|string',
            'focus' => 'required|string',
        ]);

        $id = 'R-'.sprintf('%02d', DB::table('recruiters')->count() + 1);

        DB::table('recruiters')->insert([
            'id' => $id,
            'name' => $request->name,
            'company' => $request->company,
            'email' => $request->email,
            'phone' => $request->phone,
            'focus' => $request->focus,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(DB::table('recruiters')->where('id', $id)->first());
    }

    // --- Blog ---
    public function getPosts(Request $request)
    {
        return response()->json($this->paginateTable($request, 'blog_posts', ['title', 'author', 'category']));
    }

    public function getPostStats()
    {
        $total = DB::table('blog_posts')->count();
        $published = DB::table('blog_posts')->where('status', 'published')->count();
        $views = DB::table('blog_posts')->sum('views');

        return response()->json([
            'totalPosts' => $total,
            'publishedCount' => $published,
            'totalViews' => $views,
        ]);
    }

    public function createPost(Request $request)
    {
        $request->validate([
            'title' => 'required|string',
            'author' => 'required|string',
            'category' => 'required|string',
            'status' => 'required|string',
            'content' => 'required|string',
        ]);

        $id = 'B-'.(30 + DB::table('blog_posts')->count() + 1);

        DB::table('blog_posts')->insert([
            'id' => $id,
            'title' => $request->title,
            'author' => $request->author,
            'category' => $request->category,
            'status' => $request->status,
            'content' => $request->content,
            'views' => 0,
            'date' => date('Y-m-d'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(DB::table('blog_posts')->where('id', $id)->first());
    }

    public function getPostById($id)
    {
        $post = DB::table('blog_posts')->where('id', $id)->first();
        if (! $post) {
            return response()->json(['message' => 'Post not found'], 404);
        }

        return response()->json($post);
    }

    public function updatePost(Request $request, $id)
    {
        $request->validate([
            'title' => 'required|string',
            'author' => 'required|string',
            'category' => 'required|string',
            'status' => 'required|string',
            'content' => 'required|string',
        ]);

        DB::table('blog_posts')->where('id', $id)->update([
            'title' => $request->title,
            'author' => $request->author,
            'category' => $request->category,
            'status' => $request->status,
            'content' => $request->content,
            'updated_at' => now(),
        ]);

        return response()->json(DB::table('blog_posts')->where('id', $id)->first());
    }

    public function deletePost($id)
    {
        DB::table('blog_posts')->where('id', $id)->delete();

        return response()->json(['success' => true]);
    }

    // --- Announcements ---
    public function getAnnouncements(Request $request)
    {
        return response()->json($this->paginateTable($request, 'announcements', ['title', 'audience']));
    }

    public function getAnnouncementsStats()
    {
        $total = DB::table('announcements')->count();
        $sent = DB::table('announcements')->where('status', 'sent')->count();

        return response()->json([
            'totalSent' => $sent,
            'campaignsCount' => $total,
        ]);
    }

    public function createAnnouncement(Request $request)
    {
        $request->validate([
            'title' => 'required|string',
            'audience' => 'required|string',
        ]);

        $id = 'A-'.(10 + DB::table('announcements')->count() + 1);

        DB::table('announcements')->insert([
            'id' => $id,
            'title' => $request->title,
            'audience' => $request->audience,
            'sent' => 0,
            'opens' => 0,
            'status' => 'draft',
            'date' => date('Y-m-d'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(DB::table('announcements')->where('id', $id)->first());
    }

    // --- Notifications ---
    public function getNotifications()
    {
        return response()->json(DB::table('notifications')->get());
    }

    public function markAllRead()
    {
        DB::table('notifications')->update(['unread' => false]);

        return response()->json(['success' => true]);
    }

    public function markRead($id)
    {
        DB::table('notifications')->where('id', $id)->update(['unread' => false]);

        return response()->json(['success' => true]);
    }

    // --- Roles ---
    public function getMatrix()
    {
        $permissions = DB::table('roles_permissions')->get();
        $matrix = [];
        foreach ($permissions as $p) {
            $matrix[$p->role][$p->permission] = (bool) $p->enabled;
        }

        return response()->json($matrix);
    }

    public function getPermissions()
    {
        return response()->json([
            ['id' => 'apps.read', 'name' => 'View applications', 'desc' => 'Allows reading candidate details.'],
            ['id' => 'apps.write', 'name' => 'Modify status', 'desc' => 'Allows updating applicant stages.'],
            ['id' => 'students.read', 'name' => 'View students', 'desc' => 'Allows viewing accepted student lists.'],
            ['id' => 'interviews.manage', 'name' => 'Manage interviews', 'desc' => 'Allows scheduling and results.'],
            ['id' => 'programs.manage', 'name' => 'Manage residency tracks', 'desc' => 'Allows creating or closing tracks.'],
            ['id' => 'content.publish', 'name' => 'Publish news/blog', 'desc' => 'Allows posting content updates.'],
            ['id' => 'users.manage', 'name' => 'Manage system users', 'desc' => 'Allows administrative user additions.'],
            ['id' => 'billing.manage', 'name' => 'Billing & settings', 'desc' => 'Allows org financial management.'],
        ]);
    }

    public function getRoles()
    {
        return response()->json([
            ['id' => 'super_admin', 'name' => 'Super Admin', 'desc' => 'Full administrative access.'],
            ['id' => 'admin', 'name' => 'Admin', 'desc' => 'Regular administrative rights.'],
            ['id' => 'hr_manager', 'name' => 'HR Manager', 'desc' => 'Recruitment control & interview scheduling.'],
            ['id' => 'recruiter', 'name' => 'Recruiter', 'desc' => 'Invite tracking & student placement.'],
            ['id' => 'interviewer', 'name' => 'Interviewer', 'desc' => 'Write-restricted evaluation access.'],
            ['id' => 'content_manager', 'name' => 'Content Manager', 'desc' => 'Website section & blog publisher.'],
        ]);
    }

    public function updatePermission(Request $request)
    {
        $request->validate([
            'role' => 'required|string',
            'permission' => 'required|string',
            'enabled' => 'required|boolean',
        ]);

        DB::table('roles_permissions')->updateOrInsert(
            ['role' => $request->role, 'permission' => $request->permission],
            ['enabled' => $request->enabled, 'updated_at' => now()]
        );

        return response()->json(['success' => true]);
    }

    // --- Settings ---
    public function getOrganization()
    {
        return response()->json($this->getSetting('settings_organization'));
    }

    public function updateOrganization(Request $request)
    {
        $this->setSetting('settings_organization', $request->all());

        return response()->json($request->all());
    }

    public function getAppearance()
    {
        return response()->json($this->getSetting('settings_appearance'));
    }

    public function updateAppearance(Request $request)
    {
        $this->setSetting('settings_appearance', $request->all());

        return response()->json($request->all());
    }

    public function getNotificationSettings()
    {
        return response()->json($this->getSetting('settings_notifications'));
    }

    public function updateNotificationSettings(Request $request)
    {
        $this->setSetting('settings_notifications', $request->all());

        return response()->json($request->all());
    }

    public function deleteWorkspace()
    {
        // Resets the MySQL database state by running seeder
        $seeder = new DatabaseSeeder;
        $seeder->run();

        return response()->json(['success' => true]);
    }

    // --- Website Content ---
    public function getHero()
    {
        return response()->json($this->getSetting('website_hero'));
    }

    public function updateHero(Request $request)
    {
        $this->setSetting('website_hero', $request->all());

        return response()->json($request->all());
    }

    public function getSeo()
    {
        return response()->json($this->getSetting('website_seo'));
    }

    public function updateSeo(Request $request)
    {
        $this->setSetting('website_seo', $request->all());

        return response()->json($request->all());
    }

    public function getSections()
    {
        return response()->json($this->getSetting('website_sections', []));
    }

    public function updateSections(Request $request)
    {
        // Save the full array of sections
        $this->setSetting('website_sections', $request->all());

        return response()->json($request->all());
    }

    public function getPageCopy()
    {
        return response()->json($this->getSetting('website_page_copy', []));
    }

    public function updatePageCopy(Request $request)
    {
        $this->setSetting('website_page_copy', $request->all());

        return response()->json($request->all());
    }

    public function getMedia()
    {
        return response()->json($this->getSetting('website_media', []));
    }

    public function uploadMedia(Request $request)
    {
        $request->validate([
            'file' => 'required|file|image|max:2048',
        ]);

        if ($request->hasFile('file')) {
            $path = $request->file('file')->store('media', 'public');
            $media = $this->getSetting('website_media', []);
            $newItem = [
                'id' => 'm-'.uniqid(),
                'name' => $request->file('file')->getClientOriginalName(),
                'url' => '/storage/'.$path,
                'size' => $request->file('file')->getSize().' bytes',
                'type' => $request->file('file')->getClientMimeType(),
            ];
            $media[] = $newItem;
            $this->setSetting('website_media', $media);

            return response()->json($newItem);
        }

        return response()->json(['message' => 'No file uploaded'], 400);
    }

    public function search(Request $request)
    {
        $q = $request->input('q', '');
        if (empty($q)) {
            return response()->json(['results' => []]);
        }

        $results = [];
        $fetchAll = $q === 'all';

        // Search students
        $studentsQuery = DB::table('students')->whereNull('deleted_at');
        if (! $fetchAll) {
            $studentsQuery->where(function ($query) use ($q) {
                $query->where('name', 'like', "%{$q}%")
                    ->orWhere('email', 'like', "%{$q}%")
                    ->orWhere('university', 'like', "%{$q}%");
            })->limit(5);
        }
        $students = $studentsQuery->get();
        foreach ($students as $student) {
            $results[] = [
                'id' => $student->id,
                'title' => $student->name,
                'subtitle' => 'Student - '.$student->university,
                'url' => '/dashboard/students/'.$student->id,
                'type' => 'student',
            ];
        }

        // Search applications
        $applicationsQuery = DB::table('applications');
        if (! $fetchAll) {
            $applicationsQuery->where(function ($query) use ($q) {
                $query->where('full_name', 'like', "%{$q}%")
                    ->orWhere('email', 'like', "%{$q}%")
                    ->orWhere('domain', 'like', "%{$q}%");
            })->limit(5);
        }
        $applications = $applicationsQuery->get();
        foreach ($applications as $app) {
            $results[] = [
                'id' => $app->id,
                'title' => $app->full_name,
                'subtitle' => 'Application - '.$app->domain,
                'url' => '/dashboard/applications/'.$app->id,
                'type' => 'application',
            ];
        }

        // Search interviews
        $interviewsQuery = DB::table('interviews');
        if (! $fetchAll) {
            $interviewsQuery->where(function ($query) use ($q) {
                $query->where('candidate_name', 'like', "%{$q}%")
                    ->orWhere('role', 'like', "%{$q}%")
                    ->orWhere('interviewer', 'like', "%{$q}%");
            })->limit(5);
        }
        $interviews = $interviewsQuery->get();
        foreach ($interviews as $interview) {
            $results[] = [
                'id' => $interview->id,
                'title' => $interview->candidate_name,
                'subtitle' => 'Interview - '.$interview->role,
                'url' => '/dashboard/interviews',
                'type' => 'interview',
            ];
        }

        return response()->json(['results' => $results]);
    }

    public function getMessages()
    {
        $userId = Auth::id();

        $messages = DB::table('messages')
            ->where('receiver_id', $userId)
            ->orWhereNull('receiver_id')
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get();

        return response()->json($messages);
    }

    protected function paginateTable(Request $request, $tableName, $searchFields, $mapCallback = null)
    {
        $query = DB::table($tableName);
        if (Schema::hasColumn($tableName, 'deleted_at')) {
            $query->whereNull('deleted_at');
        }

        if ($request->has('q') && ! empty($request->input('q'))) {
            $q = $request->input('q');
            $query->where(function ($b) use ($q, $searchFields) {
                foreach ($searchFields as $idx => $field) {
                    if ($idx === 0) {
                        $b->where($field, 'like', "%{$q}%");
                    } else {
                        $b->orWhere($field, 'like', "%{$q}%");
                    }
                }
            });
        }

        $filters = $request->except(['q', 'sortBy', 'order', 'page', 'limit']);
        foreach ($filters as $key => $value) {
            if ($value !== 'all' && $value !== null && $value !== '') {
                // If it's a known filter
                $query->where($key, $value);
            }
        }

        $sortBy = $request->input('sortBy', 'created_at');
        $order = $request->input('order', 'desc');

        $limit = $request->input('limit', 15);

        if ($limit === 'all') {
            $data = $query->orderBy($sortBy, $order)->get();
            if ($mapCallback) {
                $data->transform($mapCallback);
            }

            return [
                'data' => $data,
                'total' => $data->count(),
                'current_page' => 1,
                'last_page' => 1,
            ];
        }

        $paginator = $query->orderBy($sortBy, $order)->paginate($limit);

        if ($mapCallback) {
            $paginator->getCollection()->transform($mapCallback);
        }

        return $paginator;
    }
}
