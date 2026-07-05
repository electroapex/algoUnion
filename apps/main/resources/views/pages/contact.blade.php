@extends('layouts.app')

@section('content')
  <!-- HERO SECTION -->
  <section class="relative overflow-hidden px-6 pt-20 pb-16">
    <x-blobs />
    <div class="relative mx-auto max-w-4xl text-center animate-reveal">
      <span class="text-xs font-bold uppercase tracking-widest text-brand">
        Contact
      </span>
      <h1 class="mt-4 text-5xl font-black tracking-tight md:text-6xl">
        Let's <span class="gradient-text">talk</span>
      </h1>
      <p class="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
        Questions about the program, partnerships, or press. We reply within
        one business day.
      </p>
    </div>
  </section>

  <!-- CONTENT SECTION -->
  <section class="relative px-6 pb-24">
    <div class="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_1.2fr]">
      <!-- Contact Cards & Info -->
      <div class="space-y-4">
        @php
          $contacts = [
              ['label' => 'Email', 'value' => 'hello@algounion.dev', 'icon' => 'mail'],
              ['label' => 'Phone', 'value' => '+92 300 1234567', 'icon' => 'phone'],
              ['label' => 'Secondary Phone', 'value' => '+92 300 1234567', 'icon' => 'phone'],
              ['label' => 'Office', 'value' => 'Plot 42, I.I. Chundrigar Road, Karachi', 'icon' => 'map-pin']
          ];
        @endphp
        @foreach($contacts as $c)
          <div class="flex items-start gap-4 rounded-2xl glass p-5">
            <div class="grid h-11 w-11 shrink-0 place-items-center rounded-xl gradient-bg text-white shadow-glow">
              <x-icon name="{{ $c['icon'] }}" class="h-5 w-5" />
            </div>
            <div class="min-w-0">
              <div class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {{ $c['label'] }}
              </div>
              <div class="mt-1 font-medium truncate">{{ $c['value'] }}</div>
            </div>
          </div>
        @endforeach

        <div class="rounded-2xl glass p-5">
          <div class="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Follow
          </div>
          <div class="flex gap-3">
            <a
              href="#"
              class="grid h-11 w-11 place-items-center rounded-xl glass transition-transform hover:scale-110"
              aria-label="GitHub"
            >
              <x-icon name="github" class="h-4 w-4" />
            </a>
            <a
              href="#"
              class="grid h-11 w-11 place-items-center rounded-xl glass transition-transform hover:scale-110"
              aria-label="LinkedIn"
            >
              <x-icon name="linkedin" class="h-4 w-4" />
            </a>
            <a
              href="#"
              class="grid h-11 w-11 place-items-center rounded-xl glass transition-transform hover:scale-110"
              aria-label="Twitter"
            >
              <x-icon name="twitter" class="h-4 w-4" />
            </a>
          </div>
        </div>

        <div class="overflow-hidden rounded-2xl glass">
          <iframe
            title="Algo Union Office"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3620.5!2d67.02!3d24.85!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sKarachi!5e0!3m2!1sen!2s!4v1700000000000"
            width="100%"
            height="240"
            style="border: 0;"
            loading="lazy"
          ></iframe>
        </div>
      </div>

      <!-- Contact Form -->
      <form
        id="contact-form"
        class="rounded-3xl glass-strong p-8 shadow-glass"
      >
        @csrf
        <h2 class="text-2xl font-bold">Send us a message</h2>
        <p class="mt-1 text-sm text-muted-foreground">
          We'll get back to you within one business day.
        </p>

        <div class="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Name
            </label>
            <input
              type="text"
              name="name"
              required
              class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
          <div>
            <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Email
            </label>
            <input
              type="email"
              name="email"
              required
              class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
          <div class="sm:col-span-2">
            <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Subject
            </label>
            <input
              type="text"
              name="subject"
              required
              class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
          <div class="sm:col-span-2">
            <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Message
            </label>
            <textarea
              name="message"
              required
              rows="5"
              class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand"
            ></textarea>
          </div>
        </div>

        <button
          type="submit"
          class="mt-6 inline-flex items-center gap-2 rounded-xl gradient-bg px-6 py-3 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-[1.02]"
        >
          <x-icon name="send" class="h-4 w-4" /> Send message
        </button>

        <div id="contact-success" class="hidden mt-4 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400 animate-reveal">
          Message sent — we'll be in touch shortly.
        </div>
      </form>
    </div>
  </section>
@endsection
