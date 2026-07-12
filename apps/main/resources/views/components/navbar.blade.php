@php
  $links = [
      ['to' => '/', 'label' => 'Home'],
      ['to' => '/programs', 'label' => 'Programs'],
      ['to' => '/process', 'label' => 'Process'],
      ['to' => '/about', 'label' => 'About'],
      ['to' => '/contact', 'label' => 'Contact'],
  ];
  $currentPath = '/' . ltrim(request()->path(), '/');
@endphp

<header class="sticky top-0 z-50 w-full px-4 pt-4">
  <nav class="mx-auto flex max-w-7xl items-center justify-between rounded-2xl glass px-5 py-3">
    <a href="/" class="group flex items-center gap-2">
      <img
        src="/logo.png"
        class="h-8 w-8 text-white"
        alt="Algo Union Logo"
      />
      <span class="text-lg font-bold tracking-tight">Algo Union</span>
    </a>

    <div class="hidden items-center gap-1 md:flex">
      @foreach($links as $l)
        @php
          $isActive = ($currentPath === $l['to']);
        @endphp
        <a
          href="{{ $l['to'] }}"
          class="rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-foreground {{ $isActive ? 'font-semibold text-foreground bg-accent' : 'font-medium text-foreground/70' }}"
        >
          {{ $l['label'] }}
        </a>
      @endforeach
    </div>

    <div class="hidden md:flex items-center gap-3">
      <button
        id="theme-toggle-desktop"
        class="rounded-xl p-2 hover:bg-accent focus:outline-none"
        aria-label="Toggle Theme"
      >
        <x-icon name="moon" class="h-5 w-5 block dark:hidden text-foreground/75" />
        <x-icon name="sun" class="h-5 w-5 hidden dark:block text-white" />
      </button>
      <a
        href="/apply"
        class="inline-flex items-center gap-2 rounded-xl gradient-bg animate-gradient px-4 py-2 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-[1.03] btn-ripple"
      >
        Apply Now
      </a>
    </div>

    <button
      id="mobile-menu-toggle"
      class="md:hidden rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-accent"
      aria-label="Menu"
    >
      <x-icon name="menu" class="h-5 w-5 block" id="menu-icon" />
      <x-icon name="x" class="h-5 w-5 hidden" id="close-icon" />
    </button>
  </nav>

  <!-- Mobile Menu -->
  <div id="mobile-menu" class="hidden mx-auto mt-2 max-w-7xl rounded-2xl glass-strong p-4 md:hidden">
    <div class="flex flex-col gap-1">
      @foreach($links as $l)
        @php
          $isActive = ($currentPath === $l['to']);
        @endphp
        <a
          href="{{ $l['to'] }}"
          class="rounded-lg px-3 py-2 text-sm hover:bg-accent {{ $isActive ? 'font-semibold text-foreground bg-accent' : 'font-medium text-foreground/70' }}"
        >
          {{ $l['label'] }}
        </a>
      @endforeach
      <div class="flex items-center justify-between mt-2 pt-2 border-t border-border/40">
        <span class="text-sm font-medium text-foreground/70">Theme</span>
        <button
          id="theme-toggle-mobile"
          class="rounded-xl p-2 hover:bg-accent focus:outline-none"
          aria-label="Toggle Theme"
        >
          <x-icon name="moon" class="h-5 w-5 block dark:hidden text-foreground/75" />
          <x-icon name="sun" class="h-5 w-5 hidden dark:block text-white" />
        </button>
      </div>
      <a
        href="/apply"
        class="mt-2 inline-flex items-center justify-center rounded-xl gradient-bg px-4 py-2 text-sm font-semibold text-white"
      >
        Apply Now
      </a>
    </div>
  </div>
</header>
