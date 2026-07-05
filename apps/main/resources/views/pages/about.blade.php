@extends('layouts.app')

@section('content')
  <!-- HERO SECTION -->
  <section class="relative overflow-hidden px-6 pt-20 pb-8">
    <x-blobs />
    <div class="relative mx-auto max-w-4xl text-center animate-reveal">
      <span class="text-xs font-bold uppercase tracking-widest text-brand">
        Our Story
      </span>
      <h1 class="mt-4 text-5xl font-black tracking-tight md:text-6xl">
        Building the <span class="gradient-text">engineering</span> talent the world needs
      </h1>
      <p class="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
        Algo Union was founded on a simple belief: world-class engineers are
        made by shipping real products alongside senior mentors — not by
        watching lectures.
      </p>
    </div>
  </section>

  <!-- PRINCIPLES SECTION -->
  <section class="relative px-6 py-20">
    <div class="mx-auto max-w-7xl">
      <div class="mb-12 max-w-2xl">
        <span class="text-xs font-bold uppercase tracking-widest text-brand">Principles</span>
        <h2 class="mt-3 text-3xl font-black tracking-tight md:text-5xl">
          Mission, vision, and values
        </h2>
        <p class="mt-4 text-lg text-muted-foreground">
          What drives every cohort and every commit.
        </p>
      </div>

      <div class="grid gap-6 md:grid-cols-3">
        @php
          $principles = [
              [
                  'icon' => 'target',
                  'title' => 'Mission',
                  'desc' => "Train 10,000 elite engineers over the next decade by pairing them with the world's best mentors."
              ],
              [
                  'icon' => 'eye',
                  'title' => 'Vision',
                  'desc' => 'A world where any curious student can access world-class engineering apprenticeship — regardless of background.'
              ],
              [
                  'icon' => 'heart',
                  'title' => 'Values',
                  'desc' => 'Craft. Curiosity. Kindness. Ship-first mindset. Radical mentorship. Zero ego.'
              ]
          ];
        @endphp
        @foreach($principles as $v)
          <div class="rounded-3xl glass p-8">
            <div class="grid h-12 w-12 place-items-center rounded-2xl gradient-bg text-white shadow-glow">
              <x-icon name="{{ $v['icon'] }}" class="h-6 w-6" />
            </div>
            <h3 class="mt-6 text-xl font-bold">{{ $v['title'] }}</h3>
            <p class="mt-2 text-sm text-muted-foreground">{{ $v['desc'] }}</p>
          </div>
        @endforeach
      </div>
    </div>
  </section>

  <!-- TEAM SECTION -->
  <section class="relative px-6 py-20">
    <div class="mx-auto max-w-7xl">
      <div class="mb-12 max-w-2xl">
        <span class="text-xs font-bold uppercase tracking-widest text-brand">Team</span>
        <h2 class="mt-3 text-3xl font-black tracking-tight md:text-5xl">
          Engineers who love teaching
        </h2>
        <p class="mt-4 text-lg text-muted-foreground">
          A cross-functional team of engineers, designers, and educators.
        </p>
      </div>

      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        @php
          $team = [
              ['name' => 'Hamza Raza', 'role' => 'Founder & CEO', 'bio' => 'ex-Google, ex-Stripe'],
              ['name' => 'Zoya Iqbal', 'role' => 'Head of Curriculum', 'bio' => 'ex-Vercel, ex-Linear'],
              ['name' => 'Bilal Nasir', 'role' => 'VP Engineering', 'bio' => 'ex-Cloudflare'],
              ['name' => 'Mahnoor Ali', 'role' => 'Head of Design', 'bio' => 'ex-Figma, ex-Airbnb']
          ];
        @endphp
        @foreach($team as $m)
          <div class="rounded-3xl glass p-6 text-center transition-transform hover:-translate-y-1">
            <div class="mx-auto h-20 w-20 rounded-full gradient-bg shadow-glow"></div>
            <h3 class="mt-5 font-bold">{{ $m['name'] }}</h3>
            <p class="text-sm text-brand">{{ $m['role'] }}</p>
            <p class="mt-1 text-xs text-muted-foreground">{{ $m['bio'] }}</p>
          </div>
        @endforeach
      </div>
    </div>
  </section>

  <!-- TIMELINE SECTION -->
  <section class="relative px-6 py-20">
    <div class="mx-auto max-w-7xl">
      <div class="mb-12 max-w-2xl">
        <span class="text-xs font-bold uppercase tracking-widest text-brand">Timeline</span>
        <h2 class="mt-3 text-3xl font-black tracking-tight md:text-5xl">
          Where we've been
        </h2>
        <p class="mt-4 text-lg text-muted-foreground">
          Six years of compounding craft.
        </p>
      </div>

      <div class="relative mx-auto max-w-3xl">
        <div class="absolute left-6 top-0 bottom-0 w-px gradient-bg md:left-1/2"></div>
        <div class="space-y-10">
          @php
            $timeline = [
                [
                    'year' => '2019',
                    'title' => 'Founded',
                    'desc' => 'Started as a small mentorship circle of five engineers.'
                ],
                [
                    'year' => '2021',
                    'title' => 'First cohort',
                    'desc' => 'Launched Cohort 01 with 20 interns across 3 tracks.'
                ],
                [
                    'year' => '2023',
                    'title' => 'Global mentors',
                    'desc' => 'Recruited mentors from Stripe, Vercel, Google, and Linear.'
                ],
                [
                    'year' => '2025',
                    'title' => '1200+ alumni',
                    'desc' => 'Alumni shipping at leading product companies worldwide.'
                ]
            ];
          @endphp
          @foreach($timeline as $index => $t)
            @php
              $isEven = ($index % 2 === 0);
            @endphp
            <div class="relative flex items-start gap-6 md:justify-normal {{ !$isEven ? 'md:flex-row-reverse md:text-right' : '' }} md:gap-0">
              <div class="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-2xl gradient-bg text-sm font-bold text-white shadow-glow md:absolute md:left-1/2 md:-translate-x-1/2">
                {{ substr($t['year'], 2) }}
              </div>
              <div class="rounded-2xl glass p-6 md:w-[45%] {{ !$isEven ? 'md:mr-auto' : 'md:ml-auto' }}">
                <div class="text-xs font-bold uppercase tracking-widest text-brand">
                  {{ $t['year'] }}
                </div>
                <h3 class="mt-2 font-bold">{{ $t['title'] }}</h3>
                <p class="mt-1 text-sm text-muted-foreground">{{ $t['desc'] }}</p>
              </div>
            </div>
          @endforeach
        </div>
      </div>
    </div>
  </section>

  <!-- OFFICE SECTION -->
  <section class="relative px-6 py-20">
    <div class="mx-auto max-w-7xl">
      <div class="mb-12 max-w-2xl">
        <span class="text-xs font-bold uppercase tracking-widest text-brand">Office</span>
        <h2 class="mt-3 text-3xl font-black tracking-tight md:text-5xl">
          Where craft happens
        </h2>
        <p class="mt-4 text-lg text-muted-foreground">
          Our studios in Karachi, Lahore, and Islamabad. Async-first, remote-friendly.
        </p>
      </div>

      <div class="grid gap-6 md:grid-cols-3">
        @php
          $offices = [
              [
                  'icon' => 'code-2',
                  'title' => 'Engineering Studios',
                  'desc' => 'Quiet, focused workstations with premium hardware and standing desks.'
              ],
              [
                  'icon' => 'users',
                  'title' => 'Collaboration Rooms',
                  'desc' => 'Whiteboarding, pairing, and design critique spaces.'
              ],
              [
                  'icon' => 'rocket',
                  'title' => 'Demo Theater',
                  'desc' => 'Ship-day showcase space with a full production setup.'
              ]
          ];
        @endphp
        @foreach($offices as $o)
          <div class="rounded-3xl glass p-8">
            <x-icon name="{{ $o['icon'] }}" class="h-8 w-8 text-brand" />
            <h3 class="mt-6 font-bold">{{ $o['title'] }}</h3>
            <p class="mt-2 text-sm text-muted-foreground">{{ $o['desc'] }}</p>
          </div>
        @endforeach
      </div>
    </div>
  </section>
@endsection
