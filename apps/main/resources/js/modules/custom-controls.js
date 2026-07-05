// Custom Select Dropdown & Calendar Picker Controller

export function initCustomControls() {
    // --- 1. Custom Select Dropdowns ---
    const nativeSelects = document.querySelectorAll('select:not(.month-select):not(.year-select)');

    nativeSelects.forEach(select => {
        // If already initialized, skip
        if (select.parentElement.classList.contains('custom-select-container')) return;

        // Hide native select
        select.style.display = 'none';

        // Create custom select structure
        const container = document.createElement('div');
        container.className = 'custom-select-container relative w-full';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'custom-select-trigger w-full rounded-xl glass px-4 py-3 text-sm text-left outline-none focus:ring-2 focus:ring-brand flex items-center justify-between cursor-pointer';
        
        const selectedValueSpan = document.createElement('span');
        selectedValueSpan.className = 'custom-select-value truncate';
        
        // Use placeholder or selected text
        const activeOption = select.options[select.selectedIndex];
        selectedValueSpan.textContent = activeOption ? activeOption.textContent : 'Select...';
        if (!select.value) {
            selectedValueSpan.classList.add('text-muted-foreground');
        }

        const arrowSvg = `
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4 text-muted-foreground transition-transform duration-200 custom-select-arrow">
                <polyline points="6 9 12 15 18 9"/>
            </svg>
        `;

        trigger.appendChild(selectedValueSpan);
        trigger.insertAdjacentHTML('beforeend', arrowSvg);

        const optionsMenu = document.createElement('div');
        optionsMenu.className = 'custom-select-options hidden absolute z-50 left-0 right-0 mt-2 rounded-2xl glass-strong p-2 border border-border/40 shadow-glass animate-reveal max-h-60 overflow-y-auto';

        // Generate options list
        Array.from(select.options).forEach((opt, idx) => {
            const optBtn = document.createElement('button');
            optBtn.type = 'button';
            optBtn.className = 'w-full text-left px-3 py-2 rounded-xl text-sm transition-colors hover:bg-brand/10 hover:text-brand focus:outline-none';
            optBtn.textContent = opt.textContent;
            optBtn.setAttribute('data-value', opt.value);

            if (opt.value === select.value) {
                optBtn.classList.add('bg-brand/10', 'text-brand', 'font-semibold');
            }

            optBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                
                // Update native select
                select.value = opt.value;
                select.dispatchEvent(new Event('change', { bubbles: true }));

                // Update trigger label
                selectedValueSpan.textContent = opt.textContent;
                if (opt.value) {
                    selectedValueSpan.classList.remove('text-muted-foreground');
                } else {
                    selectedValueSpan.classList.add('text-muted-foreground');
                }

                // Update active options style
                optionsMenu.querySelectorAll('button').forEach(b => {
                    b.classList.remove('bg-brand/10', 'text-brand', 'font-semibold');
                });
                optBtn.classList.add('bg-brand/10', 'text-brand', 'font-semibold');

                // Close menu
                closeAllDropdowns();
            });

            optionsMenu.appendChild(optBtn);
        });

        // Insert into DOM
        select.parentNode.insertBefore(container, select);
        container.appendChild(select); // move native select inside
        container.appendChild(trigger);
        container.appendChild(optionsMenu);

        // Click to toggle
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !optionsMenu.classList.contains('hidden');
            closeAllDropdowns();

            if (!isOpen) {
                optionsMenu.classList.remove('hidden');
                trigger.querySelector('.custom-select-arrow').classList.add('rotate-180');
            }
        });
    });

    // Helper to close all custom select dropdowns
    function closeAllDropdowns() {
        document.querySelectorAll('.custom-select-options').forEach(menu => menu.classList.add('hidden'));
        document.querySelectorAll('.custom-select-arrow').forEach(arrow => arrow.classList.remove('rotate-180'));
        document.querySelectorAll('.custom-datepicker-calendar').forEach(cal => cal.classList.add('hidden'));
        document.querySelectorAll('.month-options').forEach(m => m.classList.add('hidden'));
        document.querySelectorAll('.year-options').forEach(y => y.classList.add('hidden'));
    }

    // Close on click outside
    document.addEventListener('click', () => {
        closeAllDropdowns();
    });


    // --- 2. Custom Datepicker Calendar ---
    const dateInputs = document.querySelectorAll('input[type="date"]');

    dateInputs.forEach(input => {
        // If already initialized, skip
        if (input.parentElement.classList.contains('custom-datepicker-container')) return;

        // Hide native date input
        input.style.display = 'none';

        // Create calendar container
        const container = document.createElement('div');
        container.className = 'custom-datepicker-container relative w-full';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'custom-datepicker-trigger w-full rounded-xl glass px-4 py-3 text-sm text-left outline-none focus:ring-2 focus:ring-brand flex items-center justify-between cursor-pointer';

        const valSpan = document.createElement('span');
        valSpan.className = 'custom-datepicker-value truncate text-muted-foreground';
        valSpan.textContent = input.value ? formatDateDisplay(input.value) : 'Select Date of Birth...';
        if (input.value) {
            valSpan.classList.remove('text-muted-foreground');
        }

        const calendarIcon = `
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4 text-muted-foreground">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>
            </svg>
        `;

        trigger.appendChild(valSpan);
        trigger.insertAdjacentHTML('beforeend', calendarIcon);

        const calendarPopup = document.createElement('div');
        calendarPopup.className = 'custom-datepicker-calendar hidden absolute z-50 left-0 right-0 mt-2 rounded-3xl glass-strong p-4 border border-border/40 shadow-glass animate-reveal w-72 mx-auto sm:w-80';

        // Date selection state
        let activeDate = input.value ? new Date(input.value) : new Date();
        let currentYear = activeDate.getFullYear();
        let currentMonth = activeDate.getMonth();

        // Render Calendar Layout with Custom Month/Year Dropdown Triggers
        calendarPopup.innerHTML = `
            <div class="flex items-center justify-between mb-4">
              <button type="button" class="prev-month-btn p-1.5 hover:bg-brand/10 hover:text-brand rounded-lg focus:outline-none">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
              </button>
              <div class="flex gap-4">
                <div class="month-dropdown-container relative">
                  <button type="button" class="month-trigger text-sm font-bold hover:text-brand focus:outline-none flex items-center gap-1 cursor-pointer">
                    <span class="month-label">Month</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="h-3 w-3 text-muted-foreground"><polyline points="6 9 12 15 18 9"/></svg>
                  </button>
                  <div class="month-options hidden absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-32 rounded-2xl glass-strong p-1.5 border border-border/40 shadow-glass max-h-48 overflow-y-auto"></div>
                </div>
                <div class="year-dropdown-container relative">
                  <button type="button" class="year-trigger text-sm font-bold hover:text-brand focus:outline-none flex items-center gap-1 cursor-pointer">
                    <span class="year-label">Year</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="h-3 w-3 text-muted-foreground"><polyline points="6 9 12 15 18 9"/></svg>
                  </button>
                  <div class="year-options hidden absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-24 rounded-2xl glass-strong p-1.5 border border-border/40 shadow-glass max-h-48 overflow-y-auto"></div>
                </div>
              </div>
              <button type="button" class="next-month-btn p-1.5 hover:bg-brand/10 hover:text-brand rounded-lg focus:outline-none">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>
            <div class="grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted-foreground mb-2">
              <div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div>
            </div>
            <div class="days-grid grid grid-cols-7 gap-1 text-center text-sm"></div>
        `;

        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        const monthOptions = calendarPopup.querySelector('.month-options');
        const monthLabel = calendarPopup.querySelector('.month-label');
        const monthTrigger = calendarPopup.querySelector('.month-trigger');

        const yearOptions = calendarPopup.querySelector('.year-options');
        const yearLabel = calendarPopup.querySelector('.year-label');
        const yearTrigger = calendarPopup.querySelector('.year-trigger');

        const daysGrid = calendarPopup.querySelector('.days-grid');

        // Populate months custom dropdown list
        months.forEach((m, index) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition-colors hover:bg-brand/10 hover:text-brand focus:outline-none';
            btn.textContent = m;
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                currentMonth = index;
                renderDays();
                closeAllDropdowns();
                calendarPopup.classList.remove('hidden'); // keep main calendar visible
            });
            monthOptions.appendChild(btn);
        });

        // Populate years custom dropdown list (100 years back)
        const maxYear = new Date().getFullYear();
        const minYear = maxYear - 100;
        for (let y = maxYear; y >= minYear; y--) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition-colors hover:bg-brand/10 hover:text-brand focus:outline-none';
            btn.textContent = y;
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                currentYear = y;
                renderDays();
                closeAllDropdowns();
                calendarPopup.classList.remove('hidden'); // keep main calendar visible
            });
            yearOptions.appendChild(btn);
        }

        // Click listeners to toggle month/year selection lists
        monthTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !monthOptions.classList.contains('hidden');
            closeAllDropdowns();
            if (!isOpen) {
                calendarPopup.classList.remove('hidden');
                monthOptions.classList.remove('hidden');
            }
        });

        yearTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !yearOptions.classList.contains('hidden');
            closeAllDropdowns();
            if (!isOpen) {
                calendarPopup.classList.remove('hidden');
                yearOptions.classList.remove('hidden');
            }
        });

        function renderDays() {
            daysGrid.innerHTML = '';
            monthLabel.textContent = months[currentMonth];
            yearLabel.textContent = currentYear;

            // Highlight selected month in custom list
            monthOptions.querySelectorAll('button').forEach((b, idx) => {
                if (idx === currentMonth) {
                    b.classList.add('bg-brand/10', 'text-brand', 'font-semibold');
                } else {
                    b.classList.remove('bg-brand/10', 'text-brand', 'font-semibold');
                }
            });

            // Highlight selected year in custom list
            yearOptions.querySelectorAll('button').forEach(b => {
                if (parseInt(b.textContent, 10) === currentYear) {
                    b.classList.add('bg-brand/10', 'text-brand', 'font-semibold');
                } else {
                    b.classList.remove('bg-brand/10', 'text-brand', 'font-semibold');
                }
            });

            // Get first day and number of days in active month
            const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
            const lastDay = new Date(currentYear, currentMonth + 1, 0).getDate();
            const prevLastDay = new Date(currentYear, currentMonth, 0).getDate();

            // Render previous month padding days
            for (let x = firstDayIndex; x > 0; x--) {
                const dayDiv = document.createElement('div');
                dayDiv.className = 'p-2 text-muted-foreground/30 select-none';
                dayDiv.textContent = prevLastDay - x + 1;
                daysGrid.appendChild(dayDiv);
            }

            // Render current month days
            const today = new Date();
            const selectedDate = input.value ? new Date(input.value) : null;

            for (let i = 1; i <= lastDay; i++) {
                const dayBtn = document.createElement('button');
                dayBtn.type = 'button';
                dayBtn.className = 'p-2 rounded-xl text-xs hover:bg-brand/15 hover:text-brand font-medium focus:outline-none cursor-pointer transition-colors';
                dayBtn.textContent = i;

                // Highlight today
                if (today.getDate() === i && today.getMonth() === currentMonth && today.getFullYear() === currentYear) {
                    dayBtn.classList.add('border', 'border-brand/40');
                }

                // Highlight selected day
                if (selectedDate && selectedDate.getDate() === i && selectedDate.getMonth() === currentMonth && selectedDate.getFullYear() === currentYear) {
                    dayBtn.classList.add('gradient-bg', 'text-white', 'hover:bg-brand', 'hover:text-white');
                }

                dayBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const selectedVal = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
                    input.value = selectedVal;
                    input.dispatchEvent(new Event('change', { bubbles: true }));

                    valSpan.textContent = formatDateDisplay(selectedVal);
                    valSpan.classList.remove('text-muted-foreground');

                    closeAllDropdowns();
                });

                daysGrid.appendChild(dayBtn);
            }
        }

        // Header arrows month increments/decrements
        calendarPopup.querySelector('.prev-month-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            if (currentMonth === 0) {
                currentMonth = 11;
                currentYear--;
            } else {
                currentMonth--;
            }
            renderDays();
        });

        calendarPopup.querySelector('.next-month-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            if (currentMonth === 11) {
                currentMonth = 0;
                currentYear++;
            } else {
                currentMonth++;
            }
            renderDays();
        });

        // Insert into DOM
        input.parentNode.insertBefore(container, input);
        container.appendChild(input);
        container.appendChild(trigger);
        container.appendChild(calendarPopup);

        // Click to toggle
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !calendarPopup.classList.contains('hidden');
            closeAllDropdowns();

            if (!isOpen) {
                if (input.value) {
                    const d = new Date(input.value);
                    currentYear = d.getFullYear();
                    currentMonth = d.getMonth();
                } else {
                    const d = new Date();
                    currentYear = d.getFullYear();
                    currentMonth = d.getMonth();
                }
                renderDays();
                calendarPopup.classList.remove('hidden');
            }
        });
    });

    // Helper to format date display: e.g. "Jul 05, 2026"
    function formatDateDisplay(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr;
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${months[date.getMonth()]} ${String(date.getDate()).padStart(2, '0')}, ${date.getFullYear()}`;
    }
}
