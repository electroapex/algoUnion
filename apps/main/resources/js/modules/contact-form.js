export function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    const contactSuccess = document.getElementById('contact-success');

    if (!contactForm) return;

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        if (contactSuccess) {
            contactSuccess.classList.remove('hidden');
        }

        contactForm.reset();
    });
}
