import { initCustomControls } from './custom-controls';

export function initApplyWizard() {
    const formContainer = document.getElementById('apply-form-container');
    const successContainer = document.getElementById('apply-success-container');
    const resetBtn = document.getElementById('btn-apply-reset');

    if (!formContainer) return;

    const stepIndicator = document.getElementById('step-indicator-text');
    const progressBar = document.getElementById('apply-progress');
    const stepBtns = document.querySelectorAll('.apply-step-btn');
    const panels = document.querySelectorAll('.apply-step-panel');
    const backBtn = document.getElementById('btn-apply-back');
    const continueBtn = document.getElementById('btn-apply-continue');
    const submitBtn = document.getElementById('btn-apply-submit');
    const applyForm = document.getElementById('apply-form');

    // Dynamic Education Container & Select
    const eduContainer = document.getElementById('education-sections-container');
    const eduSelect = document.getElementById('select-add-education');
    const eduError = document.getElementById('education-error-msg');

    let universityCount = 0;
    let diplomaCount = 0;

    const stepTitles = [
        'Personal',
        'Education',
        'Skills',
        'Experience',
        'Projects',
        'Documents',
        'Questions'
    ];

    let currentStep = 0;

    // Cache original SVGs for step navigation icons
    const originalIcons = [];
    stepBtns.forEach((btn, idx) => {
        const iconWrapper = btn.querySelector('.apply-step-icon-wrapper');
        if (iconWrapper) {
            originalIcons[idx] = iconWrapper.innerHTML;
        }
    });

    const checkIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check h-4 w-4"><path d="M20 6 9 17l-5-5"/></svg>`;

    function getYearOptions(minOffset = 0, maxOffset = 0) {
        const currentYear = new Date().getFullYear();
        const startYear = currentYear + maxOffset;
        const endYear = currentYear - minOffset;
        let optionsHtml = '<option value="">Select Year...</option>';
        for (let y = startYear; y >= endYear; y--) {
            optionsHtml += `<option value="${y}">${y}</option>`;
        }
        return optionsHtml;
    }

    // --- Dynamic Education HTML Templates ---
    function createSchoolCard() {
        return `
            <div class="education-card rounded-3xl glass p-6 relative border border-border/40 animate-reveal" data-type="school">
              <button type="button" class="absolute top-4 right-4 text-xs font-semibold text-red-500 hover:text-red-700 remove-education-btn focus:outline-none flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg> Remove
              </button>
              <h3 class="text-md font-bold text-brand mb-4 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-graduation-cap"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/></svg>
                School Education (Matric / O-Levels)
              </h3>
              <div class="grid gap-4 md:grid-cols-2">
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">School Name <span class="text-red-500">*</span></label>
                  <input type="text" name="school[school_name]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Board / System <span class="text-red-500">*</span></label>
                  <input type="text" name="school[board]" placeholder="e.g. FBISE, Cambridge" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Major / Group <span class="text-red-500">*</span></label>
                  <input type="text" name="school[group]" placeholder="e.g. Science, Arts" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Grade / Percentage / GPA <span class="text-red-500">*</span></label>
                  <input type="text" name="school[grade]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div class="md:col-span-2">
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Completion Year <span class="text-red-500">*</span></label>
                  <select name="school[completion_year]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand cursor-pointer">
                    ${getYearOptions(70, 0)}
                  </select>
                </div>
              </div>
            </div>
        `;
    }

    function createCollegeCard() {
        return `
            <div class="education-card rounded-3xl glass p-6 relative border border-border/40 animate-reveal" data-type="college">
              <button type="button" class="absolute top-4 right-4 text-xs font-semibold text-red-500 hover:text-red-700 remove-education-btn focus:outline-none flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg> Remove
              </button>
              <h3 class="text-md font-bold text-brand mb-4 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-graduation-cap"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/></svg>
                College Education (FSc / ICS / A-Levels)
              </h3>
              <div class="grid gap-4 md:grid-cols-2">
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">College Name <span class="text-red-500">*</span></label>
                  <input type="text" name="college[college_name]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Board / System <span class="text-red-500">*</span></label>
                  <input type="text" name="college[board]" placeholder="e.g. FBISE, Cambridge" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Major / Group <span class="text-red-500">*</span></label>
                  <input type="text" name="college[group]" placeholder="e.g. Pre-Engineering, Computer Science" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Grade / Percentage / GPA <span class="text-red-500">*</span></label>
                  <input type="text" name="college[grade]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div class="md:col-span-2">
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Completion Year <span class="text-red-500">*</span></label>
                  <select name="college[completion_year]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand cursor-pointer">
                    ${getYearOptions(70, 0)}
                  </select>
                </div>
              </div>
            </div>
        `;
    }

    function createUniversityCard(index) {
        return `
            <div class="education-card rounded-3xl glass p-6 relative border border-border/40 animate-reveal" data-type="university" data-index="${index}">
              <button type="button" class="absolute top-4 right-4 text-xs font-semibold text-red-500 hover:text-red-700 remove-education-btn focus:outline-none flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg> Remove
              </button>
              <h3 class="text-md font-bold text-brand mb-4 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-graduation-cap"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/></svg>
                University Education (Bachelors / Masters / PhD)
              </h3>
              <div class="grid gap-4 md:grid-cols-2">
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">University Name <span class="text-red-500">*</span></label>
                  <input type="text" name="university[${index}][university_name]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Degree Title <span class="text-red-500">*</span></label>
                  <input type="text" name="university[${index}][degree_title]" placeholder="e.g. BSCS, MS Software Engineering" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Current Semester / Status <span class="text-red-500">*</span></label>
                  <select name="university[${index}][semester]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand university-status-select cursor-pointer">
                    <option value="">Select Status</option>
                    <option value="Completed">Completed / Graduated</option>
                    <option value="In Progress">In Progress</option>
                  </select>
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">CGPA <span class="text-red-500">*</span></label>
                  <input type="text" name="university[${index}][cgpa]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div class="completion-year-container">
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Graduation / Completion Year <span class="text-red-500">*</span></label>
                  <select name="university[${index}][graduation_year]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand cursor-pointer completion-year-select">
                    ${getYearOptions(70, 10)}
                  </select>
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Major / Field of Study <span class="text-red-500">*</span></label>
                  <input type="text" name="university[${index}][major]" placeholder="e.g. Computer Science, Electrical Engineering" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
              </div>
            </div>
        `;
    }

    function createDiplomaCard(index) {
        return `
            <div class="education-card rounded-3xl glass p-6 relative border border-border/40 animate-reveal" data-type="diploma" data-index="${index}">
              <button type="button" class="absolute top-4 right-4 text-xs font-semibold text-red-500 hover:text-red-700 remove-education-btn focus:outline-none flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg> Remove
              </button>
              <h3 class="text-md font-bold text-brand mb-4 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-graduation-cap"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/></svg>
                Diploma Coursework
              </h3>
              <div class="grid gap-4 md:grid-cols-2">
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Institute Name <span class="text-red-500">*</span></label>
                  <input type="text" name="diploma[${index}][institute_name]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Diploma Title <span class="text-red-500">*</span></label>
                  <input type="text" name="diploma[${index}][diploma_title]" placeholder="e.g. Associate Degree in Web Dev" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Duration <span class="text-red-500">*</span></label>
                  <input type="text" name="diploma[${index}][duration]" placeholder="e.g. 1 Year, 6 Months" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div>
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Grade / GPA <span class="text-red-500">*</span></label>
                  <input type="text" name="diploma[${index}][grade]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand" />
                </div>
                <div class="md:col-span-2">
                  <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Completion Year <span class="text-red-500">*</span></label>
                  <select name="diploma[${index}][completion_year]" required class="w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand cursor-pointer">
                    ${getYearOptions(70, 0)}
                  </select>
                </div>
              </div>
            </div>
        `;
    }

    // --- Dynamic Education Add Listener ---
    if (eduSelect && eduContainer) {
        eduSelect.addEventListener('change', () => {
            const val = eduSelect.value;
            if (!val) return;

            if (eduError) {
                eduError.textContent = '';
                eduError.classList.add('hidden');
            }

            // Clear any previously added education section
            eduContainer.innerHTML = '';

            // Add the selected education section card
            if (val === 'school') {
                eduContainer.insertAdjacentHTML('beforeend', createSchoolCard());
            } else if (val === 'college') {
                eduContainer.insertAdjacentHTML('beforeend', createCollegeCard());
            } else if (val === 'university') {
                eduContainer.insertAdjacentHTML('beforeend', createUniversityCard(0));
            } else if (val === 'diploma') {
                eduContainer.insertAdjacentHTML('beforeend', createDiplomaCard(0));
            }

            // Convert newly added native select dropdowns to custom selects
            initCustomControls();

            eduSelect.value = ''; // Reset select dropdown index
        });

        // Event delegation to remove dynamic cards
        eduContainer.addEventListener('click', (e) => {
            const btn = e.target.closest('.remove-education-btn');
            if (btn) {
                const card = btn.closest('.education-card');
                if (card) card.remove();
            }
        });

        // Event delegation for university status change
        eduContainer.addEventListener('change', (e) => {
            if (e.target.classList.contains('university-status-select')) {
                const card = e.target.closest('.education-card');
                if (card) {
                    const yearContainer = card.querySelector('.completion-year-container');
                    const yearSelect = card.querySelector('.completion-year-select');
                    if (yearContainer && yearSelect) {
                        if (e.target.value === 'In Progress') {
                            yearContainer.classList.add('hidden');
                            yearSelect.removeAttribute('required');
                            yearSelect.value = '';
                        } else {
                            yearContainer.classList.remove('hidden');
                            yearSelect.setAttribute('required', 'true');
                        }
                    }
                }
            }
        });
    }

    function showEduError(msg) {
        if (eduError) {
            eduError.textContent = msg;
            eduError.classList.remove('hidden');
        }
    }

    // --- Validation Logic ---
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    }

    function validatePhone(phone) {
        // Clean phone formatting (spaces, hyphens, parentheses, etc.) before running regex
        const cleanPhone = phone.replace(/[\s\-()]/g, '');
        // Matches strict Pakistani mobile (03XXXXXXXXX) or landline (021XXXXXXXX) numbers
        const re = /^(\+92|92|0092|0)?(3\d{9}|[2-9]\d{8,9})$/;
        return re.test(cleanPhone);
    }

    function showError(inputElement, message) {
        const isFileZone = inputElement.classList.contains('drag-drop-input');
        const targetElement = isFileZone ? inputElement.closest('.drag-drop-zone') : inputElement;

        targetElement.classList.add('border-red-500', 'focus:ring-red-500');
        if (!isFileZone) {
            targetElement.classList.add('border');
        }

        let errorSpan = targetElement.parentElement.querySelector('.error-msg');
        if (!errorSpan) {
            errorSpan = document.createElement('span');
            errorSpan.className = 'error-msg text-xs text-red-500 mt-1 block';
            targetElement.parentElement.appendChild(errorSpan);
        }
        errorSpan.textContent = message;
        errorSpan.classList.remove('hidden');
    }

    function clearError(inputElement) {
        const isFileZone = inputElement.classList.contains('drag-drop-input');
        const targetElement = isFileZone ? inputElement.closest('.drag-drop-zone') : inputElement;

        targetElement.classList.remove('border-red-500', 'focus:ring-red-500');
        if (!isFileZone) {
            targetElement.classList.remove('border');
        }

        const errorSpan = targetElement.parentElement.querySelector('.error-msg');
        if (errorSpan) {
            errorSpan.classList.add('hidden');
            errorSpan.textContent = '';
        }
    }

    function validatePanel(panel) {
        let isValid = true;
        const requiredInputs = panel.querySelectorAll('input[required], select[required], textarea[required]');

        requiredInputs.forEach(input => {
            clearError(input);

            if (!input.value.trim()) {
                showError(input, 'This field is required.');
                isValid = false;
            } else {
                if (input.type === 'email' && !validateEmail(input.value)) {
                    showError(input, 'Please enter a valid email address.');
                    isValid = false;
                } else if (input.type === 'tel' && !validatePhone(input.value)) {
                    showError(input, 'Please enter a valid phone number.');
                    isValid = false;
                } else if (input.type === 'number') {
                    const numVal = Number(input.value);
                    const min = input.getAttribute('min') ? parseInt(input.getAttribute('min'), 10) : null;
                    const max = input.getAttribute('max') ? parseInt(input.getAttribute('max'), 10) : null;
                    if (!Number.isInteger(numVal)) {
                        showError(input, 'Must be a whole number.');
                        isValid = false;
                    } else if (min !== null && numVal < min) {
                        showError(input, `Must be at least ${min}.`);
                        isValid = false;
                    } else if (max !== null && numVal > max) {
                        showError(input, `Cannot exceed ${max}.`);
                        isValid = false;
                    }
                }
            }
        });

        // Special check: CV drag & drop upload is required on Step 5 (Documents)
        if (panel.getAttribute('data-step') === '5') {
            const cvInput = panel.querySelector('input[name="cv"]');
            if (cvInput && (!cvInput.files || cvInput.files.length === 0)) {
                showError(cvInput, 'Please upload your CV.');
                isValid = false;
            }
        }
        // Validate optional fields like CNIC if a value is entered
        const cnicInput = panel.querySelector('input[name="cnic"]');
        if (cnicInput && cnicInput.value.trim() !== '') {
            clearError(cnicInput);
            const cnicVal = cnicInput.value.trim();
            const cnicRegex = /^\d{5}-\d{7}-\d{1}$|^\d{13}$/;
            if (!cnicRegex.test(cnicVal)) {
                showError(cnicInput, 'CNIC must be formatted as XXXXX-XXXXXXX-X or 13 digits.');
                isValid = false;
            }
        }

        // Validate Country (must be Pakistan)
        const countryInput = panel.querySelector('input[name="country"]');
        if (countryInput) {
            clearError(countryInput);
            if (countryInput.value.trim().toLowerCase() !== 'pakistan') {
                showError(countryInput, 'Country must be Pakistan.');
                isValid = false;
            }
        }

        // Validate City (alphabetic only)
        const cityInput = panel.querySelector('input[name="city"]');
        if (cityInput) {
            clearError(cityInput);
            const cityVal = cityInput.value.trim();
            const cityRegex = /^[a-zA-Z\s\.\'-]{2,50}$/;
            if (!cityRegex.test(cityVal)) {
                showError(cityInput, 'City name must contain only alphabetic characters.');
                isValid = false;
            }
        }
        return isValid;
    }

    // --- Navigation Flow ---
    function updateWizard() {
        panels.forEach((panel, idx) => {
            if (idx === currentStep) {
                panel.classList.remove('hidden');
            } else {
                panel.classList.add('hidden');
            }
        });

        if (stepIndicator) {
            stepIndicator.textContent = `Step ${currentStep + 1} of 7 — ${stepTitles[currentStep]}`;
        }

        if (progressBar) {
            const progress = ((currentStep + 1) / 7) * 100;
            progressBar.style.width = `${progress}%`;
        }

        stepBtns.forEach((btn, idx) => {
            const iconWrapper = btn.querySelector('.apply-step-icon-wrapper');

            if (idx === currentStep) {
                btn.classList.add('glass', 'shadow-glow');
                btn.classList.remove('opacity-50');
            } else {
                btn.classList.remove('glass', 'shadow-glow');
                btn.classList.add('opacity-50');
            }

            if (iconWrapper) {
                if (idx <= currentStep) {
                    iconWrapper.classList.add('gradient-bg', 'text-white');
                    iconWrapper.classList.remove('bg-foreground/5');
                } else {
                    iconWrapper.classList.remove('gradient-bg', 'text-white');
                    iconWrapper.classList.add('bg-foreground/5');
                }

                if (idx < currentStep) {
                    iconWrapper.innerHTML = checkIconSvg;
                } else {
                    iconWrapper.innerHTML = originalIcons[idx];
                }
            }
        });

        if (backBtn) {
            if (currentStep === 0) {
                backBtn.setAttribute('disabled', 'true');
            } else {
                backBtn.removeAttribute('disabled');
            }
        }

        if (continueBtn && submitBtn) {
            if (currentStep === 6) {
                continueBtn.classList.add('hidden');
                submitBtn.classList.remove('hidden');
            } else {
                continueBtn.classList.remove('hidden');
                submitBtn.classList.add('hidden');
            }
        }
    }

    // Continue / Next Button click
    if (continueBtn) {
        continueBtn.addEventListener('click', () => {
            const activePanel = document.querySelector(`.apply-step-panel[data-step="${currentStep}"]`);
            if (validatePanel(activePanel)) {
                currentStep = Math.min(6, currentStep + 1);
                updateWizard();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }

    // Back Button click
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            currentStep = Math.max(0, currentStep - 1);
            updateWizard();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Step Header timeline clicks (with validation check for going forward)
    stepBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetStep = parseInt(btn.getAttribute('data-target-step'), 10);
            if (!isNaN(targetStep)) {
                if (targetStep > currentStep) {
                    const activePanel = document.querySelector(`.apply-step-panel[data-step="${currentStep}"]`);
                    if (!validatePanel(activePanel)) {
                        return;
                    }
                }
                currentStep = targetStep;
                updateWizard();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    });

    // Handle AJAX server errors response mapping
    function handleServerErrors(errors) {
        const allInputs = applyForm.querySelectorAll('input, select, textarea');
        allInputs.forEach(clearError);

        let firstErrorStep = null;

        Object.keys(errors).forEach(key => {
            let inputName = key;
            if (key.includes('.')) {
                const parts = key.split('.');
                inputName = parts[0];
                for (let i = 1; i < parts.length; i++) {
                    inputName += `[${parts[i]}]`;
                }
            }

            const input = applyForm.querySelector(`[name="${inputName}"]`);
            if (input) {
                showError(input, errors[key][0]);

                const panel = input.closest('.apply-step-panel');
                if (panel) {
                    const step = parseInt(panel.getAttribute('data-step'), 10);
                    if (firstErrorStep === null || step < firstErrorStep) {
                        firstErrorStep = step;
                    }
                }
            }
        });

        if (firstErrorStep !== null) {
            currentStep = firstErrorStep;
            updateWizard();
            setTimeout(() => {
                const firstErrorInput = document.querySelector(`.apply-step-panel[data-step="${currentStep}"] .border-red-500`);
                if (firstErrorInput) {
                    firstErrorInput.focus();
                    firstErrorInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 100);
        }
    }

    // Form submit / finish with AJAX
    if (submitBtn) {
        submitBtn.addEventListener('click', (e) => {
            e.preventDefault();

            // Validate the final step
            const activePanel = document.querySelector(`.apply-step-panel[data-step="${currentStep}"]`);
            if (!validatePanel(activePanel)) return;

            submitBtn.setAttribute('disabled', 'true');
            submitBtn.innerHTML = `<span class="inline-block animate-spin mr-2">⚙</span> Submitting...`;

            const formData = new FormData(applyForm);

            fetch('/apply', {
                method: 'POST',
                body: formData,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            })
            .then(response => response.json().then(data => ({ status: response.status, data })))
            .then(({ status, data }) => {
                if (status === 200 && data.success) {
                    if (formContainer && successContainer) {
                        formContainer.classList.add('hidden');
                        successContainer.classList.remove('hidden');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                } else if (status === 422 && data.errors) {
                    submitBtn.removeAttribute('disabled');
                    submitBtn.innerHTML = `Submit Application`;
                    handleServerErrors(data.errors);
                } else {
                    throw new Error('Server returned an unexpected response');
                }
            })
            .catch(error => {
                console.error(error);
                submitBtn.removeAttribute('disabled');
                submitBtn.innerHTML = `Submit Application`;
                alert('An error occurred during submission. Please try again.');
            });
        });
    }

    // Reset Form button
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (applyForm) {
                applyForm.reset();
                // Clear any dynamic error classes and messages
                applyForm.querySelectorAll('input, select, textarea').forEach(clearError);
            }

            if (eduContainer) {
                eduContainer.innerHTML = '';
            }
            universityCount = 0;
            diplomaCount = 0;

            const zones = document.querySelectorAll('.drag-drop-zone');
            zones.forEach(zone => {
                const label = zone.querySelector('.drag-drop-label');
                const defaultLabel = zone.getAttribute('data-default-label') || label.textContent;
                if (label) {
                    label.textContent = defaultLabel;
                }
            });

            currentStep = 0;
            updateWizard();

            if (formContainer && successContainer) {
                successContainer.classList.add('hidden');
                formContainer.classList.remove('hidden');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }

    // Initialize drag & drop file upload zones
    const zones = document.querySelectorAll('.drag-drop-zone');
    zones.forEach(zone => {
        const input = zone.querySelector('.drag-drop-input');
        const label = zone.querySelector('.drag-drop-label');

        if (!input || !label) return;

        zone.setAttribute('data-default-label', label.textContent);

        input.addEventListener('change', () => {
            if (input.files && input.files.length > 0) {
                label.textContent = input.files[0].name;
                clearError(input);
            } else {
                label.textContent = zone.getAttribute('data-default-label');
            }
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            zone.addEventListener(eventName, (e) => {
                e.preventDefault();
                zone.classList.add('border-brand', 'bg-brand/5', 'scale-[1.02]');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            zone.addEventListener(eventName, (e) => {
                e.preventDefault();
                zone.classList.remove('border-brand', 'bg-brand/5', 'scale-[1.02]');
            }, false);
        });

        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                input.files = e.dataTransfer.files;
                input.dispatchEvent(new Event('change', { bubbles: true }));
            }
        }, false);
    });

    updateWizard();
}
