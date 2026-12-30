const h = htm.bind(React.createElement), {useState, useEffect} = React;
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const CATS = ["Church Cybersecurity Awareness","Community Awareness Programmes","Individual Member Contributions","Project Presentations","Cybersecurity Education","Other Project Activities","Study Materials"];
// title | icon | explanation | example | what to do
const LESSONS = `Introduction to Cybersecurity|🛡️|Cybersecurity means protecting devices, accounts and information from harm.|Locking your phone is like locking your door.|Lock your devices and keep them updated.
Understanding the Internet|🌐|The internet is a worldwide network of connected computers.|Opening a website asks another computer to send you a page.|Check the address before typing anything private.
Online Safety|🧭|Think before you click, share or download.|A free-data link asks you to install an unknown app.|Install apps only from official stores.
Mobile Money Fraud|📱|Fraudsters trick people into sending money or revealing a PIN.|A caller says money was sent to you by mistake.|Check your real balance and never share your PIN or code.
Phishing and Online Scams|🎣|Phishing is a fake message that steals details or money.|An SMS says your account closes today unless you click.|Do not click. Contact the company on its official number.
Password Security|🔑|Strong passwords are long and different for every account.|One leaked password can open all accounts that reuse it.|Use a passphrase and a password manager.
Two-Factor Authentication|✅|A second check protects you if your password is stolen.|An app code is needed after the password.|Turn it on and never share the code.
WhatsApp Security|💬|Your six-digit registration code controls your account.|A "friend" asks you to forward a code sent to you.|Never forward it. Enable two-step verification.
Social Media Protection|👥|Public posts can help strangers target you.|A post shows you are away from home.|Review privacy settings.
Identity Theft|🪪|Someone uses your details to pretend to be you.|A loan is taken using a photo of your ID card.|Share ID only with trusted organisations.
Cyberbullying|🤝|Repeated harm or insults using digital tools.|A group posts mocking pictures of a classmate.|Save evidence, block, report and tell someone you trust.
Sextortion and Online Blackmail|🚨|A criminal threatens to share private images.|A new online friend records a video call, then demands money.|Do not pay. Stop replying, save evidence and get help. It is not your fault.
Safe Online Banking|🏦|Use only your bank's official app or website.|A fake login page copies your bank's design.|Avoid public Wi-Fi and enable alerts.
Protecting Personal Information|🗂️|Give out only what is truly needed.|A quiz asks for your birthday and mother's name.|Skip it.
How to Report Cybercrime|📣|Report quickly so accounts can be secured.|Money is lost to a scam call.|Call your provider, keep evidence, and report to the police or the national cyber authority.`.split("\n").map(l=>l.split("|"));
const fileUrl = p => !p ? "" : p.startsWith("https://") ? p : db.storage.from("media").getPublicUrl(p).data.publicUrl;
const yt = u => (u.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/)||[])[1];
const check = ({error,data}) => { if(error){alert(error.message); throw error} return data };
async function put(uid,f){ if(f.size>50*1024*1024){alert("Maximum file size is 50 MB");throw 0}
  const p = `${uid}/${crypto.randomUUID()}.${f.name.split(".").pop().toLowerCase()}`; check(await db.storage.from("media").upload(p,f)); return p }

function Item({u,who,children}){ const s=fileUrl(u.path), v=yt(u.path);
  return h`<div className="card"><h3>${u.title}</h3><p className="text-sm text-cyan-300">${who} · ${u.category} ${u.event_date||""} ${u.location||""}</p>
  ${v?h`<iframe className="w-full aspect-video" src=${"https://www.youtube-nocookie.com/embed/"+v} allowFullScreen></iframe>`
 :/\.(mp4|webm)$/.test(s)?h`<video controls playsInline className="w-full max-h-96" preload="metadata" src=${s}></video>`
  :/\.(jpe?g|png|webp)$/.test(s)?h`<img loading="lazy" src=${s} alt=${u.title}/>`
  :h`<a className="underline" href=${s} target="_blank" rel="noreferrer">Open or download</a>`}<p>${u.description}</p>${children}</div>`}

function Lesson({l}){ const [t,icon,what,ex,tip]=l, [a,setA]=useState();
  const notes=`${t}\n\n${what}\n\nExample: ${ex}\n\nWhat to do: ${tip}`;
  return h`<details className="card"><summary className="cursor-pointer text-lg">${icon} ${t}</summary><p className="mt-2">${what}</p><p><b>Example:</b> ${ex}</p><p><b>What to do:</b> ${tip}</p>
  <p className="mt-3">Quiz: what should you do?</p>${["Ignore the risk and share your details",tip].map((o,i)=>h`<button key=${i} className="block underline text-left my-1" onClick=${()=>setA(i)}>${o}</button>`)}
  <p>${a===1?"Correct.":a===0?"Not quite. Try again.":""}</p>
  <a className="btn" download=${t+".txt"} href=${"data:text/plain;charset=utf-8,"+encodeURIComponent(notes)}>Download notes</a></details>`}

function Login(){ const [f,set]=useState({});
  const field=(k,type,p)=>h`<input type=${type} placeholder=${p} onChange=${e=>set({...f,[k]:e.target.value})}/>`;
  return h`<div className="card max-w-md mx-auto"><h2>Member login</h2>${field("name","text","Full name (new members)")}${field("email","email","Email")}${field("pw","password","Password (8+ characters)")}
  <button className="btn mr-3" onClick=${async()=>check(await db.auth.signInWithPassword({email:f.email,password:f.pw}))}>Log in</button>
  <button className="underline" onClick=${async()=>{check(await db.auth.signUp({email:f.email,password:f.pw,options:{data:{full_name:f.name}}}));alert("Registered. Check your email, then wait for admin approval.")}}>Register</button></div>`}

function Dashboard({me,uploads,people,reload}){
  const save=fn=>async e=>{e.preventDefault();const form=e.target,d=Object.fromEntries(new FormData(form));await fn(d);form.reset();alert("Saved");reload()};
  const profile=save(async d=>{const {pic,...p}=d; if(pic.size)p.photo=await put(me.id,pic); check(await db.from("profiles").update(p).eq("id",me.id))});
  const upload=save(async d=>{const {file,link,...u}=d; if(!file.size&&!yt(link)){alert("Choose a file or paste a YouTube link");throw 0}
    u.path=file.size?await put(me.id,file):link; u.event_date=u.event_date||null; check(await db.from("uploads").insert({...u,owner:me.id}))});
  const act=async q=>{check(await q);reload()};
  const remove=u=>confirm("Delete this upload?")&&act((async()=>{if(!u.path.startsWith("https"))await db.storage.from("media").remove([u.path]);return db.from("uploads").delete().eq("id",u.id)})());
  const list=uploads.filter(u=>me.is_admin||u.owner===me.id);
  return h`<div className="space-y-6"><button className="underline" onClick=${()=>db.auth.signOut()}>Log out</button>
  <form className="card" onSubmit=${profile}><h2>My profile</h2>${["full_name","role_title","linkedin"].map(k=>h`<label key=${k}>${k.replace("_"," ")}<input name=${k} defaultValue=${me[k]}/></label>`)}<label>Biography<textarea name="bio" defaultValue=${me.bio}/></label><label>Photo<input type="file" name="pic" accept="image/jpeg,image/png,image/webp"/></label><button className="btn">Save profile</button></form>
  ${me.approved?h`<form className="card" onSubmit=${upload}><h2>Upload</h2><input name="title" placeholder="Title" required/><textarea name="description" placeholder="Description"/><select name="category">${CATS.map(c=>h`<option key=${c}>${c}</option>`)}</select><input type="date" name="event_date"/><input name="location" placeholder="Location"/><input type="file" name="file"/><input name="link" placeholder="Or a YouTube link"/><p className="text-sm mb-2">Get consent before posting people's faces, especially children.</p><button className="btn">Upload</button></form>`:h`<p className="card">Your account is waiting for admin approval.</p>`}
  ${me.is_admin&&h`<div className="card"><h2>Admin</h2><p>${people.length} members, ${uploads.length} uploads, ${uploads.filter(u=>!u.approved).length} pending</p>${people.map(p=>h`<p key=${p.id}>${p.full_name} <button className="underline" onClick=${()=>act(db.rpc("set_member",{uid:p.id,ok:!p.approved}))}>${p.approved?"Suspend":"Approve"}</button></p>`)}</div>`}
  <div className="grid md:grid-cols-3 gap-4">${list.map(u=>h`<${Item} key=${u.id} u=${u} who=${u.approved?"Approved":"Pending"}>${me.is_admin&&h`<button className="btn mr-2" onClick=${()=>act(db.rpc("set_upload",{uid:u.id,ok:!u.approved}))}>${u.approved?"Hide":"Approve"}</button>`}<button className="underline" onClick=${()=>remove(u)}>Delete</button><//>`)}</div></div>`}

function App(){ const [page,setPage]=useState(location.hash.slice(1)||"home"),[user,setUser]=useState(),[people,setPeople]=useState([]),[uploads,setUploads]=useState([]),[n,setN]=useState(0);
  const reload=()=>setN(x=>x+1);
  useEffect(()=>{onhashchange=()=>{setPage(location.hash.slice(1)||"home");scrollTo(0,0)};db.auth.onAuthStateChange((e,s)=>{setUser(s?.user);reload()})},[]);
  useEffect(()=>{db.from("profiles").select("*").then(r=>setPeople(r.data||[]));db.from("uploads").select("*").order("created_at",{ascending:false}).then(r=>setUploads(r.data||[]))},[n]);
  const me=people.find(p=>p.id===user?.id), ok=uploads.filter(u=>u.approved), name=id=>people.find(p=>p.id===id)?.full_name||"Member";
  const gallery=list=>list.length?h`<div className="grid md:grid-cols-3 gap-4">${list.map(u=>h`<${Item} key=${u.id} u=${u} who=${name(u.owner)}/>`)}</div>`:h`<p>Nothing published yet.</p>`;
  const team=list=>h`<div className="grid md:grid-cols-3 gap-4">${list.filter(p=>p.approved).map(p=>h`<div key=${p.id} className="card">${p.photo&&h`<img className="w-24 h-24 rounded-full object-cover" src=${fileUrl(p.photo)} alt=""/>`}<h3>${p.full_name}</h3><p className="text-cyan-300">${p.role_title}</p><p>${p.bio}</p>${p.linkedin?.startsWith("https://")&&h`<a className="underline" href=${p.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>`}<p>${ok.filter(u=>u.owner===p.id).map(u=>u.title).join(", ")}</p></div>`)}</div>`;
  const lessons=list=>h`<div className="grid md:grid-cols-2 gap-3">${list.map(l=>h`<${Lesson} key=${l[0]} l=${l}/>`)}</div>`;
  const pages={
   home:h`<div className="space-y-10"><p className="text-lg">We are Cybersecurity students of the University of Mines and Technology (UMaT), helping churches and communities stay safe online.</p><section><h2>Latest updates</h2>${gallery(ok.slice(0,3))}</section><section><h2>Featured lessons</h2>${lessons(LESSONS.slice(3,7))}</section><section><h2>Our team</h2>${team(people.slice(0,3))}</section></div>`,
   learn:h`<div><h2>Learning centre</h2>${lessons(LESSONS)}<h2 className="mt-8">Lesson videos</h2>${gallery(ok.filter(u=>u.category===CATS[4]))}</div>`,
   contributions:h`<div><h2>Project contributions</h2>${CATS.slice(0,6).map(c=>h`<section key=${c} className="mb-8"><h3 className="text-xl mb-2">${c}</h3>${gallery(ok.filter(u=>u.category===c))}</section>`)}</div>`,
   library:h`<div><h2>Study materials</h2>${gallery(ok.filter(u=>u.category===CATS[6]))}</div>`,
   team:h`<div><h2>Our project members</h2>${team(people)}</div>`,
   about:h`<div className="space-y-3"><h2>About our project</h2><p><b>Background:</b> more daily life happens on phones, and so does fraud.</p><p><b>Objectives:</b> teach safe habits, raise awareness of scams and share free materials.</p><p><b>Why it matters:</b> one mistake can cost money, privacy or reputation.</p><p><b>Beneficiaries:</b> students, church members, traders, parents and the wider community.</p><p><b>Activities:</b> church and community awareness programmes.</p><p><b>Expected outcomes:</b> people who recognise, avoid and report cyber threats.</p></div>`,
   contact:h`<form className="card max-w-md" onSubmit=${e=>{e.preventDefault();location.href=`mailto:${CONTACT_EMAIL}?body=${encodeURIComponent(e.target.msg.value)}`}}><h2>Contact us</h2><textarea name="msg" placeholder="Your message" required/><button className="btn">Open email</button><p>${Object.entries(SOCIAL).map(([k,v])=>h`<a key=${k} className="underline mr-3" href=${v}>${k}</a>`)}</p></form>`,
   account:me?h`<${Dashboard} key=${me.id} me=${me} uploads=${uploads} people=${people} reload=${reload}/>`:h`<${Login}/>`};
  return h`<div><nav className="flex flex-wrap gap-4 p-4"><b>🛡️ 13 APOSTLES</b>${Object.keys(pages).map(p=>h`<a key=${p} href=${"#"+p} className=${"capitalize "+(p===page?"text-cyan-300":"")}>${p}</a>`)}</nav>
  ${page==="home"&&h`<header className="hero relative min-h-screen flex items-center" style=${{backgroundImage:"url(hero.jpg),linear-gradient(135deg,#020714,#0b2a5b)"}}><video className="bg" src="hero.mp4" poster="hero.jpg" autoPlay muted loop playsInline></video><div className="absolute inset-0 bg-black/60"></div><div className="relative p-6 max-w-3xl"><h1 className="text-4xl md:text-6xl">Welcome to 13 Apostles.</h1><p className="text-xl my-4">Empowering Everyone to Stay Safe in the Digital World.</p><div className="flex flex-wrap gap-3"><a className="btn" href="#learn">Start Learning</a><a className="btn" href="#contributions">Watch Our Videos</a><a className="btn" href="#contributions">Explore Our Activities</a></div></div></header>`}
  <main className="max-w-6xl mx-auto p-4">${pages[page]||pages.home}</main><footer className="text-center p-8">Cybersecurity is everyone's responsibility. Learn it. Practise it. Share it. Stay protected.</footer></div>`}
ReactDOM.createRoot(document.getElementById("root")).render(h`<${App}/>`);
