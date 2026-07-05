<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Add role column to users table
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('recruiter')->after('password');
        });

        // 2. Settings table
        Schema::create('settings', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->json('value')->nullable();
            $table->timestamps();
        });

        // 3. Roles permissions matrix table
        Schema::create('roles_permissions', function (Blueprint $table) {
            $table->string('role');
            $table->string('permission');
            $table->boolean('enabled')->default(false);
            $table->primary(['role', 'permission']);
            $table->timestamps();
        });

        // 4. Programs table
        Schema::create('programs', function (Blueprint $table) {
            $table->string('id')->primary(); // e.g. P-01
            $table->string('name');
            $table->string('track');
            $table->string('location');
            $table->integer('seats');
            $table->integer('applied_count')->default(0);
            $table->date('starts_at');
            $table->string('duration');
            $table->string('status')->default('draft');
            $table->timestamps();
            $table->softDeletes();
        });

        // 5. Applications table
        Schema::create('applications', function (Blueprint $table) {
            $table->string('id')->primary(); // e.g. AU-2847
            $table->string('first_name');
            $table->string('full_name');
            $table->string('email');
            $table->string('phone');
            $table->string('cnic')->nullable();
            $table->date('dob');
            $table->string('gender');
            $table->string('city');
            $table->string('country');
            $table->text('address');
            $table->string('profile_picture')->nullable();
            $table->text('technical_skills');
            $table->text('languages');
            $table->string('github_profile');
            $table->text('project_description');
            $table->string('portfolio_url')->nullable();
            $table->string('cv');
            $table->string('resume')->nullable();
            $table->string('cover_letter')->nullable();
            $table->string('certificates')->nullable();
            $table->text('why_join');
            $table->string('domain');
            $table->string('program_id')->nullable();
            $table->string('status')->default('pending');
            $table->integer('score')->default(0);
            $table->string('prev_internship')->nullable();
            $table->string('freelancing')->nullable();
            $table->string('work_experience')->nullable();
            $table->integer('years_experience')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('program_id')->references('id')->on('programs')->onDelete('set null');
        });

        // 6. Education histories table
        Schema::create('education_histories', function (Blueprint $table) {
            $table->id();
            $table->string('application_id');
            $table->string('type'); // school, college, university, diploma

            // School fields
            $table->string('school_name')->nullable();
            $table->string('board')->nullable();
            $table->string('group')->nullable();
            $table->string('grade')->nullable();
            $table->integer('completion_year')->nullable();

            // College fields
            $table->string('college_name')->nullable();

            // University fields
            $table->string('university_name')->nullable();
            $table->string('degree_title')->nullable();
            $table->string('semester')->nullable();
            $table->string('cgpa')->nullable();
            $table->string('major')->nullable();

            // Diploma fields
            $table->string('institute_name')->nullable();
            $table->string('diploma_title')->nullable();
            $table->string('duration')->nullable();

            $table->timestamps();

            $table->foreign('application_id')->references('id')->on('applications')->onDelete('cascade');
        });

        // 7. Students table
        Schema::create('students', function (Blueprint $table) {
            $table->string('id')->primary(); // S-1024
            $table->string('application_id')->nullable();
            $table->string('name');
            $table->string('email');
            $table->string('university');
            $table->string('degree');
            $table->string('batch');
            $table->string('status')->default('active');
            $table->double('cgpa')->nullable();
            $table->text('skills')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('application_id')->references('id')->on('applications')->onDelete('set null');
        });

        // 8. Interviews table
        Schema::create('interviews', function (Blueprint $table) {
            $table->string('id')->primary(); // I-401
            $table->string('candidate_name');
            $table->string('role');
            $table->string('interviewer');
            $table->date('date');
            $table->string('time');
            $table->string('mode');
            $table->string('status')->default('scheduled');
            $table->timestamps();
        });

        // 9. Recruiters table
        Schema::create('recruiters', function (Blueprint $table) {
            $table->string('id')->primary(); // R-01
            $table->string('name');
            $table->string('company');
            $table->string('email');
            $table->string('phone');
            $table->integer('assigned')->default(0);
            $table->integer('hired')->default(0);
            $table->string('focus');
            $table->timestamps();
        });

        // 10. Blog posts table
        Schema::create('blog_posts', function (Blueprint $table) {
            $table->string('id')->primary(); // B-32
            $table->string('title');
            $table->string('author');
            $table->string('category');
            $table->string('status')->default('draft');
            $table->integer('views')->default(0);
            $table->date('date');
            $table->text('content');
            $table->timestamps();
        });

        // 11. Announcements table
        Schema::create('announcements', function (Blueprint $table) {
            $table->string('id')->primary(); // A-14
            $table->string('title');
            $table->string('audience');
            $table->integer('sent')->default(0);
            $table->integer('opens')->default(0);
            $table->date('date');
            $table->string('status')->default('draft');
            $table->timestamps();
        });

        // 12. Notifications table
        Schema::create('notifications', function (Blueprint $table) {
            $table->string('id')->primary(); // N-1
            $table->string('type'); // success, warning, info, user
            $table->string('title');
            $table->text('body');
            $table->string('time');
            $table->boolean('unread')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });

        Schema::dropIfExists('notifications');
        Schema::dropIfExists('announcements');
        Schema::dropIfExists('blog_posts');
        Schema::dropIfExists('recruiters');
        Schema::dropIfExists('interviews');
        Schema::dropIfExists('students');
        Schema::dropIfExists('education_histories');
        Schema::dropIfExists('applications');
        Schema::dropIfExists('programs');
        Schema::dropIfExists('roles_permissions');
        Schema::dropIfExists('settings');
    }
};
