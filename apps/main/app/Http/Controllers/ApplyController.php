<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class ApplyController extends Controller
{
    public function submit(Request $request)
    {
        // Sanitize phone number by removing spaces, hyphens, and parentheses
        if ($request->has('phone')) {
            $phone = preg_replace('/[\s\-()]/', '', $request->input('phone'));
            $request->merge(['phone' => $phone]);
        }

        $rules = [
            'first_name' => 'required|string|max:50',
            'full_name' => 'required|string|max:100',
            'email' => 'required|email|max:100',
            'phone' => ['required', 'string', 'max:30', 'regex:/^(\+?92|92|0092|0)?(3\d{9}|[2-9]\d{8,9})$/'],
            'cnic' => ['nullable', 'string', 'regex:/^\d{5}-\d{7}-\d{1}$|^\d{13}$/'],
            'dob' => 'required|date',
            'gender' => 'required|string',
            'city' => ['required', 'string', 'regex:/^[a-zA-Z\s\.\'-]{2,50}$/'],
            'country' => ['required', 'string', 'regex:/^pakistan$/i'],
            'address' => 'required|string',
            'profile_picture' => 'nullable|image|max:2048',
            'technical_skills' => 'required|string',
            'languages' => 'required|string',
            'github_profile' => 'required|string',
            'project_description' => 'required|string',
            'cv' => 'required|file|mimes:pdf,doc,docx|max:5120',
            'resume' => 'nullable|file|mimes:pdf,doc,docx|max:5120',
            'cover_letter' => 'nullable|file|mimes:pdf,doc,docx|max:5120',
            'certificates' => 'nullable|file|mimes:pdf,jpg,png|max:5120',
            'why_join' => 'required|string',
            'domain' => 'required|string',
            'prev_internship' => 'nullable|string|max:255',
            'freelancing' => 'nullable|string|max:255',
            'work_experience' => 'nullable|string|max:255',
            'years_experience' => 'nullable|integer|min:1',
        ];

        // Conditional validation rules for dynamic education histories
        if ($request->has('school')) {
            $rules['school.school_name'] = 'required|string|max:150';
            $rules['school.board'] = 'required|string|max:100';
            $rules['school.group'] = 'required|string|max:100';
            $rules['school.grade'] = 'required|string|max:50';
            $rules['school.completion_year'] = 'required|integer|min:1900|max:'.date('Y');
        }

        if ($request->has('college')) {
            $rules['college.college_name'] = 'required|string|max:150';
            $rules['college.board'] = 'required|string|max:100';
            $rules['college.group'] = 'required|string|max:100';
            $rules['college.grade'] = 'required|string|max:50';
            $rules['college.completion_year'] = 'required|integer|min:1900|max:'.date('Y');
        }

        if ($request->has('university')) {
            $rules['university.*.university_name'] = 'required|string|max:150';
            $rules['university.*.degree_title'] = 'required|string|max:100';
            $rules['university.*.semester'] = 'required|string|max:50';
            $rules['university.*.cgpa'] = 'required|string|max:50';
            $rules['university.*.graduation_year'] = 'required|integer|min:1900|max:'.(date('Y') + 10);
            $rules['university.*.major'] = 'required|string|max:100';
        }

        if ($request->has('diploma')) {
            $rules['diploma.*.institute_name'] = 'required|string|max:150';
            $rules['diploma.*.diploma_title'] = 'required|string|max:100';
            $rules['diploma.*.duration'] = 'required|string|max:50';
            $rules['diploma.*.grade'] = 'required|string|max:50';
            $rules['diploma.*.completion_year'] = 'required|integer|min:1900|max:'.date('Y');
        }

        $messages = [
            'phone.regex' => 'The phone number must be a valid Pakistani mobile (03XXXXXXXXX) or landline number.',
            'cnic.regex' => 'CNIC must be formatted as XXXXX-XXXXXXX-X or 13 digits.',
            'country.regex' => 'Country must be Pakistan.',
            'city.regex' => 'City name must contain only alphabetic characters.',
            'years_experience.min' => 'Years of experience must be at least 1.',
            'years_experience.integer' => 'Years of experience must be a whole number.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors(),
            ], 422);
        }

        // Generate Custom Unique ID: AU-XXXX
        $count = DB::table('applications')->count();
        do {
            $appId = 'AU-'.(2847 + $count);
            $count++;
        } while (DB::table('applications')->where('id', $appId)->exists());

        // Process File Uploads
        $profilePicturePath = null;
        if ($request->hasFile('profile_picture')) {
            $profilePicturePath = 'storage/'.$request->file('profile_picture')->store('profiles', 'public');
        }

        $cvPath = 'storage/'.$request->file('cv')->store('cvs', 'public');

        $resumePath = null;
        if ($request->hasFile('resume')) {
            $resumePath = 'storage/'.$request->file('resume')->store('resumes', 'public');
        }

        $coverLetterPath = null;
        if ($request->hasFile('cover_letter')) {
            $coverLetterPath = 'storage/'.$request->file('cover_letter')->store('letters', 'public');
        }

        $certificatesPath = null;
        if ($request->hasFile('certificates')) {
            $certificatesPath = 'storage/'.$request->file('certificates')->store('certificates', 'public');
        }

        // Find Program ID matching the domain
        $program = DB::table('programs')->where('name', $request->domain)->first();
        $programId = $program ? $program->id : null;

        // Insert Application
        DB::table('applications')->insert([
            'id' => $appId,
            'first_name' => $request->first_name,
            'full_name' => $request->full_name,
            'email' => $request->email,
            'phone' => $request->phone,
            'cnic' => $request->cnic,
            'dob' => $request->dob,
            'gender' => $request->gender,
            'city' => $request->city,
            'country' => $request->country,
            'address' => $request->address,
            'profile_picture' => $profilePicturePath,
            'technical_skills' => $request->technical_skills,
            'languages' => $request->languages,
            'github_profile' => $request->github_profile,
            'project_description' => $request->project_description,
            'portfolio_url' => $request->portfolio_url,
            'cv' => $cvPath,
            'resume' => $resumePath,
            'cover_letter' => $coverLetterPath,
            'certificates' => $certificatesPath,
            'why_join' => $request->why_join,
            'domain' => $request->domain,
            'program_id' => $programId,
            'status' => 'pending',
            'score' => rand(70, 95),
            'prev_internship' => $request->prev_internship,
            'freelancing' => $request->freelancing,
            'work_experience' => $request->work_experience,
            'years_experience' => $request->years_experience,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        if ($programId) {
            DB::table('programs')->where('id', $programId)->increment('applied_count');
        }

        // Insert Education Histories
        if ($request->has('school')) {
            $school = $request->input('school');
            DB::table('education_histories')->insert([
                'application_id' => $appId,
                'type' => 'school',
                'school_name' => $school['school_name'] ?? null,
                'board' => $school['board'] ?? null,
                'group' => $school['group'] ?? null,
                'grade' => $school['grade'] ?? null,
                'completion_year' => $school['completion_year'] ?? null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        if ($request->has('college')) {
            $college = $request->input('college');
            DB::table('education_histories')->insert([
                'application_id' => $appId,
                'type' => 'college',
                'college_name' => $college['college_name'] ?? null,
                'board' => $college['board'] ?? null,
                'group' => $college['group'] ?? null,
                'grade' => $college['grade'] ?? null,
                'completion_year' => $college['completion_year'] ?? null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        if ($request->has('university')) {
            $universities = $request->input('university');
            foreach ($universities as $uni) {
                DB::table('education_histories')->insert([
                    'application_id' => $appId,
                    'type' => 'university',
                    'university_name' => $uni['university_name'] ?? null,
                    'degree_title' => $uni['degree_title'] ?? null,
                    'semester' => $uni['semester'] ?? null,
                    'cgpa' => $uni['cgpa'] ?? null,
                    'major' => $uni['major'] ?? null,
                    'completion_year' => $uni['graduation_year'] ?? null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        if ($request->has('diploma')) {
            $diplomas = $request->input('diploma');
            foreach ($diplomas as $dip) {
                DB::table('education_histories')->insert([
                    'application_id' => $appId,
                    'type' => 'diploma',
                    'institute_name' => $dip['institute_name'] ?? null,
                    'diploma_title' => $dip['diploma_title'] ?? null,
                    'duration' => $dip['duration'] ?? null,
                    'grade' => $dip['grade'] ?? null,
                    'completion_year' => $dip['completion_year'] ?? null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        // Insert Admin Notification
        $notifId = 'N-'.(DB::table('notifications')->count() + 1);
        DB::table('notifications')->insert([
            'id' => $notifId,
            'type' => 'success',
            'title' => 'New application received',
            'body' => $request->full_name.' applied for '.$request->domain.' track.',
            'time' => 'Just now',
            'unread' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Application submitted successfully!',
        ]);
    }
}
