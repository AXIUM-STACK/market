/**
 * designsystem/tokens.ts
 *
 * Design Tokens officiels AXIUM MARKET
 * Basés sur la charte graphique officielle (03. Couleurs et typographie / 04. Mockups et illustrations) :
 * - Primaire Ambre / Ocre Doré : #E19F00
 * - Chocolat Sombre / Terre d'Ombre : #432323
 * - Bleu Glacier Givré / Fond frais : #E8FFFE
 *
 * Typographies officielles :
 * - Textes : Altone Trial (avec fallbacks modernes)
 * - Chiffres & Caractères : Century Gothic
 */

export const axiumTokens = {
  name: "AXIUM Market Design System",
  version: "1.0.0",

  // ── 01. COULEURS ────────────────────────────────────────────────────────
  colors: {
    // Primaire : Jaune Ocre / Ambre Doré de la flèche montante Axium
    primary: {
      50: "#FFF9E6",
      100: "#FEF0BF",
      200: "#FDE495",
      300: "#FCD566",
      400: "#F8BF2A",
      500: "#E19F00", // Couleur officielle charte
      600: "#C28300",
      700: "#996400",
      800: "#734800",
      900: "#4D2F00",
      DEFAULT: "#E19F00",
      content: "#432323", // Contraste optimal sur l'ambre
    },

    // Brand Dark : Brun Chocolat Profond des lettres du logo Axium
    brandDark: {
      50: "#FAF6F6",
      100: "#F5ECEC",
      200: "#E8CACA",
      300: "#D4A2A2",
      400: "#B87B7B",
      500: "#965C5C",
      600: "#774646",
      700: "#5A3333",
      800: "#432323", // Couleur officielle charte
      900: "#291313",
      950: "#1A0B0B",
      DEFAULT: "#432323",
      content: "#FFFFFF",
    },

    // Glacier : Bleu Glacier Très Pâle / Aqua Givré pour les fonds lumineux
    glacier: {
      50: "#FAFFFF",
      100: "#E8FFFE", // Couleur officielle charte
      200: "#CFF7F5",
      300: "#B0ECE9",
      400: "#80DCD7",
      500: "#4DC5BE",
      DEFAULT: "#E8FFFE",
      content: "#432323",
    },

    // Neutres équilibrés (Tons encre & minéraux)
    neutral: {
      50: "#FAF9F8",
      100: "#F2F0ED",
      200: "#E5E1DB",
      300: "#CCC6BD",
      500: "#7F776B",
      700: "#433D35",
      900: "#1C1916",
      white: "#FFFFFF",
      black: "#000000",
    },

    // Statuts fonctionnels
    status: {
      success: {
        50: "#ECFDF5",
        500: "#10B981",
        700: "#047857",
        content: "#FFFFFF",
      },
      warning: {
        50: "#FFFBEB",
        500: "#F59E0B",
        700: "#B45309",
        content: "#FFFFFF",
      },
      error: {
        50: "#FEF2F2",
        500: "#EF4444",
        700: "#B91C1C",
        content: "#FFFFFF",
      },
      info: {
        50: "#F0FDFA",
        500: "#0D9488",
        700: "#0F766E",
        content: "#FFFFFF",
      },
      whatsapp: {
        bg: "rgba(16, 185, 129, 0.12)",
        border: "rgba(16, 185, 129, 0.25)",
        text: "#047857",
        hoverBg: "#059669",
        hoverText: "#FFFFFF",
      },
    },
  },

  // ── 02. TYPOGRAPHIE ─────────────────────────────────────────────────────
  typography: {
    fonts: {
      // Pour tous les textes courants (selon planche 03)
      body: '"Altone Trial", "Altone", var(--font-montserrat), "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      // Pour les titres de prestige
      display: '"Altone Trial", "Altone", var(--font-montserrat), sans-serif',
      // Pour les chiffres, prix, métriques et caractères (selon planche 03)
      numbers: '"Century Gothic", "Questrial", "Montserrat", system-ui, sans-serif',
      // Code et monospace
      mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    },

    // ── 03. TYPE SCALE ────────────────────────────────────────────────────
    scale: {
      display1: {
        size: "48px",
        lineHeight: "56px",
        weight: "800",
        tracking: "-0.025em",
        use: "Hero page titles, impact banners",
      },
      display2: {
        size: "36px",
        lineHeight: "44px",
        weight: "700",
        tracking: "-0.02em",
        use: "Section titles, landing titles",
      },
      heading1: {
        size: "28px",
        lineHeight: "36px",
        weight: "700",
        tracking: "-0.015em",
        use: "Card titles, product detail titles",
      },
      heading2: {
        size: "22px",
        lineHeight: "30px",
        weight: "600",
        tracking: "-0.01em",
        use: "Subsection titles, modal headers",
      },
      heading3: {
        size: "18px",
        lineHeight: "26px",
        weight: "600",
        tracking: "0em",
        use: "Small titles, widget headings",
      },
      bodyLarge: {
        size: "16px",
        lineHeight: "24px",
        weight: "400",
        tracking: "0em",
        use: "Lead paragraphs, highlighted text",
      },
      body: {
        size: "14px",
        lineHeight: "20px",
        weight: "400",
        tracking: "0em",
        use: "Standard body copy, descriptions",
      },
      small: {
        size: "12px",
        lineHeight: "16px",
        weight: "400",
        tracking: "0.01em",
        use: "Captions, labels, timestamps, meta tags",
      },
      tiny: {
        size: "10px",
        lineHeight: "14px",
        weight: "500",
        tracking: "0.02em",
        use: "Micro badges, status indicators",
      },
    },
  },

  // ── 04. SPACING SYSTEM (Base unit 4px) ──────────────────────────────────
  spacing: {
    baseUnit: "4px",
    1: "4px", // 0.25rem
    2: "8px", // 0.5rem
    3: "12px", // 0.75rem
    4: "16px", // 1rem
    5: "20px", // 1.25rem
    6: "24px", // 1.5rem
    8: "32px", // 2rem
    10: "40px", // 2.5rem
    12: "48px", // 3rem
    16: "64px", // 4rem
    20: "80px", // 5rem
  },

  // ── 05. RADIUS & SHADOWS ────────────────────────────────────────────────
  radius: {
    none: "0px",
    xs: "4px",
    sm: "8px",
    md: "12px",
    lg: "16px",
    xl: "24px",
    "2xl": "32px",
    full: "9999px",
  },

  shadows: {
    sm: "0 1px 2px 0 rgba(67, 35, 35, 0.05)",
    md: "0 4px 12px -2px rgba(67, 35, 35, 0.08)",
    lg: "0 12px 24px -4px rgba(67, 35, 35, 0.10)",
    xl: "0 20px 40px -8px rgba(67, 35, 35, 0.12)",
    primary: "0 8px 20px -4px rgba(225, 159, 0, 0.35)",
    soft: "0 2px 8px 0 rgba(67, 35, 35, 0.04)",
  },

  // ── 06. COMPONENT SPECIFICATIONS ────────────────────────────────────────
  components: {
    buttons: {
      heights: {
        xs: "28px",
        sm: "32px",
        md: "42px",
        lg: "48px",
      },
      radius: "12px",
      font: '"Altone Trial", "Altone", var(--font-montserrat), sans-serif',
      fontWeight: "600",
      primary: {
        bg: "#E19F00",
        color: "#432323",
        hoverBg: "#C28300",
        activeScale: "0.98",
      },
      secondary: {
        bg: "rgba(225, 159, 0, 0.12)",
        color: "#996400",
        border: "1px solid rgba(225, 159, 0, 0.25)",
        hoverBg: "#E19F00",
        hoverColor: "#432323",
      },
      brand: {
        bg: "#432323",
        color: "#FFFFFF",
        hoverBg: "#291313",
      },
      softWhatsApp: {
        bg: "rgba(16, 185, 129, 0.10)",
        color: "#047857",
        border: "1px solid rgba(16, 185, 129, 0.25)",
        hoverBg: "#059669",
        hoverColor: "#FFFFFF",
      },
    },

    inputs: {
      height: "44px",
      radius: "12px",
      border: "1px solid rgba(67, 35, 35, 0.15)",
      bg: "#FFFFFF",
      focusBorder: "#E19F00",
      focusRing: "0 0 0 3px rgba(225, 159, 0, 0.20)",
      padding: "0 16px",
    },

    cards: {
      radius: "16px",
      border: "1px solid rgba(67, 35, 35, 0.08)",
      bg: "#FFFFFF",
      hoverBorder: "rgba(225, 159, 0, 0.40)",
      shadow: "0 2px 8px 0 rgba(67, 35, 35, 0.04)",
      hoverShadow: "0 8px 24px -4px rgba(67, 35, 35, 0.08)",
    },

    badges: {
      radius: "8px",
      height: "22px",
      fontSize: "11px",
      fontWeight: "700",
      padding: "2px 8px",
    },
  },
} as const;

export type AxiumTokens = typeof axiumTokens;
export default axiumTokens;
