/* Shared patient consultation preparation and crawlable procedure navigation.
   No medical outcome, diagnosis, price or treatment timeline is promised. */
(function(root){
 'use strict';
 const entries=Object.freeze({
 "rhinoplasty": [
  "Rhinoplasty (nose surgery)",
  "Which changes to nose shape or breathing concerns should we discuss?",
  "How might my facial proportions and previous nasal surgery affect planning?",
  "What should I ask about swelling, follow-up and returning to work?",
  [
   "face-neck-lift",
   "jawline-definition"
  ]
 ],
 "face-neck-lift": [
  "Facelift and neck lift",
  "Which areas of my face and neck am I concerned about?",
  "How do surgical and non-surgical approaches compare for my goals?",
  "What should I know about incision placement and recovery?",
  [
   "eyelid-surgery",
   "thread-lifts"
  ]
 ],
 "eyelid-surgery": [
  "Blepharoplasty (eyelid surgery)",
  "Are my concerns about upper eyelids, lower eyelids or both?",
  "Should I discuss vision, dry eyes or previous eye procedures before planning?",
  "What questions should I ask about swelling, scars and returning to daily activities?",
  [
   "face-neck-lift",
   "rhinoplasty"
  ]
 ],
 "otoplasty": [
  "Otoplasty (ear reshaping)",
  "What changes in ear shape, position or symmetry concern me?",
  "What should I know about the timing of treatment and individual suitability?",
  "How should I plan follow-up and ask about protecting my ears during recovery?",
  [
   "rhinoplasty",
   "scar-revision"
  ]
 ],
 "thread-lifts": [
  "Thread lift treatment",
  "Which areas of facial laxity concern me?",
  "How should I compare thread lifts with other aesthetic options?",
  "What should I ask about expected duration, limitations and follow-up?",
  [
   "face-neck-lift",
   "botox-fillers"
  ]
 ],
 "liposuction": [
  "Liposuction surgery",
  "Which areas of body contouring do I want to discuss?",
  "How do skin quality, weight history and previous procedures affect treatment planning?",
  "What should I ask about anaesthesia, recovery garments and activity restrictions?",
  [
   "tummy-tuck",
   "body-sculpting",
   "gynecomastia"
  ]
 ],
 "tummy-tuck": [
  "Tummy tuck (abdominoplasty)",
  "Are my main concerns abdominal skin, contour or changes after pregnancy or weight change?",
  "How should I compare a tummy tuck with liposuction or other options?",
  "What should I ask about scar placement, support at home and recovery?",
  [
   "liposuction",
   "mommy-makeover"
  ]
 ],
 "body-sculpting": [
  "Body contouring and sculpting",
  "Which body areas and changes matter most to me?",
  "What options should I compare based on skin, contour and personal goals?",
  "What is a realistic plan for recovery and maintaining results?",
  [
   "liposuction",
   "tummy-tuck"
  ]
 ],
 "mommy-makeover": [
  "Mommy makeover consultation",
  "Which post-pregnancy changes would I like to discuss?",
  "How do future pregnancy plans and available support at home affect timing?",
  "Should I discuss separate or combined procedures, recovery and cost?",
  [
   "tummy-tuck",
   "breast-reduction",
   "mastopexy"
  ]
 ],
 "breast-augmentation": [
  "Breast augmentation surgery",
  "What are my goals for breast size, proportion and symmetry?",
  "What should I discuss about implant options, alternatives and longer-term follow-up?",
  "How should I prepare for recovery and ask about monitoring after treatment?",
  [
   "mastopexy",
   "fat-grafting"
  ]
 ],
 "breast-reduction": [
  "Breast reduction surgery",
  "What concerns about breast size, comfort and daily activities should I share?",
  "What should I ask about expected shape, scarring and future plans?",
  "How do I plan time away from work and follow-up care?",
  [
   "mastopexy",
   "mommy-makeover"
  ]
 ],
 "mastopexy": [
  "Breast lift (mastopexy)",
  "Which breast shape or position changes concern me?",
  "How should I compare a breast lift with augmentation or reduction?",
  "What questions should I ask about scars, recovery and follow-up?",
  [
   "breast-augmentation",
   "breast-reduction"
  ]
 ],
 "post-cancer-breast-reconstruction": [
  "Breast reconstruction after cancer",
  "What cancer treatment records should I bring to my consultation?",
  "How can reconstruction planning be coordinated with my oncology team?",
  "What should I ask about timing, possible stages and follow-up?",
  [
   "fat-grafting",
   "scar-revision"
  ]
 ],
 "gynecomastia": [
  "Gynecomastia (male breast reduction)",
  "How should I describe changes in chest size, symmetry or tenderness?",
  "What assessment is needed to understand the cause and compare treatment options?",
  "What should I ask about incision placement, recovery and returning to exercise?",
  [
   "liposuction",
   "male-body-contouring"
  ]
 ],
 "male-body-contouring": [
  "Male body contouring",
  "Which areas of chest, abdomen or waist concern me?",
  "How should I compare available approaches for my anatomy and skin?",
  "What should I ask about activity, recovery and expectations?",
  [
   "gynecomastia",
   "liposuction"
  ]
 ],
 "jawline-definition": [
  "Jawline contouring",
  "Which concerns about jawline shape or facial proportions should I discuss?",
  "What options should I compare for my goals and anatomy?",
  "What should I ask about follow-up and realistic outcomes?",
  [
   "rhinoplasty",
   "botox-fillers"
  ]
 ],
 "hair-transplant": [
  "Hair transplant (FUE consultation)",
  "How has my hair loss changed over time, and what treatments have I tried?",
  "What should I ask about donor hair assessment, hairline planning and alternatives?",
  "How should I plan costs, recovery and follow-up for hair restoration?",
  [
   "prp-therapy",
   "beard-eyebrow-restoration"
  ]
 ],
 "prp-therapy": [
  "PRP hair restoration consultation",
  "What is my history of hair thinning and previous treatment?",
  "How should we assess whether PRP or other hair restoration options are appropriate?",
  "What should I ask about sessions, follow-up and cost?",
  [
   "hair-transplant",
   "beard-eyebrow-restoration"
  ]
 ],
 "beard-eyebrow-restoration": [
  "Beard and eyebrow restoration",
  "Which areas of beard or eyebrow growth concern me?",
  "What should I discuss about hair direction, donor assessment and realistic goals?",
  "What questions should I ask about aftercare and follow-up?",
  [
   "hair-transplant",
   "prp-therapy"
  ]
 ],
 "post-trauma-reconstruction": [
  "Post-trauma reconstructive surgery",
  "Which injuries, operations and functional difficulties should I describe?",
  "What scans, reports and previous treatment records should I bring?",
  "How can treatment planning and rehabilitation be coordinated?",
  [
   "hand-trauma",
   "microsurgery"
  ]
 ],
 "limb-salvage": [
  "Limb salvage reconstruction",
  "What previous injuries, procedures and treatment records should I bring?",
  "What are the goals of reconstruction and how is the wider care team involved?",
  "What should I ask about rehabilitation, staged care and follow-up?",
  [
   "complex-wounds",
   "microsurgery"
  ]
 ],
 "microsurgery": [
  "Reconstructive microsurgery",
  "What injury or previous operation led to my current concern?",
  "What reconstructive options and functional goals should I discuss?",
  "How will follow-up and rehabilitation be coordinated?",
  [
   "post-trauma-reconstruction",
   "tendon-nerve-repair"
  ]
 ],
 "cleft-lip-palate": [
  "Cleft lip and palate consultation",
  "What previous operations and specialist assessments should I bring?",
  "How can the surgical team coordinate care with other relevant specialists?",
  "What should I ask about the timing of care and future follow-up?",
  [
   "scar-revision",
   "post-trauma-reconstruction"
  ]
 ],
 "burns-reconstruction": [
  "Burn reconstruction and contracture care",
  "How have previous burns affected my movement, skin or daily activities?",
  "What should I bring about wound treatment and prior surgery?",
  "What should I discuss about rehabilitation and functional goals?",
  [
   "scar-revision",
   "complex-wounds"
  ]
 ],
 "scar-revision": [
  "Scar revision surgery",
  "How has the scar changed since the injury or operation?",
  "What should I ask about scar appearance, discomfort, movement and available options?",
  "What is realistic to expect from treatment and follow-up?",
  [
   "keloid-management",
   "skin-treatment",
   "burns-reconstruction"
  ]
 ],
 "keloid-management": [
  "Keloid scar treatment",
  "When did the raised scar develop and how has it changed?",
  "Which treatments have I tried and how did the scar respond?",
  "What should I ask about recurrence, alternatives and follow-up?",
  [
   "scar-revision",
   "skin-treatment"
  ]
 ],
 "hand-trauma": [
  "Hand injury reconstructive consultation",
  "Which hand movements or everyday tasks are affected?",
  "What injury records, imaging and previous operation details should I bring?",
  "How should I discuss therapy, return to work and functional goals?",
  [
   "tendon-nerve-repair",
   "microsurgery"
  ]
 ],
 "tendon-nerve-repair": [
  "Tendon and nerve repair consultation",
  "When did my injury occur and what movement or sensation has changed?",
  "Which prior records, examination findings and treatment should I share?",
  "How can surgery and hand therapy planning be coordinated?",
  [
   "hand-trauma",
   "microsurgery"
  ]
 ],
 "congenital-hand-anomalies": [
  "Congenital hand differences consultation",
  "What daily activities and hand function are important goals?",
  "Which prior specialist assessments and family questions should we bring?",
  "What should we ask about treatment timing, rehabilitation and follow-up?",
  [
   "hand-trauma",
   "tendon-nerve-repair"
  ]
 ],
 "tumor-excision": [
  "Skin and soft tissue lesion consultation",
  "When did I notice the lesion and how has it changed?",
  "Which test results or previous pathology reports should I bring?",
  "What should I ask about assessment, treatment planning and follow-up?",
  [
   "skin-cancer-reconstruction",
   "scar-revision"
  ]
 ],
 "skin-cancer-reconstruction": [
  "Skin cancer reconstruction consultation",
  "What diagnosis, pathology and treatment history should I share?",
  "How can reconstructive planning be coordinated with my cancer care team?",
  "What should I ask about wound care, function and follow-up?",
  [
   "tumor-excision",
   "scar-revision"
  ]
 ],
 "complex-wounds": [
  "Complex wound reconstruction",
  "How long has the wound been present and what care have I received?",
  "Which medical records and wound treatment history should I bring?",
  "How will ongoing treatment, dressing support and follow-up be coordinated?",
  [
   "limb-salvage",
   "burns-reconstruction"
  ]
 ],
 "botox-fillers": [
  "Botox and dermal filler consultation",
  "Which facial areas or appearance concerns should I discuss?",
  "What previous injectables and relevant health information should I disclose?",
  "What should I ask about alternatives, limitations and follow-up?",
  [
   "thread-lifts",
   "skin-boosters"
  ]
 ],
 "chemical-peels": [
  "Chemical peel consultation",
  "What skin concerns and previous skincare treatments should I share?",
  "How should I discuss skin sensitivity and current products?",
  "What should I ask about preparation, aftercare and follow-up?",
  [
   "laser-resurfacing",
   "skin-treatment"
  ]
 ],
 "skin-boosters": [
  "Skin booster consultation",
  "Which skin texture or appearance goals matter most to me?",
  "What prior skincare or injectable treatments should I mention?",
  "What should I ask about suitability, sessions and follow-up?",
  [
   "botox-fillers",
   "chemical-peels"
  ]
 ],
 "laser-resurfacing": [
  "Laser skin resurfacing consultation",
  "What skin texture, scar or pigmentation concerns should I describe?",
  "Which previous procedures and skin reactions should I discuss?",
  "What should I ask about preparation, aftercare and recovery?",
  [
   "skin-treatment",
   "chemical-peels",
   "scar-revision"
  ]
 ],
 "fat-grafting": [
  "Fat grafting consultation",
  "Which areas of volume or contour concern me?",
  "What should I discuss about donor areas, alternatives and personal goals?",
  "What should I ask about recovery, follow-up and possible further treatment?",
  [
   "breast-augmentation",
   "liposuction"
  ]
 ],
 "skin-treatment": [
  "Skin and scar treatment consultation",
  "What skin or scar changes concern me and for how long?",
  "Which products, procedures and past reactions should I share?",
  "How should I compare treatment options, aftercare and expectations?",
  [
   "scar-revision",
   "laser-resurfacing",
   "chemical-peels"
  ]
 ]
});
 const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const pageTitle=p=>(entries[p.id]?.[0]||p.title)+' in Mohali | Dr. Samik Sharma';
 const description=p=> (entries[p.id]?.[0]||p.title)+' in Mohali, near Chandigarh. '+p.description+' Consult Dr. Samik Sharma at Shalby Hospital.';
 function guide(p,procedures){
  const entry=entries[p.id];
  if(!entry)return '';
  const [name,...tail]=entry,questions=tail.slice(0,3),links=tail[3].map(id=>procedures.find(item=>item.id===id)).filter(Boolean);
  return '<section class="procedure-care consultation-guide" aria-labelledby="consultation-guide-title">'+
   '<div class="content-width"><div class="procedure-care-heading"><div><p class="eyebrow">PREPARE FOR YOUR VISIT</p><h2 id="consultation-guide-title">'+escape(name)+' <em>in Mohali.</em></h2></div><p>Discuss your concerns and options with Dr. Samik Sharma at Shalby Hospital, Mohali, near Chandigarh. Bring relevant records, a list of medicines and your questions to your consultation.</p></div>'+
   '<div class="consultation-guide-grid"><div><h3>Questions to discuss with your surgeon</h3><ul>'+questions.map(q=>'<li>'+escape(q)+'</li>').join('')+'</ul></div>'+
   '<div><h3>Cost and consultation</h3><p>Ask for an individual treatment estimate covering the proposed procedure, hospital charges, any necessary investigations and expected follow-up. A treatment quote depends on the assessment; no procedure price is confirmed online.</p><p><a href="/#location">Visit Shalby Hospital, Mohali</a> · <a href="tel:+919877858039" data-clinic-call>Call the practice</a></p></div></div>'+
   (links.length?'<nav class="consultation-guide-links" aria-label="Related treatment options"><h3>Explore related treatment options</h3><div>'+links.map(item=>'<a href="/procedures/'+escape(item.id)+'">'+escape(item.title)+'</a>').join('')+'</div></nav>':'')+
   '<p class="source">Consultation preparation only, not a diagnosis or individual medical recommendation. Treatment suitability, risks and recovery should be discussed with your surgeon.</p></div></section>';
 }
 root.practiceSEO=Object.freeze({entries,pageTitle,description,guide});
})(globalThis);
