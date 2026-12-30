/* Données centralisées — Miami Grace Food */
const BRAND = {
  name: 'Miami Grace Food',
  phone: '+243 820 552 764',
  waDigits: '243820552764',
  address: 'Limete - Kingabwa, Incal N7, Kinshasa',
  email: 'mgfood@googlegroups.com',
  slogan: 'Mangez pour être toujours en bonne santé',
  siteUrl: 'https://fatihboutique.github.io/Miami-Grace-food/'
};

const I18N = {
  fr: {
    heroEyebrow: 'Traiteur & Cuisine Saine · Kinshasa',
    heroSlogan: '« Mangez pour être toujours en bonne santé »',
    cardRole: 'Traiteur & Chef',
    cardServices: ['Traiteur événementiel', 'Buffets & Cocktails', 'Chef à domicile', 'Livraison'],
    dishesHeading: 'Nos plats signatures',
    dockWa: 'WhatsApp',
    dockQr: 'QR Code',
    dockFlip: 'Retourner',
    dockEmail: 'Email',
    dockVcard: 'Contact',
    whatsapp: 'WhatsApp',
    qrBtn: 'Code QR',
    flip: 'Retourner',
    sendEmail: 'Envoyer un email',
    saveContact: 'Enregistrer le contact',
    footerHint: "Glissez sur la carte pour l'incliner en 3D · Cliquez dessus pour la retourner · Touchez un plat pour découvrir les détails",
    qrTitle: 'Scanner pour nous contacter',
    qrUrlLabel: 'Lien de redirection du QR Code',
    qrCopyLink: 'Copier le lien',
    qrDownload: 'Télécharger PNG',
    qrDownloaded: 'QR Code PNG téléchargé !',
    qrLinkCopied: 'Lien copié !',
    toastCopyFail: 'Copie impossible',
    toastVcardSaved: 'Contact enregistré (.vcf)',
    cardAria: 'Retourner la carte Miami Grace Food',
    closeAria: 'Fermer',
    waMessage: 'Bonjour Miami Grace Food, je souhaite en savoir plus sur vos services.'
  },
  en: {
    heroEyebrow: 'Catering & Healthy Cuisine · Kinshasa',
    heroSlogan: '“Eat to always stay healthy”',
    cardRole: 'Catering & Chef',
    cardServices: ['Event Catering', 'Buffets & Cocktails', 'Private Chef', 'Delivery'],
    dishesHeading: 'Signature dishes',
    dockWa: 'WhatsApp',
    dockQr: 'QR Code',
    dockFlip: 'Flip',
    dockEmail: 'Email',
    dockVcard: 'Save',
    whatsapp: 'WhatsApp',
    qrBtn: 'QR Code',
    flip: 'Flip card',
    sendEmail: 'Send email',
    saveContact: 'Save contact',
    footerHint: 'Drag across the card to tilt in 3D · Click it to flip · Tap a dish to view details',
    qrTitle: 'Scan to contact us',
    qrUrlLabel: 'QR Code redirect link',
    qrCopyLink: 'Copy link',
    qrDownload: 'Download PNG',
    qrDownloaded: 'QR Code PNG downloaded!',
    qrLinkCopied: 'Link copied!',
    toastCopyFail: 'Unable to copy',
    toastVcardSaved: 'Contact saved (.vcf)',
    cardAria: 'Flip the Miami Grace Food card',
    closeAria: 'Close',
    waMessage: 'Hello Miami Grace Food, I would like to learn more about your services.'
  }
};

const DISHES = [
  {
    id: 'gambas',
    image: 'assets/prawns.jpg',
    fr: {
      name: 'Gambas Saisies aux Herbes',
      category: 'Entrées',
      categoryShort: 'Entrées',
      desc: 'Gambas tigrées délicatement saisies au beurre clarifié, nappées d’une huile infusée à la coriandre et au basilic citron, fleur de sel et micro-pousses croquantes.'
    },
    en: {
      name: 'Herb-Seared King Prawns',
      category: 'Starters',
      categoryShort: 'Starters',
      desc: 'Tiger prawns seared in clarified butter, finished with coriander and lemon-basil infused oil, flaky sea salt, and crisp microgreens.'
    }
  },
  {
    id: 'boeuf',
    image: 'assets/beef.jpg',
    fr: {
      name: 'Bœuf Braisé & Purée',
      category: 'Plats Signatures',
      categoryShort: 'Signature',
      desc: 'Basse-côte de bœuf confite à feu très doux, servie sur une mousseline de pommes de terre onctueuse, carottes fanes rôties et thym frais.'
    },
    en: {
      name: 'Braised Beef & Mash',
      category: 'Signature Dishes',
      categoryShort: 'Signature',
      desc: 'Slow-braised beef chuck served over silky potato mousseline, glazed heirloom carrots, reduced jus, and fresh thyme.'
    }
  },
  {
    id: 'brochettes',
    image: 'assets/skewers.jpg',
    fr: {
      name: 'Brochettes Grillées & Aloco',
      category: 'Grillades',
      categoryShort: 'Grillades',
      desc: 'Planche festive de brochettes de poulet marinées au citron vert et romarin, légumes grillés croquants et bananes plantains caramélisées.'
    },
    en: {
      name: 'Grilled Skewers & Plantains',
      category: 'Grill',
      categoryShort: 'Grill',
      desc: 'Festive platter of lime-and-rosemary marinated chicken skewers, charred crisp vegetables, and caramelized golden plantains.'
    }
  },
  {
    id: 'fondant',
    image: 'assets/dessert.jpg',
    fr: {
      name: 'Fondant Chocolat & Mangue',
      category: 'Desserts',
      categoryShort: 'Desserts',
      desc: 'Gâteau tiède au chocolat noir intense, ganache brillante, coulis acidulé de mangue fraîche et éclats de pistaches torréfiées.'
    },
    en: {
      name: 'Chocolate & Mango Lava Cake',
      category: 'Desserts',
      categoryShort: 'Desserts',
      desc: 'Warm dark chocolate fondant cake with glossy ganache, bright fresh mango coulis, and roasted pistachio crumb.'
    }
  }
];

window.MG_DATA = { BRAND, I18N, DISHES };
