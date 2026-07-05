import type { Dictionary } from './index';

// Spanish (Castilian) dictionary. Typed as Dictionary (= shape of en.ts), so
// TypeScript flags any missing or extra key against the English source.
const es: Dictionary = {
  common: {
    search: "Buscar",
    searching: "Buscando...",
    noResults: "No se han encontrado resultados",
    clear: "Limpiar",
    remove: "Quitar",
    viewAll: "Ver todo",
    explore: "Explorar",
    loading: "Cargando...",
    save: "Guardar",
    cancel: "Cancelar",
    close: "Cerrar",
    edit: "Editar",
    delete: "Eliminar",
    back: "Atrás",
    next: "Siguiente",
    previous: "Anterior",
    yes: "Sí",
    no: "No",
    collapse: "Contraer",
    expand: "Expandir",
    backToTop: "Volver arriba",
    changeLanguage: "Cambiar idioma",
  },
  services: {
    metaTitle: "Servicios",
    metaDescription:
      "Desarrollo web a medida y agentes de IA, creados por Vytrion Technologies para impulsar tu negocio.",
    kicker: "Lo que construimos",
    title: "Nuestros Servicios",
    subtitle:
      "Más allá de nuestra tienda, creamos tecnología para empresas: desde webs modernas hasta agentes de IA que trabajan por ti.",
    learnMore: "Ver más",
    backToServices: "Todos los servicios",
    // Desarrollo web
    webTitle: "Desarrollo Web",
    webTagline: "Webs y tiendas online rápidas, modernas y que convierten.",
    webIntro:
      "Diseñamos y desarrollamos webs y aplicaciones a medida de tu negocio: desde una landing limpia hasta una plataforma de e-commerce completa. Rendimiento, SEO y una gran experiencia en cualquier dispositivo vienen de serie.",
    webBullet1: "Diseño a medida alineado con tu marca",
    webBullet2: "Tiendas online y pagos seguros",
    webBullet3: "Optimizado en velocidad, SEO y móvil",
    webBullet4: "Mantenimiento y soporte tras el lanzamiento",
    // Agentes de IA
    aiTitle: "Agentes de IA",
    aiTagline: "Asistentes inteligentes que automatizan tu día a día.",
    aiIntro:
      "Creamos agentes de IA que entienden tu negocio y realizan trabajo real: atención al cliente, cualificación de leads, consultas internas y más, disponibles las 24 horas e integrados con las herramientas que ya usas.",
    aiBullet1: "Asistentes de atención y ventas",
    aiBullet2: "Entrenados con tu catálogo y tus datos",
    aiBullet3: "Integraciones con tus herramientas actuales",
    aiBullet4: "Disponibles 24/7 y multilingües",
    // CTA de contacto en las landings
    contactTitle: "¿Te interesa? Hablemos",
    contactSubtitle:
      "Cuéntanos sobre tu proyecto y te responderemos con cómo podemos ayudarte.",
  },
  cookies: {
    title: "Tu privacidad nos importa",
    body: "Usamos cookies para que el sitio funcione, analizar el tráfico y mejorar tu experiencia. Puedes aceptarlas todas, rechazar las no esenciales o elegir.",
    acceptAll: "Aceptar todo",
    rejectAll: "Rechazar todo",
    customize: "Personalizar",
    prefsTitle: "Preferencias de cookies",
    close: "Cerrar",
    necessary: "Estrictamente necesarias",
    alwaysOn: "Siempre activas",
    necessaryDesc: "Necesarias para que el sitio funcione: idioma, seguridad y recordar tus preferencias de cookies. No se pueden desactivar.",
    analytics: "Analítica",
    analyticsDesc: "Nos ayudan a entender cómo se usa el sitio para mejorarlo.",
    marketing: "Marketing",
    marketingDesc: "Se usan para medir campañas y mostrarte ofertas relevantes.",
    savePrefs: "Guardar preferencias",
    footerLink: "Preferencias de cookies",
  },
};

export default es;
