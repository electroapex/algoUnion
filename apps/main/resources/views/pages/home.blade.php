@extends('layouts.app')

@section('content')
    @php
        $hero = count($heroBanners) > 0 ? $heroBanners->first() : null;
    @endphp

    <!-- HERO BANNER -->
    <div class="w-full">
        <img src="{{ $hero && $hero->image_url ? $hero->image_url : '/banner.png' }}" alt="" class="w-full h-full object-cover" />
    </div>

    <!-- HERO SECTION -->
    <section class="relative overflow-hidden px-6 pb-24 pt-16 md:pt-24">
        <x-blobs />
        <div class="relative mx-auto max-w-7xl">
            <div class="grid items-center gap-12 lg:grid-cols-2">
                <div class="reveal-fade-left">
          <span
              class="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-foreground/70">
            <span class="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Cohort 08 · Applications Open
          </span>
                    <h1 class="mt-6 text-4xl font-black leading-[1.15] tracking-tight sm:text-5xl md:text-7xl md:leading-[1.05]">
                        {!! $hero ? htmlspecialchars($hero->title) : 'Join the <span class="gradient-text animate-gradient">Algo Union</span> Internship Program' !!}
                    </h1>
                    <p class="mt-6 max-w-xl text-lg text-muted-foreground">
                        {!! nl2br(e($hero ? $hero->subtitle : 'An immersive engineering residency for students and fresh graduates. Learn by shipping real products with senior mentors.')) !!}
                    </p>
                    <div class="mt-8 flex flex-wrap items-center gap-3">
                        @if($hero && $hero->cta_text)
                            <a
                                href="{{ $hero->cta_link }}"
                                class="group inline-flex items-center gap-2 rounded-2xl gradient-bg animate-gradient px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-[1.03]"
                            >
                                {{ $hero->cta_text }}
                                <x-icon name="arrow-right" class="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </a>
                        @else
                            <a
                                href="/apply"
                                class="group inline-flex items-center gap-2 rounded-2xl gradient-bg animate-gradient px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-[1.03] btn-ripple"
                            >
                                Apply Now
                                <x-icon name="arrow-right" class="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </a>
                            <a
                                href="/programs"
                                class="inline-flex items-center gap-2 rounded-2xl glass px-6 py-3.5 text-sm font-semibold transition-transform hover:scale-[1.03] btn-ripple"
                            >
                                Explore Programs
                            </a>
                        @endif
                    </div>
                    <div class="mt-10 flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-muted-foreground">
                        <div class="flex -space-x-2">
                            @for ($i = 0; $i < 4; $i++)
                                <div
                                    class="h-9 w-9 rounded-full border-2 border-background gradient-bg"
                                    style="opacity: {{ 0.6 + $i * 0.1 }}"
                                ></div>
                            @endfor
                        </div>
                        <p>
                            Joined by
                            <span class="font-semibold text-foreground">1,200+ engineers</span>
                            from 40+ universities
                        </p>
                    </div>
                </div>

                <!-- Animated Code Card -->
                <div class="relative reveal-fade-right" data-delay="0.1">
                    <div class="relative rounded-3xl glass-strong p-6 shadow-glass">
                        <div class="flex items-center gap-2">
                            <span class="h-3 w-3 rounded-full bg-red-400"></span>
                            <span class="h-3 w-3 rounded-full bg-yellow-400"></span>
                            <span class="h-3 w-3 rounded-full bg-green-400"></span>
                            <span class="ml-2 text-xs text-muted-foreground">
                algo-union / cohort.ts
              </span>
                        </div>
                        <pre
                            class="mt-5 overflow-x-auto rounded-xl bg-foreground/5 p-5 text-xs leading-relaxed font-mono">import { Engineer } from "@algo-union/core";

const you = new Engineer({
  passion: "unbounded",
  goal: "world-class"
});

await you
  .learn("systems")
  .build("real-products")
  .ship("with-mentors")
  .become("elite");</pre>
                        <div class="mt-5 grid grid-cols-2 gap-3">
                            <div class="rounded-xl glass p-4">
                                <div class="text-xs text-muted-foreground">Live cohort</div>
                                <div class="mt-1 text-2xl font-bold gradient-text">240</div>
                            </div>
                            <div class="rounded-xl glass p-4">
                                <div class="text-xs text-muted-foreground">Active mentors</div>
                                <div class="mt-1 text-2xl font-bold gradient-text">32</div>
                            </div>
                        </div>
                    </div>
                    <div
                        class="absolute -bottom-6 -right-6 h-24 w-24 rounded-2xl gradient-bg shadow-glow animate-float"></div>
                    <div
                        class="absolute -top-6 -left-6 grid h-16 w-16 place-items-center rounded-2xl glass-strong animate-float"
                        style="animation-delay: -2s">
                        <x-icon name="code2" class="h-7 w-7 text-brand" />
                    </div>
                </div>
            </div>

            <!-- Stats -->
            @php
                $stats = [
                    ['label' => 'Interns Selected', 'value' => '1,200+', 'icon' => 'users'],
                    ['label' => 'Projects Delivered', 'value' => '340+', 'icon' => 'rocket'],
                    ['label' => 'Expert Mentors', 'value' => '80+', 'icon' => 'graduation-cap'],
                    ['label' => 'Technologies', 'value' => '45+', 'icon' => 'layers'],
                ];
            @endphp
            <div class="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                @foreach($stats as $index => $s)
                    <div
                        class="rounded-2xl glass p-6 card-hover reveal-zoom-in"
                        data-delay="{{ 0.1 * $index }}"
                    >
                        <x-icon name="{{ $s['icon'] }}" class="h-6 w-6 text-brand" />
                        <div class="mt-4 text-3xl font-black gradient-text">
                            {{ $s['value'] }}
                        </div>
                        <div class="mt-1 text-sm text-muted-foreground">
                            {{ $s['label'] }}
                        </div>
                    </div>
                @endforeach
            </div>
        </div>
    </section>

    <!-- ABOUT SECTION -->
    <section id="about" class="relative px-6 py-20">
        <div class="mx-auto max-w-7xl">
            <div class="mb-12 max-w-2xl">
                <span class="text-xs font-bold uppercase tracking-widest text-brand">About</span>
                <h2 class="mt-3 text-3xl font-black tracking-tight md:text-5xl">
                    {{ $pageCopy['home_about_heading'] ?? 'Software house training the next wave' }}
                </h2>
                <p class="mt-4 text-lg text-muted-foreground">
                    {!! nl2br(e($pageCopy['home_about_desc'] ?? 'Algo Union is a product engineering studio where students become world-class engineers by shipping alongside senior practitioners.')) !!}
                </p>
            </div>

            <div class="grid gap-6 md:grid-cols-3">
                @php
                    $aboutItems = [
                        [
                            'icon' => 'rocket',
                            'title' => 'Ship-first culture',
                            'desc' => 'We measure learning in commits merged and features shipped, not lectures attended.'
                        ],
                        [
                            'icon' => 'users',
                            'title' => 'Small squads',
                            'desc' => 'Squads of 4-6 interns paired with a senior mentor, mimicking real product teams.'
                        ],
                        [
                            'icon' => 'sparkles',
                            'title' => 'Craft obsession',
                            'desc' => 'Code review, testing, and design reviews are non-negotiable. We ship at a premium bar.'
                        ]
                    ];
                @endphp
                @foreach($aboutItems as $index => $v)
                    <div class="group rounded-3xl glass p-8 transition-all hover:shadow-glow card-hover reveal-fade-up" data-delay="{{ $index * 0.1 }}">
                        <div class="grid h-12 w-12 place-items-center rounded-2xl gradient-bg text-white shadow-glow">
                            <x-icon name="{{ $v['icon'] }}" class="h-6 w-6" />
                        </div>
                        <h3 class="mt-6 text-lg font-bold">{{ $v['title'] }}</h3>
                        <p class="mt-2 text-sm text-muted-foreground">{{ $v['desc'] }}</p>
                    </div>
                @endforeach
            </div>
        </div>
    </section>

    <!-- BENEFITS SECTION -->
    <section id="why" class="relative px-6 py-20">
        <div class="mx-auto max-w-7xl">
            <div class="mb-12 max-w-2xl">
                <span class="text-xs font-bold uppercase tracking-widest text-brand">Why Algo Union</span>
                <h2 class="mt-3 text-3xl font-black tracking-tight md:text-5xl">
                    {{ $pageCopy['home_why_heading'] ?? 'Everything you need to become elite' }}
                </h2>
                <p class="mt-4 text-lg text-muted-foreground">
                    {!! nl2br(e($pageCopy['home_why_desc'] ?? 'Compensation, mentorship, curriculum, and a network — engineered end-to-end for your career.')) !!}
                </p>
            </div>

            <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 stagger-children">
                @foreach($features as $b)
                    <div class="rounded-2xl glass p-6 card-hover reveal-fade-up" data-delay="{{ min($loop->index * 0.05, 0.3) }}">
                        <div class="grid h-11 w-11 place-items-center rounded-xl bg-brand/10 text-brand">
                            <x-icon name="{{ $b->icon ?? 'star' }}" class="h-5 w-5" />
                        </div>
                        <h3 class="mt-5 font-bold">{{ $b->title }}</h3>
                        <p class="mt-2 text-sm text-muted-foreground">{{ $b->description }}</p>
                    </div>
                @endforeach
            </div>
        </div>
    </section>

    <!-- TECH STACK -->
    <section class="relative px-6 py-20">
        <div class="mx-auto max-w-7xl">
            <div class="mb-12 max-w-2xl">
                <span class="text-xs font-bold uppercase tracking-widest text-brand">Stack</span>
                <h2 class="mt-3 text-3xl font-black tracking-tight md:text-5xl">
                    Modern tools. Serious craft.
                </h2>
                <p class="mt-4 text-lg text-muted-foreground">
                    You'll go deep on a curated stack chosen by senior engineers building at scale.
                </p>
            </div>

            @php
                $techs = [
                    'React JS', 'Vue JS', 'Angular JS', 'Next JS', 'TypeScript', 'JavaScript', 'Node JS', 'Python', 'Go', 'C++', 'C','C#', '.NET', 'ASP.NET', 'Rust', 'PostgreSQL',
                    'GraphQL', 'Docker', 'Kubernetes', 'AWS', 'TensorFlow', 'Figma', 'Tailwind', 'Swift', 'Flutter', 'React Native', 'XML', 'JetPack Compose', 'Java', 'Kotlin'
                ];
            @endphp
            <div class="flex flex-wrap justify-center gap-3 stagger-children">
                @foreach($techs as $t)
                    <span
                        class="rounded-full glass px-5 py-2.5 text-sm font-medium transition-transform hover:scale-105 hover:shadow-glow reveal-scale-up">
            {{ $t }}
          </span>
                @endforeach
            </div>
        </div>
    </section>

    <!-- PROCESS SECTION -->
    <section class="relative px-6 py-20">
        <div class="mx-auto max-w-7xl">
            <div class="mb-12 max-w-2xl">
                <span class="text-xs font-bold uppercase tracking-widest text-brand">Learning process</span>
                <h2 class="mt-3 text-3xl font-black tracking-tight md:text-5xl">
                    A curriculum designed to compound
                </h2>
                <p class="mt-4 text-lg text-muted-foreground">
                    Four phases across three to six months. Zero fluff, all outcomes.
                </p>
            </div>

            <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                @php
                    $process = [
                        [
                            'step' => '01',
                            'title' => 'Foundations',
                            'desc' => 'Two-week bootcamp: engineering fundamentals, git workflows, and code review culture.'
                        ],
                        [
                            'step' => '02',
                            'title' => 'Specialization',
                            'desc' => 'Deep dive into your chosen track with structured curriculum and mentor pairings.'
                        ],
                        [
                            'step' => '03',
                            'title' => 'Squad Projects',
                            'desc' => 'Ship real features in small cross-functional squads mirroring modern product teams.'
                        ],
                        [
                            'step' => '04',
                            'title' => 'Showcase',
                            'desc' => 'Present at Demo Day to hiring partners and the Algo Union community.'
                        ]
                    ];
                @endphp
                @foreach($process as $index => $p)
                    <div class="relative rounded-3xl glass p-6 reveal-fade-up card-hover" data-delay="{{ $index * 0.08 }}">
                        <div class="text-6xl font-black gradient-text opacity-40">
                            {{ $p['step'] }}
                        </div>
                        <h3 class="mt-2 text-lg font-bold">{{ $p['title'] }}</h3>
                        <p class="mt-2 text-sm text-muted-foreground">{{ $p['desc'] }}</p>
                        @if ($index < count($process) - 1)
                            <div class="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 lg:block">
                                <x-icon name="arrow-right" class="h-5 w-5 text-brand/40" />
                            </div>
                        @endif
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
                    {{ $pageCopy['home_team_heading'] ?? 'Meet the mentors' }}
                </h2>
                <p class="mt-4 text-lg text-muted-foreground">
                    {!! nl2br(e($pageCopy['home_team_desc'] ?? 'Senior engineers who have built and scaled systems for millions of users.')) !!}
                </p>
            </div>
            
            <div class="grid gap-6 sm:grid-cols-2 md:grid-cols-4 stagger-children">
                @foreach($teamMembers as $m)
                    <div class="rounded-3xl glass p-6 text-center card-hover reveal-fade-up">
                        @if($m->image_url)
                            <img src="{{ $m->image_url }}" alt="{{ $m->name }}" class="h-24 w-24 mx-auto rounded-full object-cover mb-4">
                        @else
                            <div class="h-24 w-24 mx-auto rounded-full gradient-bg mb-4"></div>
                        @endif
                        <h3 class="text-lg font-bold">{{ $m->name }}</h3>
                        <div class="text-sm text-brand font-medium">{{ $m->role }}</div>
                        <p class="mt-3 text-sm text-muted-foreground line-clamp-3">
                            {!! nl2br(e($m->bio)) !!}
                        </p>
                    </div>
                @endforeach
            </div>
        </div>
    </section>

    <!-- TESTIMONIALS -->
    <section class="relative px-6 py-20">
        <div class="mx-auto max-w-7xl">
            <div class="mb-12 max-w-2xl">
                <span class="text-xs font-bold uppercase tracking-widest text-brand">Alumni</span>
                <h2 class="mt-3 text-3xl font-black tracking-tight md:text-5xl">
                    {{ $pageCopy['home_alumni_heading'] ?? 'From apprentice to elite' }}
                </h2>
                <p class="mt-4 text-lg text-muted-foreground">
                    {!! nl2br(e($pageCopy['home_alumni_desc'] ?? 'Alumni now shipping at some of the best product companies in the world.')) !!}
                </p>
            </div>

            <div class="grid gap-6 md:grid-cols-3 stagger-children">
                @foreach($testimonials as $t)
                    <div class="rounded-3xl glass p-8 reveal-zoom-in card-hover">
                        <x-icon name="quote" class="h-6 w-6 text-brand" />
                        <p class="mt-4 text-sm leading-relaxed text-foreground/80">
                            "{{ $t->quote }}"
                        </p>
                        <div class="mt-6 flex items-center gap-3">
                            @if($t->image_url)
                                <img src="{{ $t->image_url }}" alt="{{ $t->name }}" class="h-10 w-10 rounded-full object-cover">
                            @else
                                <div class="h-10 w-10 rounded-full gradient-bg"></div>
                            @endif
                            <div>
                                <div class="text-sm font-semibold">{{ $t->name }}</div>
                                <div class="text-xs text-muted-foreground">{{ $t->role }}</div>
                            </div>
                        </div>
                        <div class="mt-4 flex gap-0.5">
                            @for($star = 0; $star < 5; $star++)
                                <x-icon name="star" class="h-3.5 w-3.5 fill-brand text-brand" />
                            @endfor
                        </div>
                    </div>
                @endforeach
            </div>
        </div>
    </section>

    <!-- FAQ SECTION -->
    <section class="relative px-6 py-20">
        <div class="mx-auto max-w-7xl">
            <div class="mb-12 max-w-2xl">
                <span class="text-xs font-bold uppercase tracking-widest text-brand">FAQ</span>
                <h2 class="mt-3 text-3xl font-black tracking-tight md:text-5xl">
                    {{ $pageCopy['home_faq_heading'] ?? 'Questions, answered' }}
                </h2>
                <p class="mt-4 text-lg text-muted-foreground">
                    {!! nl2br(e($pageCopy['home_faq_desc'] ?? 'Everything you need to know before applying.')) !!}
                </p>
            </div>

            <div class="mx-auto max-w-3xl space-y-3">
                @foreach($faqs as $f)
                    <div class="rounded-2xl glass overflow-hidden faq-item">
                        <button
                            class="flex w-full items-center justify-between gap-4 p-5 text-left faq-toggle focus:outline-none"
                        >
                            <span class="font-semibold text-foreground">{{ $f->question }}</span>
                            <x-icon name="chevron-down"
                                    class="h-5 w-5 shrink-0 text-brand transition-transform duration-300 faq-chevron" />
                        </button>
                        <div class="hidden px-5 pb-5 text-sm text-muted-foreground animate-reveal faq-answer">
                            {!! nl2br(e($f->answer)) !!}
                        </div>
                    </div>
                @endforeach
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section class="relative px-6 py-24">
    <div class="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] gradient-bg animate-gradient p-6 sm:p-12 shadow-glow md:p-16 reveal-scale-up">
      <div
        class="absolute inset-0 opacity-20"
        style="background-image: radial-gradient(circle at 20% 20%, white 1px, transparent 1px); background-size: 24px 24px;"
      ></div>
      <div class="relative text-center text-white">
        <h2 class="text-3xl font-black leading-tight sm:text-4xl md:text-5xl">
          Ready to become elite?
        </h2>
        <p class="mx-auto mt-4 max-w-xl text-white/80">
          Applications for the next cohort close soon. It takes ten minutes.
        </p>
                            <a
                                href="/apply"
                                class="mt-8 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-sm font-bold text-[#121316] transition-transform hover:scale-[1.03] btn-ripple"
                            >
                                Apply to Algo Union <x-icon name="arrow-right" class="h-4 w-4" />
                            </a>
      </div>
    </div>
  </section>
@endsection
