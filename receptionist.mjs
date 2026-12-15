/** Scripted, clearly identified offline test. Not a live AI or phone service. */
export function testReceptionistAnswer(state,question=''){
 const q=String(question).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const biz=state.business||{};
 const identity=biz.name||'notre entreprise';
 const greeting='[Mode de test scripté — aucune IA ni téléphonie connectée] Bonjour ! Je suis le réceptionniste virtuel de '+identity+'. ';
 if(/\b(horaire|horaires|heure|heures|ouvert\w*|ferme\w*|soir|hours?|open|close|tonight)\b/.test(q))
  return greeting+(biz.hours?'Nos horaires enregistrés sont : '+biz.hours+'.':'Nos horaires ne sont pas encore renseignés. Je peux transmettre votre demande.');
 const match=(state.catalog||[]).find(p=>p.name&&q.includes(String(p.name).toLowerCase()));
 if(match&&/prix|combien|how much|price|cost|coute/.test(q))
  return greeting+'Le prix enregistré pour '+match.name+' est de '+new Intl.NumberFormat('fr-CA',{style:'currency',currency:'CAD'}).format(Number(match.price))+
   '. Veuillez confirmer les taxes et la disponibilité avec le commerce.';
 if(/allerg|gluten|oeuf|egg|nuts?/.test(q))
  return greeting+'Je ne peux pas confirmer les allergènes à partir des informations disponibles. Je vous recommande de vérifier directement avec le personnel.';
 return greeting+'Je peux recueillir une demande, mais cette version ne prend pas encore de commandes ou de rendez-vous automatiquement.';
}
