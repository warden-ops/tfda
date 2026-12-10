/* =====================================================================
   Toujours Frères d'armes - configuration d'intégration (GHL / Dream CRM)
   Un seul fichier à remplir quand le sous-compte sera créé.
   Tant qu'un champ est vide, le site affiche « à venir » et n'envoie rien.
   AUCUNE clé secrète ici : seulement des identifiants publics et des URL
   de formulaires / liens de paiement publics.
   ===================================================================== */
window.TFDA_CONFIG = {
  // Sous-compte GoHighLevel (Dream CRM)
  ghlLocationId: "",            // ex. "AbCdEf123..." (identifiant public du sous-compte)

  // Paiement : une seule des options suivantes sera utilisée.
  // 1) Lien de paiement / checkout global (page de commande GHL, Stripe Payment Link, Square)
  checkoutUrl: "",              // ex. "https://boutique.toujoursfreresdarmes.ca/commande"
  // 2) Liens de paiement par produit (id produit -> URL), si on préfère un lien par article
  paymentLinks: {
    // "hoodie-hammer": "https://...",
  },
  paymentProvider: "",          // "stripe" ou "square" (pas encore choisi)

  // Envoi de la commande au CRM avant la redirection (formulaire GHL ou relais serveur)
  // Recommandé : un relais sur le même domaine (ex. /api/commande) plutôt qu'un webhook exposé.
  orderEndpoint: "",

  // Formulaires GHL (identifiants de formulaire ou URL de relais)
  forms: {
    contact:    { formId: "", endpoint: "" },
    newsletter: { formId: "", endpoint: "" }
  },

  // Livraison
  freeShippingThreshold: 50,    // livraison gratuite dès 50 $ avant taxes (site actuel + courriel de Mathieu)
  shippingFlatRate: null,       // frais sous 50 $ : À CONFIRMER (null = « calculés à la confirmation »)
  pickupLabel: "Cueillette à Saint-Raymond (adresse et horaire confirmés par courriel)",

  // Taxes du Québec (guide d'Audrey)
  taxes: { tps: 0.05, tvq: 0.09975 },

  // Coordonnées publiques (à confirmer avec Mathieu)
  contact: {
    email: "info@toujoursfreresdarmes.ca",
    phone: "418 655-8090",
    address: "243, av. Saint-Jacques, Saint-Raymond (Québec)"
  },

  // NOTE INTERNE : les prix affichés sont ceux du guide d'Audrey (18 oct. 2026) et,
  // pour les articles absents du guide, ceux du site actuel. PRIX DE VENTE À CONFIRMER.
  pricesConfirmed: false
};
