export const dt = n => n.toFixed(3) + ' DT'
export const credit = (amount, plan) => amount * (100 + plan.percent) / 100 + (plan.amount || 0)
export const lowest = (price, plans) => plans.length ? Math.min(...plans.map(p => credit(price, p) / p.months)) : null
export const ICONS = { 'Téléphones': '📱', 'Ordinateurs': '💻', 'TV & Son': '📺', 'Électroménager': '🧺', 'Cuisine': '🍳', 'Meubles': '🛋️', 'Gaming': '🎮', 'Accessoires': '🎧' }
export const DELIVERY = `Livraison : après confirmation de votre commande, nous vous contactons pour convenir d’un rendez-vous à votre adresse. Vérifiez le colis à la réception.

Retour et échange : en cas de produit défectueux ou non conforme, contactez-nous rapidement. Conservez l’emballage d’origine, les accessoires et la preuve d’achat.

Garantie : selon la durée indiquée sur la fiche du produit.`
export const STATUS = { PENDING: 'En attente', CONFIRMED: 'Confirmée', REJECTED: 'Refusée', DELIVERED: 'Livrée' }
export const SECTORS = { PUBLIC: 'Secteur public', PRIVATE: 'Secteur privé', RETIRED: 'Retraité' }
export const METHODS = { ESPECES: 'Espèces', TRAITE: 'Kembiala (traite)' }
