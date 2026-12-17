/** Datos del responsable: único lugar donde cambiarlos (p. ej. para sumar nombre y apellido). */
export const LEGAL_OWNER = "Eva Core (eva-core.com)";
export const LEGAL_EMAIL = "eva-core@eva-core.com";
export const LEGAL_UPDATED = "2026-12-14";

export type LegalDoc = "privacy" | "terms";

export interface LegalSection {
  title: string;
  paragraphs: string[];
}

interface LegalText {
  title: string;
  updated: string;
  back: string;
  sections: LegalSection[];
}

export const LEGAL_CONTENT: Record<"es" | "en", Record<LegalDoc, LegalText>> = {
  es: {
    privacy: {
      title: "Política de privacidad",
      updated: "Última actualización",
      back: "Volver al inicio",
      sections: [
        {
          title: "Responsable",
          paragraphs: [
            `El responsable del tratamiento de tus datos es ${LEGAL_OWNER}, desde España. Contacto: ${LEGAL_EMAIL}.`,
          ],
        },
        {
          title: "Qué datos tratamos",
          paragraphs: [
            "Datos de la cuenta: nombre, apellido y correo electrónico.",
            "Datos que cargás: movimientos, ingresos, presupuestos, servicios, metas de ahorro, categorías, bancos, monedas y preferencias.",
            "Datos de grupos: a qué workspaces pertenecés, tu rol y las invitaciones enviadas o recibidas.",
          ],
        },
        {
          title: "Para qué y con qué base legal",
          paragraphs: [
            "Usamos los datos para darte el servicio que pedís: registrar y mostrarte tus finanzas y compartirlas con tu grupo. La base legal es la ejecución de ese servicio (art. 6.1.b del RGPD).",
            "No usamos tus datos para publicidad ni los vendemos.",
          ],
        },
        {
          title: "Quién puede verlos",
          paragraphs: [
            "Los miembros de un workspace compartido ven lo que se carga en ese workspace, además de tu nombre o correo.",
            "La aplicación carga la tipografía desde Google Fonts, por lo que Google recibe tu dirección IP y datos técnicos del navegador.",
          ],
        },
        {
          title: "Cookies y almacenamiento en tu navegador",
          paragraphs: [
            "Solo usamos lo necesario para que la aplicación funcione: las cookies de sesión del servicio de inicio de sesión y, en tu navegador, el tema, el idioma, los filtros, el borrador de la configuración inicial y el aviso de cookies ya cerrado.",
            "No usamos cookies de analítica ni de publicidad.",
          ],
        },
        {
          title: "Cuánto tiempo los conservamos",
          paragraphs: [
            "Conservamos tus datos mientras tu cuenta esté activa. Podés borrar movimientos y otros registros desde la aplicación cuando quieras.",
            "Para dar de baja la cuenta y borrar tus datos, escribinos. Respondemos en un plazo máximo de un mes.",
          ],
        },
        {
          title: "Tus derechos",
          paragraphs: [
            `Podés pedir acceso, rectificación, supresión, limitación, portabilidad u oposición escribiendo a ${LEGAL_EMAIL}. Los movimientos también se pueden exportar en CSV o PDF desde la aplicación.`,
            "Si considerás que no atendimos tu pedido, podés reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).",
          ],
        },
      ],
    },
    terms: {
      title: "Condiciones de uso",
      updated: "Última actualización",
      back: "Volver al inicio",
      sections: [
        {
          title: "El servicio",
          paragraphs: [
            `Movements es una aplicación para registrar finanzas personales y de pequeños negocios, ofrecida por ${LEGAL_OWNER}. Al usarla aceptás estas condiciones.`,
          ],
        },
        {
          title: "Tu cuenta",
          paragraphs: [
            "Tenés que tener al menos 14 años. Sos responsable de cuidar tus credenciales y de lo que se haga con tu cuenta.",
            "Si invitás a alguien a un workspace, esa persona verá lo que se cargue allí.",
          ],
        },
        {
          title: "Uso permitido",
          paragraphs: [
            "No está permitido usar la aplicación para fines ilícitos, intentar acceder a datos ajenos ni interferir con su funcionamiento.",
          ],
        },
        {
          title: "No es asesoramiento financiero",
          paragraphs: [
            "Los cálculos, gráficos y proyecciones son orientativos y dependen de lo que cargues. No son asesoramiento financiero, fiscal ni contable.",
          ],
        },
        {
          title: "Disponibilidad y responsabilidad",
          paragraphs: [
            "El servicio se ofrece tal como está: puede haber interrupciones o errores. Te recomendamos exportar una copia de lo que sea importante para vos.",
            "En la medida que la ley lo permita, no respondemos por daños indirectos derivados del uso de la aplicación. Nada de esto limita tus derechos como consumidor.",
          ],
        },
        {
          title: "Baja, cambios y ley aplicable",
          paragraphs: [
            "Podés dejar de usar el servicio cuando quieras. Podemos suspender cuentas que incumplan estas condiciones. Si las cambiamos, actualizamos la fecha de esta página.",
            `Rige la ley española. Como consumidor, podés reclamar ante los tribunales de tu domicilio. Contacto: ${LEGAL_EMAIL}.`,
          ],
        },
      ],
    },
  },
  en: {
    privacy: {
      title: "Privacy policy",
      updated: "Last updated",
      back: "Back to home",
      sections: [
        {
          title: "Controller",
          paragraphs: [`The controller of your data is ${LEGAL_OWNER}, based in Spain. Contact: ${LEGAL_EMAIL}.`],
        },
        {
          title: "What we process",
          paragraphs: [
            "Account data: first name, last name and email.",
            "Data you enter: movements, incomes, budgets, services, savings goals, categories, banks, currencies and preferences.",
            "Group data: the workspaces you belong to, your role and invitations sent or received.",
          ],
        },
        {
          title: "Why, and on what legal basis",
          paragraphs: [
            "We use the data to provide the service you ask for: recording and showing your finances and sharing them with your group. The legal basis is the performance of that service (GDPR art. 6.1.b).",
            "We do not use your data for advertising and we do not sell it.",
          ],
        },
        {
          title: "Who can see it",
          paragraphs: [
            "Members of a shared workspace see what is entered in that workspace, plus your name or email.",
            "The app loads its font from Google Fonts, so Google receives your IP address and technical browser data.",
          ],
        },
        {
          title: "Cookies and browser storage",
          paragraphs: [
            "We only use what the app needs to work: the session cookies of the sign-in service and, in your browser, theme, language, filters, the initial setup draft and the dismissed cookie notice.",
            "We do not use analytics or advertising cookies.",
          ],
        },
        {
          title: "How long we keep it",
          paragraphs: [
            "We keep your data while your account is active. You can delete movements and other records in the app at any time.",
            "To close your account and delete your data, write to us. We reply within one month.",
          ],
        },
        {
          title: "Your rights",
          paragraphs: [
            `You can ask for access, rectification, erasure, restriction, portability or objection at ${LEGAL_EMAIL}. Movements can also be exported as CSV or PDF in the app.`,
            "If you think we did not handle your request, you can complain to the Spanish Data Protection Agency (www.aepd.es).",
          ],
        },
      ],
    },
    terms: {
      title: "Terms of service",
      updated: "Last updated",
      back: "Back to home",
      sections: [
        {
          title: "The service",
          paragraphs: [
            `Movements is an app to track personal and small-business finances, offered by ${LEGAL_OWNER}. By using it you accept these terms.`,
          ],
        },
        {
          title: "Your account",
          paragraphs: [
            "You must be at least 14 years old. You are responsible for your credentials and for what is done with your account.",
            "If you invite someone to a workspace, they will see what is entered there.",
          ],
        },
        {
          title: "Acceptable use",
          paragraphs: ["Do not use the app for unlawful purposes, try to access other people's data or disrupt it."],
        },
        {
          title: "Not financial advice",
          paragraphs: [
            "Calculations, charts and projections are indicative and depend on what you enter. They are not financial, tax or accounting advice.",
          ],
        },
        {
          title: "Availability and liability",
          paragraphs: [
            "The service is provided as is: there may be interruptions or errors. Export a copy of anything that matters to you.",
            "To the extent the law allows, we are not liable for indirect damages arising from use of the app. Nothing here limits your consumer rights.",
          ],
        },
        {
          title: "Closing, changes and governing law",
          paragraphs: [
            "You can stop using the service at any time. We may suspend accounts that break these terms. If we change them, we update the date on this page.",
            `Spanish law applies. As a consumer you may sue in the courts of your place of residence. Contact: ${LEGAL_EMAIL}.`,
          ],
        },
      ],
    },
  },
};
