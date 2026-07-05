<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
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
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors(),
            ], 422);
        }

        // Simulating processing the application
        return response()->json([
            'success' => true,
            'message' => 'Application submitted successfully!',
        ]);
    }
}
