<footer class="relative mt-24 border-t border-border/60">
  <div class="mx-auto max-w-7xl px-6 py-16">
    <div class="grid gap-12 md:grid-cols-4">
      <div class="md:col-span-2">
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
            class="grid h-10 w-10 place-items-center rounded-xl glass transition-transform hover:scale-110"
            aria-label="GitHub"
          >
            <x-icon name="github" class="h-4 w-4" />
          </a>
          <a
            href="#"
            class="grid h-10 w-10 place-items-center rounded-xl glass transition-transform hover:scale-110"
            aria-label="LinkedIn"
          >
            <x-icon name="linkedin" class="h-4 w-4" />
          </a>
          <a
            href="#"
            class="grid h-10 w-10 place-items-center rounded-xl glass transition-transform hover:scale-110"
            aria-label="Twitter"
          >
            <x-icon name="twitter" class="h-4 w-4" />
          </a>
          <a
            href="#"
            class="grid h-10 w-10 place-items-center rounded-xl glass transition-transform hover:scale-110"
            aria-label="Email"
          >
            <x-icon name="mail" class="h-4 w-4" />
          </a>
        </div>
      </div>
      <div>
        <h4 class="text-sm font-semibold">Program</h4>
        <ul class="mt-4 space-y-2 text-sm text-muted-foreground">
          <li>
            <a href="/programs" class="hover:text-foreground">
              Internships
            </a>
          </li>
          <li>
            <a href="/process" class="hover:text-foreground">
              Process
            </a>
          </li>
          <li>
            <a href="/apply" class="hover:text-foreground">
              Apply
            </a>
          </li>
        </ul>
      </div>
      <div>
        <h4 class="text-sm font-semibold">Company</h4>
        <ul class="mt-4 space-y-2 text-sm text-muted-foreground">
          <li>
            <a href="/about" class="hover:text-foreground">
              About
            </a>
          </li>
          <li>
            <a href="/contact" class="hover:text-foreground">
              Contact
            </a>
          </li>
        </ul>
      </div>
    </div>
    <div class="mt-12 flex flex-col items-start justify-between gap-4 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row">
      <p>© {{ date('Y') }} Algo Union. All rights reserved.</p>
      <p>Built for future engineers.</p>
    </div>
  </div>
</footer>
