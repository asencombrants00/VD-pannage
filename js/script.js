(()=>{
"use strict";
  const form=document.getElementById('diagnostic-form');
  if(!form)return;
  const category=document.getElementById('category');
  const appliance=document.getElementById('appliance');
  const addressWrap=document.getElementById('address-wrap');
  const address=document.getElementById('address');
  const suggestions=document.getElementById('suggestions');
  const distanceField=document.getElementById('distance-field');
  const priceField=document.getElementById('price-field');
  const devices={
    'Gros électroménager':['Lave-linge','Sèche-linge','Lave-vaisselle','Réfrigérateur','Congélateur','Four','Cuisinière','Plaque de cuisson','Hotte','Cave à vin','Autre gros électroménager'],
    'Petit électroménager':['Aspirateur','Machine à café','Robot / robot pâtissier','Bouilloire','Grille-pain','Micro-ondes','Fer à repasser','Centrale vapeur','Mixeur / blender','Friteuse','Autre petit électroménager']
  };
  const origin=[4.778,45.399]; // longitude, latitude: Saint-Maurice-l’Exil
const price=document.querySelector('#price-box');
const recap=document.querySelector('#recap');
const result=document.querySelector('#result');
const send=form.querySelector('[type=submit]');
const home=()=>category.selectedIndex===1;
let timer, revision=0, sending=false;
function summary(){
  recap.textContent=[category.value,appliance.value,...['brand','problem','code','address','customer-name','email','phone'].map(id=>{
    const field=document.getElementById(id);
    return field.disabled?'':field.value.trim();
  }),price.textContent].filter(Boolean).join('\n');
}
function estimate(amount,distance=''){
  priceField.value=amount;
  distanceField.value=distance;
  price.textContent=[distance,amount].filter(Boolean).join(' · ')||'Choisissez une prise en charge.';
  summary();
}
function cancel(){
  clearTimeout(timer);
  revision++;
  suggestions.hidden=true;
  suggestions.replaceChildren();
}
function change(){
  cancel();
  appliance.replaceChildren(new Option('Sélectionnez un appareil',''));
  for(const name of devices[category.value]||[])appliance.add(new Option(name,name));
  appliance.disabled=!category.value;
  address.disabled=addressWrap.hidden=!home();
  address.required=home();
  if(home())estimate('Dès 50 € avec déplacement. Zone et tarif à confirmer.');
  else estimate(category.value?'10 à 40 € selon l’appareil et la panne. Contactez-nous avant le dépôt en atelier.':'');
}
category.onchange=change;
async function getJSON(url){
  const res=await fetch(url,{signal:AbortSignal.timeout(7000)});
  if(!res.ok)throw Error();
  return res.json();
}
async function route(label,coords){
  cancel();
  address.value=label;
  const id=revision;
  estimate('Calcul en cours. Tarif à confirmer.');
  try{
    const data=await getJSON('https://router.project-osrm.org/route/v1/driving/'+origin.join(',')+';'+coords.join(',')+'?overview=false');
    if(id!==revision)return;
    const metres=data.routes?.[0]?.distance;
    if(!Number.isFinite(metres)||metres<0)throw Error();
    const km=metres/1000;
    const amount=km<=15?'50 €':km<=30?'60 €':km<=50?'70 €':'Sur devis';
    estimate(amount+(km>25?' · Hors secteur habituel, intervention à confirmer.':' · Diagnostic et déplacement estimés.'),
      km.toLocaleString('fr',{maximumFractionDigits:1})+' km par la route depuis Saint-Maurice-l’Exil');
  }catch{if(id===revision)estimate('Itinéraire indisponible. Zone et prix à confirmer.')}
}
address.oninput=()=>{
  cancel();
  estimate('Dès 50 € avec déplacement. Zone et tarif à confirmer.');
  const q=address.value.trim(),id=revision;
  if(q.length<3)return;
  timer=setTimeout(async()=>{
    try{
      const data=await getJSON('https://data.geopf.fr/geocodage/search?index=address&limit=6&q='+encodeURIComponent(q));
      if(id!==revision)return;
      for(const row of data.features){
        const label=row.properties?.label,coords=row.geometry?.coordinates;
        if(!label||coords?.length!==2||!coords.every(Number.isFinite))continue;
        const b=document.createElement('button');
        b.type='button'; b.textContent=label;
        b.onclick=()=>{route(label,coords); address.focus()};
        suggestions.append(b);
      }
      suggestions.hidden=!suggestions.childElementCount;
      estimate(suggestions.hidden?'Lieu introuvable. Vous pouvez envoyer votre saisie pour vérification. Tarif à confirmer.':'Choisissez une proposition pour estimer le déplacement. Sinon, tarif à confirmer.');
    }catch{if(id===revision)estimate('Recherche indisponible. Vous pouvez envoyer votre saisie. Tarif à confirmer.')}
  },380);
};
addressWrap.onkeydown=e=>{if(e.key==='Escape'){cancel();address.focus()}};
form.oninput=e=>{e.target.setCustomValidity('');summary()};
form.onchange=summary;
form.onsubmit=async e=>{
  e.preventDefault();
  if(sending||form.elements._honey.value)return;
  for(const f of form.querySelectorAll('[required]:enabled')){
    if(!f.value.trim() || (f.id==='phone'&&!/^\+?[\d\s().-]+$/.test(f.value.trim())) || (f.id==='phone'&&f.value.replace(/\D/g,'').length<8)){
      f.setCustomValidity('Vérifiez ce champ.');f.reportValidity();return;
    }
  }
  cancel();
  if(home()&&priceField.value.startsWith('Calcul'))estimate('Distance et prix à confirmer.');
  const payload=new FormData(form);
  sending=send.disabled=true;
  send.textContent='Envoi en cours…';
  result.className='';result.textContent='';
  form.querySelectorAll('fieldset').forEach(f=>f.disabled=true);
  try{
    const r=await fetch(form.action.replace('.co/','.co/ajax/'),{method:'POST',headers:{Accept:'application/json'},body:payload,signal:AbortSignal.timeout(18000)});
    if(!r.ok||String((await r.json()).success)!=='true')throw Error();
    result.textContent='Demande transmise à FormSubmit. Pour toute précision, appelez le 07 84 73 05 25.';
    send.textContent='Demande transmise';
  }catch{
    result.className='error';
    result.textContent='Envoi non confirmé. Vos informations restent ici. Appelez-nous avant de réessayer pour éviter un doublon.';
    sending=send.disabled=false;send.textContent='Réessayer';
    form.querySelectorAll('fieldset').forEach(f=>f.disabled=false);
  }
};
const params=new URLSearchParams(location.search);
const nameParam=params.get('appareil');
category.value=Object.keys(devices).find(key=>devices[key].includes(nameParam))||'';
if(params.has('zone'))category.selectedIndex=1;
change();
if(nameParam)appliance.value=nameParam;
const symptom=params.get('panne');
if(['Ne démarre plus', 'Fuite d’eau', 'Bruit inhabituel', 'Problème de vidange', 'Ne chauffe plus', 'Ne refroidit plus', 'Code d’erreur', 'Autre panne'].includes(symptom)&&symptom!=='Autre panne'){
  const problem=document.getElementById('problem');
  if(!problem.value)problem.value=symptom;
}
if(params.has('zone'))address.focus();
summary();send.disabled=false;
})();
