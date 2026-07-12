import './bootstrap';
import { initMobileMenu } from './modules/mobile-menu';
import { initFaqAccordion } from './modules/faq-accordion';
import { initContactForm } from './modules/contact-form';
import { initApplyWizard } from './modules/apply-wizard';
import { initThemeToggle } from './modules/theme-toggle';
import { initCustomControls } from './modules/custom-controls';
import {
    initScrollReveal,
    initStaggerReveal,
    initScrollProgress,
    initScrollToTop,
    initStickyNavbar,
    initParallax,
    initRippleEffects,
    initFormAnimations,
} from './modules/animations';
import { initSmoothScroll } from './modules/smooth-scroll';

document.addEventListener('DOMContentLoaded', () => {
    initSmoothScroll();
    initMobileMenu();
    initFaqAccordion();
    initContactForm();
    initApplyWizard();
    initThemeToggle();
    initCustomControls();
    initScrollReveal();
    initStaggerReveal();
    initScrollProgress();
    initScrollToTop();
    initStickyNavbar();
    initParallax();
    initRippleEffects();
    initFormAnimations();
});
