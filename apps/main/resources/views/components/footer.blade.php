<footer class="relative mt-24 border-t border-border/60">
  <div class="mx-auto max-w-7xl px-6 py-16">
    <div class="grid gap-12 md:grid-cols-4">
      <div class="md:col-span-2 reveal-fade-up">
        <div class="flex items-center gap-2">
          <img
            src="/logo.png"
            class="h-12 w-12 text-white"
            alt="Algo Union Logo"
          />
          <span class="text-lg text-wrap font-bold">
            Algo <br />
            Union
          </span>
        </div>
        <p class="mt-4 max-w-sm text-sm text-muted-foreground">
          A software house training the next generation of engineers through
          immersive, mentor-led internships.
        </p>
        <div class="mt-6 flex gap-3">
          <a
            href="#"
            class="grid h-11 w-11 place-items-center rounded-xl glass transition-transform hover:scale-110 card-hover"
            aria-label="GitHub"
          >
            <x-icon name="github" class="h-5 w-5" />
          </a>
          <a
            href="#"
            class="grid h-11 w-11 place-items-center rounded-xl glass transition-transform hover:scale-110 card-hover"
            aria-label="LinkedIn"
          >
            <x-icon name="linkedin" class="h-5 w-5" />
          </a>
          <a
            href="#"
            class="grid h-11 w-11 place-items-center rounded-xl glass transition-transform hover:scale-110 card-hover"
            aria-label="Twitter"
          >
            <x-icon name="twitter" class="h-5 w-5" />
          </a>
          <a
            href="#"
            class="grid h-11 w-11 place-items-center rounded-xl glass transition-transform hover:scale-110 card-hover"
            aria-label="Email"
          >
            <x-icon name="mail" class="h-5 w-5" />
          </a>
        </div>
      </div>
      <div class="reveal-fade-up" data-delay="0.1">
        <h4 class="text-sm font-semibold">Program</h4>
        <ul class="mt-4 space-y-1 text-sm text-muted-foreground">
          <li>
            <a href="/programs" class="inline-block py-1.5 hover:text-foreground link-underline">
              Internships
            </a>
          </li>
          <li>
            <a href="/process" class="inline-block py-1.5 hover:text-foreground link-underline">
              Process
            </a>
          </li>
          <li>
            <a href="/apply" class="inline-block py-1.5 hover:text-foreground link-underline">
              Apply
            </a>
          </li>
        </ul>
      </div>
      <div class="reveal-fade-up" data-delay="0.2">
        <h4 class="text-sm font-semibold">Company</h4>
        <ul class="mt-4 space-y-1 text-sm text-muted-foreground">
          <li>
            <a href="/about" class="inline-block py-1.5 hover:text-foreground link-underline">
              About
            </a>
          </li>
          <li>
            <a href="/contact" class="inline-block py-1.5 hover:text-foreground link-underline">
              Contact
            </a>
          </li>
        </ul>
      </div>
    </div>
      <div class="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row reveal-fade-up">
      <p>© {{ date('Y') }} Algo Union. All rights reserved.</p>
      <p>Built for future engineers.</p>
    </div>
  </div>
</footer>
