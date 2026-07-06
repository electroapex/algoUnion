import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// the translations
const resources = {
  en: {
    translation: {
      "Dashboard": "Dashboard",
      "Applications": "Applications",
      "Students": "Students",
      "Interviews": "Interviews",
      "Programs": "Programs",
      "Recruiters": "Recruiters",
      "Content": "Content",
      "Blog": "Blog",
      "Announcements": "Announcements",
      "Settings": "Settings",
      "Roles": "Roles & Permissions",
      "Advanced filters": "Advanced filters",
      "Export": "Export"
    }
  },
  es: {
    translation: {
      "Dashboard": "Panel",
      "Applications": "Aplicaciones",
      "Students": "Estudiantes",
      "Interviews": "Entrevistas",
      "Programs": "Programas",
      "Recruiters": "Reclutadores",
      "Content": "Contenido",
      "Blog": "Blog",
      "Announcements": "Anuncios",
      "Settings": "Ajustes",
      "Roles": "Roles y Permisos",
      "Advanced filters": "Filtros avanzados",
      "Export": "Exportar"
    }
  },
  fr: {
    translation: {
      "Dashboard": "Tableau de bord",
      "Applications": "Candidatures",
      "Students": "Étudiants",
      "Interviews": "Entretiens",
      "Programs": "Programmes",
      "Recruiters": "Recruteurs",
      "Content": "Contenu",
      "Blog": "Blog",
      "Announcements": "Annonces",
      "Settings": "Paramètres",
      "Roles": "Rôles et Permissions",
      "Advanced filters": "Filtres avancés",
      "Export": "Exporter"
    }
  }
};

const savedLanguage = localStorage.getItem('app_language') || 'en';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLanguage,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false 
    }
  });

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('app_language', lng);
});

export default i18n;
(window as any).i18n = i18n;
