import { cp, rm, access, readFile, writeFile, mkdir } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
const target='vercel-public';
await rm(target,{recursive:true,force:true});
await cp('site',target,{recursive:true});
await access(`${target}/assets/ss-aesthetics-logo.svg`);
let html=await readFile(`${target}/index.html`,'utf8');
const js=await readFile('site/app.js','utf8');
const raw=js.match(/const procedures=(\[[\s\S]*?\]);\n\nconst BASE=/)?.[1];
if(!raw)throw Error('Could not find procedure data');
const procedures=runInNewContext('('+raw+')',Object.create(null),{timeout:1000});
const seoContext=Object.create(null);
runInNewContext(await readFile('site/seo-guides.js','utf8'),seoContext,{timeout:1000});
const seo=seoContext.practiceSEO;
if(Object.keys(seo.entries).length!==procedures.length||procedures.some(p=>!seo.entries[p.id]||seo.entries[p.id][4].some(id=>!procedures.some(x=>x.id===id))))throw Error('Incomplete SEO consultation catalogue');
const illustrations=JSON.parse(js.match(/const CATALOGUE_ILLUSTRATIONS=Object\.freeze\((\{[^\n]+\})\);/)[1]);
for(const p of procedures)await access(target+'/assets/'+illustrations[p.id]);

const {PROCEDURE_CATEGORY}=await import('../deployment/procedure-catalog.mjs');
if(procedures.length!==Object.keys(PROCEDURE_CATEGORY).length||procedures.some(p=>p.category!==PROCEDURE_CATEGORY[p.id])||new Set(procedures.map(p=>p.group)).size!==10)throw Error('Unexpected procedure catalogue or media category');
const origin=new URL(process.env.SITE_ORIGIN||'https://'+(process.env.VERCEL_PROJECT_PRODUCTION_URL||'dr-samik-website.vercel.app')).origin;
if(!origin.startsWith('https://'))throw Error('Production site requires HTTPS');
html=html.replaceAll('https://dr-samik-website.vercel.app',origin);
if(process.env.PUBLIC_INDEXING_ENABLED==='true')html=html.replace('content="noindex,nofollow" data-public-robots="noindex,nofollow"','content="index,follow" data-public-robots="index,follow"');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Only describe publicly displayed, verifiable practice details.
const doctorId=origin+'/#physician',siteId=origin+'/#website';
const physician={"@type":"Physician","@id":doctorId,"name":"Dr. Samik Sharma","url":origin+"/","image":origin+"/assets/doctor.webp","medicalSpecialty":"https://schema.org/PlasticSurgery","description":"Senior Consultant – Plastic & Aesthetic Surgery at Shalby Hospital, Mohali.","telephone":"+91 98778 58039","address":{"@type":"PostalAddress","streetAddress":"Shalby Hospital, Phase 9, Sector 63, S.A.S. Nagar","addressLocality":"Mohali","addressRegion":"Punjab","addressCountry":"IN"},"sameAs":["https://www.shalby.org/doctors/dr-samik-sharma/","https://www.instagram.com/plasticsurgery_forall/"]};
const website={"@type":"WebSite","@id":siteId,"url":origin+"/","name":"Dr. Samik Sharma – Plastic & Aesthetic Surgery","inLanguage":"en-IN","publisher":{"@id":doctorId}};
const jsonLd=nodes=>'<script type="application/ld+json">'+JSON.stringify({"@context":"https://schema.org","@graph":[physician,website,...nodes]}).replace(/</g,'\\u003c')+'</script>';
const homepageSchema=jsonLd([{"@type":"WebPage","@id":origin+"/#webpage","url":origin+"/","name":"Plastic & Cosmetic Surgeon in Mohali | Dr. Samik Sharma","isPartOf":{"@id":siteId},"about":{"@id":doctorId},"inLanguage":"en-IN"}]);
html=html.replace('</head>',homepageSchema+'\n</head>');
const links='<nav class="seo-procedure-links content-width" aria-label="All procedures">'+procedures.map(p=>'<a href="/procedures/'+esc(p.id)+'">'+esc(p.title)+'</a>').join(' · ')+'</nav>';
// Links are visible in a compact footer catalogue and available to crawlers without JS.
html=html.replace('</footer>',links+'</footer>');
await writeFile(`${target}/index.html`,html);
for(const p of procedures){
 if(!/^[a-z-]+$/.test(p.id))throw Error('Invalid procedure slug');
 const url=origin+'/procedures/'+p.id;
 const pageTitle=seo.pageTitle(p);
 const description=seo.description(p);
 const title=esc(pageTitle),desc=esc(description);
 const detailSchema=jsonLd([{"@type":"WebPage","@id":url+'#webpage',"url":url,"name":pageTitle,"description":description,"isPartOf":{"@id":siteId},"about":{"@id":doctorId},"breadcrumb":{"@id":url+'#breadcrumb'},"inLanguage":"en-IN"},{"@type":"BreadcrumbList","@id":url+'#breadcrumb',"itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":origin+'/'},{"@type":"ListItem","position":2,"name":p.title,"item":url}]}]);
 const hero='<section class="detail-hero"><div class="copy"><div class="breadcrumb"><a href="/#procedures">Procedures</a> / '+esc(p.group)+' / '+esc(p.title)+'</div><span class="eyebrow">INDIVIDUALISED SURGICAL CARE</span><h1>'+esc(p.title)+'</h1><h2>'+esc(p.subtitle)+'</h2><p class="body-copy">'+esc(p.description)+'</p><button class="button primary" data-book>Discuss your options</button><p class="source">Consultation with Dr. Samik Sharma · Mohali</p></div><aside class="procedure-doctor-card" aria-label="Your surgeon"><img src="/assets/practice-portrait.webp" alt="Dr. Samik Sharma"><div class="procedure-doctor-copy"><span class="eyebrow">YOUR SURGEON</span><h3>Dr. Samik<br>Sharma</h3><p>Senior Consultant — Plastic &amp; Aesthetic Surgery</p><small>Shalby Hospital, Mohali</small></div></aside></section>';

 const doc=html.replace(homepageSchema,()=>detailSchema).replace(/<title>[^<]+<\/title>/,'<title>'+title+'</title>')
 .replace(/(<meta name="description" content=")[^"]*"/,'$1'+desc+'"')
 .replace(/(<meta property="og:title" content=")[^"]*"/,'$1'+title+'"')
 .replace(/(<meta property="og:description" content=")[^"]*"/,'$1'+desc+'"')
 .replace(/(<meta name="twitter:title" content=")[^"]*"/,'$1'+title+'"')
 .replace(/(<meta name="twitter:description" content=")[^"]*"/,'$1'+desc+'"')
 .replace(/(<meta property="og:url" content=")[^"]*"/,'$1'+url+'"')
 .replace(/(<meta property="og:image" content=")[^"]*"/,'$1'+origin+'/assets/doctor.webp'+'"')
 .replace(/(<link rel="canonical" href=")[^"]*"/,'$1'+url+'"')
 .replace('<main id="homeView">','<main id="homeView" hidden>')
 .replace('<main id="detailView" hidden></main>','<main id="detailView">'+hero+seo.guide(p,procedures)+'</main>');
 // Both clean /procedures/slug and optional trailing slash route to the same static file.
 await mkdir(`${target}/procedures`,{recursive:true});
 await writeFile(`${target}/procedures/${p.id}.html`,doc);
}
await writeFile(target+'/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml\n');
await writeFile(target+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[origin+'/',...procedures.map(p=>origin+'/procedures/'+p.id)].map(url=>'<url><loc>'+esc(url)+'</loc></url>').join('')+'</urlset>\n');
if(!html.includes('admin.js')||!html.includes('app.js'))throw Error('Incomplete website build');
console.log('Vercel production assets ready: homepage, '+procedures.length+' procedure pages, sitemap and robots.');
