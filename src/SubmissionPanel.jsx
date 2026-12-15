import React,{useMemo,useState} from 'react';
import {FileUp,Download,ExternalLink,Clipboard,ShieldCheck,Trash2} from 'lucide-react';

export default function SubmissionPanel({current,onToast=()=>{}}){
 const [answer,setAnswer]=useState('');
 const [name,setName]=useState('');
 const [email,setEmail]=useState('');
 const [files,setFiles]=useState([]);
 const [consent,setConsent]=useState(false);
 const contacts=current?.contacts||[];
 const official=contacts[0]||null;
 const submissionUrl=current?.submissionUrl||current?.responseUrl||null;
 const contactEmail=current?.contactEmail||official?.email||null;
 const fileNames=useMemo(()=>files.map(f=>({name:f.name,size:f.size,type:f.type||'type inconnu'})),[files]);
 const exportPack=()=>{
  const payload={platform:'ENIGMA',caseTitle:current.title,participant:{name,email},answer,createdAt:new Date().toISOString(),attachments:fileNames,notice:'Ce fichier prépare votre réponse. Les pièces jointes originales doivent être ajoutées séparément sur le formulaire officiel. Rien n’a été envoyé à ENIGMA ni à l’organisateur.'};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='enigma-reponse-'+current.id+'.json';a.click();URL.revokeObjectURL(url);
  onToast('Dossier de réponse téléchargé. Les fichiers originaux restent à joindre séparément.');
 };
 const copyAnswer=async()=>{try{await navigator.clipboard.writeText(answer);onToast('Réponse copiée.')}catch{onToast('Copie indisponible sur cet appareil.')}};
 const prepareEmail=()=>{if(!contactEmail){onToast('Aucune adresse e-mail directe vérifiée pour cet organisateur.');return;}const subject='Réponse à l’énigme — '+current.title;const body='Bonjour,\n\nJe vous contacte au sujet de l’enquête « '+current.title+' ».\nParticipant : '+(name||'Non renseigné')+'\nE-mail : '+(email||'Non renseigné')+'\n\nMa réponse et mon raisonnement :\n'+answer+'\n\nJe peux transmettre les pièces justificatives selon vos modalités.\n\nCordialement';window.location.href='mailto:'+contactEmail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);};
 const openOfficial=()=>{const destination=submissionUrl||official?.url;if(!destination){onToast('Aucun canal officiel vérifié pour ce dossier.');return;}window.open(destination,'_blank','noopener,noreferrer');};
 return <section className="submission-panel">
  <div className="submission-heading"><div><small>ESPACE PARTICIPANT</small><h3>Préparer et transmettre ma réponse</h3><p>Rédige ta solution, rassemble tes pièces et poursuis sur le formulaire officiel ou le contact publié, lorsqu’ils sont disponibles.</p></div><FileUp size={28}/></div>
  {current.aiRestrictions&&(current.aiRestrictions.toLowerCase().includes("interdit")||current.aiRestrictions.toLowerCase().includes("interdiction"))&&<div className="warning"><ShieldCheck size={17}/><span><b>Règle particulière de cette enquête :</b> {current.aiRestrictions}</span></div>}
  <div className="submission-fields">
   <label>Nom ou pseudonyme<input value={name} onChange={e=>setName(e.target.value)} placeholder="Nom du participant"/></label>
   <label>Email de contact<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Votre adresse email"/></label>
  </div>
  <label className="submission-label">Ma réponse / démonstration</label>
  <textarea className="submission-answer" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Décris ton raisonnement, les étapes, les sources et les éléments qui démontrent ta réponse…"/>
  <label className="submission-label file-drop"><FileUp/><span><b>Ajouter des fichiers</b><small>PDF, images, documents et autres pièces justificatives</small></span><input type="file" multiple onChange={e=>setFiles(v=>[...v,...Array.from(e.target.files||[])])}/></label>
  {files.length>0&&<div className="submission-files">{files.map((f,i)=><div key={i}><span><b>{f.name}</b><small>{(f.size/1024).toFixed(0)} Ko · {f.type||'fichier'}</small></span><button type="button" onClick={()=>setFiles(v=>v.filter((_,n)=>n!==i))} aria-label="Retirer le fichier"><Trash2 size={15}/></button></div>)}</div>}
  <label className="submission-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> Je comprends que cette préparation reste sur mon appareil et qu’aucun fichier n’est envoyé automatiquement.</label>
  <div className="submission-actions"><button type="button" disabled={!answer.trim()||!consent} onClick={exportPack}><Download size={15}/> Télécharger mon dossier de réponse</button><button type="button" className="secondary-submit" disabled={!answer.trim()} onClick={copyAnswer}><Clipboard size={15}/> Copier ma réponse</button></div>
  <div className="submission-destination"><ShieldCheck size={18}/><div><b>{official?.name||'Canal officiel non confirmé'}</b><p>{official?'Le lien ci-dessous ouvre le site officiel indiqué dans ce dossier. Vérifie le formulaire ou l’adresse de dépôt avant l’envoi.':'ENIGMA ne dispose pas encore d’un canal de réponse officiel vérifié pour cette enquête.'}</p>{submissionUrl&&<button type="button" onClick={openOfficial}>Ouvrir le formulaire officiel de réponse <ExternalLink size={14}/></button>}{!submissionUrl&&official?.url&&<button type="button" onClick={openOfficial}>Ouvrir le site officiel (formulaire à repérer) <ExternalLink size={14}/></button>}{contactEmail&&<><p className="submission-email">Contact publié : <a href={'mailto:'+contactEmail+'?subject='+encodeURIComponent('Réponse — '+current.title)}>{contactEmail} ↗</a></p><button type="button" className="email-submit" disabled={!answer.trim()} onClick={prepareEmail}>Préparer mon e-mail avec ma réponse <ExternalLink size={14}/></button></>}</div></div>
  <p className="submission-legal">Limite actuelle : ENIGMA ne reçoit pas encore les fichiers sur un serveur et ne les transmet pas à l’agence. Après téléchargement, joins les pièces originales toi-même sur le canal officiel. Respecte les règles de chaque organisateur ; certaines compétitions interdisent l’aide de l’IA.</p>
 </section>;
}
