const messages = {
  de: {
    languageName: "Deutsch",
    title: "Eine verlässliche Erfahrung für alle",
    introduction:
      "Diese Demo passt Sprache und Darstellung an, ohne Inhalte vor Suchmaschinen oder automatisierten Clients zu verbergen.",
    detail:
      "Die Kerninformationen bleiben für alle Besucher gleich. Spracheinstellungen und Layout dienen der Barrierefreiheit und Benutzerfreundlichkeit.",
    locationLabel: "Erkannte Region",
    languageLabel: "Anzeigesprache",
    unknownLocation: "Nicht verfügbar",
    loading: "Einstellungen werden geladen …",
    error: "Die Einstellungen konnten nicht geladen werden."
  },
  en: {
    languageName: "English",
    title: "A consistent experience for everyone",
    introduction:
      "This demo adapts language and presentation without hiding content from crawlers or automated clients.",
    detail:
      "The core information is the same for every visitor. Language preferences and layout choices support accessibility and usability.",
    locationLabel: "Detected region",
    languageLabel: "Display language",
    unknownLocation: "Not available",
    loading: "Loading preferences…",
    error: "Preferences could not be loaded."
  },
  hi: {
    languageName: "हिन्दी",
    title: "सभी के लिए एक समान अनुभव",
    introduction:
      "यह डेमो भाषा और प्रस्तुति को अनुकूलित करता है, लेकिन खोज इंजन या स्वचालित क्लाइंट से सामग्री नहीं छिपाता।",
    detail:
      "मुख्य जानकारी सभी आगंतुकों के लिए समान रहती है। भाषा और लेआउट विकल्प पहुँच और उपयोगिता को बेहतर बनाते हैं।",
    locationLabel: "चुना गया राज्य",
    languageLabel: "प्रदर्शन भाषा",
    unknownLocation: "उपलब्ध नहीं",
    loading: "प्राथमिकताएँ लोड हो रही हैं…",
    error: "प्राथमिकताएँ लोड नहीं हो सकीं।"
  },
  es: {
    languageName: "Español",
    title: "Una experiencia coherente para todos",
    introduction:
      "Esta demostración adapta el idioma y la presentación sin ocultar contenido a los rastreadores ni a los clientes automatizados.",
    detail:
      "La información principal es la misma para todos. Las preferencias de idioma y el diseño mejoran la accesibilidad y la facilidad de uso.",
    locationLabel: "Región detectada",
    languageLabel: "Idioma de visualización",
    unknownLocation: "No disponible",
    loading: "Cargando preferencias…",
    error: "No se pudieron cargar las preferencias."
  },
  fr: {
    languageName: "Français",
    title: "Une expérience cohérente pour tous",
    introduction:
      "Cette démonstration adapte la langue et la présentation sans dissimuler de contenu aux robots d’exploration ou aux clients automatisés.",
    detail:
      "Les informations essentielles sont identiques pour tous. Les préférences linguistiques et la mise en page favorisent l’accessibilité et la facilité d’utilisation.",
    locationLabel: "Région détectée",
    languageLabel: "Langue d’affichage",
    unknownLocation: "Non disponible",
    loading: "Chargement des préférences…",
    error: "Impossible de charger les préférences."
  }
};

export const supportedLanguages = new Set(Object.keys(messages));

function languageFromAcceptLanguage(header = "") {
  const candidates = header
    .split(",")
    .map((item) => {
      const [tag, ...parameters] = item.trim().split(";");
      const quality = parameters
        .map((parameter) => parameter.trim())
        .find((parameter) => parameter.startsWith("q="));

      return {
        language: tag.split("-")[0].toLowerCase(),
        quality: quality ? Number(quality.slice(2)) : 1
      };
    })
    .filter(
      ({ language, quality }) =>
        supportedLanguages.has(language) &&
        Number.isFinite(quality) &&
        quality > 0
    )
    .sort((left, right) => right.quality - left.quality);

  return candidates[0]?.language;
}

export function resolveLanguage(acceptLanguage, state) {
  const requestedLanguage = languageFromAcceptLanguage(acceptLanguage);
  if (
    requestedLanguage &&
    (!state ||
      requestedLanguage === "en" ||
      state.languages.includes(requestedLanguage))
  ) {
    return requestedLanguage;
  }

  return supportedLanguages.has(state?.defaultLanguage)
    ? state.defaultLanguage
    : "en";
}

export function getMessages(language) {
  return messages[language] || messages.en;
}
