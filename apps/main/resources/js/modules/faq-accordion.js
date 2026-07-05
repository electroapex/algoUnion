export function initFaqAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const toggleBtn = item.querySelector('.faq-toggle');
        const answer = item.querySelector('.faq-answer');
        const chevron = item.querySelector('.faq-chevron');

        if (!toggleBtn || !answer || !chevron) return;

        toggleBtn.addEventListener('click', () => {
            const isHidden = answer.classList.contains('hidden');

            if (isHidden) {
                answer.classList.remove('hidden');
                chevron.classList.add('rotate-180');
            } else {
                answer.classList.add('hidden');
                chevron.classList.remove('rotate-180');
            }
        });
    });
}
