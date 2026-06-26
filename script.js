const menuButton = document.querySelector(".menu-button");
const siteNav = document.querySelector(".site-nav");
const languageSelect = document.querySelector("#language-select");
const feedbackForm = document.querySelector("[data-feedback-form]");
const feedbackList = document.querySelector("[data-feedback-list]");
const feedbackStatus = document.querySelector("[data-feedback-status]");
const feedbackRefresh = document.querySelector("[data-feedback-refresh]");
const heroProductImage = document.querySelector("[data-hero-product-image]");
const publicCheckoutForm = document.querySelector("[data-public-checkout-form]");
const publicCheckoutStatus = document.querySelector("[data-public-checkout-status]");
const publicCheckoutStatusPage = document.querySelector("[data-public-checkout-status-page]");
const page = document.body.dataset.page || "home";
const defaultText = {};
const defaultAttrs = {};
const latestPublicCheckoutTokenKey = "localchat-public-checkout:latest-idempotency-key";
const feedbackState = {
  items: [],
  loaded: false,
};
const checkoutStatusState = {
  token: null,
  result: null,
  loading: false,
  messageKey: null,
  tone: "pending",
};
const feedbackEndpoint = window.LOCALCHAT_FEEDBACK_API
  || (["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? "http://localhost:8787/api/feedback"
    : "/api/feedback");
const publicCheckoutEndpoint = window.LOCALCHAT_PUBLIC_CHECKOUT_API
  || (["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? "http://127.0.0.1:8781/commerce/public/self-service/stripe/checkout-sessions"
    : "/commerce/public/self-service/stripe/checkout-sessions");
const publicCheckoutStatusEndpoint = window.LOCALCHAT_PUBLIC_CHECKOUT_STATUS_API
  || (["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? "http://127.0.0.1:8781/commerce/public/self-service/stripe/checkout-sessions/status"
    : "/commerce/public/self-service/stripe/checkout-sessions/status");

const pageMetaText = {
  en: {
    privacyTitle: "LocalChat Privacy Policy",
    privacyDescription: "LocalChat Privacy Policy: how LocalChat handles local discovery, chat, file transfer, calls, permissions, feedback, and download data.",
    termsTitle: "LocalChat Terms of Use",
    termsDescription: "LocalChat Terms of Use: acceptable use, local transfer responsibilities, feedback rules, and abuse reporting.",
    termsOfUse: "Terms of use",
  },
  es: {
    privacyTitle: "Política de privacidad de LocalChat",
    privacyDescription: "Política de privacidad de LocalChat: descubrimiento local, chat, transferencia de archivos, llamadas, permisos, comentarios y descargas.",
    termsTitle: "Términos de uso de LocalChat",
    termsDescription: "Términos de uso de LocalChat: uso aceptable, responsabilidad en transferencias locales, reglas de comentarios y reportes de abuso.",
    termsOfUse: "Términos de uso",
  },
  fr: {
    privacyTitle: "Politique de confidentialité de LocalChat",
    privacyDescription: "Politique de confidentialité de LocalChat : découverte locale, chat, transfert de fichiers, appels, autorisations, avis et téléchargements.",
    termsTitle: "Conditions d'utilisation de LocalChat",
    termsDescription: "Conditions d'utilisation de LocalChat : usage acceptable, responsabilités de transfert local, règles d'avis et signalement d'abus.",
    termsOfUse: "Conditions d'utilisation",
  },
  ja: {
    privacyTitle: "LocalChat プライバシーポリシー",
    privacyDescription: "LocalChat のプライバシーポリシー: ローカル検出、チャット、ファイル転送、通話、権限、フィードバック、ダウンロードデータの扱い。",
    termsTitle: "LocalChat 利用規約",
    termsDescription: "LocalChat 利用規約: 許容される利用、ローカル転送の責任、フィードバック規則、悪用報告。",
    termsOfUse: "利用規約",
  },
  ko: {
    privacyTitle: "LocalChat 개인정보 처리방침",
    privacyDescription: "LocalChat 개인정보 처리방침: 로컬 검색, 채팅, 파일 전송, 통화, 권한, 피드백 및 다운로드 데이터 처리.",
    termsTitle: "LocalChat 이용 약관",
    termsDescription: "LocalChat 이용 약관: 허용되는 사용, 로컬 전송 책임, 피드백 규칙 및 악용 신고.",
    termsOfUse: "이용 약관",
  },
  ru: {
    privacyTitle: "Политика конфиденциальности LocalChat",
    privacyDescription: "Политика конфиденциальности LocalChat: локальное обнаружение, чат, передача файлов, звонки, разрешения, отзывы и загрузки.",
    termsTitle: "Условия использования LocalChat",
    termsDescription: "Условия использования LocalChat: допустимое использование, ответственность за локальные передачи, правила отзывов и сообщения о злоупотреблениях.",
    termsOfUse: "Условия использования",
  },
  zh: {
    privacyTitle: "LocalChat 隐私政策",
    privacyDescription: "LocalChat 隐私政策：说明本地发现、聊天、文件传输、通话、权限、反馈和下载数据的处理方式。",
    termsTitle: "LocalChat 使用条款",
    termsDescription: "LocalChat 使用条款：可接受使用、本地传输责任、反馈规则和滥用举报。",
    termsOfUse: "使用条款",
  },
};

function pageTitleFor(lang, homeTitle) {
  if (page === "privacy") return pageMetaText[lang]?.privacyTitle || pageMetaText.en.privacyTitle;
  if (page === "terms") return pageMetaText[lang]?.termsTitle || pageMetaText.en.termsTitle;
  return homeTitle;
}

function pageDescriptionFor(lang, homeDescription) {
  if (page === "privacy") return pageMetaText[lang]?.privacyDescription || pageMetaText.en.privacyDescription;
  if (page === "terms") return pageMetaText[lang]?.termsDescription || pageMetaText.en.termsDescription;
  return homeDescription;
}

const languages = {
  en: {
    metaTitle: pageTitleFor("en", "LocalChat - Chat and file transfer on your local network"),
    metaDescription: pageDescriptionFor("en", "LocalChat connects phones and computers on the same local network for chat, file transfer, and LAN calls. No account. No cloud upload."),
    feedbackEmpty: "No public feedback yet. Be the first to leave a suggestion.",
    feedbackUnavailable: "The feedback area is not available right now. You can also email feedback@localchat.me.",
    feedbackMessageRequired: "Please write at least 10 characters of feedback.",
    feedbackSubmitting: "Posting...",
    feedbackPosted: "Thanks, your feedback is now in the public area.",
    feedbackPending: "Thanks, your feedback was saved and will appear after review.",
    feedbackMailFallback: "We could not post that yet. Send your feedback to feedback@localchat.me.",
    feedbackAnonymous: "Anonymous user",
    feedbackCategorySuggestion: "Suggestion",
    feedbackCategoryBug: "Bug report",
    feedbackCategoryPlatform: "Platform request",
    feedbackCategoryQuestion: "Question",
    checkoutSubmitting: "Creating a secure hosted checkout...",
    checkoutRedirecting: "Stripe Checkout is ready. Redirecting...",
    checkoutValidationRequired: "Add an event or venue id and display name before opening checkout.",
    checkoutUnavailable: "Checkout is not available yet. Check the event id, pilot region, or try again later.",
    checkoutStatusChecking: "Checking status",
    checkoutStatusNoTokenTitle: "No checkout token found",
    checkoutStatusNoTokenCopy: "Open checkout from this browser so LocalChat can check the redacted payment status.",
    checkoutStatusNoTokenNextStep: "Return to Event Pack checkout",
    checkoutStatusPendingBadge: "Waiting",
    checkoutStatusReadyBadge: "Checkout ready",
    checkoutStatusPaidBadge: "Processing",
    checkoutStatusReviewBadge: "Manual review",
    checkoutStatusIssuedBadge: "Issued",
    checkoutStatusAttentionBadge: "Needs attention",
    checkoutStatusUnavailableBadge: "Unavailable",
    checkoutStatusPendingTitle: "Waiting for checkout setup",
    checkoutStatusReadyTitle: "Stripe Checkout is ready",
    checkoutStatusPaymentPendingTitle: "Waiting for verified payment",
    checkoutStatusProcessingGrantTitle: "Preparing signed access",
    checkoutStatusManualReviewTitle: "Manual review in progress",
    checkoutStatusIssuedTitle: "Signed access is ready",
    checkoutStatusRevokedTitle: "Access is no longer active",
    checkoutStatusExpiredTitle: "This Event Pack expired",
    checkoutStatusCancelledStatusTitle: "Checkout was cancelled",
    checkoutStatusFailedTitle: "Checkout needs support",
    checkoutStatusPendingCopy: "The checkout record exists, but the hosted Stripe session is not linked yet.",
    checkoutStatusReadyCopy: "Open the hosted Stripe Checkout session to complete payment.",
    checkoutStatusPaymentPendingCopy: "Payment has not been verified yet. If you just paid, wait a moment and refresh.",
    checkoutStatusProcessingGrantCopy: "Payment was accepted and LocalChat is preparing the signed control-plane grant.",
    checkoutStatusManualReviewCopy: "The payment is verified, but an operator needs to review this order before access is issued.",
    checkoutStatusIssuedCopy: "Return to LocalChat and refresh the control-plane status to unlock the signed grant.",
    checkoutStatusRevokedCopy: "This access has been revoked. Contact support if this looks wrong.",
    checkoutStatusExpiredCopy: "The paid Event Pack window has ended. Start a new checkout for another event.",
    checkoutStatusCancelledStatusCopy: "This checkout did not complete. Start a new checkout when you are ready.",
    checkoutStatusFailedCopy: "LocalChat could not complete this checkout flow. Contact support with the event or venue id.",
    checkoutStatusLookupFailedTitle: "Could not check status",
    checkoutStatusLookupFailedCopy: "The status service is not available right now. Try again in a moment.",
    checkoutStatusNextOpenStripe: "Complete Stripe Checkout",
    checkoutStatusNextCompleteStripe: "Finish payment in Stripe",
    checkoutStatusNextWaitWebhook: "Wait for webhook verification",
    checkoutStatusNextReview: "Wait for operator review",
    checkoutStatusNextGrant: "Wait for signed grant issuance",
    checkoutStatusNextRefresh: "Return to LocalChat and refresh",
    checkoutStatusNextSupport: "Contact support",
    checkoutStatusNextStartNew: "Start a new checkout when ready",
    privacyPolicy: "Privacy policy",
    termsOfUse: "Terms of use",
  },
  es: {
    metaTitle: page === "privacy"
      ? "Política de privacidad de LocalChat"
      : "LocalChat - Chat y transferencia de archivos en tu red local",
    metaDescription: page === "privacy"
      ? "Política de privacidad de LocalChat: descubrimiento local, chat, transferencia de archivos, llamadas, permisos y descargas."
      : "LocalChat conecta teléfonos y computadoras en la misma red local para chat, archivos y llamadas LAN. Sin cuenta. Sin subir a la nube.",
    openNav: "Abrir navegación",
    navProduct: "Producto",
    navSecurity: "Seguridad",
    navDownload: "Descargar",
    navHelp: "Ayuda",
    navFeedback: "Comentarios",
    language: "Idioma",
    downloadApp: "Descargar app",
    eyebrow: "LAN primero · Local por defecto",
    heroTitle1: "Chat y transferencia",
    heroTitle2: "en tu red local",
    heroCopy: "LocalChat conecta teléfonos y computadoras en la misma Wi-Fi o red local. Sin cuenta, sin subir a la nube. Descubre dispositivos cercanos o escanea un código para enviar mensajes, multimedia, archivos e iniciar llamadas LAN directamente.",
    downloadMacos: "Descargar macOS",
    downloadWindows: "Descargar Windows",
    harmonyPending: "Descargar HarmonyOS",
    heroImageAlt: "Interfaces de LocalChat en escritorio y móvil con dispositivos cercanos, mensajes y progreso de transferencia",
    trustLocalTitle: "Totalmente local",
    trustLocalCopy: "Los datos se mueven entre tus dispositivos sin pasar por un servidor en la nube.",
    trustFastTitle: "Transferencia rápida",
    trustFastCopy: "Usa la velocidad de la LAN para archivos grandes, carpetas, capturas y envíos rápidos.",
    trustSafeTitle: "Controlado y confiable",
    trustSafeCopy: "Conecta por escaneo, dirección manual o descubrimiento local, siempre bajo tu control.",
    productTitle: "Un espacio de transferencia local listo al abrir",
    featureDiscoverTitle: "Encuentra dispositivos cercanos",
    featureDiscoverCopy: "Descubre automáticamente teléfonos y computadoras en la misma LAN, o introduce una dirección manual.",
    featureQrTitle: "Escanea para conectar",
    featureQrCopy: "Escanea un QR del escritorio desde el teléfono o introduce un código para crear una sesión confiable.",
    featureChatTitle: "Chat + archivos",
    featureChatCopy: "Mensajes, enlaces, imágenes, videos, notas de voz, capturas y archivos en una conversación.",
    featureCallTitle: "Llamadas LAN",
    featureCallCopy: "Inicia llamadas de voz o video cuando ambos dispositivos estén en línea, con señalización local cifrada.",
    workflowTitle: "Empieza en tres pasos simples",
    workflowOneTitle: "Elige un dispositivo",
    workflowOneCopy: "Selecciona una computadora, teléfono o grupo entre los dispositivos cercanos.",
    workflowTwoTitle: "Envía contenido",
    workflowTwoCopy: "Escribe un mensaje o arrastra archivos directamente a la ventana.",
    workflowThreeTitle: "Recibe localmente",
    workflowThreeCopy: "El otro dispositivo acepta y guarda el archivo localmente, con el registro en el chat.",
    securityTitle: "Envía archivos a dispositivos cercanos sin subirlos primero.",
    securityCopy: "El límite predeterminado de LocalChat es tu red local. No requiere cuenta de internet, no sube archivos a un servicio intermedio y no deja que dispositivos desconocidos envíen archivos sin tu acción.",
    securityPointOneTitle: "Sin nube intermedia",
    securityPointOneCopy: "Archivos y mensajes se transfieren entre tus dispositivos.",
    securityPointTwoTitle: "Señalización local cifrada",
    securityPointTwoCopy: "La negociación de chat y llamadas usa un canal cifrado de la app.",
    securityPointThreeTitle: "Tú controlas la recepción",
    securityPointThreeCopy: "Conexiones, aceptaciones y ubicaciones de guardado están bajo tu control.",
    downloadTitle: "Descargar LocalChat",
    downloadCopy: "Soporte multiplataforma para transferencias cercanas en tu LAN.",
    versionMacosReleased: "Versión 1.0.9 · 2026-06-24",
    versionReleased: "Versión 1.0.9 · 2026-06-24",
    versionPreparing: "Versión 1.0.4 · preparando",
    comingSoon: "Próximamente",
    downloadIos: "Descargar paquete iOS",
    downloadApk: "Descargar APK",
    macosReq: "macOS 13 o posterior",
    windowsReq: "Windows 10 o posterior",
    iosReq: "iOS 14 o posterior",
    androidReq: "Android 8.0 o posterior",
    harmonyCardStatus: "Versión 1.0.9 · 2026-06-24",
    viewProgress: "Descargar HarmonyOS",
    harmonyReq: "Paquete HarmonyOS NEXT para dispositivos compatibles",
    reassurance: "LocalChat no requiere una cuenta de internet, y chats, archivos y llamadas se transfieren entre los dispositivos que eliges.",
    helpTitle: "Comprueba esto antes de empezar",
    helpConnectTitle: "¿No encuentras un dispositivo?",
    helpConnectCopy: "Asegúrate de que ambos dispositivos estén en la misma Wi-Fi o LAN y que el acceso a red local esté permitido.",
    helpSpeedTitle: "¿La transferencia va lenta?",
    helpSpeedCopy: "Desactiva VPN, redes de invitados o aislamiento de clientes, y usa el mismo router.",
    helpCrossTitle: "¿Necesitas transferencia multiplataforma?",
    helpCrossCopy: "Abre LocalChat en ambos dispositivos y conecta por cercanos, QR o dirección manual.",
    feedbackTitle: "Deja una sugerencia para LocalChat",
    feedbackCopy: "Cuéntanos qué te bloqueó, qué te resultó útil o qué quieres que LocalChat soporte después. Los mensajes públicos ayudan a otros usuarios a seguir las mismas preguntas del producto.",
    feedbackNameLabel: "Nombre",
    feedbackNamePlaceholder: "Usuario anónimo",
    feedbackCategoryLabel: "Tema",
    feedbackCategorySuggestion: "Sugerencia",
    feedbackCategoryBug: "Error",
    feedbackCategoryPlatform: "Solicitud de plataforma",
    feedbackCategoryQuestion: "Pregunta",
    feedbackMessageLabel: "Mensaje",
    feedbackMessagePlaceholder: "Comparte tu idea o comentario...",
    feedbackContactLabel: "Contacto (opcional, no público)",
    feedbackContactPlaceholder: "Email o usuario social",
    feedbackSubmit: "Publicar comentario",
    feedbackNote: "Los comentarios se revisan antes de aparecer públicamente. No incluyas contraseñas, direcciones de red privadas ni archivos personales.",
    feedbackRecentTitle: "Comentarios recientes",
    feedbackRefresh: "Actualizar comentarios",
    feedbackLoading: "Cargando mensajes recientes...",
    feedbackEmpty: "Aún no hay comentarios públicos. Sé la primera persona en dejar una sugerencia.",
    feedbackUnavailable: "El área de comentarios no está disponible ahora. También puedes escribir a feedback@localchat.me.",
    feedbackMessageRequired: "Escribe al menos 10 caracteres de comentario.",
    feedbackSubmitting: "Publicando...",
    feedbackPosted: "Gracias, tu comentario ya está en el área pública.",
    feedbackPending: "Gracias, tu comentario quedó guardado y aparecerá después de revisión.",
    feedbackMailFallback: "No pudimos publicar ahora. Envía tu comentario a feedback@localchat.me.",
    feedbackAnonymous: "Usuario anónimo",
    privacyPolicy: "Política de privacidad",
    backTop: "Volver arriba",
    backHome: "Volver al inicio",
    ...privacyEs(),
  },
  fr: {
    metaTitle: page === "privacy"
      ? "Politique de confidentialité de LocalChat"
      : "LocalChat - Chat et transfert de fichiers sur votre réseau local",
    metaDescription: page === "privacy"
      ? "Politique de confidentialité de LocalChat : découverte locale, chat, transfert de fichiers, appels, autorisations et données de téléchargement."
      : "LocalChat connecte téléphones et ordinateurs sur le même réseau local pour chatter, transférer des fichiers et passer des appels LAN. Sans compte. Sans envoi au cloud.",
    openNav: "Ouvrir la navigation",
    navProduct: "Produit",
    navSecurity: "Sécurité",
    navDownload: "Télécharger",
    navHelp: "Aide",
    navFeedback: "Avis",
    language: "Langue",
    downloadApp: "Télécharger l'app",
    eyebrow: "LAN d'abord · Local par défaut",
    heroTitle1: "Chat et transfert de fichiers",
    heroTitle2: "sur votre réseau local",
    heroCopy: "LocalChat connecte téléphones et ordinateurs sur le même Wi-Fi ou réseau local. Sans compte, sans envoi au cloud. Trouvez les appareils proches ou scannez un code, puis envoyez messages, médias, fichiers et lancez des appels LAN directement.",
    downloadMacos: "Télécharger macOS",
    downloadWindows: "Télécharger Windows",
    harmonyPending: "Télécharger HarmonyOS",
    heroImageAlt: "Interfaces desktop et mobile de LocalChat montrant des appareils proches, des messages et la progression de transfert",
    trustLocalTitle: "Entièrement local",
    trustLocalCopy: "Les données passent entre vos appareils sans traverser un serveur cloud.",
    trustFastTitle: "Transfert rapide",
    trustFastCopy: "Utilisez la vitesse du LAN pour les gros fichiers, dossiers, captures et échanges rapides.",
    trustSafeTitle: "Contrôlé et fiable",
    trustSafeCopy: "Connexion par scan, adresse manuelle ou découverte locale, toujours sous votre contrôle.",
    productTitle: "Un espace de transfert local prêt dès l'ouverture",
    featureDiscoverTitle: "Trouver les appareils proches",
    featureDiscoverCopy: "Découvrez automatiquement ordinateurs et téléphones sur le même LAN, ou saisissez une adresse manuellement.",
    featureQrTitle: "Scanner pour connecter",
    featureQrCopy: "Scannez un QR desktop depuis le téléphone, ou saisissez un code pour créer une session fiable.",
    featureChatTitle: "Chat + fichiers",
    featureChatCopy: "Messages, liens, images, vidéos, notes vocales, captures et fichiers restent dans une conversation.",
    featureCallTitle: "Appels LAN",
    featureCallCopy: "Lancez des appels audio ou vidéo lorsque les deux appareils sont en ligne, avec signalisation chiffrée locale.",
    workflowTitle: "Commencez en trois étapes simples",
    workflowOneTitle: "Choisir un appareil",
    workflowOneCopy: "Sélectionnez un ordinateur, un téléphone ou un groupe parmi les appareils proches.",
    workflowTwoTitle: "Envoyer du contenu",
    workflowTwoCopy: "Tapez un message ou glissez des fichiers directement dans la fenêtre.",
    workflowThreeTitle: "Recevoir localement",
    workflowThreeCopy: "L'autre appareil accepte et enregistre le fichier localement, avec le transfert conservé dans l'historique.",
    securityTitle: "Envoyez des fichiers aux appareils proches sans les téléverser d'abord.",
    securityCopy: "La limite par défaut de LocalChat est votre réseau local. Aucun compte internet requis, aucun fichier envoyé à un relais, et aucun appareil inconnu ne peut déposer de fichiers sans votre action.",
    securityPointOneTitle: "Pas de relais cloud",
    securityPointOneCopy: "Les fichiers et messages sont transférés entre vos appareils.",
    securityPointTwoTitle: "Signalisation locale chiffrée",
    securityPointTwoCopy: "La négociation des chats et appels utilise un canal chiffré de l'app.",
    securityPointThreeTitle: "Vous contrôlez la réception",
    securityPointThreeCopy: "Connexions, acceptations et emplacements d'enregistrement restent sous votre contrôle.",
    downloadTitle: "Télécharger LocalChat",
    downloadCopy: "Support multiplateforme pour des transferts proches fluides sur votre LAN.",
    versionMacosReleased: "Version 1.0.9 · 2026-06-24",
    versionReleased: "Version 1.0.9 · 2026-06-24",
    versionPreparing: "Version 1.0.4 · en préparation",
    comingSoon: "Bientôt disponible",
    downloadIos: "Télécharger le paquet iOS",
    downloadApk: "Télécharger l'APK",
    macosReq: "macOS 13 ou plus récent",
    windowsReq: "Windows 10 ou plus récent",
    iosReq: "iOS 14 ou plus récent",
    androidReq: "Android 8.0 ou plus récent",
    harmonyCardStatus: "Version 1.0.9 · 2026-06-24",
    viewProgress: "Télécharger HarmonyOS",
    harmonyReq: "Paquet HarmonyOS NEXT pour appareils compatibles",
    reassurance: "LocalChat ne nécessite pas de compte internet, et chats, fichiers et appels circulent entre les appareils que vous choisissez.",
    helpTitle: "À vérifier avant de commencer",
    helpConnectTitle: "Vous ne trouvez pas un appareil ?",
    helpConnectCopy: "Vérifiez que les deux appareils sont sur le même Wi-Fi ou LAN et que l'accès au réseau local est autorisé.",
    helpSpeedTitle: "Le transfert est lent ?",
    helpSpeedCopy: "Désactivez VPN, réseau invité ou isolation client, et utilisez le même routeur.",
    helpCrossTitle: "Besoin de transfert multiplateforme ?",
    helpCrossCopy: "Ouvrez LocalChat sur les deux appareils et connectez-vous par proximité, QR ou adresse manuelle.",
    feedbackTitle: "Laisser une suggestion pour LocalChat",
    feedbackCopy: "Dites-nous ce qui vous bloque, ce qui vous aide, ou ce que LocalChat devrait prendre en charge ensuite. Les messages publics aident les autres utilisateurs à suivre les mêmes questions produit.",
    feedbackNameLabel: "Nom",
    feedbackNamePlaceholder: "Utilisateur anonyme",
    feedbackCategoryLabel: "Sujet",
    feedbackCategorySuggestion: "Suggestion",
    feedbackCategoryBug: "Rapport de bug",
    feedbackCategoryPlatform: "Demande de plateforme",
    feedbackCategoryQuestion: "Question",
    feedbackMessageLabel: "Message",
    feedbackMessagePlaceholder: "Partagez votre idée ou retour...",
    feedbackContactLabel: "Contact (facultatif, non public)",
    feedbackContactPlaceholder: "Email ou compte social",
    feedbackSubmit: "Publier le commentaire",
    feedbackNote: "Les avis sont examinés avant publication. N'incluez pas de mots de passe, adresses réseau privées ou fichiers personnels.",
    feedbackRecentTitle: "Avis récents",
    feedbackRefresh: "Actualiser les avis",
    feedbackLoading: "Chargement des messages récents...",
    feedbackEmpty: "Aucun avis public pour le moment. Soyez la première personne à laisser une suggestion.",
    feedbackUnavailable: "La zone d'avis n'est pas disponible maintenant. Vous pouvez aussi écrire à feedback@localchat.me.",
    feedbackMessageRequired: "Veuillez écrire au moins 10 caractères de retour.",
    feedbackSubmitting: "Publication...",
    feedbackPosted: "Merci, votre retour est maintenant dans la zone publique.",
    feedbackPending: "Merci, votre retour a été enregistré et apparaîtra après vérification.",
    feedbackMailFallback: "Impossible de publier pour l'instant. Envoyez votre retour à feedback@localchat.me.",
    feedbackAnonymous: "Utilisateur anonyme",
    privacyPolicy: "Politique de confidentialité",
    backTop: "Retour en haut",
    backHome: "Retour à l'accueil",
    ...privacyFr(),
  },
  ja: {
    metaTitle: page === "privacy"
      ? "LocalChat プライバシーポリシー"
      : "LocalChat - ローカルネットワークでチャットとファイル転送",
    metaDescription: page === "privacy"
      ? "LocalChat のプライバシーポリシー: ローカル検出、チャット、ファイル転送、通話、権限、ダウンロードデータの扱い。"
      : "LocalChat は同じローカルネットワーク上のスマートフォンとコンピューターを接続します。アカウント不要、クラウドアップロード不要。",
    openNav: "ナビゲーションを開く",
    navProduct: "製品",
    navSecurity: "安全性",
    navDownload: "ダウンロード",
    navHelp: "ヘルプ",
    navFeedback: "フィードバック",
    language: "言語",
    downloadApp: "アプリをダウンロード",
    eyebrow: "LAN 優先 · 標準でローカル",
    heroTitle1: "チャットとファイル転送",
    heroTitle2: "ローカルネットワークで",
    heroCopy: "LocalChat は同じ Wi-Fi またはローカルネットワーク上のスマートフォンとコンピューターを接続します。アカウント不要、クラウドアップロード不要。近くのデバイスを見つけるかコードをスキャンして、メッセージ、メディア、ファイル、LAN 通話を直接利用できます。",
    downloadMacos: "macOS をダウンロード",
    downloadWindows: "Windows をダウンロード",
    harmonyPending: "HarmonyOS をダウンロード",
    heroImageAlt: "近くのデバイス、チャット、ファイル転送進捗を表示する LocalChat のデスクトップとモバイル画面",
    trustLocalTitle: "完全にローカル",
    trustLocalCopy: "データはクラウドサーバーを経由せず、あなたのデバイス間で移動します。",
    trustFastTitle: "高速転送",
    trustFastCopy: "大きなファイル、フォルダー、スクリーンショット、すばやい受け渡しに LAN 速度を使えます。",
    trustSafeTitle: "制御された信頼接続",
    trustSafeCopy: "スキャン、手動アドレス、ローカル検出で接続し、常にあなたが操作します。",
    productTitle: "開いてすぐ使えるローカル転送ワークスペース",
    featureDiscoverTitle: "近くのデバイスを検出",
    featureDiscoverCopy: "同じ LAN 上のコンピューターやスマートフォンを自動検出し、手動アドレスにも対応します。",
    featureQrTitle: "スキャンして接続",
    featureQrCopy: "スマートフォンでデスクトップの QR をスキャン、または接続コードを入力して信頼セッションを作成します。",
    featureChatTitle: "チャット + ファイル",
    featureChatCopy: "メッセージ、リンク、画像、動画、音声メモ、スクリーンショット、ファイルを 1 つの会話にまとめます。",
    featureCallTitle: "LAN 通話",
    featureCallCopy: "両方のデバイスがオンラインなら、ローカル暗号化チャネルで音声/ビデオ通話を開始できます。",
    workflowTitle: "3 つの簡単なステップで開始",
    workflowOneTitle: "デバイスを選択",
    workflowOneCopy: "近くのデバイスからコンピューター、スマートフォン、グループを選びます。",
    workflowTwoTitle: "コンテンツを送信",
    workflowTwoCopy: "メッセージを入力するか、ファイルをウィンドウにドラッグします。",
    workflowThreeTitle: "ローカルに受信",
    workflowThreeCopy: "相手のデバイスが承認してローカル保存し、転送はチャット履歴に残ります。",
    securityTitle: "まずクラウドへアップロードせず、近くのデバイスへ送信。",
    securityCopy: "LocalChat の標準境界はローカルネットワークです。インターネットアカウント不要、リレーサービスへのファイルアップロードなし、未知のデバイスが勝手に投げ込むこともありません。",
    securityPointOneTitle: "クラウドリレーなし",
    securityPointOneCopy: "ファイルとメッセージはデバイス間で転送されます。",
    securityPointTwoTitle: "暗号化されたローカル信号",
    securityPointTwoCopy: "チャットと通話のネゴシエーションはアプリの暗号化チャネルを使います。",
    securityPointThreeTitle: "受信はあなたが制御",
    securityPointThreeCopy: "接続、承認、保存先はあなたが管理します。",
    downloadTitle: "LocalChat をダウンロード",
    downloadCopy: "LAN 上の近距離転送をスムーズにするクロスプラットフォーム対応。",
    versionMacosReleased: "バージョン 1.0.9 · 2026-06-24",
    versionReleased: "バージョン 1.0.9 · 2026-06-24",
    versionPreparing: "バージョン 1.0.4 · 準備中",
    comingSoon: "近日提供",
    downloadIos: "iOS パッケージをダウンロード",
    downloadApk: "APK をダウンロード",
    macosReq: "macOS 13 以降",
    windowsReq: "Windows 10 以降",
    iosReq: "iOS 14 以降",
    androidReq: "Android 8.0 以降",
    harmonyCardStatus: "バージョン 1.0.9 · 2026-06-24",
    viewProgress: "HarmonyOS をダウンロード",
    harmonyReq: "対応デバイス向け HarmonyOS NEXT パッケージ",
    reassurance: "LocalChat はインターネットアカウント不要で、チャット、ファイル、通話は選択したデバイス間で転送されます。",
    helpTitle: "開始前に確認すること",
    helpConnectTitle: "デバイスが見つかりませんか？",
    helpConnectCopy: "両方のデバイスが同じ Wi-Fi または LAN にあり、ローカルネットワークアクセスが許可されていることを確認してください。",
    helpSpeedTitle: "転送が遅いですか？",
    helpSpeedCopy: "VPN、ゲストネットワーク、クライアント分離をオフにし、同じルーターに接続してください。",
    helpCrossTitle: "クロスプラットフォーム転送が必要ですか？",
    helpCrossCopy: "両方のデバイスで LocalChat を開き、近くのデバイス、QR、手動アドレスで接続します。",
    feedbackTitle: "LocalChat への提案を残す",
    feedbackCopy: "困った点、役に立った点、次に対応してほしいことを教えてください。公開メッセージは、他のユーザーが同じ製品課題を追う助けになります。",
    feedbackNameLabel: "名前",
    feedbackNamePlaceholder: "匿名ユーザー",
    feedbackCategoryLabel: "トピック",
    feedbackCategorySuggestion: "提案",
    feedbackCategoryBug: "不具合報告",
    feedbackCategoryPlatform: "プラットフォーム要望",
    feedbackCategoryQuestion: "質問",
    feedbackMessageLabel: "メッセージ",
    feedbackMessagePlaceholder: "アイデアやフィードバックを共有...",
    feedbackContactLabel: "連絡先（任意・非公開）",
    feedbackContactPlaceholder: "メールまたは SNS アカウント",
    feedbackSubmit: "投稿する",
    feedbackNote: "フィードバックは公開前に確認されます。パスワード、プライベートネットワークアドレス、個人ファイルを含めないでください。",
    feedbackRecentTitle: "最近のフィードバック",
    feedbackRefresh: "フィードバックを更新",
    feedbackLoading: "最近のメッセージを読み込み中...",
    feedbackEmpty: "公開フィードバックはまだありません。最初の提案を投稿できます。",
    feedbackUnavailable: "現在フィードバック欄を利用できません。feedback@localchat.me へメールでも送れます。",
    feedbackMessageRequired: "10 文字以上のフィードバックを入力してください。",
    feedbackSubmitting: "投稿中...",
    feedbackPosted: "ありがとうございます。フィードバックを公開欄に投稿しました。",
    feedbackPending: "ありがとうございます。フィードバックは保存され、確認後に表示されます。",
    feedbackMailFallback: "現在投稿できません。feedback@localchat.me へ送ってください。",
    feedbackAnonymous: "匿名ユーザー",
    privacyPolicy: "プライバシーポリシー",
    backTop: "トップへ戻る",
    backHome: "ホームへ戻る",
    ...privacyJa(),
  },
  ko: {
    metaTitle: page === "privacy"
      ? "LocalChat 개인정보 처리방침"
      : "LocalChat - 로컬 네트워크에서 채팅과 파일 전송",
    metaDescription: page === "privacy"
      ? "LocalChat 개인정보 처리방침: 로컬 검색, 채팅, 파일 전송, 통화, 권한, 다운로드 데이터 처리 방식."
      : "LocalChat은 같은 로컬 네트워크의 휴대폰과 컴퓨터를 연결해 채팅, 파일 전송, LAN 통화를 제공합니다. 계정 없음. 클라우드 업로드 없음.",
    openNav: "내비게이션 열기",
    navProduct: "제품",
    navSecurity: "보안",
    navDownload: "다운로드",
    navHelp: "도움말",
    navFeedback: "피드백",
    language: "언어",
    downloadApp: "앱 다운로드",
    eyebrow: "LAN 우선 · 기본은 로컬",
    heroTitle1: "채팅과 파일 전송",
    heroTitle2: "로컬 네트워크에서",
    heroCopy: "LocalChat은 같은 Wi-Fi 또는 로컬 네트워크의 휴대폰과 컴퓨터를 연결합니다. 계정도 클라우드 업로드도 없습니다. 가까운 기기를 찾거나 코드를 스캔한 뒤 메시지, 미디어, 파일을 보내고 LAN 통화를 바로 시작하세요.",
    downloadMacos: "macOS 다운로드",
    downloadWindows: "Windows 다운로드",
    harmonyPending: "HarmonyOS 다운로드",
    heroImageAlt: "가까운 기기, 채팅 메시지, 파일 전송 진행률을 보여주는 LocalChat 데스크톱 및 모바일 화면",
    trustLocalTitle: "완전한 로컬",
    trustLocalCopy: "데이터는 클라우드 서버를 거치지 않고 기기 사이에서 이동합니다.",
    trustFastTitle: "빠른 전송",
    trustFastCopy: "대용량 파일, 폴더, 스크린샷, 빠른 전달에 LAN 속도를 활용하세요.",
    trustSafeTitle: "제어 가능한 신뢰 연결",
    trustSafeCopy: "스캔, 수동 주소, 로컬 검색으로 연결하고 사용자가 직접 제어합니다.",
    productTitle: "열자마자 사용할 수 있는 로컬 전송 작업 공간",
    featureDiscoverTitle: "가까운 기기 찾기",
    featureDiscoverCopy: "같은 LAN의 컴퓨터와 휴대폰을 자동으로 찾거나 주소를 직접 입력할 수 있습니다.",
    featureQrTitle: "스캔하여 연결",
    featureQrCopy: "휴대폰으로 데스크톱 QR 코드를 스캔하거나 연결 코드를 입력해 신뢰 세션을 만드세요.",
    featureChatTitle: "채팅 + 파일",
    featureChatCopy: "메시지, 링크, 이미지, 동영상, 음성 메모, 스크린샷, 파일을 하나의 대화에 보관합니다.",
    featureCallTitle: "LAN 통화",
    featureCallCopy: "두 기기가 온라인이면 로컬 암호화 채널을 통해 음성 또는 영상 통화를 시작할 수 있습니다.",
    workflowTitle: "세 단계로 간단히 시작",
    workflowOneTitle: "기기 선택",
    workflowOneCopy: "가까운 기기 목록에서 컴퓨터, 휴대폰 또는 그룹을 선택합니다.",
    workflowTwoTitle: "콘텐츠 보내기",
    workflowTwoCopy: "메시지를 입력하거나 파일을 창으로 바로 끌어다 놓습니다.",
    workflowThreeTitle: "로컬로 받기",
    workflowThreeCopy: "상대 기기가 수락하고 파일을 로컬에 저장하며, 전송 기록은 채팅에 남습니다.",
    securityTitle: "파일을 먼저 클라우드에 올리지 않고 가까운 기기로 보내세요.",
    securityCopy: "LocalChat의 기본 경계는 로컬 네트워크입니다. 인터넷 계정이 필요 없고, 파일을 중계 서비스에 업로드하지 않으며, 알 수 없는 기기가 사용자 동의 없이 파일을 보낼 수 없습니다.",
    securityPointOneTitle: "클라우드 중계 없음",
    securityPointOneCopy: "파일과 메시지는 기기 사이에서 전송됩니다.",
    securityPointTwoTitle: "암호화된 로컬 신호",
    securityPointTwoCopy: "채팅과 통화 협상은 앱의 암호화 채널을 사용합니다.",
    securityPointThreeTitle: "수신은 사용자가 제어",
    securityPointThreeCopy: "연결, 수락, 저장 위치를 사용자가 관리합니다.",
    downloadTitle: "LocalChat 다운로드",
    downloadCopy: "LAN에서 매끄러운 근거리 전송을 위한 크로스 플랫폼 지원.",
    versionMacosReleased: "버전 1.0.9 · 2026-06-24",
    versionReleased: "버전 1.0.9 · 2026-06-24",
    versionPreparing: "버전 1.0.4 · 준비 중",
    comingSoon: "곧 제공",
    downloadIos: "iOS 패키지 다운로드",
    downloadApk: "APK 다운로드",
    macosReq: "macOS 13 이상",
    windowsReq: "Windows 10 이상",
    iosReq: "iOS 14 이상",
    androidReq: "Android 8.0 이상",
    harmonyCardStatus: "버전 1.0.9 · 2026-06-24",
    viewProgress: "HarmonyOS 다운로드",
    harmonyReq: "호환 기기용 HarmonyOS NEXT 패키지",
    reassurance: "LocalChat은 인터넷 계정이 필요 없으며 채팅, 파일, 통화는 사용자가 선택한 기기 사이에서 전송됩니다.",
    helpTitle: "시작 전 확인 사항",
    helpConnectTitle: "기기를 찾을 수 없나요?",
    helpConnectCopy: "두 기기가 같은 Wi-Fi 또는 LAN에 있고 로컬 네트워크 접근이 허용되어 있는지 확인하세요.",
    helpSpeedTitle: "전송이 느린가요?",
    helpSpeedCopy: "VPN, 게스트 네트워크, 클라이언트 격리를 끄고 같은 라우터를 사용하세요.",
    helpCrossTitle: "크로스 플랫폼 전송이 필요하신가요?",
    helpCrossCopy: "두 기기에서 LocalChat을 열고 근처 기기, QR 또는 수동 주소로 연결하세요.",
    feedbackTitle: "LocalChat에 제안 남기기",
    feedbackCopy: "막힌 점, 도움이 된 점, 다음에 지원했으면 하는 기능을 알려주세요. 공개 메시지는 다른 사용자들이 같은 제품 질문을 따라가는 데 도움이 됩니다.",
    feedbackNameLabel: "이름",
    feedbackNamePlaceholder: "익명 사용자",
    feedbackCategoryLabel: "주제",
    feedbackCategorySuggestion: "제안",
    feedbackCategoryBug: "버그 신고",
    feedbackCategoryPlatform: "플랫폼 요청",
    feedbackCategoryQuestion: "질문",
    feedbackMessageLabel: "메시지",
    feedbackMessagePlaceholder: "아이디어나 의견을 공유하세요...",
    feedbackContactLabel: "연락처(선택, 비공개)",
    feedbackContactPlaceholder: "이메일 또는 소셜 계정",
    feedbackSubmit: "댓글 게시",
    feedbackNote: "피드백은 공개되기 전에 검토됩니다. 비밀번호, 사설 네트워크 주소 또는 개인 파일을 포함하지 마세요.",
    feedbackRecentTitle: "최근 피드백",
    feedbackRefresh: "피드백 새로고침",
    feedbackLoading: "최근 메시지 불러오는 중...",
    feedbackEmpty: "아직 공개 피드백이 없습니다. 첫 제안을 남겨보세요.",
    feedbackUnavailable: "현재 피드백 영역을 사용할 수 없습니다. feedback@localchat.me로 이메일을 보내셔도 됩니다.",
    feedbackMessageRequired: "피드백을 최소 10자 이상 작성하세요.",
    feedbackSubmitting: "게시 중...",
    feedbackPosted: "감사합니다. 피드백이 공개 영역에 게시되었습니다.",
    feedbackPending: "감사합니다. 피드백이 저장되었고 검토 후 표시됩니다.",
    feedbackMailFallback: "아직 게시할 수 없습니다. feedback@localchat.me로 보내주세요.",
    feedbackAnonymous: "익명 사용자",
    privacyPolicy: "개인정보 처리방침",
    backTop: "맨 위로",
    backHome: "홈으로",
    ...privacyKo(),
  },
  ru: {
    metaTitle: page === "privacy"
      ? "Политика конфиденциальности LocalChat"
      : "LocalChat - чат и передача файлов в локальной сети",
    metaDescription: page === "privacy"
      ? "Политика конфиденциальности LocalChat: локальное обнаружение, чат, передача файлов, звонки, разрешения и данные загрузок."
      : "LocalChat соединяет телефоны и компьютеры в одной локальной сети для чата, передачи файлов и LAN-звонков. Без аккаунта. Без загрузки в облако.",
    openNav: "Открыть навигацию",
    navProduct: "Продукт",
    navSecurity: "Безопасность",
    navDownload: "Скачать",
    navHelp: "Помощь",
    navFeedback: "Отзывы",
    language: "Язык",
    downloadApp: "Скачать приложение",
    eyebrow: "LAN-first · Локально по умолчанию",
    heroTitle1: "Чат и передача файлов",
    heroTitle2: "в вашей локальной сети",
    heroCopy: "LocalChat соединяет телефоны и компьютеры в одной Wi-Fi или локальной сети. Без аккаунта и без загрузки в облако. Найдите устройства рядом или отсканируйте код, затем отправляйте сообщения, медиа, файлы и запускайте LAN-звонки напрямую.",
    downloadMacos: "Скачать macOS",
    downloadWindows: "Скачать Windows",
    harmonyPending: "Скачать HarmonyOS",
    heroImageAlt: "Интерфейсы LocalChat для компьютера и телефона с устройствами рядом, сообщениями и прогрессом передачи файлов",
    trustLocalTitle: "Полностью локально",
    trustLocalCopy: "Данные передаются между вашими устройствами без облачного сервера.",
    trustFastTitle: "Быстрая передача",
    trustFastCopy: "Используйте скорость LAN для больших файлов, папок, скриншотов и быстрых передач.",
    trustSafeTitle: "Под вашим контролем",
    trustSafeCopy: "Подключайтесь сканированием, ручным адресом или локальным обнаружением, сохраняя контроль.",
    productTitle: "Локальное рабочее пространство для передачи, готовое сразу",
    featureDiscoverTitle: "Найти устройства рядом",
    featureDiscoverCopy: "Автоматически находите компьютеры и телефоны в одной LAN или вводите адрес вручную.",
    featureQrTitle: "Сканируйте для подключения",
    featureQrCopy: "Сканируйте QR-код с компьютера телефоном или введите код подключения для доверенной сессии.",
    featureChatTitle: "Чат + файлы",
    featureChatCopy: "Сообщения, ссылки, изображения, видео, голосовые заметки, скриншоты и файлы в одной беседе.",
    featureCallTitle: "LAN-звонки",
    featureCallCopy: "Запускайте аудио- или видеозвонки, когда оба устройства онлайн, с локальной зашифрованной сигнализацией.",
    workflowTitle: "Начните с трех простых шагов",
    workflowOneTitle: "Выберите устройство",
    workflowOneCopy: "Выберите компьютер, телефон или группу среди устройств рядом.",
    workflowTwoTitle: "Отправьте содержимое",
    workflowTwoCopy: "Напишите сообщение или перетащите файлы прямо в окно.",
    workflowThreeTitle: "Получите локально",
    workflowThreeCopy: "Другое устройство принимает и сохраняет файл локально, а передача остается в истории чата.",
    securityTitle: "Отправляйте файлы на устройства рядом без предварительной загрузки в облако.",
    securityCopy: "Граница LocalChat по умолчанию - ваша локальная сеть. Приложению не нужен интернет-аккаунт, оно не загружает файлы в релейный сервис и не позволяет неизвестным устройствам отправлять файлы без вашего действия.",
    securityPointOneTitle: "Без облачного реле",
    securityPointOneCopy: "Файлы и сообщения передаются между вашими устройствами.",
    securityPointTwoTitle: "Зашифрованная локальная сигнализация",
    securityPointTwoCopy: "Согласование чатов и звонков использует зашифрованный канал приложения.",
    securityPointThreeTitle: "Вы управляете приемом",
    securityPointThreeCopy: "Подключения, подтверждения и места сохранения остаются под вашим контролем.",
    downloadTitle: "Скачать LocalChat",
    downloadCopy: "Кроссплатформенная поддержка для удобных передач рядом по LAN.",
    versionMacosReleased: "Версия 1.0.9 · 2026-06-24",
    versionReleased: "Версия 1.0.9 · 2026-06-24",
    versionPreparing: "Версия 1.0.4 · готовится",
    comingSoon: "Скоро",
    downloadIos: "Скачать пакет iOS",
    downloadApk: "Скачать APK",
    macosReq: "macOS 13 или новее",
    windowsReq: "Windows 10 или новее",
    iosReq: "iOS 14 или новее",
    androidReq: "Android 8.0 или новее",
    harmonyCardStatus: "Версия 1.0.9 · 2026-06-24",
    viewProgress: "Скачать HarmonyOS",
    harmonyReq: "Пакет HarmonyOS NEXT для совместимых устройств",
    reassurance: "LocalChat не требует интернет-аккаунта, а чаты, файлы и звонки передаются между выбранными вами устройствами.",
    helpTitle: "Проверьте это перед началом",
    helpConnectTitle: "Не находите устройство?",
    helpConnectCopy: "Убедитесь, что оба устройства в одной Wi-Fi или LAN и доступ к локальной сети разрешен.",
    helpSpeedTitle: "Передача идет медленно?",
    helpSpeedCopy: "Отключите VPN, гостевые сети или изоляцию клиентов и используйте один роутер.",
    helpCrossTitle: "Нужна передача между платформами?",
    helpCrossCopy: "Откройте LocalChat на обоих устройствах и подключитесь через устройства рядом, QR или ручной адрес.",
    feedbackTitle: "Оставить предложение для LocalChat",
    feedbackCopy: "Расскажите, что мешало, что оказалось полезным или какую поддержку вы хотите увидеть дальше. Публичные сообщения помогают другим пользователям следить за теми же вопросами продукта.",
    feedbackNameLabel: "Имя",
    feedbackNamePlaceholder: "Анонимный пользователь",
    feedbackCategoryLabel: "Тема",
    feedbackCategorySuggestion: "Предложение",
    feedbackCategoryBug: "Отчет об ошибке",
    feedbackCategoryPlatform: "Запрос платформы",
    feedbackCategoryQuestion: "Вопрос",
    feedbackMessageLabel: "Сообщение",
    feedbackMessagePlaceholder: "Поделитесь идеей или отзывом...",
    feedbackContactLabel: "Контакт (необязательно, не публично)",
    feedbackContactPlaceholder: "Email или соцсеть",
    feedbackSubmit: "Опубликовать отзыв",
    feedbackNote: "Отзывы проверяются перед публикацией. Не добавляйте пароли, приватные сетевые адреса или личные файлы.",
    feedbackRecentTitle: "Последние отзывы",
    feedbackRefresh: "Обновить отзывы",
    feedbackLoading: "Загрузка последних сообщений...",
    feedbackEmpty: "Публичных отзывов пока нет. Оставьте первое предложение.",
    feedbackUnavailable: "Раздел отзывов сейчас недоступен. Можно также написать на feedback@localchat.me.",
    feedbackMessageRequired: "Напишите отзыв длиной не менее 10 символов.",
    feedbackSubmitting: "Публикация...",
    feedbackPosted: "Спасибо, ваш отзыв теперь в публичном разделе.",
    feedbackPending: "Спасибо, отзыв сохранен и появится после проверки.",
    feedbackMailFallback: "Пока не удалось опубликовать. Отправьте отзыв на feedback@localchat.me.",
    feedbackAnonymous: "Анонимный пользователь",
    privacyPolicy: "Политика конфиденциальности",
    backTop: "Наверх",
    backHome: "На главную",
    ...privacyRu(),
  },
  zh: {
    metaTitle: page === "privacy" ? "LocalChat 隐私政策" : "LocalChat - 局域网里的聊天与文件传输",
    metaDescription: page === "privacy"
      ? "LocalChat 隐私政策：说明 LocalChat 如何处理本地网络发现、聊天、文件传输、通话、权限和下载数据。"
      : "LocalChat 让手机和电脑在同一局域网内直接聊天、传文件和发起局域网通话。无需账号，不上传云端。",
    openNav: "打开导航",
    navProduct: "产品",
    navSecurity: "安全",
    navDownload: "下载",
    navHelp: "帮助",
    navFeedback: "留言",
    language: "语言",
    downloadApp: "下载应用",
    eyebrow: "LAN-First · 局域网优先",
    heroTitle1: "局域网里的",
    heroTitle2: "聊天与文件传输",
    heroCopy: "LocalChat 让手机和电脑在同一 Wi-Fi 或本地网络中直接互联。无需账号，不上传云端，扫码或自动发现设备后即可发送消息、图片、视频、文件，并发起局域网通话。",
    downloadMacos: "下载 macOS",
    downloadWindows: "下载 Windows",
    harmonyPending: "下载 HarmonyOS",
    heroImageAlt: "LocalChat 桌面端与手机端界面，展示附近设备、聊天消息和文件传输进度",
    trustLocalTitle: "完全本地",
    trustLocalCopy: "数据在你的设备之间传输，不经过任何云服务器。",
    trustFastTitle: "高速传输",
    trustFastCopy: "跑满局域网速度，适合大文件、文件夹和临时素材。",
    trustSafeTitle: "安全可靠",
    trustSafeCopy: "扫码、手动地址或本地发现，连接由你确认。",
    productTitle: "打开就能用的本地传输工作台",
    featureDiscoverTitle: "发现附近设备",
    featureDiscoverCopy: "同一局域网内自动发现在线电脑和手机，也支持手动输入地址。",
    featureQrTitle: "扫码连接",
    featureQrCopy: "手机扫电脑二维码，或电脑输入手机连接码，几秒建立可信会话。",
    featureChatTitle: "聊天 + 文件",
    featureChatCopy: "消息、链接、图片、视频、语音、截图和文件都在同一个会话里。",
    featureCallTitle: "局域网通话",
    featureCallCopy: "双方在线时可发起语音或视频通话，信令走本地加密通道。",
    workflowTitle: "三步开始使用 LocalChat",
    workflowOneTitle: "选择设备",
    workflowOneCopy: "在附近设备列表中选择电脑、手机或群聊。",
    workflowTwoTitle: "发送内容",
    workflowTwoCopy: "输入消息，或把文件直接拖进窗口。",
    workflowThreeTitle: "对方接收",
    workflowThreeCopy: "接收后保存到本机目录，传输记录留在会话中。",
    securityTitle: "把文件发给身边的设备，不必先发到云端。",
    securityCopy: "LocalChat 的默认边界是你的本地网络。它不要求互联网账号，不把文件上传到中转服务，也不会让陌生设备直接投递文件。",
    securityPointOneTitle: "不经过云端服务器",
    securityPointOneCopy: "文件和消息在设备之间完成传输。",
    securityPointTwoTitle: "本地加密信令",
    securityPointTwoCopy: "聊天和通话协商走加密通道。",
    securityPointThreeTitle: "可控接收",
    securityPointThreeCopy: "连接、接收和保存位置都由你决定。",
    downloadTitle: "下载 LocalChat",
    downloadCopy: "支持多平台，局域网内跨设备无缝连接。",
    versionMacosReleased: "版本 1.0.9 · 2026-06-24",
    versionReleased: "版本 1.0.9 · 2026-06-24",
    versionPreparing: "版本 1.0.4 · 准备中",
    comingSoon: "即将提供",
    downloadIos: "下载 iOS 包",
    downloadApk: "下载 APK",
    macosReq: "macOS 13+ 或更高版本",
    windowsReq: "Windows 10+ 或更高版本",
    iosReq: "iOS 14+ 或更高版本",
    androidReq: "Android 8.0+ 或更高版本",
    harmonyCardStatus: "版本 1.0.9 · 2026-06-24",
    viewProgress: "下载 HarmonyOS",
    harmonyReq: "适用于兼容设备的 HarmonyOS NEXT 安装包",
    reassurance: "LocalChat 不依赖互联网账号，聊天、文件和通话会在你选择的设备之间传输。",
    helpTitle: "使用前检查这几件事",
    helpConnectTitle: "连接不上设备？",
    helpConnectCopy: "确认两台设备在同一 Wi-Fi 或局域网内，并允许本地网络访问权限。",
    helpSpeedTitle: "传输速度慢？",
    helpSpeedCopy: "关闭 VPN、访客网络或热点隔离，尽量让设备连接同一个路由器。",
    helpCrossTitle: "想跨平台互传？",
    helpCrossCopy: "先在两端都打开 LocalChat，再通过附近设备、二维码或手动地址连接。",
    feedbackTitle: "给 LocalChat 留下建议",
    feedbackCopy: "告诉我们哪里卡住了、哪些地方有用，或者你希望 LocalChat 下一步支持什么。公开留言能让其他用户一起关注同类产品问题。",
    feedbackNameLabel: "昵称",
    feedbackNamePlaceholder: "匿名用户",
    feedbackCategoryLabel: "主题",
    feedbackCategorySuggestion: "功能建议",
    feedbackCategoryBug: "问题反馈",
    feedbackCategoryPlatform: "平台需求",
    feedbackCategoryQuestion: "使用疑问",
    feedbackMessageLabel: "留言",
    feedbackMessagePlaceholder: "写下你的想法或反馈...",
    feedbackContactLabel: "联系方式（选填，不公开）",
    feedbackContactPlaceholder: "邮箱或社交账号",
    feedbackSubmit: "发布留言",
    feedbackNote: "反馈会先经过审核再公开显示。请不要写入密码、私有网络地址或个人文件内容。",
    feedbackRecentTitle: "近期留言",
    feedbackRefresh: "刷新留言",
    feedbackLoading: "正在加载近期留言...",
    feedbackEmpty: "还没有公开留言，欢迎留下第一条建议。",
    feedbackUnavailable: "留言区暂时不可用，也可以发邮件到 feedback@localchat.me。",
    feedbackMessageRequired: "请至少填写 10 个字符的反馈内容。",
    feedbackSubmitting: "正在发布...",
    feedbackPosted: "谢谢，留言已发布到公开区域。",
    feedbackPending: "谢谢，留言已保存，审核后会展示出来。",
    feedbackMailFallback: "现在无法发布留言，请发送到 feedback@localchat.me。",
    feedbackAnonymous: "匿名用户",
    privacyPolicy: "隐私政策",
    backTop: "返回顶部",
    backHome: "返回首页",
    ...privacyZh(),
  },
};

const localizedHeroImages = {
  en: "assets/hero/localized/product-showcase-en.webp",
  es: "assets/hero/localized/product-showcase-es.webp",
  fr: "assets/hero/localized/product-showcase-fr.webp",
  ja: "assets/hero/localized/product-showcase-ja.webp",
  ko: "assets/hero/localized/product-showcase-ko.webp",
  ru: "assets/hero/localized/product-showcase-ru.webp",
  zh: "assets/hero/localized/product-showcase-zh.webp",
};

const homeMarketingText = {
  en: {
    metaTitle: "LocalChat - Chat, share, call, and play nearby",
    metaDescription: "LocalChat is a LAN-first nearby social space for chat, fast local file transfer, voice/video calls, and social games on the same Wi-Fi, hotspot, LAN, or intranet. No account required and no cloud upload for normal LAN transfers.",
  },
  es: {
    metaTitle: "LocalChat - Transferencia cercana sin subir a la nube",
    metaDescription: "LocalChat mueve fotos, videos, carpetas, notas y archivos entre teléfonos, computadoras y tablets cercanas en la misma Wi-Fi, hotspot, LAN o intranet. Sin cuenta. Sin nube.",
    eyebrow: "Dispositivos cercanos · Local por defecto",
    heroTitle1: "Mueve archivos entre",
    heroTitle2: "dispositivos cercanos",
    heroCopy: "Envía fotos, videos, carpetas, notas y documentos entre teléfonos, computadoras y tablets en la misma Wi-Fi, hotspot, LAN o intranet. Sin cuenta, sin subir a la nube y sin compresión de apps de chat cuando los dispositivos ya están cerca.",
    heroStatusReleased: "Publicado: macOS, Windows, iOS, Android, HarmonyOS",
    heroStatusNetwork: "Misma Wi-Fi · Hotspot · LAN · Intranet",
    heroStatusPreparing: "Versión 1.0.9 disponible",
    scenariosKicker: "Elige tu situación",
    scenariosTitle: "Hecho para esos momentos en que la nube es el camino largo",
    scenariosCopy: "Usa LocalChat cuando los dispositivos ya están cerca y la ruta más rápida es la red local delante de ti.",
    scenarioHomeTitle: "Del teléfono a la computadora",
    scenarioHomeCopy: "Mueve fotos, videos, capturas, notas y documentos entre tu teléfono, Mac, PC y tablet.",
    scenarioStudioTitle: "Archivos de creación y estudio",
    scenarioStudioCopy: "Envía material, diseños, carpetas de proyecto y exportaciones sin subir a la nube ni comprimir en una app de chat.",
    scenarioOfficeTitle: "Reuniones y oficina",
    scenarioOfficeCopy: "Comparte presentaciones, PDF, capturas, enlaces y notas rápidas con compañeros cercanos en la misma red.",
    scenarioClassTitle: "Grupos locales temporales",
    scenarioClassCopy: "Intercambia material, datos de laboratorio, archivos de exposición, fotos de obra o documentos de campo en aulas y hotspots.",
    scenarioTravelTitle: "Internet débil, red local útil",
    scenarioTravelCopy: "Sigue transfiriendo por Wi-Fi de hotel, hotspot, intranet de oficina o LAN de campo cuando la subida externa es lenta o no existe.",
    downloadCopy: "Elige primero el dispositivo donde quieres instalar. Mantén ambos equipos en la misma Wi-Fi, hotspot, LAN o intranet para transferir localmente.",
    downloadSummaryReleased: "Disponible ahora",
    downloadSummaryReleasedCopy: "macOS, Windows, iOS, Android y HarmonyOS están disponibles.",
    downloadSummaryLocal: "Ruta de red local",
    downloadSummaryLocalCopy: "Sin cuenta; las transferencias quedan entre dispositivos alcanzables.",
    downloadSummaryPreparing: "Actualizado para 1.0.9",
    downloadSummaryPreparingCopy: "Los paquetes de Windows, plataformas Apple y HarmonyOS se actualizaron el 2026-06-24.",
    statusReleased: "Disponible",
    statusPreparing: "Preparando",
    statusVerifying: "Disponible",
    macosPackage: "Paquete ZIP",
    windowsPackage: "Instalador EXE",
    iosPackage: "Paquete IPA",
    androidPackage: "Paquete APK",
    harmonyPackage: "Paquete HAP",
  },
  fr: {
    metaTitle: "LocalChat - Transfert proche sans envoi au cloud",
    metaDescription: "LocalChat déplace photos, vidéos, dossiers, notes et fichiers entre téléphones, ordinateurs et tablettes proches sur le même Wi-Fi, hotspot, LAN ou intranet. Sans compte. Sans cloud.",
    eyebrow: "Appareils proches · Local par défaut",
    heroTitle1: "Déplacez des fichiers entre",
    heroTitle2: "appareils proches",
    heroCopy: "Envoyez photos, vidéos, dossiers, notes et documents entre téléphones, ordinateurs et tablettes sur le même Wi-Fi, hotspot, LAN ou intranet. Sans compte, sans envoi au cloud et sans compression d'app de chat quand les appareils sont déjà proches.",
    heroStatusReleased: "Disponible : macOS, Windows, iOS, Android, HarmonyOS",
    heroStatusNetwork: "Même Wi-Fi · Hotspot · LAN · Intranet",
    heroStatusPreparing: "Version 1.0.9 disponible",
    scenariosKicker: "Choisissez votre situation",
    scenariosTitle: "Pensé pour les moments où le cloud est le chemin le plus long",
    scenariosCopy: "Utilisez LocalChat quand les appareils sont déjà proches et que le chemin le plus rapide est le réseau local devant vous.",
    scenarioHomeTitle: "Passage téléphone vers ordinateur",
    scenarioHomeCopy: "Déplacez photos, vidéos, captures, notes et documents entre votre téléphone, Mac, PC et tablette.",
    scenarioStudioTitle: "Fichiers créatifs et studio",
    scenarioStudioCopy: "Envoyez rushes, fichiers design, dossiers projet et exports sans cloud ni compression d'app de chat.",
    scenarioOfficeTitle: "Réunions et bureau",
    scenarioOfficeCopy: "Partagez présentations, PDF, captures, liens et notes rapides avec des collègues proches sur le même réseau.",
    scenarioClassTitle: "Groupes locaux temporaires",
    scenarioClassCopy: "Échangez supports, données de labo, contenus d'exposition, photos de chantier ou documents terrain en classes et hotspots.",
    scenarioTravelTitle: "Internet faible, réseau local actif",
    scenarioTravelCopy: "Continuez à transférer via Wi-Fi d'hôtel, hotspot, intranet ou LAN terrain lorsque l'upload externe est lent ou indisponible.",
    downloadCopy: "Choisissez d'abord l'appareil à installer. Gardez les deux appareils sur le même Wi-Fi, hotspot, LAN ou intranet pour le transfert local.",
    downloadSummaryReleased: "Disponible maintenant",
    downloadSummaryReleasedCopy: "macOS, Windows, iOS, Android et HarmonyOS sont disponibles.",
    downloadSummaryLocal: "Chemin réseau local",
    downloadSummaryLocalCopy: "Sans compte ; les transferts restent entre appareils joignables.",
    downloadSummaryPreparing: "Mis à jour pour 1.0.9",
    downloadSummaryPreparingCopy: "Les paquets Windows, plateformes Apple et HarmonyOS ont été actualisés le 2026-06-24.",
    statusReleased: "Disponible",
    statusPreparing: "Préparation",
    statusVerifying: "Disponible",
    macosPackage: "Paquet ZIP",
    windowsPackage: "Installateur EXE",
    iosPackage: "Paquet IPA",
    androidPackage: "Paquet APK",
    harmonyPackage: "Paquet HAP",
  },
  ja: {
    metaTitle: "LocalChat - クラウド不要の近距離ファイル転送",
    metaDescription: "LocalChat は同じ Wi-Fi、ホットスポット、LAN、イントラネット上の近くのスマートフォン、コンピューター、タブレット間で写真、動画、フォルダー、メモ、ファイルを移動します。",
    eyebrow: "近くのデバイス · 標準でローカル",
    heroTitle1: "近くのデバイス間で",
    heroTitle2: "ファイルを移動",
    heroCopy: "同じ Wi-Fi、ホットスポット、LAN、イントラネット上のスマートフォン、コンピューター、タブレットへ写真、動画、フォルダー、メモ、書類を送れます。アカウント不要、クラウドアップロード不要、近くのデバイスならチャットアプリの圧縮も避けられます。",
    heroStatusReleased: "公開済み: macOS、Windows、iOS、Android、HarmonyOS",
    heroStatusNetwork: "同じ Wi-Fi · ホットスポット · LAN · イントラネット",
    heroStatusPreparing: "バージョン 1.0.9 公開中",
    scenariosKicker: "状況を選ぶ",
    scenariosTitle: "クラウド経由が遠回りに感じる場面のために",
    scenariosCopy: "デバイスがすでに近くにあり、目の前のローカルネットワークが一番速いときに LocalChat を使えます。",
    scenarioHomeTitle: "スマホからコンピューターへ",
    scenarioHomeCopy: "写真、動画、スクリーンショット、メモ、書類を自分のスマホ、Mac、PC、タブレット間で移動します。",
    scenarioStudioTitle: "制作・スタジオのファイル",
    scenarioStudioCopy: "映像素材、デザインファイル、プロジェクトフォルダー、書き出しデータをクラウドや圧縮なしで送れます。",
    scenarioOfficeTitle: "会議とオフィス共有",
    scenarioOfficeCopy: "同じネットワーク上の近くの同僚へ資料、PDF、スクリーンショット、リンク、メモを共有します。",
    scenarioClassTitle: "一時的なローカルグループ",
    scenarioClassCopy: "教室やホットスポットで配布資料、実験データ、展示資料、現場写真、フィールド文書を交換します。",
    scenarioTravelTitle: "弱いネットでもローカルは使える",
    scenarioTravelCopy: "外部アップロードが遅い、または使えないときも、ホテル Wi-Fi、ホットスポット、イントラネット、現場 LAN で転送を続けられます。",
    downloadCopy: "まずインストールするデバイスを選びます。ローカル転送には両方のデバイスを同じ Wi-Fi、ホットスポット、LAN、イントラネットに接続してください。",
    downloadSummaryReleased: "公開中",
    downloadSummaryReleasedCopy: "macOS、Windows、iOS、Android、HarmonyOS を公開中です。",
    downloadSummaryLocal: "ローカルネットワーク経路",
    downloadSummaryLocalCopy: "アカウント不要。転送は到達可能なデバイス間に留まります。",
    downloadSummaryPreparing: "1.0.9 に更新",
    downloadSummaryPreparingCopy: "Windows、Apple プラットフォーム、HarmonyOS パッケージを 2026-06-24 に更新しました。",
    statusReleased: "公開済み",
    statusPreparing: "準備中",
    statusVerifying: "公開済み",
    macosPackage: "ZIP パッケージ",
    windowsPackage: "EXE インストーラー",
    iosPackage: "IPA パッケージ",
    androidPackage: "APK パッケージ",
    harmonyPackage: "HAP パッケージ",
  },
  ko: {
    metaTitle: "LocalChat - 클라우드 업로드 없는 가까운 파일 전송",
    metaDescription: "LocalChat은 같은 Wi-Fi, 핫스팟, LAN, 인트라넷의 가까운 휴대폰, 컴퓨터, 태블릿 사이에서 사진, 영상, 폴더, 메모, 파일을 옮깁니다. 계정 없음. 클라우드 업로드 없음.",
    eyebrow: "가까운 기기 · 기본은 로컬",
    heroTitle1: "가까운 기기 사이에서",
    heroTitle2: "파일 이동",
    heroCopy: "같은 Wi-Fi, 핫스팟, LAN, 인트라넷의 휴대폰, 컴퓨터, 태블릿 사이에서 사진, 영상, 폴더, 메모, 문서를 보내세요. 계정도 클라우드 업로드도 없고, 기기가 가까이 있다면 채팅 앱 압축도 피할 수 있습니다.",
    heroStatusReleased: "출시됨: macOS, Windows, iOS, Android, HarmonyOS",
    heroStatusNetwork: "같은 Wi-Fi · 핫스팟 · LAN · 인트라넷",
    heroStatusPreparing: "버전 1.0.9 출시",
    scenariosKicker: "상황 선택",
    scenariosTitle: "클라우드 전송이 돌아가는 길처럼 느껴지는 순간을 위해",
    scenariosCopy: "기기가 이미 가까이 있고 가장 빠른 길이 눈앞의 로컬 네트워크일 때 LocalChat을 사용하세요.",
    scenarioHomeTitle: "휴대폰에서 컴퓨터로",
    scenarioHomeCopy: "사진, 영상, 스크린샷, 메모, 문서를 내 휴대폰, Mac, PC, 태블릿 사이에서 옮깁니다.",
    scenarioStudioTitle: "크리에이터와 스튜디오 파일",
    scenarioStudioCopy: "영상 소스, 디자인 파일, 프로젝트 폴더, 내보낸 파일을 클라우드 업로드나 채팅 앱 압축 없이 보냅니다.",
    scenarioOfficeTitle: "회의와 사무실 공유",
    scenarioOfficeCopy: "같은 네트워크의 가까운 동료에게 발표 자료, PDF, 스크린샷, 링크, 빠른 메모를 공유합니다.",
    scenarioClassTitle: "임시 로컬 그룹",
    scenarioClassCopy: "교실과 핫스팟에서 유인물, 실험 데이터, 전시 자료, 현장 사진, 업무 문서를 교환합니다.",
    scenarioTravelTitle: "인터넷이 약해도 로컬은 작동",
    scenarioTravelCopy: "외부 업로드가 느리거나 불가능할 때도 호텔 Wi-Fi, 핫스팟, 사내망, 현장 LAN으로 전송을 계속하세요.",
    downloadCopy: "먼저 설치할 기기를 선택하세요. 로컬 전송을 위해 두 기기를 같은 Wi-Fi, 핫스팟, LAN 또는 인트라넷에 두세요.",
    downloadSummaryReleased: "지금 사용 가능",
    downloadSummaryReleasedCopy: "macOS, Windows, iOS, Android, HarmonyOS를 사용할 수 있습니다.",
    downloadSummaryLocal: "로컬 네트워크 경로",
    downloadSummaryLocalCopy: "계정 없이, 전송은 접근 가능한 기기 사이에 머뭅니다.",
    downloadSummaryPreparing: "1.0.9 업데이트",
    downloadSummaryPreparingCopy: "Windows, Apple 플랫폼, HarmonyOS 패키지가 2026-06-24에 갱신되었습니다.",
    statusReleased: "출시됨",
    statusPreparing: "준비 중",
    statusVerifying: "출시됨",
    macosPackage: "ZIP 패키지",
    windowsPackage: "EXE 설치 파일",
    iosPackage: "IPA 패키지",
    androidPackage: "APK 패키지",
    harmonyPackage: "HAP 패키지",
  },
  ru: {
    metaTitle: "LocalChat - передача файлов рядом без облака",
    metaDescription: "LocalChat переносит фото, видео, папки, заметки и файлы между ближайшими телефонами, компьютерами и планшетами в одной Wi-Fi, точке доступа, LAN или интрасети. Без аккаунта. Без облака.",
    eyebrow: "Устройства рядом · Локально по умолчанию",
    heroTitle1: "Передавайте файлы между",
    heroTitle2: "устройствами рядом",
    heroCopy: "Отправляйте фото, видео, папки, заметки и документы между телефонами, компьютерами и планшетами в одной Wi-Fi, точке доступа, LAN или интрасети. Без аккаунта, без облачной загрузки и без сжатия чат-приложений, когда устройства уже рядом.",
    heroStatusReleased: "Доступно: macOS, Windows, iOS, Android, HarmonyOS",
    heroStatusNetwork: "Одна Wi-Fi · Точка доступа · LAN · Интрасеть",
    heroStatusPreparing: "Версия 1.0.9 доступна",
    scenariosKicker: "Выберите ситуацию",
    scenariosTitle: "Для моментов, когда облако кажется длинным путем",
    scenariosCopy: "Используйте LocalChat, когда устройства уже рядом, а самый быстрый путь - локальная сеть перед вами.",
    scenarioHomeTitle: "С телефона на компьютер",
    scenarioHomeCopy: "Переносите фото, видео, скриншоты, заметки и документы между телефоном, Mac, PC и планшетом.",
    scenarioStudioTitle: "Файлы студии и авторов",
    scenarioStudioCopy: "Отправляйте исходники, дизайн-файлы, папки проектов и экспорты без облака и сжатия в чатах.",
    scenarioOfficeTitle: "Встречи и офис",
    scenarioOfficeCopy: "Делитесь презентациями, PDF, скриншотами, ссылками и заметками с коллегами рядом в одной сети.",
    scenarioClassTitle: "Временные локальные группы",
    scenarioClassCopy: "Обменивайтесь материалами, лабораторными данными, файлами выставок, фото с объекта и полевыми документами в классах и хотспотах.",
    scenarioTravelTitle: "Слабый интернет, локальная сеть работает",
    scenarioTravelCopy: "Продолжайте передачу через Wi-Fi отеля, точку доступа, интрасеть или полевую LAN, когда внешняя загрузка медленная или недоступна.",
    downloadCopy: "Сначала выберите устройство для установки. Для локальной передачи держите оба устройства в одной Wi-Fi, точке доступа, LAN или интрасети.",
    downloadSummaryReleased: "Уже доступно",
    downloadSummaryReleasedCopy: "macOS, Windows, iOS, Android и HarmonyOS доступны.",
    downloadSummaryLocal: "Путь локальной сети",
    downloadSummaryLocalCopy: "Без аккаунта; передачи остаются между доступными устройствами.",
    downloadSummaryPreparing: "Обновлено до 1.0.9",
    downloadSummaryPreparingCopy: "Пакеты Windows, платформ Apple и HarmonyOS обновлены 2026-06-24.",
    statusReleased: "Доступно",
    statusPreparing: "Готовится",
    statusVerifying: "Доступно",
    macosPackage: "ZIP-пакет",
    windowsPackage: "EXE-установщик",
    iosPackage: "IPA-пакет",
    androidPackage: "APK-пакет",
    harmonyPackage: "HAP-пакет",
  },
  zh: {
    metaTitle: "LocalChat - 附近聊天、分享、通话和一起玩",
    metaDescription: "LocalChat 是局域网优先的附近社交空间，可在同一 Wi-Fi、热点、局域网或内网中聊天、快速本地传文件、语音/视频通话和进行局域网社交游戏。无需账号，正常局域网传输不上传云端。",
    eyebrow: "附近设备 · 默认本地",
    heroTitle1: "在附近设备之间",
    heroTitle2: "直接传文件",
    heroCopy: "手机、电脑、平板在同一 Wi-Fi、热点、局域网或内网下，可以直接发送照片、视频、文件夹、笔记和文档。无需账号，不上传云端，设备就在身边时也不用再经过聊天软件压缩。",
    heroStatusReleased: "已发布：macOS、Windows、iOS、Android、HarmonyOS",
    heroStatusNetwork: "同一 Wi-Fi · 热点 · 局域网 · 内网",
    heroStatusPreparing: "版本 1.0.9 已发布",
    scenariosKicker: "选择你的场景",
    scenariosTitle: "为那些“明明设备就在旁边，却还要绕云端”的时刻而做",
    scenariosCopy: "当设备已经在身边，最快的路径通常就是眼前这张本地网络。",
    scenarioHomeTitle: "手机到电脑的日常交接",
    scenarioHomeCopy: "在自己的手机、Mac、PC 和平板之间移动照片、视频、截图、笔记和文档。",
    scenarioStudioTitle: "创作者和工作室素材",
    scenarioStudioCopy: "直接发送原始素材、设计文件、项目文件夹和导出文件，不先上传网盘，也不经过聊天软件压缩。",
    scenarioOfficeTitle: "会议和办公室共享",
    scenarioOfficeCopy: "把演示文稿、PDF、截图、链接和快速笔记分享给同一网络下的同事。",
    scenarioClassTitle: "临时本地小组",
    scenarioClassCopy: "在课堂、实验室、展会、工地或热点环境中交换讲义、实验数据、资料、现场照片和文档。",
    scenarioTravelTitle: "外网很弱，本地网络仍然可用",
    scenarioTravelCopy: "当外网上传很慢或不可用时，继续通过酒店 Wi-Fi、手机热点、办公室内网或现场局域网传文件。",
    downloadCopy: "先选择要安装的设备。两台设备保持在同一 Wi-Fi、热点、局域网或内网下，就可以走本地传输。",
    downloadSummaryReleased: "现在可下载",
    downloadSummaryReleasedCopy: "macOS、Windows、iOS、Android 和 HarmonyOS 现在可下载。",
    downloadSummaryLocal: "本地网络路径",
    downloadSummaryLocalCopy: "无需账号；传输发生在可互相访问的设备之间。",
    downloadSummaryPreparing: "已更新到 1.0.9",
    downloadSummaryPreparingCopy: "Windows、Apple 平台和 HarmonyOS 安装包已于 2026-06-24 更新。",
    statusReleased: "已发布",
    statusPreparing: "准备中",
    statusVerifying: "已发布",
    macosPackage: "ZIP 包",
    windowsPackage: "EXE 安装包",
    iosPackage: "IPA 包",
    androidPackage: "APK 包",
    harmonyPackage: "HAP 安装包",
  },
};

const lanSocialMarketingText = {
  en: {
    navFeatures: "Features",
    navUseCases: "Use cases",
    navLanGames: "LAN Games",
    navDocs: "Docs",
    lanHeroEyebrow: "LAN-first nearby social space",
    lanHeroTitle: "Chat, share, call, and play nearby.",
    lanHeroCopy: "No account. No cloud upload for normal LAN transfers. Bring nearby phones, computers, tablets, and game tables together on the same Wi-Fi, hotspot, LAN, or intranet.",
    lanHeroSecondary: "See how it works",
    lanPromiseNoAccount: "No account required",
    lanPromiseNoCloud: "No cloud upload for LAN transfers",
    lanPromiseRemote: "Remote rooms exchange connection info only",
    lanHeroImageAlt: "LocalChat desktop and mobile interfaces showing nearby chat, file transfer, LAN calls, and social games",
    lanTrustChatTitle: "Nearby chat",
    lanTrustChatCopy: "Message nearby people and devices without creating an internet account.",
    lanTrustTransferTitle: "Fast local transfer",
    lanTrustTransferCopy: "Send photos, videos, folders, exports, notes, and documents over the LAN.",
    lanTrustCallTitle: "LAN voice/video calls",
    lanTrustCallCopy: "Start nearby calls with signaling over the app's encrypted local channel.",
    lanTrustGamesTitle: "LAN games",
    lanTrustGamesCopy: "Open casual social play nearby. No cash, no prizes, no redeemable chips.",
    lanFeaturesTitle: "Everything nearby, in one local space.",
    lanFeaturesCopy: "Chat, files, voice/video calls, and games stay organized around the devices and groups already around you.",
    lanFeatureNearbyTitle: "Nearby devices",
    lanFeatureNearbyCopy: "Discover reachable phones and computers on the same LAN, or connect by manual address.",
    lanFeaturePairingTitle: "Scan or code pairing",
    lanFeaturePairingCopy: "Use a QR code or connection code when a temporary group needs a trusted session quickly.",
    lanFeatureChatFilesTitle: "Chat with files",
    lanFeatureChatFilesCopy: "Keep messages, links, images, voice notes, screenshots, folders, and transfers in one conversation.",
    lanFeatureCallsTitle: "LAN voice/video calls",
    lanFeatureCallsCopy: "Represent calls as camera, microphone, and end-call controls, with media kept between the chosen devices.",
    lanProductImageAlt: "LocalChat workspace with nearby devices, file transfer, chat, calls, and a game table",
    lanUseCasesTitle: "Built for people already nearby.",
    lanUseCasesCopy: "Home, studio, office, classroom, travel, and temporary groups can chat, share, call, and play over the local network.",
    lanUseCasesImageAlt: "LocalChat local network use cases collage",
    lanUsePersonalTitle: "Personal device handoff",
    lanUsePersonalCopy: "Move photos, videos, screenshots, notes, and documents between your phone, Mac, PC, and tablet.",
    lanUseCreatorTitle: "Creator and studio files",
    lanUseCreatorCopy: "Send footage, design files, project folders, and exports without cloud upload or chat-app compression.",
    lanUseGroupsTitle: "Temporary local groups",
    lanUseGroupsCopy: "Exchange handouts, lab data, meeting decks, exhibition materials, site photos, and field documents.",
    lanUseWeakTitle: "Weak external network",
    lanUseWeakCopy: "Keep working on hotel Wi-Fi, a phone hotspot, office intranet, or field LAN when internet upload is slow.",
    lanGamesTitle: "Turn a local network into game night.",
    lanGamesCopy: "Start casual multiplayer games with nearby people. LocalChat keeps game language social: no cash, no real-money gambling, no cash prizes, and no redeemable chips.",
    lanGamesFactSocial: "Social play",
    lanGamesFactNoCash: "No cash",
    lanGamesFactNoChips: "No redeemable chips",
    lanGamesImageAlt: "LocalChat LAN social games table with nearby players",
    lanSecurityKicker: "Security & Privacy",
    lanSecurityTitle: "Local-first by default.",
    lanSecurityCopy: "Normal LAN chats, files, and voice/video calls move between the devices you choose. LocalChat does not require an internet account and does not upload normal LAN transfer content to a cloud relay.",
    lanSecurityNoCloudTitle: "No cloud relay for normal LAN transfers",
    lanSecurityNoCloudCopy: "Files and messages stay between reachable devices on your network.",
    lanSecurityRemoteTitle: "Remote rooms are connection exchange",
    lanSecurityRemoteCopy: "Remote rooms help exchange connection information; they are not bulk file transfer storage.",
    lanSecurityApproveTitle: "You approve receiving",
    lanSecurityApproveCopy: "Connections, accepts, permissions, and save locations remain under your control.",
    lanSecurityImageAlt: "LocalChat local-first security and privacy diagram",
    lanDownloadImageAlt: "LocalChat download and support platform overview",
    downloadSummaryReleasedCopy: "macOS, Windows, iOS, Android, and HarmonyOS are available.",
    lanHelpKicker: "Docs & Help",
    helpTitle: "Get LocalChat working nearby",
    helpConnectCopy: "Check local network access, permissions, VPN, guest Wi-Fi, and device trust when chat, files, voice/video calls, or games do not connect.",
    helpSpeedTitle: "Sending big folders?",
    helpSpeedCopy: "Keep devices on the same router or hotspot and avoid guest networks, router isolation, or restricted intranet rules.",
    helpCrossTitle: "Need cross-platform setup?",
    helpCrossCopy: "Open LocalChat on both devices, then connect by nearby discovery, QR code, connection code, or manual address.",
    footerTagline: "Send it nearby. Keep it local.",
  },
  zh: {
    navFeatures: "功能",
    navUseCases: "场景",
    navLanGames: "局域网游戏",
    navDocs: "文档",
    lanHeroEyebrow: "局域网优先 · 附近社交空间",
    lanHeroTitle: "在附近聊天、分享、通话和一起玩。",
    lanHeroCopy: "无需账号。正常局域网传输不上传云端。把身边的手机、电脑、平板和游戏桌连接到同一 Wi-Fi、热点、局域网或内网。",
    lanHeroSecondary: "看看怎么用",
    lanPromiseNoAccount: "无需账号",
    lanPromiseNoCloud: "局域网传输不上传云端",
    lanPromiseRemote: "远程房间只交换连接信息",
    lanHeroImageAlt: "LocalChat 桌面端与移动端界面，展示附近聊天、文件传输、局域网通话和社交游戏",
    lanTrustChatTitle: "附近聊天",
    lanTrustChatCopy: "不用创建互联网账号，也能和身边的人与设备聊天。",
    lanTrustTransferTitle: "高速本地传输",
    lanTrustTransferCopy: "通过局域网发送照片、视频、文件夹、导出文件、笔记和文档。",
    lanTrustCallTitle: "局域网语音/视频通话",
    lanTrustCallCopy: "双方在线时发起附近通话，信令走应用的本地加密通道。",
    lanTrustGamesTitle: "局域网游戏",
    lanTrustGamesCopy: "开启附近的轻社交玩法。无现金、无奖金、无可兑换筹码。",
    lanFeaturesTitle: "附近的一切，都在一个本地空间里。",
    lanFeaturesCopy: "聊天、文件、语音/视频通话和游戏，围绕身边已有的设备与小组组织起来。",
    lanFeatureNearbyTitle: "附近设备",
    lanFeatureNearbyCopy: "发现同一局域网中可访问的手机和电脑，也可手动输入地址连接。",
    lanFeaturePairingTitle: "扫码或连接码配对",
    lanFeaturePairingCopy: "临时小组需要快速建立可信会话时，可使用二维码或连接码。",
    lanFeatureChatFilesTitle: "聊天与文件",
    lanFeatureChatFilesCopy: "消息、链接、图片、语音、截图、文件夹和传输记录都在同一个会话里。",
    lanFeatureCallsTitle: "局域网语音/视频通话",
    lanFeatureCallsCopy: "通话界面包含摄像头、麦克风和挂断控制，媒体在所选设备之间传输。",
    lanProductImageAlt: "LocalChat 工作台，包含附近设备、文件传输、聊天、通话和游戏桌",
    lanUseCasesTitle: "为已经在附近的人而做。",
    lanUseCasesCopy: "家庭、工作室、办公室、课堂、旅行和临时小组，都能在本地网络上聊天、分享、通话和一起玩。",
    lanUseCasesImageAlt: "LocalChat 本地网络使用场景拼图",
    lanUsePersonalTitle: "个人设备交接",
    lanUsePersonalCopy: "在手机、Mac、PC 和平板之间移动照片、视频、截图、笔记和文档。",
    lanUseCreatorTitle: "创作者和工作室素材",
    lanUseCreatorCopy: "发送素材、设计文件、项目文件夹和导出文件，不上传云端，也不被聊天软件压缩。",
    lanUseGroupsTitle: "临时本地小组",
    lanUseGroupsCopy: "交换讲义、实验数据、会议材料、展会资料、现场照片和外业文档。",
    lanUseWeakTitle: "外网较弱的环境",
    lanUseWeakCopy: "当互联网慢时，也能继续使用酒店 Wi-Fi、手机热点、办公室内网或现场局域网。",
    lanGamesTitle: "把本地网络变成游戏夜。",
    lanGamesCopy: "和身边的人开始轻量多人游戏。LocalChat 的游戏定位是社交玩法：无现金、无真钱赌博、无现金奖励、无可兑换筹码。",
    lanGamesFactSocial: "社交玩法",
    lanGamesFactNoCash: "无现金",
    lanGamesFactNoChips: "无可兑换筹码",
    lanGamesImageAlt: "LocalChat 局域网社交游戏桌和附近玩家",
    lanSecurityKicker: "安全与隐私",
    lanSecurityTitle: "默认本地优先。",
    lanSecurityCopy: "普通局域网聊天、文件和语音/视频通话在你选择的设备之间传输。LocalChat 不需要互联网账号，也不会把普通局域网传输内容上传到云端中继。",
    lanSecurityNoCloudTitle: "普通局域网传输不走云端中继",
    lanSecurityNoCloudCopy: "文件和消息停留在网络中可互相访问的设备之间。",
    lanSecurityRemoteTitle: "远程房间用于交换连接信息",
    lanSecurityRemoteCopy: "远程房间帮助交换连接信息，不是大文件传输存储。",
    lanSecurityApproveTitle: "接收由你确认",
    lanSecurityApproveCopy: "连接、接收、权限和保存位置都由你控制。",
    lanSecurityImageAlt: "LocalChat 本地优先安全与隐私示意图",
    lanDownloadImageAlt: "LocalChat 下载与支持平台概览",
    downloadSummaryReleasedCopy: "macOS、Windows、iOS、Android 和 HarmonyOS 现在可下载。",
    lanHelpKicker: "文档与帮助",
    helpTitle: "让 LocalChat 在附近设备间正常工作",
    helpConnectCopy: "聊天、文件、语音/视频通话或游戏无法连接时，检查本地网络权限、VPN、访客 Wi-Fi 和设备信任。",
    helpSpeedTitle: "要发送大文件夹？",
    helpSpeedCopy: "让设备保持在同一路由器或热点下，避免访客网络、路由器隔离或受限内网规则。",
    helpCrossTitle: "需要跨平台设置？",
    helpCrossCopy: "在两台设备上打开 LocalChat，然后通过附近发现、二维码、连接码或手动地址连接。",
    footerTagline: "发给附近设备，保持本地传输。",
  },
  es: {
    navFeatures: "Funciones",
    navUseCases: "Casos de uso",
    navLanGames: "Juegos LAN",
    navDocs: "Docs",
    metaTitle: "LocalChat - Chat, comparte, llama y juega cerca",
    metaDescription: "LocalChat es un espacio social cercano con prioridad LAN para chat, transferencia local rápida, llamadas de voz/video y juegos sociales en la misma Wi-Fi, hotspot, LAN o intranet. Sin cuenta y sin subir a la nube las transferencias LAN normales.",
    lanHeroEyebrow: "Espacio social cercano con prioridad LAN",
    lanHeroTitle: "Chatea, comparte, llama y juega cerca.",
    lanHeroCopy: "Sin cuenta. Sin subir a la nube las transferencias LAN normales. Reúne teléfonos, computadoras, tablets y mesas de juego cercanas en la misma Wi-Fi, hotspot, LAN o intranet.",
    lanHeroSecondary: "Ver cómo funciona",
    lanPromiseNoAccount: "Sin cuenta obligatoria",
    lanPromiseNoCloud: "Sin subida a la nube para transferencias LAN",
    lanPromiseRemote: "Las salas remotas solo intercambian información de conexión",
    lanHeroImageAlt: "Interfaces de LocalChat en escritorio y móvil con chat cercano, transferencia de archivos, llamadas LAN y juegos sociales",
    lanTrustChatTitle: "Chat cercano",
    lanTrustChatCopy: "Envía mensajes a personas y dispositivos cercanos sin crear una cuenta de internet.",
    lanTrustTransferTitle: "Transferencia local rápida",
    lanTrustTransferCopy: "Envía fotos, videos, carpetas, exportaciones, notas y documentos por la LAN.",
    lanTrustCallTitle: "Llamadas LAN de voz/video",
    lanTrustCallCopy: "Inicia llamadas cercanas con señalización por el canal local cifrado de la app.",
    lanTrustGamesTitle: "Juegos LAN",
    lanTrustGamesCopy: "Abre juego social casual cerca. Sin dinero, sin premios, sin fichas canjeables.",
    lanFeaturesTitle: "Todo lo cercano, en un espacio local.",
    lanFeaturesCopy: "Chat, archivos, llamadas de voz/video y juegos quedan organizados alrededor de los dispositivos y grupos que ya tienes cerca.",
    lanFeatureNearbyTitle: "Dispositivos cercanos",
    lanFeatureNearbyCopy: "Descubre teléfonos y computadoras alcanzables en la misma LAN, o conecta con una dirección manual.",
    lanFeaturePairingTitle: "Emparejar por QR o código",
    lanFeaturePairingCopy: "Usa un código QR o código de conexión cuando un grupo temporal necesita una sesión confiable rápidamente.",
    lanFeatureChatFilesTitle: "Chat con archivos",
    lanFeatureChatFilesCopy: "Mantén mensajes, enlaces, imágenes, notas de voz, capturas, carpetas y transferencias en una conversación.",
    lanFeatureCallsTitle: "Llamadas LAN de voz/video",
    lanFeatureCallsCopy: "La interfaz incluye cámara, micrófono y colgar, con medios entre los dispositivos elegidos.",
    lanProductImageAlt: "Espacio de trabajo de LocalChat con dispositivos cercanos, transferencia de archivos, chat, llamadas y mesa de juego",
    lanUseCasesTitle: "Hecho para personas que ya están cerca.",
    lanUseCasesCopy: "Casa, estudio, oficina, aula, viajes y grupos temporales pueden chatear, compartir, llamar y jugar por la red local.",
    lanUseCasesImageAlt: "Collage de casos de uso de LocalChat en red local",
    lanUsePersonalTitle: "Traspaso entre dispositivos personales",
    lanUsePersonalCopy: "Mueve fotos, videos, capturas, notas y documentos entre tu teléfono, Mac, PC y tablet.",
    lanUseCreatorTitle: "Archivos de creadores y estudios",
    lanUseCreatorCopy: "Envía material, archivos de diseño, carpetas de proyecto y exportaciones sin nube ni compresión de apps de chat.",
    lanUseGroupsTitle: "Grupos locales temporales",
    lanUseGroupsCopy: "Intercambia materiales, datos de laboratorio, presentaciones, recursos de exhibición, fotos de campo y documentos.",
    lanUseWeakTitle: "Red externa débil",
    lanUseWeakCopy: "Sigue trabajando en Wi-Fi de hotel, hotspot, intranet de oficina o LAN de campo cuando internet va lento.",
    lanGamesTitle: "Convierte una red local en noche de juegos.",
    lanGamesCopy: "Inicia juegos multijugador casuales con personas cercanas. LocalChat mantiene el lenguaje de juego como social: sin dinero, sin apuestas con dinero real, sin premios en efectivo y sin fichas canjeables.",
    lanGamesFactSocial: "Juego social",
    lanGamesFactNoCash: "Sin dinero",
    lanGamesFactNoChips: "Sin fichas canjeables",
    lanGamesImageAlt: "Mesa de juegos sociales LAN de LocalChat con jugadores cercanos",
    lanSecurityKicker: "Seguridad y privacidad",
    lanSecurityTitle: "Local primero por defecto.",
    lanSecurityCopy: "Los chats, archivos y llamadas LAN normales se mueven entre los dispositivos que eliges. LocalChat no requiere una cuenta de internet y no sube el contenido de transferencias LAN normales a un relay en la nube.",
    lanSecurityNoCloudTitle: "Sin relay en la nube para transferencias LAN normales",
    lanSecurityNoCloudCopy: "Los archivos y mensajes permanecen entre dispositivos alcanzables de tu red.",
    lanSecurityRemoteTitle: "Las salas remotas son intercambio de conexión",
    lanSecurityRemoteCopy: "Las salas remotas ayudan a intercambiar información de conexión; no son almacenamiento para transferir archivos grandes.",
    lanSecurityApproveTitle: "Tú apruebas la recepción",
    lanSecurityApproveCopy: "Conexiones, aceptaciones, permisos y ubicaciones de guardado siguen bajo tu control.",
    lanSecurityImageAlt: "Diagrama de seguridad y privacidad local-first de LocalChat",
    lanDownloadImageAlt: "Resumen de plataformas de descarga y soporte de LocalChat",
    downloadSummaryReleasedCopy: "macOS, Windows, iOS, Android y HarmonyOS están disponibles.",
    lanHelpKicker: "Docs y ayuda",
    helpTitle: "Haz que LocalChat funcione cerca",
    helpConnectCopy: "Revisa acceso de red local, permisos, VPN, Wi-Fi de invitados y confianza del dispositivo cuando chat, archivos, llamadas o juegos no conecten.",
    helpSpeedTitle: "¿Envías carpetas grandes?",
    helpSpeedCopy: "Mantén los dispositivos en el mismo router o hotspot y evita redes de invitados, aislamiento del router o reglas de intranet restringidas.",
    helpCrossTitle: "¿Necesitas configuración multiplataforma?",
    helpCrossCopy: "Abre LocalChat en ambos dispositivos y conecta por descubrimiento cercano, QR, código de conexión o dirección manual.",
    footerTagline: "Envíalo cerca. Mantenlo local.",
  },
  fr: {
    navFeatures: "Fonctions",
    navUseCases: "Usages",
    navLanGames: "Jeux LAN",
    navDocs: "Docs",
    metaTitle: "LocalChat - Discutez, partagez, appelez et jouez à proximité",
    metaDescription: "LocalChat est un espace social de proximité pensé LAN d'abord pour discuter, transférer vite en local, passer des appels audio/vidéo et jouer sur le même Wi-Fi, hotspot, LAN ou intranet. Sans compte et sans envoi au cloud pour les transferts LAN normaux.",
    lanHeroEyebrow: "Espace social de proximité, LAN d'abord",
    lanHeroTitle: "Discutez, partagez, appelez et jouez à proximité.",
    lanHeroCopy: "Sans compte. Sans envoi au cloud pour les transferts LAN normaux. Réunissez téléphones, ordinateurs, tablettes et tables de jeu proches sur le même Wi-Fi, hotspot, LAN ou intranet.",
    lanHeroSecondary: "Voir le fonctionnement",
    lanPromiseNoAccount: "Aucun compte requis",
    lanPromiseNoCloud: "Pas d'envoi cloud pour les transferts LAN",
    lanPromiseRemote: "Les salons distants échangent seulement les infos de connexion",
    lanHeroImageAlt: "Interfaces LocalChat desktop et mobile montrant chat de proximité, transfert de fichiers, appels LAN et jeux sociaux",
    lanTrustChatTitle: "Chat de proximité",
    lanTrustChatCopy: "Échangez avec les personnes et appareils proches sans créer de compte internet.",
    lanTrustTransferTitle: "Transfert local rapide",
    lanTrustTransferCopy: "Envoyez photos, vidéos, dossiers, exports, notes et documents via le LAN.",
    lanTrustCallTitle: "Appels audio/vidéo LAN",
    lanTrustCallCopy: "Lancez des appels proches avec une signalisation via le canal local chiffré de l'app.",
    lanTrustGamesTitle: "Jeux LAN",
    lanTrustGamesCopy: "Ouvrez un jeu social casual à proximité. Pas d'argent, pas de prix, pas de jetons échangeables.",
    lanFeaturesTitle: "Tout ce qui est proche, dans un espace local.",
    lanFeaturesCopy: "Chat, fichiers, appels audio/vidéo et jeux restent organisés autour des appareils et groupes déjà autour de vous.",
    lanFeatureNearbyTitle: "Appareils proches",
    lanFeatureNearbyCopy: "Découvrez les téléphones et ordinateurs joignables sur le même LAN, ou connectez-vous par adresse manuelle.",
    lanFeaturePairingTitle: "Appairage par QR ou code",
    lanFeaturePairingCopy: "Utilisez un QR code ou un code de connexion lorsqu'un groupe temporaire doit créer vite une session fiable.",
    lanFeatureChatFilesTitle: "Chat avec fichiers",
    lanFeatureChatFilesCopy: "Gardez messages, liens, images, notes vocales, captures, dossiers et transferts dans une conversation.",
    lanFeatureCallsTitle: "Appels audio/vidéo LAN",
    lanFeatureCallsCopy: "L'interface présente caméra, micro et raccrocher, avec les médias entre les appareils choisis.",
    lanProductImageAlt: "Espace de travail LocalChat avec appareils proches, transfert de fichiers, chat, appels et table de jeu",
    lanUseCasesTitle: "Conçu pour les personnes déjà à proximité.",
    lanUseCasesCopy: "Maison, studio, bureau, classe, voyage et groupes temporaires peuvent discuter, partager, appeler et jouer sur le réseau local.",
    lanUseCasesImageAlt: "Collage de cas d'usage LocalChat sur réseau local",
    lanUsePersonalTitle: "Passage entre appareils personnels",
    lanUsePersonalCopy: "Déplacez photos, vidéos, captures, notes et documents entre téléphone, Mac, PC et tablette.",
    lanUseCreatorTitle: "Fichiers de créateurs et studios",
    lanUseCreatorCopy: "Envoyez rushes, fichiers de design, dossiers projet et exports sans cloud ni compression d'app de chat.",
    lanUseGroupsTitle: "Groupes locaux temporaires",
    lanUseGroupsCopy: "Échangez supports, données de labo, présentations, documents d'expo, photos terrain et fichiers.",
    lanUseWeakTitle: "Réseau externe faible",
    lanUseWeakCopy: "Continuez sur Wi-Fi d'hôtel, hotspot, intranet de bureau ou LAN terrain quand l'upload internet est lent.",
    lanGamesTitle: "Transformez un réseau local en soirée jeux.",
    lanGamesCopy: "Lancez des jeux multijoueurs casual avec les personnes proches. LocalChat garde un vocabulaire de jeu social : pas d'argent, pas de jeu d'argent réel, pas de prix en cash, pas de jetons échangeables.",
    lanGamesFactSocial: "Jeu social",
    lanGamesFactNoCash: "Pas d'argent",
    lanGamesFactNoChips: "Pas de jetons échangeables",
    lanGamesImageAlt: "Table de jeux sociaux LAN LocalChat avec joueurs proches",
    lanSecurityKicker: "Sécurité et confidentialité",
    lanSecurityTitle: "Local d'abord par défaut.",
    lanSecurityCopy: "Les chats, fichiers et appels LAN normaux circulent entre les appareils que vous choisissez. LocalChat ne demande pas de compte internet et n'envoie pas le contenu des transferts LAN normaux vers un relais cloud.",
    lanSecurityNoCloudTitle: "Pas de relais cloud pour les transferts LAN normaux",
    lanSecurityNoCloudCopy: "Fichiers et messages restent entre les appareils joignables de votre réseau.",
    lanSecurityRemoteTitle: "Les salons distants échangent des connexions",
    lanSecurityRemoteCopy: "Les salons distants aident à échanger les informations de connexion ; ce ne sont pas des espaces de stockage pour gros fichiers.",
    lanSecurityApproveTitle: "Vous approuvez la réception",
    lanSecurityApproveCopy: "Connexions, acceptations, permissions et emplacements d'enregistrement restent sous votre contrôle.",
    lanSecurityImageAlt: "Diagramme de sécurité et confidentialité local-first de LocalChat",
    lanDownloadImageAlt: "Vue des plateformes de téléchargement et support LocalChat",
    downloadSummaryReleasedCopy: "macOS, Windows, iOS, Android et HarmonyOS sont disponibles.",
    lanHelpKicker: "Docs et aide",
    helpTitle: "Faire fonctionner LocalChat à proximité",
    helpConnectCopy: "Vérifiez accès au réseau local, permissions, VPN, Wi-Fi invité et confiance de l'appareil si chat, fichiers, appels ou jeux ne se connectent pas.",
    helpSpeedTitle: "Vous envoyez de gros dossiers ?",
    helpSpeedCopy: "Gardez les appareils sur le même routeur ou hotspot et évitez réseaux invités, isolation routeur ou règles intranet restrictives.",
    helpCrossTitle: "Besoin d'une configuration multiplateforme ?",
    helpCrossCopy: "Ouvrez LocalChat sur les deux appareils, puis connectez par découverte proche, QR code, code de connexion ou adresse manuelle.",
    footerTagline: "Envoyez à proximité. Gardez en local.",
  },
  ja: {
    navFeatures: "機能",
    navUseCases: "利用シーン",
    navLanGames: "LAN ゲーム",
    navDocs: "ドキュメント",
    metaTitle: "LocalChat - 近くでチャット、共有、通話、プレイ",
    metaDescription: "LocalChat は LAN 優先の近距離ソーシャル空間です。同じ Wi-Fi、ホットスポット、LAN、イントラネット上でチャット、高速ローカル転送、音声/ビデオ通話、ソーシャルゲームを利用できます。アカウント不要、通常の LAN 転送はクラウドにアップロードしません。",
    lanHeroEyebrow: "LAN 優先の近距離ソーシャル空間",
    lanHeroTitle: "近くでチャット、共有、通話、プレイ。",
    lanHeroCopy: "アカウント不要。通常の LAN 転送はクラウドにアップロードしません。近くのスマホ、PC、タブレット、ゲームテーブルを同じ Wi-Fi、ホットスポット、LAN、イントラネットにつなげます。",
    lanHeroSecondary: "使い方を見る",
    lanPromiseNoAccount: "アカウント不要",
    lanPromiseNoCloud: "LAN 転送はクラウドアップロードなし",
    lanPromiseRemote: "リモートルームは接続情報のみ交換",
    lanHeroImageAlt: "近くのチャット、ファイル転送、LAN 通話、ソーシャルゲームを表示する LocalChat のデスクトップとモバイル画面",
    lanTrustChatTitle: "近くのチャット",
    lanTrustChatCopy: "インターネットアカウントを作らず、近くの人やデバイスとメッセージできます。",
    lanTrustTransferTitle: "高速ローカル転送",
    lanTrustTransferCopy: "写真、動画、フォルダ、書き出し、メモ、文書を LAN 経由で送れます。",
    lanTrustCallTitle: "LAN 音声/ビデオ通話",
    lanTrustCallCopy: "アプリの暗号化ローカルチャネルでシグナリングし、近くの通話を開始します。",
    lanTrustGamesTitle: "LAN ゲーム",
    lanTrustGamesCopy: "近くでカジュアルなソーシャルプレイを開始。現金、賞金、換金可能チップはありません。",
    lanFeaturesTitle: "近くのすべてを、ひとつのローカル空間に。",
    lanFeaturesCopy: "チャット、ファイル、音声/ビデオ通話、ゲームを、周囲のデバイスやグループ中心に整理できます。",
    lanFeatureNearbyTitle: "近くのデバイス",
    lanFeatureNearbyCopy: "同じ LAN 上で到達可能なスマホや PC を検出し、手動アドレスでも接続できます。",
    lanFeaturePairingTitle: "QR またはコードでペアリング",
    lanFeaturePairingCopy: "一時グループで信頼できるセッションを素早く作るとき、QR コードや接続コードを使います。",
    lanFeatureChatFilesTitle: "ファイル付きチャット",
    lanFeatureChatFilesCopy: "メッセージ、リンク、画像、音声メモ、スクリーンショット、フォルダ、転送をひとつの会話にまとめます。",
    lanFeatureCallsTitle: "LAN 音声/ビデオ通話",
    lanFeatureCallsCopy: "カメラ、マイク、終了操作を備え、メディアは選んだデバイス間で流れます。",
    lanProductImageAlt: "近くのデバイス、ファイル転送、チャット、通話、ゲームテーブルを含む LocalChat ワークスペース",
    lanUseCasesTitle: "すでに近くにいる人のために。",
    lanUseCasesCopy: "自宅、スタジオ、オフィス、教室、旅行、一時グループで、ローカルネットワーク上のチャット、共有、通話、プレイができます。",
    lanUseCasesImageAlt: "LocalChat のローカルネットワーク利用シーンのコラージュ",
    lanUsePersonalTitle: "個人デバイス間の受け渡し",
    lanUsePersonalCopy: "スマホ、Mac、PC、タブレットの間で写真、動画、スクリーンショット、メモ、文書を移動します。",
    lanUseCreatorTitle: "クリエイターとスタジオのファイル",
    lanUseCreatorCopy: "素材、デザインファイル、プロジェクトフォルダ、書き出しをクラウドアップロードやチャットアプリ圧縮なしで送れます。",
    lanUseGroupsTitle: "一時的なローカルグループ",
    lanUseGroupsCopy: "配布資料、実験データ、会議資料、展示素材、現場写真、フィールド文書を交換します。",
    lanUseWeakTitle: "外部ネットワークが弱い環境",
    lanUseWeakCopy: "インターネットアップロードが遅い時も、ホテル Wi-Fi、スマホのホットスポット、社内イントラネット、現場 LAN で作業できます。",
    lanGamesTitle: "ローカルネットワークをゲームナイトに。",
    lanGamesCopy: "近くの人とカジュアルなマルチプレイゲームを始められます。LocalChat のゲーム表現はソーシャル用途に限定し、現金、リアルマネー賭博、現金賞品、換金可能チップは扱いません。",
    lanGamesFactSocial: "ソーシャルプレイ",
    lanGamesFactNoCash: "現金なし",
    lanGamesFactNoChips: "換金可能チップなし",
    lanGamesImageAlt: "近くのプレイヤーがいる LocalChat LAN ソーシャルゲームテーブル",
    lanSecurityKicker: "セキュリティとプライバシー",
    lanSecurityTitle: "デフォルトでローカル優先。",
    lanSecurityCopy: "通常の LAN チャット、ファイル、音声/ビデオ通話は、あなたが選んだデバイス間で移動します。LocalChat はインターネットアカウントを必要とせず、通常の LAN 転送内容をクラウドリレーへアップロードしません。",
    lanSecurityNoCloudTitle: "通常の LAN 転送にクラウドリレーなし",
    lanSecurityNoCloudCopy: "ファイルとメッセージは、ネットワーク上で到達可能なデバイス間に留まります。",
    lanSecurityRemoteTitle: "リモートルームは接続情報の交換",
    lanSecurityRemoteCopy: "リモートルームは接続情報の交換を助けます。大容量ファイル転送用の保存場所ではありません。",
    lanSecurityApproveTitle: "受信はあなたが承認",
    lanSecurityApproveCopy: "接続、承認、権限、保存場所はあなたの管理下にあります。",
    lanSecurityImageAlt: "LocalChat のローカル優先セキュリティとプライバシー図",
    lanDownloadImageAlt: "LocalChat のダウンロードとサポート対象プラットフォーム概要",
    downloadSummaryReleasedCopy: "macOS、Windows、iOS、Android、HarmonyOS を公開中です。",
    lanHelpKicker: "ドキュメントとヘルプ",
    helpTitle: "LocalChat を近くのデバイスで動かす",
    helpConnectCopy: "チャット、ファイル、音声/ビデオ通話、ゲームが接続できない場合は、ローカルネットワークアクセス、権限、VPN、ゲスト Wi-Fi、デバイスの信頼を確認してください。",
    helpSpeedTitle: "大きなフォルダを送りますか？",
    helpSpeedCopy: "デバイスを同じルーターまたはホットスポット上に保ち、ゲストネットワーク、ルーター分離、制限付きイントラネット規則を避けてください。",
    helpCrossTitle: "クロスプラットフォーム設定が必要ですか？",
    helpCrossCopy: "両方のデバイスで LocalChat を開き、近くの検出、QR コード、接続コード、手動アドレスで接続します。",
    footerTagline: "近くへ送る。ローカルに保つ。",
  },
  ko: {
    navFeatures: "기능",
    navUseCases: "사용 사례",
    navLanGames: "LAN 게임",
    navDocs: "문서",
    metaTitle: "LocalChat - 가까이서 채팅, 공유, 통화, 플레이",
    metaDescription: "LocalChat은 LAN 우선의 근거리 소셜 공간입니다. 같은 Wi-Fi, 핫스팟, LAN 또는 인트라넷에서 채팅, 빠른 로컬 파일 전송, 음성/영상 통화, 소셜 게임을 제공합니다. 계정이 필요 없고 일반 LAN 전송은 클라우드에 업로드하지 않습니다.",
    lanHeroEyebrow: "LAN 우선 근거리 소셜 공간",
    lanHeroTitle: "가까이서 채팅하고, 공유하고, 통화하고, 함께 플레이하세요.",
    lanHeroCopy: "계정이 필요 없습니다. 일반 LAN 전송은 클라우드에 업로드하지 않습니다. 가까운 휴대폰, 컴퓨터, 태블릿, 게임 테이블을 같은 Wi-Fi, 핫스팟, LAN 또는 인트라넷에 모읍니다.",
    lanHeroSecondary: "작동 방식 보기",
    lanPromiseNoAccount: "계정 필요 없음",
    lanPromiseNoCloud: "LAN 전송은 클라우드 업로드 없음",
    lanPromiseRemote: "원격 방은 연결 정보만 교환",
    lanHeroImageAlt: "근거리 채팅, 파일 전송, LAN 통화, 소셜 게임을 보여주는 LocalChat 데스크톱 및 모바일 화면",
    lanTrustChatTitle: "근거리 채팅",
    lanTrustChatCopy: "인터넷 계정을 만들지 않고 가까운 사람과 기기에 메시지를 보냅니다.",
    lanTrustTransferTitle: "빠른 로컬 전송",
    lanTrustTransferCopy: "사진, 영상, 폴더, 내보내기 파일, 메모, 문서를 LAN으로 보냅니다.",
    lanTrustCallTitle: "LAN 음성/영상 통화",
    lanTrustCallCopy: "앱의 암호화된 로컬 채널로 신호를 주고받아 근거리 통화를 시작합니다.",
    lanTrustGamesTitle: "LAN 게임",
    lanTrustGamesCopy: "가까운 곳에서 캐주얼 소셜 플레이를 시작합니다. 현금, 상금, 교환 가능한 칩은 없습니다.",
    lanFeaturesTitle: "가까운 모든 것을 하나의 로컬 공간에.",
    lanFeaturesCopy: "채팅, 파일, 음성/영상 통화, 게임이 주변 기기와 그룹을 중심으로 정리됩니다.",
    lanFeatureNearbyTitle: "가까운 기기",
    lanFeatureNearbyCopy: "같은 LAN에서 접근 가능한 휴대폰과 컴퓨터를 찾거나 수동 주소로 연결합니다.",
    lanFeaturePairingTitle: "QR 또는 코드 페어링",
    lanFeaturePairingCopy: "임시 그룹이 신뢰 세션을 빠르게 만들어야 할 때 QR 코드나 연결 코드를 사용합니다.",
    lanFeatureChatFilesTitle: "파일이 있는 채팅",
    lanFeatureChatFilesCopy: "메시지, 링크, 이미지, 음성 메모, 스크린샷, 폴더, 전송 기록을 한 대화에 보관합니다.",
    lanFeatureCallsTitle: "LAN 음성/영상 통화",
    lanFeatureCallsCopy: "카메라, 마이크, 종료 컨트롤을 제공하고 미디어는 선택한 기기 사이에 유지됩니다.",
    lanProductImageAlt: "가까운 기기, 파일 전송, 채팅, 통화, 게임 테이블을 포함한 LocalChat 작업 공간",
    lanUseCasesTitle: "이미 가까이 있는 사람들을 위해 만들었습니다.",
    lanUseCasesCopy: "집, 스튜디오, 사무실, 교실, 여행, 임시 그룹이 로컬 네트워크에서 채팅, 공유, 통화, 플레이를 할 수 있습니다.",
    lanUseCasesImageAlt: "LocalChat 로컬 네트워크 사용 사례 콜라주",
    lanUsePersonalTitle: "개인 기기 간 전달",
    lanUsePersonalCopy: "휴대폰, Mac, PC, 태블릿 사이에서 사진, 영상, 스크린샷, 메모, 문서를 옮깁니다.",
    lanUseCreatorTitle: "크리에이터와 스튜디오 파일",
    lanUseCreatorCopy: "촬영본, 디자인 파일, 프로젝트 폴더, 내보내기 파일을 클라우드 업로드나 채팅 앱 압축 없이 보냅니다.",
    lanUseGroupsTitle: "임시 로컬 그룹",
    lanUseGroupsCopy: "자료, 실험 데이터, 회의 덱, 전시 자료, 현장 사진, 필드 문서를 교환합니다.",
    lanUseWeakTitle: "외부 네트워크가 약할 때",
    lanUseWeakCopy: "인터넷 업로드가 느릴 때도 호텔 Wi-Fi, 휴대폰 핫스팟, 사무실 인트라넷, 현장 LAN에서 계속 작업합니다.",
    lanGamesTitle: "로컬 네트워크를 게임 나이트로.",
    lanGamesCopy: "가까운 사람들과 캐주얼 멀티플레이 게임을 시작합니다. LocalChat의 게임 표현은 소셜 플레이로 유지되며 현금, 실제 돈 도박, 현금 상금, 교환 가능한 칩은 없습니다.",
    lanGamesFactSocial: "소셜 플레이",
    lanGamesFactNoCash: "현금 없음",
    lanGamesFactNoChips: "교환 가능한 칩 없음",
    lanGamesImageAlt: "가까운 플레이어가 있는 LocalChat LAN 소셜 게임 테이블",
    lanSecurityKicker: "보안 및 개인정보",
    lanSecurityTitle: "기본은 로컬 우선.",
    lanSecurityCopy: "일반 LAN 채팅, 파일, 음성/영상 통화는 선택한 기기 사이에서 이동합니다. LocalChat은 인터넷 계정을 요구하지 않고 일반 LAN 전송 콘텐츠를 클라우드 릴레이에 업로드하지 않습니다.",
    lanSecurityNoCloudTitle: "일반 LAN 전송에는 클라우드 릴레이 없음",
    lanSecurityNoCloudCopy: "파일과 메시지는 네트워크에서 접근 가능한 기기 사이에 머뭅니다.",
    lanSecurityRemoteTitle: "원격 방은 연결 정보 교환",
    lanSecurityRemoteCopy: "원격 방은 연결 정보 교환을 돕습니다. 대용량 파일 전송 저장소가 아닙니다.",
    lanSecurityApproveTitle: "수신은 사용자가 승인",
    lanSecurityApproveCopy: "연결, 수락, 권한, 저장 위치는 계속 사용자가 제어합니다.",
    lanSecurityImageAlt: "LocalChat 로컬 우선 보안 및 개인정보 다이어그램",
    lanDownloadImageAlt: "LocalChat 다운로드 및 지원 플랫폼 개요",
    downloadSummaryReleasedCopy: "macOS, Windows, iOS, Android, HarmonyOS를 사용할 수 있습니다.",
    lanHelpKicker: "문서 및 도움말",
    helpTitle: "LocalChat을 가까운 기기에서 작동시키기",
    helpConnectCopy: "채팅, 파일, 음성/영상 통화 또는 게임이 연결되지 않으면 로컬 네트워크 접근, 권한, VPN, 게스트 Wi-Fi, 기기 신뢰를 확인하세요.",
    helpSpeedTitle: "큰 폴더를 보내나요?",
    helpSpeedCopy: "기기를 같은 라우터나 핫스팟에 두고 게스트 네트워크, 라우터 격리, 제한된 인트라넷 규칙을 피하세요.",
    helpCrossTitle: "크로스 플랫폼 설정이 필요한가요?",
    helpCrossCopy: "두 기기에서 LocalChat을 열고 근거리 검색, QR 코드, 연결 코드 또는 수동 주소로 연결하세요.",
    footerTagline: "가까이 보내고, 로컬에 유지하세요.",
  },
  ru: {
    navFeatures: "Возможности",
    navUseCases: "Сценарии",
    navLanGames: "LAN-игры",
    navDocs: "Документы",
    metaTitle: "LocalChat - Общайтесь, делитесь, звоните и играйте рядом",
    metaDescription: "LocalChat - локальное социальное пространство с приоритетом LAN для чата, быстрой локальной передачи файлов, аудио/видеозвонков и социальных игр в одной Wi-Fi, точке доступа, LAN или интрасети. Без аккаунта и без загрузки обычных LAN-передач в облако.",
    lanHeroEyebrow: "Социальное пространство рядом, LAN прежде всего",
    lanHeroTitle: "Общайтесь, делитесь, звоните и играйте рядом.",
    lanHeroCopy: "Без аккаунта. Обычные LAN-передачи не загружаются в облако. Объединяйте телефоны, компьютеры, планшеты и игровые столы рядом в одной Wi-Fi, точке доступа, LAN или интрасети.",
    lanHeroSecondary: "Как это работает",
    lanPromiseNoAccount: "Аккаунт не нужен",
    lanPromiseNoCloud: "LAN-передачи без загрузки в облако",
    lanPromiseRemote: "Удаленные комнаты обмениваются только данными подключения",
    lanHeroImageAlt: "Интерфейсы LocalChat на компьютере и телефоне с чатом рядом, передачей файлов, LAN-звонками и социальными играми",
    lanTrustChatTitle: "Чат рядом",
    lanTrustChatCopy: "Пишите людям и устройствам рядом без создания интернет-аккаунта.",
    lanTrustTransferTitle: "Быстрая локальная передача",
    lanTrustTransferCopy: "Отправляйте фото, видео, папки, экспорты, заметки и документы по LAN.",
    lanTrustCallTitle: "LAN-аудио/видеозвонки",
    lanTrustCallCopy: "Запускайте звонки рядом с сигнализацией через зашифрованный локальный канал приложения.",
    lanTrustGamesTitle: "LAN-игры",
    lanTrustGamesCopy: "Открывайте казуальную социальную игру рядом. Без денег, призов и обмениваемых фишек.",
    lanFeaturesTitle: "Все рядом - в одном локальном пространстве.",
    lanFeaturesCopy: "Чат, файлы, аудио/видеозвонки и игры организованы вокруг устройств и групп, которые уже рядом.",
    lanFeatureNearbyTitle: "Устройства рядом",
    lanFeatureNearbyCopy: "Находите телефоны и компьютеры в той же LAN или подключайтесь по ручному адресу.",
    lanFeaturePairingTitle: "Сопряжение по QR или коду",
    lanFeaturePairingCopy: "Используйте QR-код или код подключения, когда временной группе нужно быстро создать доверенную сессию.",
    lanFeatureChatFilesTitle: "Чат с файлами",
    lanFeatureChatFilesCopy: "Сообщения, ссылки, изображения, голосовые заметки, скриншоты, папки и передачи остаются в одном разговоре.",
    lanFeatureCallsTitle: "LAN-аудио/видеозвонки",
    lanFeatureCallsCopy: "Интерфейс показывает камеру, микрофон и завершение вызова, а медиа остается между выбранными устройствами.",
    lanProductImageAlt: "Рабочая область LocalChat с устройствами рядом, передачей файлов, чатом, звонками и игровым столом",
    lanUseCasesTitle: "Для людей, которые уже рядом.",
    lanUseCasesCopy: "Дом, студия, офис, класс, поездка и временные группы могут общаться, делиться, звонить и играть по локальной сети.",
    lanUseCasesImageAlt: "Коллаж сценариев LocalChat в локальной сети",
    lanUsePersonalTitle: "Передача между личными устройствами",
    lanUsePersonalCopy: "Перемещайте фото, видео, скриншоты, заметки и документы между телефоном, Mac, PC и планшетом.",
    lanUseCreatorTitle: "Файлы креаторов и студий",
    lanUseCreatorCopy: "Отправляйте материалы, дизайн-файлы, папки проектов и экспорты без загрузки в облако и сжатия чат-приложениями.",
    lanUseGroupsTitle: "Временные локальные группы",
    lanUseGroupsCopy: "Обменивайтесь раздатками, лабораторными данными, презентациями, материалами выставок, полевыми фото и документами.",
    lanUseWeakTitle: "Слабая внешняя сеть",
    lanUseWeakCopy: "Продолжайте работу через Wi-Fi отеля, точку доступа телефона, офисную интрасеть или полевую LAN, когда интернет-загрузка медленная.",
    lanGamesTitle: "Превратите локальную сеть в игровой вечер.",
    lanGamesCopy: "Запускайте казуальные многопользовательские игры с людьми рядом. LocalChat держит игровой язык социальным: без денег, азартных игр на реальные деньги, денежных призов и обмениваемых фишек.",
    lanGamesFactSocial: "Социальная игра",
    lanGamesFactNoCash: "Без денег",
    lanGamesFactNoChips: "Без обмениваемых фишек",
    lanGamesImageAlt: "LAN-стол социальных игр LocalChat с игроками рядом",
    lanSecurityKicker: "Безопасность и приватность",
    lanSecurityTitle: "По умолчанию локально.",
    lanSecurityCopy: "Обычные LAN-чаты, файлы и аудио/видеозвонки идут между выбранными устройствами. LocalChat не требует интернет-аккаунта и не загружает содержимое обычных LAN-передач в облачный ретранслятор.",
    lanSecurityNoCloudTitle: "Без облачного ретранслятора для обычных LAN-передач",
    lanSecurityNoCloudCopy: "Файлы и сообщения остаются между доступными устройствами вашей сети.",
    lanSecurityRemoteTitle: "Удаленные комнаты обмениваются подключением",
    lanSecurityRemoteCopy: "Удаленные комнаты помогают обменяться информацией подключения; это не хранилище для массовой передачи файлов.",
    lanSecurityApproveTitle: "Получение подтверждаете вы",
    lanSecurityApproveCopy: "Подключения, принятия, разрешения и места сохранения остаются под вашим контролем.",
    lanSecurityImageAlt: "Диаграмма LocalChat про локальную безопасность и приватность",
    lanDownloadImageAlt: "Обзор загрузок и поддерживаемых платформ LocalChat",
    downloadSummaryReleasedCopy: "macOS, Windows, iOS, Android и HarmonyOS доступны.",
    lanHelpKicker: "Документы и помощь",
    helpTitle: "Запустите LocalChat рядом",
    helpConnectCopy: "Если чат, файлы, звонки или игры не подключаются, проверьте доступ к локальной сети, разрешения, VPN, гостевой Wi-Fi и доверие к устройству.",
    helpSpeedTitle: "Отправляете большие папки?",
    helpSpeedCopy: "Держите устройства на одном роутере или точке доступа и избегайте гостевых сетей, изоляции роутера и ограничительных правил интрасети.",
    helpCrossTitle: "Нужна настройка между платформами?",
    helpCrossCopy: "Откройте LocalChat на обоих устройствах, затем подключитесь через поиск рядом, QR-код, код подключения или ручной адрес.",
    footerTagline: "Отправляйте рядом. Храните локально.",
  },
};

if (page === "home") {
  Object.entries(homeMarketingText).forEach(([lang, values]) => {
    languages[lang] = { ...(languages[lang] || {}), ...values };
  });
  Object.entries(lanSocialMarketingText).forEach(([lang, values]) => {
    languages[lang] = { ...(languages[lang] || {}), ...values };
  });
}

Object.entries(pageMetaText).forEach(([lang, values]) => {
  languages[lang] = {
    ...(languages[lang] || {}),
    termsOfUse: values.termsOfUse,
    ...(page === "privacy"
      ? {
          metaTitle: values.privacyTitle,
          metaDescription: values.privacyDescription,
        }
      : {}),
    ...(page === "terms"
      ? {
          metaTitle: values.termsTitle,
          metaDescription: values.termsDescription,
        }
      : {}),
  };
});

function privacyEs() {
  return {
    privacyTitle: "Política de privacidad de LocalChat",
    privacyEffective: "Fecha de entrada en vigor: 3 de junio de 2026",
    privacyIntro: "LocalChat es una app LAN-first para chat, transferencia de archivos y llamadas de audio/video. Por defecto, tu contenido se mueve entre tus propios dispositivos en lugar de subirse a un servidor en la nube.",
    privacyNoCollectTitle: "Lo que no recopilamos",
    privacyNoCollectCopy: "LocalChat no requiere cuenta y no recopila ni sube estos datos a servidores de LocalChat:",
    privacyNoCollectOne: "Contenido de mensajes, imágenes, videos, mensajes de voz o archivos.",
    privacyNoCollectTwo: "Audio/video de llamadas, fotogramas o grabaciones.",
    privacyNoCollectThree: "Contactos, SMS, calendario o ubicación GPS precisa.",
    privacyNoCollectFour: "Datos para publicidad, seguimiento entre apps o venta a terceros.",
    privacyLocalTitle: "Datos procesados en tu dispositivo",
    privacyLocalCopy: "Para conectar dispositivos cercanos, LocalChat guarda identidad del dispositivo, registros de conexión, chats, historial de transferencias, carpetas de recepción y ajustes en tu dispositivo.",
    privacyDiscoveryTitle: "Red local y descubrimiento cercano",
    privacyDiscoveryCopy: "LocalChat usa red local, mDNS/Bonjour, direcciones manuales, QR, Bluetooth o Nearby/Wi-Fi para descubrir dispositivos e intercambiar información de conexión.",
    privacyTransferTitle: "Chat, archivos y llamadas",
    privacyTransferCopy: "Cuando envías mensajes, archivos o inicias una llamada LAN, el contenido se transfiere entre los dispositivos elegidos. El servidor del sitio no recibe, almacena ni retransmite ese contenido.",
    privacyPermissionsTitle: "Permisos",
    privacyPermissionsCopy: "LocalChat solicita permisos solo cuando una función los necesita. Los nombres pueden variar por plataforma.",
    privacyPermCamera: "Cámara: escanear QR, tomar fotos y hacer videollamadas.",
    privacyPermMic: "Micrófono: mensajes de voz, llamadas de audio y videollamadas.",
    privacyPermFiles: "Fotos, archivos o almacenamiento: elegir contenido para enviar y guardar contenido recibido.",
    privacyPermNetwork: "Red local, Wi-Fi e internet: descubrir dispositivos, conectarse a servicios HTTP locales y transferir contenido.",
    privacyPermNearby: "Bluetooth, Nearby o dispositivos cercanos: descubrir dispositivos e intercambiar información de conexión.",
    privacyPermNotifications: "Notificaciones: avisos de mensajes, archivos o llamadas entrantes.",
    privacyRemoteTitle: "Salas remotas y señalización futura",
    privacyRemoteCopy: "LocalChat puede ofrecer salas remotas o señalización para intercambiar ofertas de conexión, candidatos WebRTC o estado temporal. El objetivo es ayudar a conectar dispositivos, no almacenar chats o archivos.",
    privacyLogsTitle: "Registros del sitio y descargas",
    privacyLogsCopy: "Al visitar localchat.me o descargar instaladores, el servidor puede crear registros estándar para seguridad, diagnóstico y estadísticas agregadas de descarga.",
    privacyThirdTitle: "Servicios de terceros",
    privacyThirdCopy: "Si instalas LocalChat desde Google Play, Apple App Store u otra tienda, esa tienda puede procesar datos según sus propias políticas. El sitio de LocalChat no incluye rastreadores publicitarios de terceros.",
    privacyRetentionTitle: "Retención y eliminación",
    privacyRetentionCopy: "Puedes eliminar chats, archivos recibidos o desinstalar LocalChat para borrar datos locales. Los registros del sitio se conservan solo lo necesario para seguridad y operación.",
    privacyChildrenTitle: "Privacidad infantil",
    privacyChildrenCopy: "LocalChat es para usuarios generales y no está dirigida específicamente a niños. No recopilamos deliberadamente información personal de niños.",
    privacyUpdatesTitle: "Actualizaciones",
    privacyUpdatesCopy: "Si LocalChat añade servicios, permisos o prácticas nuevas, actualizaremos esta página y la fecha de entrada en vigor.",
    privacyContactTitle: "Contacto",
    privacyContactCopy: "Si tienes preguntas sobre esta política o el tratamiento de datos, escríbenos a:",
  };
}

function privacyFr() {
  return {
    privacyTitle: "Politique de confidentialité de LocalChat",
    privacyEffective: "Date d'entrée en vigueur : 3 juin 2026",
    privacyIntro: "LocalChat est une app LAN-first pour le chat, le transfert de fichiers et les appels audio/vidéo. Par défaut, votre contenu circule entre vos propres appareils au lieu d'être envoyé à un serveur cloud.",
    privacyNoCollectTitle: "Ce que nous ne collectons pas",
    privacyNoCollectCopy: "LocalChat ne nécessite pas de compte et ne collecte ni n'envoie ces éléments aux serveurs LocalChat :",
    privacyNoCollectOne: "Corps des messages, images, vidéos, messages vocaux ou contenu des fichiers.",
    privacyNoCollectTwo: "Audio/vidéo des appels, images vidéo ou enregistrements d'appels.",
    privacyNoCollectThree: "Contacts, SMS, calendrier ou position GPS précise.",
    privacyNoCollectFour: "Données pour profilage publicitaire, suivi inter-apps ou vente à des tiers.",
    privacyLocalTitle: "Données traitées sur votre appareil",
    privacyLocalCopy: "Pour connecter les appareils proches, LocalChat enregistre sur votre appareil l'identité de l'appareil, les enregistrements de connexion, les listes de chats, l'historique de transfert, les dossiers de réception et les réglages.",
    privacyDiscoveryTitle: "Réseau local et découverte de proximité",
    privacyDiscoveryCopy: "LocalChat utilise le réseau local, mDNS/Bonjour, les adresses manuelles, les QR codes, Bluetooth ou les capacités Nearby/Wi-Fi pour découvrir les appareils et échanger les informations de connexion.",
    privacyTransferTitle: "Chat, transfert de fichiers et appels",
    privacyTransferCopy: "Lorsque vous envoyez des messages, des fichiers ou lancez un appel LAN, le contenu est transféré entre les appareils choisis. Le serveur du site LocalChat ne reçoit, ne stocke ni ne relaie ce contenu.",
    privacyPermissionsTitle: "Autorisations",
    privacyPermissionsCopy: "LocalChat demande des autorisations uniquement lorsqu'une fonction en a besoin. Les noms peuvent varier selon la plateforme.",
    privacyPermCamera: "Caméra : scanner des QR codes de connexion, prendre des photos et passer des appels vidéo.",
    privacyPermMic: "Microphone : messages vocaux, appels audio et appels vidéo.",
    privacyPermFiles: "Photos, fichiers ou stockage : choisir les médias/fichiers à envoyer et enregistrer le contenu reçu.",
    privacyPermNetwork: "Réseau local, Wi-Fi et internet : découvrir les appareils, se connecter aux services HTTP locaux et transférer du contenu.",
    privacyPermNearby: "Bluetooth, Nearby ou appareils proches : découvrir les appareils et échanger les informations de connexion.",
    privacyPermNotifications: "Notifications : afficher les alertes de nouveaux messages, fichiers ou appels entrants.",
    privacyRemoteTitle: "Salles distantes et future signalisation",
    privacyRemoteCopy: "LocalChat pourra proposer des salles distantes ou des services de signalisation pour échanger des offres de connexion, candidats WebRTC ou états temporaires. Le but est d'aider à connecter les appareils, pas de stocker chats ou fichiers dans le cloud.",
    privacyLogsTitle: "Journaux du site et des téléchargements",
    privacyLogsCopy: "Lorsque vous visitez localchat.me ou téléchargez un installateur, le serveur peut créer des journaux d'accès standard pour la sécurité, le diagnostic et les statistiques agrégées de téléchargement.",
    privacyThirdTitle: "Services tiers",
    privacyThirdCopy: "Si vous installez LocalChat via Google Play, Apple App Store ou une autre boutique, cette boutique peut traiter des données selon ses propres politiques. Le site LocalChat n'intègre actuellement pas de traceurs publicitaires tiers.",
    privacyRetentionTitle: "Conservation et suppression",
    privacyRetentionCopy: "Vous pouvez supprimer les chats, les fichiers reçus ou désinstaller LocalChat pour retirer les données locales. Les journaux du site sont conservés uniquement le temps nécessaire à la sécurité et aux opérations.",
    privacyChildrenTitle: "Confidentialité des enfants",
    privacyChildrenCopy: "LocalChat s'adresse aux utilisateurs généraux et ne vise pas spécifiquement les enfants. Nous ne collectons pas sciemment d'informations personnelles d'enfants.",
    privacyUpdatesTitle: "Mises à jour",
    privacyUpdatesCopy: "Si LocalChat ajoute de nouveaux services, autorisations ou pratiques de données, nous mettrons cette page et la date d'entrée en vigueur à jour.",
    privacyContactTitle: "Nous contacter",
    privacyContactCopy: "Pour toute question sur cette politique ou le traitement des données, contactez-nous à :",
  };
}

function privacyJa() {
  return {
    privacyTitle: "LocalChat プライバシーポリシー",
    privacyEffective: "有効日: 2026年6月3日",
    privacyIntro: "LocalChat は LAN 優先のチャット、ファイル転送、音声/ビデオ通話アプリです。標準ではコンテンツをクラウドへアップロードせず、あなたのデバイス間で移動します。",
    privacyNoCollectTitle: "収集しないもの",
    privacyNoCollectCopy: "LocalChat はアカウント不要で、次の内容を LocalChat サーバーへ収集またはアップロードしません:",
    privacyNoCollectOne: "チャット本文、画像、動画、音声メッセージ、ファイル内容。",
    privacyNoCollectTwo: "通話の音声、映像フレーム、録音。",
    privacyNoCollectThree: "連絡先、SMS、カレンダー、正確な GPS 位置。",
    privacyNoCollectFour: "広告プロファイル、アプリ横断追跡、第三者販売のためのデータ。",
    privacyLocalTitle: "デバイス上で処理されるデータ",
    privacyLocalCopy: "近くのデバイスに接続するため、LocalChat はデバイス ID、接続記録、チャット一覧、転送履歴、受信フォルダー、設定をデバイス上に保存します。",
    privacyDiscoveryTitle: "ローカルネットワークと近距離検出",
    privacyDiscoveryCopy: "LocalChat はローカルネットワーク、mDNS/Bonjour、手動アドレス、QR、Bluetooth、Nearby/Wi-Fi 機能を使い、デバイス検出と接続情報交換を行います。",
    privacyTransferTitle: "チャット、ファイル転送、通話",
    privacyTransferCopy: "メッセージ、ファイル、LAN 通話は選択したデバイス間で転送されます。LocalChat のウェブサーバーは内容や通話メディアを受信、保存、中継しません。",
    privacyPermissionsTitle: "権限",
    privacyPermissionsCopy: "LocalChat は機能に必要な場合のみ権限を要求します。権限名はプラットフォームにより異なります。",
    privacyPermCamera: "カメラ: 接続 QR のスキャン、写真撮影、ビデオ通話。",
    privacyPermMic: "マイク: 音声メッセージ、音声通話、ビデオ通話。",
    privacyPermFiles: "写真、ファイル、ストレージ: 送信する内容の選択と受信内容の保存。",
    privacyPermNetwork: "ローカルネットワーク、Wi-Fi、インターネット: デバイス検出、ローカル HTTP サービス接続、転送。",
    privacyPermNearby: "Bluetooth、Nearby、近くのデバイス: デバイス検出と接続情報交換。",
    privacyPermNotifications: "通知: 新着メッセージ、ファイル、着信のお知らせ。",
    privacyRemoteTitle: "リモートルームと将来のシグナリング",
    privacyRemoteCopy: "LocalChat は接続オファー、WebRTC 候補、一時的なルーム状態を交換するためのリモートルームやシグナリングを提供する場合があります。目的は接続補助であり、チャットやファイルを保存することではありません。",
    privacyLogsTitle: "サイトとダウンロードログ",
    privacyLogsCopy: "localchat.me の訪問やインストーラーのダウンロード時、セキュリティ、診断、集計ダウンロード数のため標準アクセスログが作成される場合があります。",
    privacyThirdTitle: "第三者サービス",
    privacyThirdCopy: "Google Play、Apple App Store などからインストールする場合、各ストアは独自ポリシーに従いデータを処理する場合があります。LocalChat サイトは現在、第三者広告トラッカーを埋め込んでいません。",
    privacyRetentionTitle: "保持と削除",
    privacyRetentionCopy: "チャット、受信ファイルの削除、または LocalChat のアンインストールでローカルデータを削除できます。サイトログは安全と運用に必要な期間のみ保持されます。",
    privacyChildrenTitle: "子どものプライバシー",
    privacyChildrenCopy: "LocalChat は一般ユーザー向けで、子どもを特に対象としていません。子どもの個人情報を意図的に収集しません。",
    privacyUpdatesTitle: "更新",
    privacyUpdatesCopy: "新しいサービス、権限、データ処理を追加する場合、このページと有効日を更新します。",
    privacyContactTitle: "お問い合わせ",
    privacyContactCopy: "このポリシーやデータ処理について質問がある場合は、こちらへご連絡ください:",
  };
}

function privacyKo() {
  return {
    privacyTitle: "LocalChat 개인정보 처리방침",
    privacyEffective: "시행일: 2026년 6월 3일",
    privacyIntro: "LocalChat은 LAN 우선 채팅, 파일 전송, 음성/영상 통화 앱입니다. 기본적으로 콘텐츠는 클라우드 서버에 업로드되지 않고 사용자의 기기 사이에서 이동합니다.",
    privacyNoCollectTitle: "수집하지 않는 정보",
    privacyNoCollectCopy: "LocalChat은 계정이 필요 없으며 다음 항목을 LocalChat 서버로 수집하거나 업로드하지 않습니다.",
    privacyNoCollectOne: "채팅 메시지 본문, 이미지, 동영상, 음성 메시지 또는 파일 내용.",
    privacyNoCollectTwo: "음성/영상 통화 오디오, 영상 프레임 또는 통화 녹음.",
    privacyNoCollectThree: "연락처, SMS, 캘린더 데이터 또는 정확한 GPS 위치.",
    privacyNoCollectFour: "광고 프로파일링, 앱 간 추적 또는 제3자 판매를 위한 데이터.",
    privacyLocalTitle: "기기에서 처리되는 데이터",
    privacyLocalCopy: "가까운 기기를 연결하기 위해 LocalChat은 기기 ID, 연결 기록, 채팅 목록, 전송 기록, 수신 폴더 및 앱 설정을 사용자의 기기에 저장합니다.",
    privacyDiscoveryTitle: "로컬 네트워크와 근거리 검색",
    privacyDiscoveryCopy: "LocalChat은 로컬 네트워크, mDNS/Bonjour, 수동 주소, QR 코드, Bluetooth 또는 Nearby/Wi-Fi 기능을 사용해 가까운 기기를 찾고 연결 정보를 교환합니다.",
    privacyTransferTitle: "채팅, 파일 전송 및 통화",
    privacyTransferCopy: "메시지나 파일을 보내거나 LAN 통화를 시작하면 콘텐츠는 선택한 기기 사이에서 전송됩니다. LocalChat 웹사이트 서버는 채팅 내용, 파일 내용 또는 통화 미디어를 수신, 저장, 중계하지 않습니다.",
    privacyPermissionsTitle: "권한",
    privacyPermissionsCopy: "LocalChat은 기능에 필요한 경우에만 권한을 요청합니다. 권한 이름은 플랫폼에 따라 다를 수 있습니다.",
    privacyPermCamera: "카메라: 연결 QR 코드 스캔, 사진 촬영, 영상 통화.",
    privacyPermMic: "마이크: 음성 메시지, 음성 통화, 영상 통화.",
    privacyPermFiles: "사진, 파일 또는 저장공간: 보낼 미디어/파일 선택 및 받은 콘텐츠 저장.",
    privacyPermNetwork: "로컬 네트워크, Wi-Fi 및 인터넷: 기기 검색, 로컬 HTTP 서비스 연결, 콘텐츠 전송.",
    privacyPermNearby: "Bluetooth, Nearby 또는 근처 기기: 기기 검색과 연결 정보 교환.",
    privacyPermNotifications: "알림: 새 메시지, 파일 또는 수신 통화 알림 표시.",
    privacyRemoteTitle: "원격 방과 향후 신호 서비스",
    privacyRemoteCopy: "LocalChat은 직접 검색이 불편할 때 연결 offer, WebRTC 후보 또는 임시 방 상태를 교환하기 위한 원격 방이나 신호 서비스를 제공할 수 있습니다. 목적은 기기 연결을 돕는 것이며, 채팅이나 파일 내용을 클라우드에 저장하는 것이 아닙니다.",
    privacyLogsTitle: "웹사이트 및 다운로드 로그",
    privacyLogsCopy: "localchat.me를 방문하거나 설치 파일을 다운로드할 때 서버는 보안, 문제 진단 및 집계 다운로드 측정을 위해 표준 접근 로그를 생성할 수 있습니다.",
    privacyThirdTitle: "제3자 서비스",
    privacyThirdCopy: "Google Play, Apple App Store 또는 다른 스토어를 통해 LocalChat을 설치하는 경우 해당 스토어가 자체 정책에 따라 데이터를 처리할 수 있습니다. LocalChat 웹사이트는 현재 제3자 광고 추적기를 포함하지 않습니다.",
    privacyRetentionTitle: "보관 및 삭제",
    privacyRetentionCopy: "채팅, 받은 파일을 삭제하거나 LocalChat을 제거해 로컬 저장 데이터를 삭제할 수 있습니다. 웹사이트 접근 로그는 보안과 운영에 필요한 기간에만 보관됩니다.",
    privacyChildrenTitle: "아동 개인정보",
    privacyChildrenCopy: "LocalChat은 일반 사용자를 위한 앱이며 아동을 특별히 대상으로 하지 않습니다. 아동의 개인정보를 고의로 수집하지 않습니다.",
    privacyUpdatesTitle: "정책 업데이트",
    privacyUpdatesCopy: "LocalChat이 새로운 서비스, 권한 또는 데이터 처리 방식을 추가하면 이 페이지와 시행일을 업데이트합니다.",
    privacyContactTitle: "문의",
    privacyContactCopy: "이 정책 또는 데이터 처리에 대해 질문이 있으면 다음 주소로 문의하세요:",
  };
}

function privacyRu() {
  return {
    privacyTitle: "Политика конфиденциальности LocalChat",
    privacyEffective: "Дата вступления в силу: 3 июня 2026 г.",
    privacyIntro: "LocalChat - это LAN-first приложение для чата, передачи файлов и аудио/видеозвонков. По умолчанию ваш контент передается между вашими устройствами, а не загружается на облачный сервер.",
    privacyNoCollectTitle: "Что мы не собираем",
    privacyNoCollectCopy: "LocalChat не требует аккаунта и не собирает и не загружает эти данные на серверы LocalChat:",
    privacyNoCollectOne: "Тексты сообщений, изображения, видео, голосовые сообщения или содержимое файлов.",
    privacyNoCollectTwo: "Аудио/видео звонков, видеокадры или записи звонков.",
    privacyNoCollectThree: "Контакты, SMS, календарь или точное GPS-местоположение.",
    privacyNoCollectFour: "Данные для рекламного профилирования, межприложенческого отслеживания или продажи третьим лицам.",
    privacyLocalTitle: "Данные, обрабатываемые на вашем устройстве",
    privacyLocalCopy: "Чтобы соединять устройства рядом, LocalChat создает и хранит на вашем устройстве идентификатор устройства, записи подключений, списки чатов, историю передач, папки приема и настройки приложения.",
    privacyDiscoveryTitle: "Локальная сеть и обнаружение рядом",
    privacyDiscoveryCopy: "LocalChat использует локальную сеть, mDNS/Bonjour, ручные адреса, QR-коды, Bluetooth или возможности Nearby/Wi-Fi для поиска устройств рядом и обмена данными подключения.",
    privacyTransferTitle: "Чат, передача файлов и звонки",
    privacyTransferCopy: "Когда вы отправляете сообщения, файлы или запускаете LAN-звонок, контент передается между выбранными устройствами. Сервер сайта LocalChat не получает, не хранит и не ретранслирует содержимое чатов, файлов или медиа звонков.",
    privacyPermissionsTitle: "Разрешения",
    privacyPermissionsCopy: "LocalChat запрашивает разрешения только когда они нужны функции. Названия разрешений могут отличаться по платформам.",
    privacyPermCamera: "Камера: сканирование QR-кодов подключения, съемка фото и видеозвонки.",
    privacyPermMic: "Микрофон: голосовые сообщения, аудиозвонки и видеозвонки.",
    privacyPermFiles: "Фото, файлы или хранилище: выбор медиа/файлов для отправки и сохранение полученного контента.",
    privacyPermNetwork: "Локальная сеть, Wi-Fi и интернет: поиск устройств, подключение к локальным HTTP-сервисам и передача контента.",
    privacyPermNearby: "Bluetooth, Nearby или устройства рядом: поиск устройств и обмен информацией подключения.",
    privacyPermNotifications: "Уведомления: показывать новые сообщения, файлы или входящие звонки.",
    privacyRemoteTitle: "Удаленные комнаты и будущая сигнализация",
    privacyRemoteCopy: "LocalChat может предоставить удаленные комнаты или сервисы сигнализации для обмена предложениями подключения, кандидатами WebRTC или временным состоянием комнаты. Цель - помочь двум устройствам установить соединение, а не хранить чаты или файлы в облаке.",
    privacyLogsTitle: "Логи сайта и загрузок",
    privacyLogsCopy: "При посещении localchat.me или скачивании установщика сервер может создавать стандартные журналы доступа для безопасности, диагностики и агрегированной статистики загрузок.",
    privacyThirdTitle: "Сторонние сервисы",
    privacyThirdCopy: "Если вы устанавливаете LocalChat через Google Play, Apple App Store или другой магазин, этот магазин может обрабатывать данные по своим политикам. Сайт LocalChat сейчас не встраивает сторонние рекламные трекеры.",
    privacyRetentionTitle: "Хранение и удаление",
    privacyRetentionCopy: "Вы можете удалить чаты, полученные файлы или удалить LocalChat, чтобы убрать локально сохраненные данные. Журналы сайта хранятся только столько, сколько нужно для безопасности и работы.",
    privacyChildrenTitle: "Конфиденциальность детей",
    privacyChildrenCopy: "LocalChat предназначен для общих пользователей и не ориентирован специально на детей. Мы сознательно не собираем персональную информацию детей.",
    privacyUpdatesTitle: "Обновления политики",
    privacyUpdatesCopy: "Когда LocalChat добавит новые сервисы, разрешения или практики обработки данных, мы обновим эту страницу и дату вступления в силу.",
    privacyContactTitle: "Связаться с нами",
    privacyContactCopy: "Если у вас есть вопросы об этой политике или обработке данных, свяжитесь с нами:",
  };
}

function privacyZh() {
  return {
    privacyTitle: "LocalChat 隐私政策",
    privacyEffective: "生效日期：2026 年 6 月 3 日",
    privacyIntro: "LocalChat 是一款局域网优先的聊天、文件传输和音视频通话应用。默认情况下，你的内容在自己的设备之间传输，而不是上传到云端服务器。",
    privacyNoCollectTitle: "我们不收集的内容",
    privacyNoCollectCopy: "LocalChat 不要求你注册账号，也不会收集或上传以下内容到 LocalChat 服务器：",
    privacyNoCollectOne: "聊天消息正文、图片、视频、语音和文件内容。",
    privacyNoCollectTwo: "音视频通话的音频、视频画面或通话录音。",
    privacyNoCollectThree: "通讯录、短信、日历或精确 GPS 位置。",
    privacyNoCollectFour: "用于广告画像、跨应用追踪或出售给第三方的数据。",
    privacyLocalTitle: "应用在本机处理的数据",
    privacyLocalCopy: "为了让附近设备互相连接，LocalChat 会在你的设备上生成和保存设备身份信息、连接记录、会话列表、传输记录、接收目录和应用设置。",
    privacyDiscoveryTitle: "局域网和附近设备发现",
    privacyDiscoveryCopy: "LocalChat 会使用本地网络、mDNS/Bonjour、手动地址、二维码、蓝牙或 Nearby/Wi-Fi 类能力来发现附近设备和交换连接信息。",
    privacyTransferTitle: "聊天、文件传输和通话",
    privacyTransferCopy: "当你发送消息、文件或发起局域网通话时，相关内容会在你选择的设备之间传输。LocalChat 官网服务器不接收、不存储也不转发这些内容。",
    privacyPermissionsTitle: "权限使用说明",
    privacyPermissionsCopy: "LocalChat 只在功能需要时请求权限。不同平台显示的权限名称可能略有不同。",
    privacyPermCamera: "相机：用于扫描连接二维码、拍照发送和视频通话。",
    privacyPermMic: "麦克风：用于语音消息、音频通话和视频通话。",
    privacyPermFiles: "照片、文件或存储：用于选择要发送的图片/文件，以及保存接收内容。",
    privacyPermNetwork: "本地网络、Wi-Fi 和互联网：用于发现设备、连接局域网 HTTP 服务和传输内容。",
    privacyPermNearby: "蓝牙、Nearby 或附近设备：用于发现附近设备和交换连接信息。",
    privacyPermNotifications: "通知：用于提示收到的新消息、文件或来电。",
    privacyRemoteTitle: "远程房间和未来信令服务",
    privacyRemoteCopy: "LocalChat 可能提供远程房间或信令服务，用于交换连接 offer、WebRTC 候选信息或临时房间状态。目的只是帮助设备建立连接，不用于云端保存聊天或文件内容。",
    privacyLogsTitle: "官网和下载日志",
    privacyLogsCopy: "当你访问 localchat.me 或下载安装包时，服务器可能会产生标准访问日志，用于网站安全、故障排查和统计总体下载量。",
    privacyFeedbackTitle: "反馈和公开留言",
    privacyFeedbackCopy: "如果你使用 localchat.me 的反馈表单，我们会收集你填写的名称、反馈类别、留言、可选联系方式，以及用于限流和防滥用的 IP 哈希、浏览器 user-agent、审核状态和时间戳。公开反馈只显示名称、类别、留言、日期和状态；可选联系方式、IP 哈希和 user-agent 不会通过公开 API 返回。",
    privacySafetyTitle: "安全、滥用和支持请求",
    privacySafetyCopy: "如果你给我们发邮件或举报不当反馈，我们会处理你发送的信息，用于调查、回复、隐藏或删除不合适的反馈、保护服务，并履行必要的法律义务。",
    privacyThirdTitle: "第三方服务",
    privacyThirdCopy: "通过 Google Play、Apple App Store 或其他应用商店安装 LocalChat 时，相应商店可能会按照其政策处理下载、支付、崩溃报告或安装统计数据。LocalChat 官网目前不嵌入第三方广告追踪脚本。",
    privacyRetentionTitle: "数据保留和删除",
    privacyRetentionCopy: "你可以在设备上删除会话、接收文件或卸载 LocalChat，以移除本地保存的数据。你也可以邮件联系 privacy@localchat.me，请求移除公开反馈或可选联系方式。官网访问日志和反馈防滥用元数据只会按安全、审核和运维需要保留有限时间。",
    privacyChildrenTitle: "儿童隐私",
    privacyChildrenCopy: "LocalChat 面向一般用户，不专门面向儿童，也不故意收集儿童个人信息。",
    privacyUpdatesTitle: "政策更新",
    privacyUpdatesCopy: "当 LocalChat 增加新服务、权限或数据处理方式时，我们会更新本页面，并标明新的生效日期。",
    privacyContactTitle: "联系我们",
    privacyContactCopy: "如果你对本隐私政策或数据处理方式有疑问，请联系：",
  };
}

menuButton?.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

siteNav?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    siteNav.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
  }
});

document.querySelectorAll("[data-platform-target]").forEach((link) => {
  link.addEventListener("click", () => {
    const targetId = link.getAttribute("data-platform-target");
    const target = targetId ? document.getElementById(targetId) : null;
    if (!target) return;
    window.setTimeout(() => {
      target.animate(
        [
          { boxShadow: "0 0 0 0 rgba(7, 193, 96, 0.36)" },
          { boxShadow: "0 0 0 10px rgba(7, 193, 96, 0)" },
        ],
        { duration: 700, easing: "ease-out" },
      );
    }, 380);
  });
});

function currentLanguage() {
  return document.documentElement.lang || languageSelect?.value || "en";
}

function textFor(key) {
  const lang = currentLanguage();
  return languages[lang]?.[key] || defaultText[key] || languages.en[key] || key;
}

function feedbackCategoryLabel(category) {
  const labels = {
    suggestion: "feedbackCategorySuggestion",
    bug: "feedbackCategoryBug",
    platform: "feedbackCategoryPlatform",
    question: "feedbackCategoryQuestion",
  };
  return textFor(labels[category] || labels.suggestion);
}

function feedbackDateLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(currentLanguage(), {
      month: "short",
      day: "numeric",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function setFeedbackStatus(messageKey, tone = "muted") {
  if (!feedbackStatus) return;
  feedbackStatus.textContent = messageKey ? textFor(messageKey) : "";
  feedbackStatus.dataset.tone = tone;
}

function setPublicCheckoutStatus(messageKey, tone = "muted") {
  if (!publicCheckoutStatus) return;
  publicCheckoutStatus.textContent = messageKey ? textFor(messageKey) : "";
  publicCheckoutStatus.dataset.tone = tone;
}

function normalizeFeedbackItem(item) {
  return {
    id: String(item.id || ""),
    name: String(item.name || "").trim() || textFor("feedbackAnonymous"),
    category: String(item.category || "suggestion"),
    message: String(item.message || ""),
    createdAt: String(item.createdAt || item.created_at || ""),
  };
}

function renderFeedback() {
  if (!feedbackList) return;
  feedbackList.replaceChildren();

  if (!feedbackState.items.length) {
    if (feedbackState.loaded) setFeedbackStatus("feedbackEmpty");
    return;
  }

  setFeedbackStatus("");
  feedbackState.items.slice(0, 12).forEach((rawItem) => {
    const item = normalizeFeedbackItem(rawItem);
    const article = document.createElement("article");
    article.className = "feedback-item";

    const meta = document.createElement("div");
    meta.className = "feedback-meta";

    const category = document.createElement("span");
    category.className = "feedback-category";
    category.textContent = feedbackCategoryLabel(item.category);

    const author = document.createElement("span");
    author.className = "feedback-author";
    author.textContent = item.name;

    const date = document.createElement("span");
    date.className = "feedback-date";
    date.textContent = feedbackDateLabel(item.createdAt);

    const message = document.createElement("p");
    message.textContent = item.message;

    meta.append(category, author, date);
    article.append(meta, message);
    feedbackList.append(article);
  });
}

async function loadFeedback() {
  if (!feedbackList) return;
  setFeedbackStatus("feedbackLoading");
  try {
    const response = await fetch(feedbackEndpoint, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Feedback API returned ${response.status}`);
    const data = await response.json();
    feedbackState.items = Array.isArray(data.messages) ? data.messages : [];
    feedbackState.loaded = true;
    renderFeedback();
  } catch {
    feedbackState.items = [];
    feedbackState.loaded = false;
    feedbackList.replaceChildren();
    setFeedbackStatus("feedbackUnavailable", "warning");
  }
}

function feedbackPayloadFromForm(form) {
  const formData = new FormData(form);
  return {
    name: String(formData.get("name") || "").trim(),
    category: String(formData.get("category") || "suggestion"),
    message: String(formData.get("message") || "").trim(),
    contact: String(formData.get("contact") || "").trim(),
    company: String(formData.get("company") || "").trim(),
  };
}

function publicCheckoutPayloadFromForm(form) {
  const formData = new FormData(form);
  const payload = {
    productId: String(formData.get("productId") || "").trim(),
    subjectScope: String(formData.get("subjectScope") || "event").trim(),
    subjectId: String(formData.get("subjectId") || "").trim(),
    marketRegion: String(formData.get("marketRegion") || "CN").trim(),
    customerDisplayName: String(formData.get("customerDisplayName") || "").trim(),
    customerContact: String(formData.get("customerContact") || "").trim(),
  };
  payload.idempotencyKey = checkoutIdempotencyKey(payload);
  return payload;
}

function generateCheckoutIdempotencyKey() {
  const bytes = new Uint32Array(2);
  if (window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    bytes[0] = Math.floor(Math.random() * 0xffffffff);
    bytes[1] = Math.floor(Math.random() * 0xffffffff);
  }
  return [
    "public-web",
    Date.now().toString(36),
    bytes[0].toString(36),
    bytes[1].toString(36),
  ].join("-");
}

function checkoutIdempotencyKey(payload) {
  const storageKey = [
    "localchat-public-checkout",
    payload.productId,
    payload.subjectScope,
    payload.subjectId,
    payload.marketRegion,
  ].join(":");
  try {
    const existing = window.sessionStorage.getItem(storageKey);
    if (existing) return existing;
    const next = generateCheckoutIdempotencyKey();
    window.sessionStorage.setItem(storageKey, next);
    return next;
  } catch {
    return generateCheckoutIdempotencyKey();
  }
}

function rememberPublicCheckoutToken(token) {
  try {
    window.sessionStorage.setItem(latestPublicCheckoutTokenKey, token);
  } catch {
    // Checkout status still works when the return URL includes the token.
  }
}

function readPublicCheckoutToken() {
  const params = new URLSearchParams(window.location.search);
  const queryToken = params.get("idempotencyKey") || params.get("checkoutToken");
  if (queryToken) return queryToken;
  try {
    return window.sessionStorage.getItem(latestPublicCheckoutTokenKey);
  } catch {
    return null;
  }
}

function isStripeCheckoutUrl(value) {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" && url.hostname === "checkout.stripe.com";
  } catch {
    return false;
  }
}

function publicCheckoutStatusUrl(token) {
  const url = new URL(publicCheckoutStatusEndpoint, window.location.origin);
  url.searchParams.set("idempotencyKey", token);
  return url.toString();
}

function checkoutStatusText(status, nextStep) {
  const statusMap = {
    checkout_pending: ["checkoutStatusPendingBadge", "checkoutStatusPendingTitle", "checkoutStatusPendingCopy", "pending"],
    checkout_ready: ["checkoutStatusReadyBadge", "checkoutStatusReadyTitle", "checkoutStatusReadyCopy", "pending"],
    payment_pending: ["checkoutStatusPendingBadge", "checkoutStatusPaymentPendingTitle", "checkoutStatusPaymentPendingCopy", "pending"],
    processing_grant: ["checkoutStatusPaidBadge", "checkoutStatusProcessingGrantTitle", "checkoutStatusProcessingGrantCopy", "pending"],
    manual_review: ["checkoutStatusReviewBadge", "checkoutStatusManualReviewTitle", "checkoutStatusManualReviewCopy", "warning"],
    issued: ["checkoutStatusIssuedBadge", "checkoutStatusIssuedTitle", "checkoutStatusIssuedCopy", "success"],
    revoked: ["checkoutStatusAttentionBadge", "checkoutStatusRevokedTitle", "checkoutStatusRevokedCopy", "warning"],
    expired: ["checkoutStatusAttentionBadge", "checkoutStatusExpiredTitle", "checkoutStatusExpiredCopy", "warning"],
    cancelled: ["checkoutStatusAttentionBadge", "checkoutStatusCancelledStatusTitle", "checkoutStatusCancelledStatusCopy", "warning"],
    failed: ["checkoutStatusUnavailableBadge", "checkoutStatusFailedTitle", "checkoutStatusFailedCopy", "warning"],
  };
  const nextStepMap = {
    open_stripe_checkout: "checkoutStatusNextOpenStripe",
    complete_stripe_checkout: "checkoutStatusNextCompleteStripe",
    wait_for_payment_webhook: "checkoutStatusNextWaitWebhook",
    wait_for_operator_review: "checkoutStatusNextReview",
    wait_for_signed_grant: "checkoutStatusNextGrant",
    refresh_control_plane: "checkoutStatusNextRefresh",
    contact_support: "checkoutStatusNextSupport",
    start_new_checkout: "checkoutStatusNextStartNew",
  };
  const [badgeKey, titleKey, copyKey, tone] = statusMap[status] || statusMap.checkout_pending;
  return {
    badgeKey,
    titleKey,
    copyKey,
    tone,
    nextStepKey: nextStepMap[nextStep] || "checkoutStatusNextWaitWebhook",
  };
}

function renderPublicCheckoutStatusPage() {
  if (!publicCheckoutStatusPage) return;
  const badge = publicCheckoutStatusPage.querySelector("[data-checkout-status-badge]");
  const heading = publicCheckoutStatusPage.querySelector("[data-checkout-status-heading]");
  const message = publicCheckoutStatusPage.querySelector("[data-checkout-status-message]");
  const product = publicCheckoutStatusPage.querySelector("[data-checkout-status-product]");
  const nextStep = publicCheckoutStatusPage.querySelector("[data-checkout-status-next-step]");
  const updated = publicCheckoutStatusPage.querySelector("[data-checkout-status-updated]");

  if (checkoutStatusState.loading) {
    if (badge) {
      badge.textContent = textFor("checkoutStatusChecking");
      badge.dataset.tone = "pending";
    }
    if (heading) heading.textContent = textFor("checkoutStatusWaitingTitle");
    if (message) message.textContent = textFor("checkoutStatusWaitingCopy");
    if (nextStep) nextStep.textContent = textFor("checkoutStatusNextWaitWebhook");
    return;
  }

  if (!checkoutStatusState.token) {
    if (badge) {
      badge.textContent = textFor("checkoutStatusUnavailableBadge");
      badge.dataset.tone = "warning";
    }
    if (heading) heading.textContent = textFor("checkoutStatusNoTokenTitle");
    if (message) message.textContent = textFor("checkoutStatusNoTokenCopy");
    if (nextStep) nextStep.textContent = textFor("checkoutStatusNoTokenNextStep");
    if (updated) updated.textContent = "--";
    return;
  }

  if (checkoutStatusState.messageKey) {
    if (badge) {
      badge.textContent = textFor("checkoutStatusUnavailableBadge");
      badge.dataset.tone = checkoutStatusState.tone || "warning";
    }
    if (heading) heading.textContent = textFor("checkoutStatusLookupFailedTitle");
    if (message) message.textContent = textFor(checkoutStatusState.messageKey);
    if (nextStep) nextStep.textContent = textFor("checkoutStatusNextSupport");
    return;
  }

  const result = checkoutStatusState.result?.publicCheckout;
  if (!result) return;
  const text = checkoutStatusText(result.status, result.nextStep);
  if (badge) {
    badge.textContent = textFor(text.badgeKey);
    badge.dataset.tone = text.tone;
  }
  if (heading) heading.textContent = textFor(text.titleKey);
  if (message) message.textContent = textFor(text.copyKey);
  if (product) {
    const subject = result.subject ? `${result.subject.scope}:${result.subject.id}` : "";
    product.textContent = [result.productId || "Event Pack", subject].filter(Boolean).join(" · ");
  }
  if (nextStep) nextStep.textContent = textFor(text.nextStepKey);
  if (updated) {
    updated.textContent = result.updatedAt
      ? new Date(result.updatedAt).toLocaleString(currentLanguage())
      : "--";
  }
}

async function refreshPublicCheckoutStatus() {
  if (!publicCheckoutStatusPage) return;
  const token = checkoutStatusState.token || readPublicCheckoutToken();
  checkoutStatusState.token = token;
  checkoutStatusState.result = null;
  checkoutStatusState.messageKey = null;
  if (!token) {
    renderPublicCheckoutStatusPage();
    return;
  }

  checkoutStatusState.loading = true;
  renderPublicCheckoutStatusPage();
  try {
    const response = await fetch(publicCheckoutStatusUrl(token), {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Checkout status API returned ${response.status}`);
    checkoutStatusState.result = await response.json();
  } catch {
    checkoutStatusState.messageKey = "checkoutStatusLookupFailedCopy";
    checkoutStatusState.tone = "warning";
  } finally {
    checkoutStatusState.loading = false;
    renderPublicCheckoutStatusPage();
  }
}

feedbackForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = feedbackPayloadFromForm(feedbackForm);
  if (payload.message.length < 10) {
    setFeedbackStatus("feedbackMessageRequired", "warning");
    feedbackForm.elements.namedItem("message")?.focus();
    return;
  }

  const submitButton = feedbackForm.querySelector("button[type='submit']");
  submitButton?.setAttribute("disabled", "disabled");
  setFeedbackStatus("feedbackSubmitting");

  try {
    const response = await fetch(feedbackEndpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`Feedback API returned ${response.status}`);
    const data = await response.json();
    feedbackForm.reset();
    if (data.message && data.message.status !== "pending") {
      feedbackState.items = [data.message, ...feedbackState.items].slice(0, 12);
      feedbackState.loaded = true;
      renderFeedback();
      setFeedbackStatus("feedbackPosted", "success");
    } else {
      setFeedbackStatus("feedbackPending", "success");
      await loadFeedback();
    }
  } catch {
    setFeedbackStatus("feedbackMailFallback", "warning");
  } finally {
    submitButton?.removeAttribute("disabled");
  }
});

feedbackRefresh?.addEventListener("click", loadFeedback);

publicCheckoutForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = publicCheckoutPayloadFromForm(publicCheckoutForm);
  if (payload.subjectId.length < 2 || payload.customerDisplayName.length < 2) {
    setPublicCheckoutStatus("checkoutValidationRequired", "warning");
    if (payload.subjectId.length < 2) {
      publicCheckoutForm.elements.namedItem("subjectId")?.focus();
    } else {
      publicCheckoutForm.elements.namedItem("customerDisplayName")?.focus();
    }
    return;
  }

  const submitButton = publicCheckoutForm.querySelector("button[type='submit']");
  submitButton?.setAttribute("disabled", "disabled");
  rememberPublicCheckoutToken(payload.idempotencyKey);
  setPublicCheckoutStatus("checkoutSubmitting");

  try {
    const response = await fetch(publicCheckoutEndpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`Checkout API returned ${response.status}`);
    const data = await response.json();
    const checkoutUrl = data?.stripe?.url;
    if (!isStripeCheckoutUrl(checkoutUrl)) throw new Error("Checkout API did not return a Stripe Checkout URL");
    setPublicCheckoutStatus("checkoutRedirecting", "success");
    window.location.assign(checkoutUrl);
  } catch {
    setPublicCheckoutStatus("checkoutUnavailable", "warning");
    submitButton?.removeAttribute("disabled");
  }
});

publicCheckoutStatusPage
  ?.querySelector("[data-checkout-status-refresh]")
  ?.addEventListener("click", refreshPublicCheckoutStatus);

function browserLanguage() {
  const codes = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || "en"];
  for (const rawCode of codes) {
    const code = String(rawCode || "en").toLowerCase();
    if (code.startsWith("es")) return "es";
    if (code.startsWith("fr")) return "fr";
    if (code.startsWith("ja")) return "ja";
    if (code.startsWith("ko")) return "ko";
    if (code.startsWith("ru")) return "ru";
    if (code.startsWith("zh")) return "zh";
  }
  return "en";
}

function getStoredLanguage() {
  try {
    return window.localStorage.getItem("localchat-language");
  } catch {
    return null;
  }
}

function setStoredLanguage(lang) {
  try {
    window.localStorage.setItem("localchat-language", lang);
  } catch {
    // Storage can be blocked in private or hardened browsing modes.
  }
}

function selectedLanguage() {
  const query = new URLSearchParams(window.location.search).get("lang");
  const stored = getStoredLanguage();
  return languages[query] ? query : languages[stored] ? stored : browserLanguage();
}

function captureDefaultLanguage() {
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n;
    if (key) defaultText[key] = node.textContent;
  });
  document.querySelectorAll("[data-i18n-attr]").forEach((node) => {
    const pairs = node.dataset.i18nAttr.split(",");
    pairs.forEach((pair) => {
      const [attr, key] = pair.split(":").map((part) => part.trim());
      if (attr && key) defaultAttrs[key] = node.getAttribute(attr);
    });
  });
}

function applyLanguage(lang) {
  const dict = languages[lang] || languages.en;
  document.documentElement.lang = lang;
  document.title = dict.metaTitle || languages.en.metaTitle;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", dict.metaDescription || languages.en.metaDescription);
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n;
    const value = dict[key] || defaultText[key];
    if (value) node.textContent = value;
  });
  document.querySelectorAll("[data-i18n-attr]").forEach((node) => {
    const pairs = node.dataset.i18nAttr.split(",");
    pairs.forEach((pair) => {
      const [attr, key] = pair.split(":").map((part) => part.trim());
      const value = dict[key] || defaultAttrs[key];
      if (attr && value) node.setAttribute(attr, value);
    });
  });
  if (heroProductImage) {
    heroProductImage.src = localizedHeroImages[lang] || localizedHeroImages.en;
  }
  if (languageSelect) languageSelect.value = lang;
  renderFeedback();
  renderPublicCheckoutStatusPage();
}

captureDefaultLanguage();
const initialLanguage = selectedLanguage();
applyLanguage(initialLanguage);

languageSelect?.addEventListener("change", (event) => {
  const lang = event.target.value;
  setStoredLanguage(lang);
  applyLanguage(lang);
});

loadFeedback();
refreshPublicCheckoutStatus();
