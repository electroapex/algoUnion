<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Clear existing records
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        DB::table('users')->truncate();
        DB::table('settings')->truncate();
        DB::table('roles_permissions')->truncate();
        DB::table('programs')->truncate();
        DB::table('applications')->truncate();
        DB::table('education_histories')->truncate();
        DB::table('students')->truncate();
        DB::table('interviews')->truncate();
        DB::table('recruiters')->truncate();
        DB::table('blog_posts')->truncate();
        DB::table('announcements')->truncate();
        DB::table('notifications')->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        // 2. Seed Default Admin Users
        User::create([
            'name' => 'System Admin',
            'email' => 'admin@example.com',
            'password' => 'password', // PLAIN TEXT password!
            'role' => 'super_admin',
        ]);

        User::create([
            'name' => 'Recruiter User',
            'email' => 'recruiter@example.com',
            'password' => 'password',
            'role' => 'recruiter',
        ]);

        // 3. Seed Programs
        DB::table('programs')->insert([
            [
                'id' => 'P-01',
                'name' => 'Web Development Residency',
                'track' => 'web',
                'location' => 'Karachi (Hybrid)',
                'seats' => 30,
                'applied_count' => 145,
                'starts_at' => '2026-08-01',
                'duration' => '16 Weeks',
                'status' => 'open',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 'P-02',
                'name' => 'AI/ML Fellowship',
                'track' => 'ai',
                'location' => 'Remote',
                'seats' => 15,
                'applied_count' => 92,
                'starts_at' => '2026-08-15',
                'duration' => '12 Weeks',
                'status' => 'open',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 'P-03',
                'name' => 'Mobile App Development',
                'track' => 'mobile',
                'location' => 'Lahore (Onsite)',
                'seats' => 20,
                'applied_count' => 64,
                'starts_at' => '2026-09-01',
                'duration' => '16 Weeks',
                'status' => 'draft',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        // 4. Seed Applications
        DB::table('applications')->insert([
            [
                'id' => 'AU-2847',
                'first_name' => 'Muhammad',
                'full_name' => 'Muhammad Ali',
                'email' => 'ali@example.com',
                'phone' => '03001234567',
                'cnic' => '42101-1234567-1',
                'dob' => '2002-05-15',
                'gender' => 'male',
                'city' => 'Karachi',
                'country' => 'Pakistan',
                'address' => 'House 123, Street 4, Clifton',
                'technical_skills' => 'React, TypeScript, Node.js',
                'languages' => 'English, Urdu',
                'github_profile' => 'github.com/muhammadali',
                'project_description' => 'A full-stack e-commerce application built with React and Express.',
                'portfolio_url' => 'https://muhammadali.dev',
                'cv' => 'storage/cvs/dummy.pdf',
                'why_join' => 'I want to hone my skills under elite engineering mentorship.',
                'domain' => 'Web Development Residency',
                'program_id' => 'P-01',
                'status' => 'pending',
                'score' => 85,
                'prev_internship' => 'ABC Software',
                'freelancing' => 'None',
                'work_experience' => 'Junior Dev',
                'years_experience' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 'AU-2848',
                'first_name' => 'Ayesha',
                'full_name' => 'Ayesha Khan',
                'email' => 'ayesha@example.com',
                'phone' => '03337654321',
                'cnic' => '35201-7654321-2',
                'dob' => '2001-08-20',
                'gender' => 'female',
                'city' => 'Lahore',
                'country' => 'Pakistan',
                'address' => 'Model Town, Block C',
                'technical_skills' => 'Python, PyTorch, NumPy',
                'languages' => 'English, Urdu, Punjabi',
                'github_profile' => 'github.com/ayeshakhan',
                'project_description' => 'Image classification model using convolutional neural networks.',
                'portfolio_url' => null,
                'cv' => 'storage/cvs/dummy.pdf',
                'why_join' => 'To work on advanced machine learning algorithms.',
                'domain' => 'AI/ML Fellowship',
                'program_id' => 'P-02',
                'status' => 'shortlisted',
                'score' => 92,
                'prev_internship' => 'XYZ AI Labs',
                'freelancing' => 'Upwork machine learning jobs',
                'work_experience' => 'Freelancer',
                'years_experience' => 2,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 'AU-2849',
                'first_name' => 'Zainab',
                'full_name' => 'Zainab Fatima',
                'email' => 'zainab@example.com',
                'phone' => '03123456789',
                'cnic' => '37405-1234567-2',
                'dob' => '2003-12-05',
                'gender' => 'female',
                'city' => 'Islamabad',
                'country' => 'Pakistan',
                'address' => 'Sector F-8, Street 12',
                'technical_skills' => 'HTML, CSS, JavaScript',
                'languages' => 'English, Urdu',
                'github_profile' => 'github.com/zainabfatima',
                'project_description' => 'Responsive personal landing page website.',
                'portfolio_url' => 'https://zainab.com',
                'cv' => 'storage/cvs/dummy.pdf',
                'why_join' => 'To step up from basics and learn professional web stacks.',
                'domain' => 'Web Development Residency',
                'program_id' => 'P-01',
                'status' => 'interview',
                'score' => 78,
                'prev_internship' => 'None',
                'freelancing' => 'None',
                'work_experience' => 'None',
                'years_experience' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 'AU-2850',
                'first_name' => 'Hamza',
                'full_name' => 'Hamza Siddiqui',
                'email' => 'hamza@example.com',
                'phone' => '03219876543',
                'cnic' => '42201-9876543-1',
                'dob' => '2000-02-28',
                'gender' => 'male',
                'city' => 'Karachi',
                'country' => 'Pakistan',
                'address' => 'Gulshan-e-Iqbal, Block 13-D',
                'technical_skills' => 'Flutter, Dart, Firebase',
                'languages' => 'English, Urdu',
                'github_profile' => 'github.com/hamzasid',
                'project_description' => 'Real-time chatting application using Flutter and Firestore.',
                'portfolio_url' => null,
                'cv' => 'storage/cvs/dummy.pdf',
                'why_join' => 'To work with elite engineers building high-performance mobile apps.',
                'domain' => 'Mobile App Development',
                'program_id' => 'P-03',
                'status' => 'approved',
                'score' => 88,
                'prev_internship' => 'AppDevelopers Inc.',
                'freelancing' => 'None',
                'work_experience' => 'App Developer',
                'years_experience' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        // 5. Seed Education Histories
        DB::table('education_histories')->insert([
            [
                'application_id' => 'AU-2847',
                'type' => 'university',
                'university_name' => 'FAST NUCES',
                'degree_title' => 'BS Computer Science',
                'semester' => 'Graduated',
                'cgpa' => '3.65',
                'major' => 'Computer Science',
                'completion_year' => 2025,
                'school_name' => null, 'board' => null, 'group' => null, 'grade' => null, 'college_name' => null, 'institute_name' => null, 'diploma_title' => null, 'duration' => null,
            ],
            [
                'application_id' => 'AU-2848',
                'type' => 'university',
                'university_name' => 'NUST',
                'degree_title' => 'BS Software Engineering',
                'semester' => 'Graduated',
                'cgpa' => '3.82',
                'major' => 'Software Engineering',
                'completion_year' => 2024,
                'school_name' => null, 'board' => null, 'group' => null, 'grade' => null, 'college_name' => null, 'institute_name' => null, 'diploma_title' => null, 'duration' => null,
            ],
            [
                'application_id' => 'AU-2849',
                'type' => 'college',
                'college_name' => 'Punjab Group of Colleges',
                'board' => 'BISE Lahore',
                'group' => 'FSc Pre-Engineering',
                'grade' => 'A+',
                'completion_year' => 2022,
                'university_name' => null, 'degree_title' => null, 'semester' => null, 'cgpa' => null, 'major' => null, 'school_name' => null, 'institute_name' => null, 'diploma_title' => null, 'duration' => null,
            ],
            [
                'application_id' => 'AU-2850',
                'type' => 'university',
                'university_name' => 'NED University',
                'degree_title' => 'BE Computer Systems Engineering',
                'semester' => 'Graduated',
                'cgpa' => '3.50',
                'major' => 'Computer Systems',
                'completion_year' => 2023,
                'school_name' => null, 'board' => null, 'group' => null, 'grade' => null, 'college_name' => null, 'institute_name' => null, 'diploma_title' => null, 'duration' => null,
            ],
        ]);

        // 6. Seed Students
        DB::table('students')->insert([
            [
                'id' => 'S-1024',
                'application_id' => 'AU-2847',
                'name' => 'Bilal Malik',
                'email' => 'bilal@example.com',
                'university' => 'FAST NUCES',
                'degree' => 'BS Computer Science',
                'batch' => 'Batch 1',
                'status' => 'active',
                'cgpa' => 3.65,
                'skills' => 'C++, Java, SQL',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 'S-1025',
                'application_id' => 'AU-2848',
                'name' => 'Sara Ahmed',
                'email' => 'sara@example.com',
                'university' => 'NUST',
                'degree' => 'BS Software Engineering',
                'batch' => 'Batch 1',
                'status' => 'active',
                'cgpa' => 3.82,
                'skills' => 'Python, Docker, Git',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        // 7. Seed Interviews
        DB::table('interviews')->insert([
            [
                'id' => 'I-401',
                'candidate_name' => 'Zainab Fatima',
                'role' => 'Web Developer',
                'interviewer' => 'System Admin',
                'date' => '2026-07-10',
                'time' => '14:00',
                'mode' => 'remote',
                'status' => 'scheduled',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        // 8. Seed Recruiters
        DB::table('recruiters')->insert([
            [
                'id' => 'R-01',
                'name' => 'Haris Jamil',
                'company' => 'Systems Limited',
                'email' => 'haris@systems.com',
                'phone' => '0321-1234567',
                'assigned' => 5,
                'hired' => 2,
                'focus' => 'Full Stack Development',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        // 9. Seed Blog Posts
        DB::table('blog_posts')->insert([
            [
                'id' => 'B-32',
                'title' => 'Announcing Cohort 2026 Admissions',
                'author' => 'System Admin',
                'category' => 'Announcements',
                'status' => 'published',
                'views' => 245,
                'date' => '2026-06-25',
                'content' => 'Admissions for cohort 2026 are officially open. We welcome all applicants.',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        // 10. Seed Announcements
        DB::table('announcements')->insert([
            [
                'id' => 'A-14',
                'title' => 'Pre-residency onboarding details',
                'audience' => 'Accepted Candidates',
                'sent' => 45,
                'opens' => 38,
                'date' => '2026-07-01',
                'status' => 'sent',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        // 11. Seed Notifications
        DB::table('notifications')->insert([
            [
                'id' => 'N-1',
                'type' => 'success',
                'title' => 'New application received',
                'body' => 'Hamza Siddiqui applied for Mobile App Development track.',
                'time' => '10 mins ago',
                'unread' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 'N-2',
                'type' => 'info',
                'title' => 'System check completed',
                'body' => 'Database sync successful.',
                'time' => '1 hour ago',
                'unread' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        // 12. Seed Roles Permissions Matrix
        $rolesMatrix = [
            'super_admin' => [
                'apps.read' => true, 'apps.write' => true, 'students.read' => true,
                'interviews.manage' => true, 'programs.manage' => true,
                'content.publish' => true, 'users.manage' => true, 'billing.manage' => true,
            ],
            'admin' => [
                'apps.read' => true, 'apps.write' => true, 'students.read' => true,
                'interviews.manage' => true, 'programs.manage' => true,
                'content.publish' => true, 'users.manage' => false, 'billing.manage' => false,
            ],
            'hr_manager' => [
                'apps.read' => true, 'apps.write' => true, 'students.read' => true,
                'interviews.manage' => true, 'programs.manage' => false,
                'content.publish' => false, 'users.manage' => false, 'billing.manage' => false,
            ],
            'recruiter' => [
                'apps.read' => true, 'apps.write' => true, 'students.read' => true,
                'interviews.manage' => true, 'programs.manage' => false,
                'content.publish' => false, 'users.manage' => false, 'billing.manage' => false,
            ],
            'interviewer' => [
                'apps.read' => true, 'apps.write' => false, 'students.read' => true,
                'interviews.manage' => false, 'programs.manage' => false,
                'content.publish' => false, 'users.manage' => false, 'billing.manage' => false,
            ],
            'content_manager' => [
                'apps.read' => false, 'apps.write' => false, 'students.read' => false,
                'interviews.manage' => false, 'programs.manage' => false,
                'content.publish' => true, 'users.manage' => false, 'billing.manage' => false,
            ],
        ];

        foreach ($rolesMatrix as $role => $permissions) {
            foreach ($permissions as $perm => $val) {
                DB::table('roles_permissions')->insert([
                    'role' => $role,
                    'permission' => $perm,
                    'enabled' => $val,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        // 13. Seed Settings (Organization, Appearance, Notifications, Website Hero, SEO, Sections)
        $settings = [
            'settings_organization' => [
                'name' => 'Algo Union',
                'website' => 'https://algounion.com',
                'contactEmail' => 'hello@algounion.com',
                'supportPhone' => '+92 21 1234 5678',
                'about' => 'Algo Union is Pakistan\'s premier internship pipeline for engineers, designers, and builders.',
                'timezone' => 'pkt',
                'defaultLanguage' => 'en',
            ],
            'settings_appearance' => [
                'theme' => 'system',
                'compactDensity' => false,
                'reduceMotion' => false,
            ],
            'settings_notifications' => [
                ['title' => 'Application submitted', 'desc' => 'Notify when a new application arrives.', 'enabled' => true],
                ['title' => 'Interview scheduled', 'desc' => 'Notify when an interview is booked.', 'enabled' => true],
                ['title' => 'Offer accepted / rejected', 'desc' => 'Notify on offer decisions.', 'enabled' => true],
                ['title' => 'Weekly digest', 'desc' => 'Recruitment summary every Monday.', 'enabled' => true],
                ['title' => 'System alerts', 'desc' => 'Storage, billing, and security alerts.', 'enabled' => true],
            ],
            'website_hero' => [
                'headline' => 'Build the future with Algo Union',
                'subhead' => 'Pakistan\'s most rigorous internship pipeline — for engineers, designers, and builders.',
                'cta' => 'Apply now',
                'ctaLink' => '/apply',
                'showStats' => true,
            ],
            'website_sections' => [
                ['name' => 'About', 'lastEdited' => '2 days ago', 'enabled' => true],
                ['name' => 'Programs', 'lastEdited' => '2 days ago', 'enabled' => true],
                ['name' => 'Testimonials', 'lastEdited' => '2 days ago', 'enabled' => true],
                ['name' => 'FAQ', 'lastEdited' => '2 days ago', 'enabled' => true],
                ['name' => 'Footer', 'lastEdited' => '2 days ago', 'enabled' => true],
            ],
            'website_seo' => [
                'metaTitle' => 'Algo Union — Pakistan\'s premier internship pipeline',
                'metaDescription' => 'Join Algo Union to work with elite engineers, designers, and product builders.',
                'ogImageUrl' => '',
            ],
            'website_media' => [],
        ];

        foreach ($settings as $key => $val) {
            DB::table('settings')->insert([
                'key' => $key,
                'value' => json_encode($val),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
