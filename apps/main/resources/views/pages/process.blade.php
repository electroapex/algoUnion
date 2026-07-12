@extends('layouts.app')

@section('content')
  <!-- HERO SECTION -->
  <section class="relative overflow-hidden px-6 pt-20 pb-8">
    <x-blobs />
    <div class="relative mx-auto max-w-4xl text-center reveal-fade-up">
      <span class="text-xs font-bold uppercase tracking-widest text-brand">
        Process
      </span>
      <h1 class="mt-4 text-5xl font-black tracking-tight md:text-6xl">
        Six steps from application to <span class="gradient-text">Day One</span>
      </h1>
      <p class="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
        Transparent, rigorous, and human. Here's exactly what to expect once
        you apply.
      </p>
    </div>
  </section>

  <!-- TIMELINE SECTION -->
  <section class="relative px-6 py-20">
    <div class="mx-auto max-w-7xl">
      <div class="mb-12 max-w-2xl mx-auto md:text-center">
        <span class="text-xs font-bold uppercase tracking-widest text-brand">Timeline</span>
        <h2 class="mt-3 text-3xl font-black tracking-tight md:text-5xl">
          The full journey
        </h2>
        <p class="mt-4 text-lg text-muted-foreground">
          Roughly three weeks end-to-end.
        </p>
      </div>

      <div class="relative mx-auto max-w-4xl">
        <div class="absolute left-6 top-2 bottom-2 w-px gradient-bg"></div>
        <div class="space-y-6">
          @php
            $steps = [
                [
                    'icon' => 'file-text',
                    'title' => 'Submit Application',
                    'desc' => 'Fill the multi-step application form. Takes about 10 minutes.',
                    'duration' => '10 min'
                ],
                [
                    'icon' => 'search',
                    'title' => 'Resume Review',
                    'desc' => 'Our team reviews your background, projects, and motivation.',
                    'duration' => '3–5 days'
                ],
                [
                    'icon' => 'code-2',
                    'title' => 'Technical Assessment',
                    'desc' => 'A take-home coding challenge sized to your target track and experience.',
                    'duration' => '48 hrs'
                ],
                [
                    'icon' => 'message-square',
                    'title' => 'Interview',
                    'desc' => 'A conversational technical interview with a senior engineer.',
                    'duration' => '60 min'
                ],
                [
                    'icon' => 'trophy',
                    'title' => 'Final Selection',
                    'desc' => 'Offers roll out within a week. We only extend as many as we can mentor deeply.',
                    'duration' => '1 week'
                ],
                [
                    'icon' => 'sparkles',
                    'title' => 'Welcome to Algo Union',
                    'desc' => 'Onboarding, mentor pairing, and squad assignment. Bootcamp begins.',
                    'duration' => 'Day 1'
                ]
            ];
          @endphp
          @foreach($steps as $index => $s)
              <div
                class="relative flex gap-6 reveal-fade-left"
                data-delay="{{ $index * 0.08 }}"
              >
              <div class="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-2xl gradient-bg text-white shadow-glow">
                <x-icon name="{{ $s['icon'] }}" class="h-5 w-5" />
              </div>
              <div class="flex-1 rounded-2xl glass p-4 sm:p-6">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-base sm:text-lg font-bold">
                    <span class="mr-2 text-brand">
                      {{ str_pad($index + 1, 2, '0', STR_PAD_LEFT) }}.
                    </span>
                    {{ $s['title'] }}
                  </h3>
                  <span class="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                    {{ $s['duration'] }}
                  </span>
                </div>
                <p class="mt-2 text-sm text-muted-foreground">{{ $s['desc'] }}</p>
              </div>
            </div>
          @endforeach
        </div>
      </div>

      <div class="mt-16 text-center">
        <a
          href="/apply"
          class="inline-flex items-center gap-2 rounded-2xl gradient-bg animate-gradient px-6 py-3.5 sm:px-8 sm:py-4 text-sm font-bold text-white shadow-glow transition-transform hover:scale-[1.03] btn-ripple"
        >
          Start your application <x-icon name="arrow-right" class="h-4 w-4" />
        </a>
      </div>
    </div>
  </section>
@endsection
