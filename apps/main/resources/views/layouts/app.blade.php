<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{{ $title ?? 'Algo Union' }}</title>
    <meta name="description" content="{{ $description ?? 'Join the Algo Union Internship Program. Hands-on training in web, mobile, AI, and cloud engineering with elite mentors and real-world projects.' }}" />
    <meta name="author" content="Algo Union" />

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website" />
    <meta property="og:title" content="{{ $title ?? 'Algo Union — Internship Program' }}" />
    <meta property="og:description" content="{{ $description ?? 'Launch your engineering career with the Algo Union Internship Program.' }}" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@AlgoUnion" />

    <!-- Favicon -->
    <link rel="icon" href="/logo.png" type="image/x-icon" />

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />

    <!-- Theme Toggle Setup -->
    <script>
      if (localStorage.getItem('theme') === 'dark' || !('theme' in localStorage) || window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    </script>

    @vite(['resources/css/app.css', 'resources/js/app.js'])
  </head>
  <body>
    <div id="scroll-progress" role="progressbar" aria-label="Scroll progress"></div>
    <div id="page-transition"></div>
    <button id="scroll-to-top" aria-label="Scroll to top">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
    </button>
    <div aria-hidden="true" class="fixed inset-0 -z-20" style="background: var(--gradient-soft)"></div>
    <div class="relative flex min-h-screen flex-col">
      <x-navbar />
      <main class="flex-1">
        @yield('content')
      </main>
      <x-footer />
    </div>
  </body>
</html>
