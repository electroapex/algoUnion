@extends('layouts.app')

@section('content')
  <!-- HERO SECTION -->
  <section class="relative overflow-hidden px-6 pt-20 pb-8">
    <x-blobs />
    <div class="relative mx-auto max-w-5xl text-center reveal-fade-up">
      <span class="text-xs font-bold uppercase tracking-widest text-brand">
        Programs
      </span>
      <h1 class="mt-4 text-4xl font-black leading-tight tracking-tight sm:text-5xl md:text-6xl">
        Ten paths to becoming an <span class="gradient-text">elite engineer</span>
      </h1>
      <p class="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
        Specialized tracks led by senior mentors. Pick your specialization
        or explore full-stack breadth.
      </p>
    </div>
  </section>

  <!-- TRACKS SECTION -->
  <section class="relative px-6 py-20">
    <div class="mx-auto max-w-7xl">
      <div class="mb-12 max-w-2xl">
        <span class="text-xs font-bold uppercase tracking-widest text-brand">Tracks</span>
        <h2 class="mt-3 text-3xl font-black tracking-tight md:text-5xl">
          Choose your specialization
        </h2>
        <p class="mt-4 text-lg text-muted-foreground">
          Every track combines structured curriculum, mentor pairing, and shipping real production work.
        </p>
      </div>

      <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        @php
          $programs = [
              [
                  'icon' => 'globe',
                  'title' => 'Web Development',
                  'desc' => 'Full lifecycle web engineering with modern frameworks and best practices.',
                  'duration' => '4 months',
                  'skills' => ['HTML/CSS', 'JavaScript', 'React', 'Git']
              ],
              [
                  'icon' => 'layout',
                  'title' => 'Frontend Development',
                  'desc' => 'Craft blazing-fast, accessible interfaces with elite design sensibility.',
                  'duration' => '4 months',
                  'skills' => ['React', 'TypeScript', 'Tailwind', 'Testing']
              ],
              [
                  'icon' => 'server',
                  'title' => 'Backend Development',
                  'desc' => 'Design scalable APIs, databases, and services powering real products.',
                  'duration' => '5 months',
                  'skills' => ['Node.js', 'Go', 'PostgreSQL', 'Redis']
              ],
              [
                  'icon' => 'layers',
                  'title' => 'Full Stack Development',
                  'desc' => 'End-to-end product engineering from database to pixel-perfect UI.',
                  'duration' => '6 months',
                  'skills' => ['Next.js', 'PostgreSQL', 'APIs', 'DevOps']
              ],
              [
                  'icon' => 'smartphone',
                  'title' => 'Mobile Development',
                  'desc' => 'Ship native-quality mobile apps with modern cross-platform toolchains.',
                  'duration' => '5 months',
                  'skills' => ['React Native', 'Swift', 'Kotlin']
              ],
              [
                  'icon' => 'palette',
                  'title' => 'UI/UX Design',
                  'desc' => 'Design systems, product thinking, and beautiful interfaces that ship.',
                  'duration' => '4 months',
                  'skills' => ['Figma', 'Design Systems', 'Prototyping']
              ],
              [
                  'icon' => 'brain-circuit',
                  'title' => 'AI & Machine Learning',
                  'desc' => 'From foundational models to production AI systems and RAG pipelines.',
                  'duration' => '6 months',
                  'skills' => ['Python', 'PyTorch', 'LLMs', 'Vector DBs']
              ],
              [
                  'icon' => 'line-chart',
                  'title' => 'Data Science',
                  'desc' => 'Turn data into decisions with modern analytics and modeling stacks.',
                  'duration' => '5 months',
                  'skills' => ['Python', 'SQL', 'Pandas', 'Statistics']
              ],
              [
                  'icon' => 'git-branch',
                  'title' => 'DevOps',
                  'desc' => 'Ship reliably at scale with modern infra, observability, and CI/CD.',
                  'duration' => '5 months',
                  'skills' => ['Docker', 'K8s', 'AWS', 'Terraform']
              ],
              [
                  'icon' => 'bug',
                  'title' => 'QA Testing',
                  'desc' => 'Test automation, quality engineering, and shipping bug-free software.',
                  'duration' => '4 months',
                  'skills' => ['Cypress', 'Playwright', 'Jest', 'CI']
              ]
          ];
        @endphp
        @foreach($programs as $p)
          <article class="group flex flex-col rounded-3xl glass p-7 card-hover reveal-fade-up" data-delay="{{ min($loop->index * 0.05, 0.3) }}">
            <div class="flex items-center gap-4">
              <div class="grid h-12 w-12 place-items-center rounded-2xl gradient-bg text-white shadow-glow">
                <x-icon name="{{ $p['icon'] }}" class="h-6 w-6" />
              </div>
              <div class="flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                <x-icon name="clock" class="h-3 w-3" /> {{ $p['duration'] }}
              </div>
            </div>
            <h3 class="mt-5 text-xl font-bold">{{ $p['title'] }}</h3>
            <p class="mt-2 text-sm text-muted-foreground">{{ $p['desc'] }}</p>
            <div class="mt-5 flex flex-wrap gap-1.5">
              @foreach($p['skills'] as $s)
                <span class="rounded-full bg-foreground/5 px-2.5 py-1 text-xs font-medium">
                  {{ $s }}
                </span>
              @endforeach
            </div>
            <a
              href="/apply"
              class="mt-7 inline-flex items-center justify-center gap-2 rounded-xl gradient-bg px-4 py-2.5 text-sm font-semibold text-white transition-transform group-hover:scale-[1.02]"
            >
              Apply <x-icon name="arrow-right" class="h-4 w-4" />
            </a>
          </article>
        @endforeach
      </div>
    </div>
  </section>
@endsection
