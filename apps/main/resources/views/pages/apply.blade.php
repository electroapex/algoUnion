@extends('layouts.app')

@section('content')
  @php
    $steps = [
        ['icon' => 'user', 'title' => 'Personal', 'desc' => 'About you'],
        ['icon' => 'graduation-cap', 'title' => 'Education', 'desc' => 'Academic background'],
        ['icon' => 'code-2', 'title' => 'Skills', 'desc' => 'Tech & soft skills'],
        ['icon' => 'briefcase', 'title' => 'Experience', 'desc' => 'Work & internships'],
        ['icon' => 'rocket', 'title' => 'Projects', 'desc' => 'Show your work'],
        ['icon' => 'upload', 'title' => 'Documents', 'desc' => 'CV & certificates'],
        ['icon' => 'message-circle-question', 'title' => 'Questions', 'desc' => 'Final touches']
    ];
  @endphp

  <!-- SUCCESS CONTAINER -->
  <section id="apply-success-container" class="hidden relative min-h-[70vh] px-6 py-24">
    <x-blobs />
    <div class="relative mx-auto max-w-xl rounded-3xl glass-strong p-6 sm:p-12 text-center shadow-glass reveal-zoom-in">
      <div class="mx-auto grid h-20 w-20 place-items-center rounded-full gradient-bg shadow-glow">
        <x-icon name="check" class="h-10 w-10 text-white" strokeWidth="3" />
      </div>
      <h1 class="mt-8 text-3xl font-black">Application received!</h1>
      <p class="mt-3 text-muted-foreground">
        Thank you for applying to Algo Union. Our team will review your
        application and get back to you within 3–5 business days.
      </p>
      <button
        id="btn-apply-reset"
        class="mt-8 inline-flex items-center gap-2 rounded-xl glass px-5 py-2.5 text-sm font-semibold focus:outline-none"
      >
        Start another application
      </button>
    </div>
  </section>

  <!-- FORM CONTAINER -->
  <section id="apply-form-container" class="relative px-4 py-12 md:py-16">
    <x-blobs />
    <div class="relative mx-auto max-w-5xl">
      <div class="text-center reveal-fade-up">
        <span class="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand">
          <x-icon name="sparkles" class="h-3 w-3" /> Cohort 08 · Applications Open
        </span>
        <h1 class="mt-5 text-4xl font-black tracking-tight md:text-5xl">
          Apply to <span class="gradient-text">Algo Union</span>
        </h1>
        <p id="step-indicator-text" class="mt-3 text-muted-foreground">
          Step 1 of 7 — Personal
        </p>
      </div>

      <!-- Progress -->
      <div class="mx-auto mt-8 max-w-3xl">
        <div class="h-2 w-full overflow-hidden rounded-full bg-foreground/10">
          <div
            id="apply-progress"
            class="h-full gradient-bg animate-gradient transition-all duration-500"
            style="width: 14.28%;"
          ></div>
        </div>
        <!-- Desktop Steps -->
        <div class="mt-4 hidden md:grid grid-cols-7 gap-2">
          @foreach($steps as $index => $s)
            <button
              type="button"
              data-target-step="{{ $index }}"
              class="apply-step-btn flex flex-col items-center gap-1 rounded-xl p-2 text-center text-[11px] transition-all {{ $index === 0 ? 'glass shadow-glow' : 'opacity-50 hover:opacity-100' }}"
            >
              <div
                class="apply-step-icon-wrapper grid h-8 w-8 place-items-center rounded-lg {{ $index === 0 ? 'gradient-bg text-white' : 'bg-foreground/5' }}"
              >
                <x-icon name="{{ $s['icon'] }}" class="h-4 w-4" />
              </div>
              <span class="font-semibold">{{ $s['title'] }}</span>
            </button>
          @endforeach
        </div>
        <!-- Mobile Steps -->
        <div class="mt-3 flex gap-1 overflow-x-auto md:hidden no-scrollbar px-1" id="mobile-step-dots">
          @foreach($steps as $index => $s)
            <button
              type="button"
              data-target-step="{{ $index }}"
              class="apply-step-dot flex shrink-0 flex-col items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-medium transition-all {{ $index === 0 ? 'text-foreground' : 'text-muted-foreground/50' }}"
            >
              <div class="h-2 w-2 rounded-full transition-all {{ $index === 0 ? 'gradient-bg scale-125' : 'bg-muted-foreground/30' }}"></div>
              <span>{{ $s['title'] }}</span>
            </button>
          @endforeach
        </div>
      </div>

      <!-- Step Card -->
      <div class="mt-10 rounded-3xl glass-strong p-6 shadow-glass md:p-10 reveal-fade-up" data-delay="0.1">
        <form id="apply-form">
          @csrf
          <!-- STEP 0: Personal -->
          <div class="apply-step-panel" data-step="0">
            <div class="mb-8">
              <h2 class="text-2xl font-bold">Personal Information</h2>
              <p class="mt-1 text-sm text-muted-foreground">Tell us about yourself.</p>
            </div>
            <div class="grid gap-4 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">First Name</label>
                <input type="text" name="first_name" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Full Name</label>
                <input type="text" name="full_name" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</label>
                <input type="email" name="email" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Phone Number</label>
                <input type="tel" name="phone" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Date of Birth</label>
                <input type="date" name="dob" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Gender</label>
                <select name="gender" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand">
                  <option value="">Select...</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Non-binary</option>
                  <option>Prefer not to say</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">CNIC / National ID (optional)</label>
                <input type="text" name="cnic" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">City</label>
                <input type="text" name="city" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Country</label>
                <input type="text" name="country" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Address</label>
                <input type="text" name="address" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
            </div>
            <div class="mt-6">
              <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Upload Profile Picture</label>
              <label class="group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border p-8 text-center transition-all hover:border-brand hover:bg-brand/5 drag-drop-zone">
                <div class="grid h-12 w-12 place-items-center rounded-2xl gradient-bg text-white shadow-glow transition-transform group-hover:scale-110 drag-drop-icon-container">
                  <x-icon name="file-up" class="h-5 w-5 drag-drop-icon" />
                </div>
                <div class="text-sm font-semibold drag-drop-label">Profile Picture</div>
                <div class="text-xs text-muted-foreground drag-drop-subtext">Drag & drop, or click to browse</div>
                <input type="file" name="profile_picture" accept="image/*" class="hidden drag-drop-input" />
              </label>
            </div>
          </div>

          <!-- STEP 1: Education -->
          <div class="apply-step-panel hidden" data-step="1">
            <div class="mb-6">
              <h2 class="text-2xl font-bold">Education</h2>
              <p class="mt-1 text-sm text-muted-foreground">Add your educational qualifications. This section is optional.</p>
            </div>
            <div class="mb-8">
              <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Add Education History</label>
              <div class="relative inline-block w-full sm:w-80">
                <select id="select-add-education" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand cursor-pointer">
                  <option value="">Select type to add...</option>
                  <option value="school">Add School (Matric / O-Levels)</option>
                  <option value="college">Add College (FSc / A-Levels)</option>
                  <option value="university">Add University (Bachelors / Masters)</option>
                  <option value="diploma">Add Diploma</option>
                </select>
              </div>
              <span id="education-error-msg" class="text-xs text-red-500 hidden mt-2 block"></span>
            </div>
            <div id="education-sections-container" class="space-y-6">
              <!-- Dynamic education cards will be appended here -->
            </div>
          </div>

          <!-- STEP 2: Skills -->
          <div class="apply-step-panel hidden" data-step="2">
            <div class="mb-8">
              <h2 class="text-2xl font-bold">Skills</h2>
              <p class="mt-1 text-sm text-muted-foreground">Show us what you know.</p>
            </div>
            <div class="space-y-4">
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Technical Skills</label>
                <textarea name="technical_skills" rows="2" placeholder="e.g. Systems design, algorithms, distributed systems..." class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"></textarea>
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Programming Languages</label>
                <textarea name="languages" rows="2" placeholder="e.g. TypeScript, Python, Go, Rust..." class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"></textarea>
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Frameworks</label>
                <textarea name="frameworks" rows="2" placeholder="e.g. React, Next.js, Django, Rails..." class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"></textarea>
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Databases</label>
                <textarea name="databases" rows="2" placeholder="e.g. PostgreSQL, MongoDB, Redis..." class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"></textarea>
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tools</label>
                <textarea name="tools" rows="2" placeholder="e.g. Docker, Git, Figma, VS Code..." class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"></textarea>
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Soft Skills</label>
                <textarea name="soft_skills" rows="2" placeholder="e.g. Communication, teamwork, ownership..." class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"></textarea>
              </div>
            </div>
          </div>

          <!-- STEP 3: Experience -->
          <div class="apply-step-panel hidden" data-step="3">
            <div class="mb-8">
              <h2 class="text-2xl font-bold">Experience</h2>
              <p class="mt-1 text-sm text-muted-foreground">Previous work and internships.</p>
            </div>
            <div class="grid gap-4 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Previous Internship</label>
                <input type="text" name="prev_internship" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Freelancing</label>
                <input type="text" name="freelancing" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Work Experience</label>
                <input type="text" name="work_experience" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Years of Experience</label>
                <input type="number" name="years_experience" min="0" step="0.1" placeholder="e.g. 1.5" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
              </div>
            </div>
          </div>

          <!-- STEP 4: Projects -->
          <div class="apply-step-panel hidden" data-step="4">
            <div class="mb-8">
              <h2 class="text-2xl font-bold">Projects</h2>
              <p class="mt-1 text-sm text-muted-foreground">Show us what you've built.</p>
            </div>
            <div class="space-y-4">
              <div class="grid gap-4 md:grid-cols-2">
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">GitHub Profile</label>
                  <input type="text" name="github_profile" placeholder="github.com/username" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Portfolio Website</label>
                  <input type="text" name="portfolio_url" placeholder="https://" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">LinkedIn</label>
                  <input type="text" name="linkedin_profile" placeholder="linkedin.com/in/..." class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Project Links</label>
                  <input type="text" name="project_links" placeholder="Comma-separated URLs" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
                </div>
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Project Description</label>
                <textarea name="project_description" rows="5" placeholder="Tell us about your best project — what you built, why, and what you learned." class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"></textarea>
              </div>
            </div>
          </div>

          <!-- STEP 5: Documents -->
          <div class="apply-step-panel hidden" data-step="5">
            <div class="mb-8">
              <h2 class="text-2xl font-bold">Documents</h2>
              <p class="mt-1 text-sm text-muted-foreground">Upload supporting materials (PDF, DOCX).</p>
            </div>
            <div class="grid gap-4 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">CV</label>
                <label class="group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border p-8 text-center transition-all hover:border-brand hover:bg-brand/5 drag-drop-zone">
                  <div class="grid h-12 w-12 place-items-center rounded-2xl gradient-bg text-white shadow-glow transition-transform group-hover:scale-110 drag-drop-icon-container">
                    <x-icon name="file-up" class="h-5 w-5 drag-drop-icon" />
                  </div>
                  <div class="text-sm font-semibold drag-drop-label">CV</div>
                  <div class="text-xs text-muted-foreground drag-drop-subtext">Drag & drop, or click to browse</div>
                  <input type="file" name="cv" accept=".pdf,.doc,.docx" class="hidden drag-drop-input" />
                </label>
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Resume</label>
                <label class="group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border p-8 text-center transition-all hover:border-brand hover:bg-brand/5 drag-drop-zone">
                  <div class="grid h-12 w-12 place-items-center rounded-2xl gradient-bg text-white shadow-glow transition-transform group-hover:scale-110 drag-drop-icon-container">
                    <x-icon name="file-up" class="h-5 w-5 drag-drop-icon" />
                  </div>
                  <div class="text-sm font-semibold drag-drop-label">Resume</div>
                  <div class="text-xs text-muted-foreground drag-drop-subtext">Drag & drop, or click to browse</div>
                  <input type="file" name="resume" accept=".pdf,.doc,.docx" class="hidden drag-drop-input" />
                </label>
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Cover Letter</label>
                <label class="group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border p-8 text-center transition-all hover:border-brand hover:bg-brand/5 drag-drop-zone">
                  <div class="grid h-12 w-12 place-items-center rounded-2xl gradient-bg text-white shadow-glow transition-transform group-hover:scale-110 drag-drop-icon-container">
                    <x-icon name="file-up" class="h-5 w-5 drag-drop-icon" />
                  </div>
                  <div class="text-sm font-semibold drag-drop-label">Cover Letter</div>
                  <div class="text-xs text-muted-foreground drag-drop-subtext">Drag & drop, or click to browse</div>
                  <input type="file" name="cover_letter" accept=".pdf,.doc,.docx" class="hidden drag-drop-input" />
                </label>
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Certificates</label>
                <label class="group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border p-8 text-center transition-all hover:border-brand hover:bg-brand/5 drag-drop-zone">
                  <div class="grid h-12 w-12 place-items-center rounded-2xl gradient-bg text-white shadow-glow transition-transform group-hover:scale-110 drag-drop-icon-container">
                    <x-icon name="file-up" class="h-5 w-5 drag-drop-icon" />
                  </div>
                  <div class="text-sm font-semibold drag-drop-label">Certificates</div>
                  <div class="text-xs text-muted-foreground drag-drop-subtext">Drag & drop, or click to browse</div>
                  <input type="file" name="certificates" accept=".pdf,.jpg,.png" class="hidden drag-drop-input" />
                </label>
              </div>
            </div>
          </div>

          <!-- STEP 6: Questions -->
          <div class="apply-step-panel hidden" data-step="6">
            <div class="mb-8">
              <h2 class="text-2xl font-bold">Additional Questions</h2>
              <p class="mt-1 text-sm text-muted-foreground">Almost there — final touches.</p>
            </div>
            <div class="space-y-4">
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Why do you want to join Algo Union?</label>
                <textarea name="why_join" rows="4" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"></textarea>
              </div>
              <div>
                <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Career Goals</label>
                <textarea name="career_goals" rows="3" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"></textarea>
              </div>
              <div class="grid gap-4 md:grid-cols-2">
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Available Hours per week</label>
                  <input type="number" name="available_hours" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Preferred Internship Domain</label>
                  <select name="domain" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand">
                    <option value="">Select...</option>
                    <option>Web</option>
                    <option>Frontend</option>
                    <option>Backend</option>
                    <option>Full Stack</option>
                    <option>Mobile</option>
                    <option>UI/UX</option>
                    <option>AI & ML</option>
                    <option>Data Science</option>
                    <option>DevOps</option>
                    <option>QA</option>
                  </select>
                </div>
                <div class="md:col-span-2">
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Available Start Date</label>
                  <input type="date" name="start_date" class="w-full rounded-xl glass px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-brand" />
                </div>
              </div>
            </div>
          </div>
        </form>

        <!-- Form controls -->
        <div class="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-6">
          <button
            type="button"
            id="btn-apply-back"
            disabled
            class="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent disabled:opacity-30 focus:outline-none"
          >
            <x-icon name="arrow-left" class="h-4 w-4" /> Back
          </button>
          <button
            type="button"
            id="btn-apply-continue"
            class="inline-flex items-center gap-2 rounded-xl gradient-bg px-5 py-2.5 sm:px-6 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-[1.03] focus:outline-none"
          >
            Continue <x-icon name="arrow-right" class="h-4 w-4" />
          </button>
          <button
            type="button"
            id="btn-apply-submit"
            class="hidden inline-flex items-center gap-2 rounded-xl gradient-bg animate-gradient px-5 py-2.5 sm:px-6 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-[1.03] focus:outline-none"
          >
            <x-icon name="check" class="h-4 w-4" /> Submit Application
          </button>
        </div>
      </div>
    </div>
  </section>
@endsection
