import './bootstrap';
import { initMobileMenu } from './modules/mobile-menu';
import { initFaqAccordion } from './modules/faq-accordion';
import { initContactForm } from './modules/contact-form';
import { initApplyWizard } from './modules/apply-wizard';
import { initThemeToggle } from './modules/theme-toggle';
import { initCustomControls } from './modules/custom-controls';

document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initFaqAccordion();
    initContactForm();
    initApplyWizard();
    initThemeToggle();
    initCustomControls();
});
