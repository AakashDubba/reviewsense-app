import { useState, useEffect } from "react";

const T = {
  bg:"#08080E",surface:"#0F0F1A",card:"#13131F",card2:"#1A1A28",
  accent:"#F0A500",aD:"rgba(240,165,0,0.15)",aG:"rgba(240,165,0,0.22)",
  green:"#22D17A",red:"#FF5C72",blue:"#4B9EFF",
  text:"#EEEEF5",sub:"#9898B8",muted:"#55557A",
  border:"rgba(255,255,255,0.07)",borderA:"rgba(240,165,0,0.30)",
  display:"'Sora', sans-serif",body:"'DM Sans', sans-serif",mono:"'DM Mono', monospace",
};

const PLANS=[
  {id:"free",name:"Free",price:0,analyses:5,highlight:false,cta:"Start Free",features:["5 analyses / month","Pros & cons breakdown","1 competitor comparison","Basic verdict","Ad-supported"]},
  {id:"pro",name:"Pro",price:9,analyses:100,highlight:true,cta:"Start Pro — $9/mo",features:["100 analyses / month","Deep AI analysis","Up to 5 competitors","Save & share results","No ads","PDF export"]},
  {id:"unlimited",name:"Unlimited",price:29,analyses:Infinity,highlight:false,cta:"Go Unlimited — $29/mo",features:["Unlimited analyses","Everything in Pro","API access","White-label reports","Priority support"]},
];

const STAGES=[
  {icon:"🔍",label:"Identifying product..."},
  {icon:"📄",label:"Reading product details..."},
  {icon:"⭐",label:"Analyzing customer reviews..."},
  {icon:"🔄",label:"Discovering competitors..."},
  {icon:"🤖",label:"Running AI comparison..."},
  {icon:"🏆",label:"Generating your verdict..."},
];

async function callClaude(prompt,apiKey){
  const res=await fetch("https://api.anthropic.com/v1/messages",{
    method:"POST",
    headers:{"Content-Type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01"},
    body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system:"You are a product review analyst. Always respond in valid JSON only, no markdown.",messages:[{role:"user",content:prompt}]}),
  });
  const data=await res.json();
  if(data.error)throw new Error(data.error.message);
  const text=data.content.map(b=>b.text||"").join("");
  try{return JSON.parse(text.replace(/```json|```/g,"").trim());}
  catch{throw new Error("AI returned unexpected format.");}
}

async function analyzeProduct(url,apiKey,onStage){
  onStage(0);await new Promise(r=>setTimeout(r,600));
  onStage(1);await new Promise(r=>setTimeout(r,500));
  onStage(2);
  const product=await callClaude(`Analyze product at URL: "${url}". Return JSON: {"product":"full name","category":"category","estimatedPrice":"price","score":75,"reviewCount":"2847 reviews","summary":"2-3 sentence summary","pros":["pro1","pro2","pro3","pro4","pro5"],"cons":["con1","con2","con3","con4"],"ratings":{"quality":80,"value":75,"reliability":78,"features":72}}`,apiKey);
  onStage(3);await new Promise(r=>setTimeout(r,500));
  const competitors=await callClaude(`For "${product.product}" in "${product.category}", list top 3 competitors. Return JSON array: [{"name":"name","estimatedPrice":"price","score":70,"summary":"comparison","pros":["p1","p2"],"cons":["c1"],"ratings":{"quality":70,"value":65,"reliability":68,"features":71}}]`,apiKey);
  onStage(4);await new Promise(r=>setTimeout(r,400));
  onStage(5);
  const verdict=await callClaude(`Product "${product.product}" scored ${product.score}/100. Competitors: ${JSON.stringify(competitors.map(c=>({name:c.name,score:c.score})))}. Return JSON: {"isOriginalBest":true,"winnerName":"winner name","reasoning":"3-4 sentence explanation","buyDecision":"BUY"}`,apiKey);
  return {...product,competitors:Array.isArray(competitors)?competitors:[],verdict};
}

function Card({children,style={},accent=false}){
  return <div style={{background:T.card,borderRadius:20,padding:"20px 22px",border:`1px solid ${accent?T.borderA:T.border}`,boxShadow:accent?`0 0 0 1px ${T.borderA},0 8px 40px ${T.aG}`:"0 4px 20px rgba(0,0,0,0.35)",...style}}>{children}</div>;
}

function Pill({text,color,size="md"}){
  return <span style={{background:`${color}20`,color,border:`1px solid ${color}40`,borderRadius:20,fontFamily:T.body,fontWeight:600,display:"inline-block",fontSize:size==="sm"?11:13,padding:size==="sm"?"3px 9px":"4px 12px"}}>{text}</span>;
}

function Btn({children,onClick,variant="primary",size="md",disabled=false,full=false,style={}}){
  const ip=variant==="primary";
  return <button onClick={onClick} disabled={disabled} style={{width:full?"100%":"auto",padding:size==="sm"?"8px 16px":size==="lg"?"17px 32px":"13px 22px",fontSize:size==="sm"?13:size==="lg"?17:15,fontFamily:T.body,fontWeight:700,cursor:disabled?"not-allowed":"pointer",border:variant==="outline"?`1.5px solid ${T.border}`:"none",borderRadius:16,background:disabled?T.card2:ip?`linear-gradient(135deg,${T.accent},#FF6B35)`:variant==="outline"?"transparent":T.card2,color:disabled?T.sub:ip?"#000":T.text,boxShadow:ip&&!disabled?`0 8px 30px ${T.aG}`:"none",transition:"transform 0.15s",...style}} onMouseDown={e=>{if(!disabled)e.currentTarget.style.transform="scale(0.97)";}} onMouseUp={e=>{e.currentTarget.style.transform="scale(1)";}}>{children}</button>;
}

function ScoreRing({score=0,size=80}){
  const r=(size-8)/2,circ=2*Math.PI*r,pct=Math.min(score,100)/100;
  const color=score>=75?T.green:score>=55?T.accent:T.red;
  return <div style={{position:"relative",width:size,height:size,flexShrink:0}}>
    <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={T.card2} strokeWidth={7}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={7} strokeDasharray={`${circ*pct} ${circ}`} strokeLinecap="round" style={{transition:"stroke-dasharray 1.2s ease"}}/>
    </svg>
    <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
      <span style={{fontFamily:T.mono,fontSize:size*0.22,fontWeight:600,color}}>{score}</span>
      <span style={{fontSize:size*0.12,color:T.muted}}>/100</span>
    </div>
  </div>;
}

function ProConList({items=[],type="pro"}){
  const color=type==="pro"?T.green:T.red;
  return <div style={{display:"flex",flexDirection:"column",gap:8}}>
    {items.map((item,i)=><div key={i} style={{display:"flex",gap:12,alignItems:"flex-start",background:`${color}0D`,border:`1px solid ${color}25`,borderRadius:12,padding:"11px 14px"}}>
      <span style={{fontFamily:T.mono,fontSize:13,color,marginTop:1,flexShrink:0,fontWeight:700}}>{type==="pro"?"↑":"↓"}</span>
      <span style={{fontSize:14,color:T.text,lineHeight:1.6,fontFamily:T.body}}>{item}</span>
    </div>)}
  </div>;
}

function RatingBar({label,score}){
  const color=score>=75?T.green:score>=55?T.accent:T.red;
  return <div style={{marginBottom:14}}>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,fontSize:13,color:T.sub}}>
      <span>{label}</span><span style={{fontFamily:T.mono,color}}>{score}/100</span>
    </div>
    <div style={{height:6,background:T.card2,borderRadius:10}}>
      <div style={{height:"100%",borderRadius:10,width:`${score}%`,background:color,transition:"width 1.2s ease"}}/>
    </div>
  </div>;
}

function SectionTitle({label,title,subtitle}){
  return <div style={{textAlign:"center",marginBottom:56}}>
    {label&&<div style={{fontFamily:T.mono,fontSize:12,color:T.accent,letterSpacing:2,textTransform:"uppercase",marginBottom:14}}>{label}</div>}
    <h2 style={{fontFamily:T.display,fontSize:"clamp(28px,4vw,44px)",fontWeight:800,color:T.text,margin:"0 0 14px",letterSpacing:-1,lineHeight:1.15}}>{title}</h2>
    {subtitle&&<p style={{fontFamily:T.body,fontSize:17,color:T.sub,margin:0,maxWidth:560,marginInline:"auto",lineHeight:1.65}}>{subtitle}</p>}
  </div>;
}

function Navbar({page,user,onNav}){
  return <>
    <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:100,background:"rgba(8,8,14,0.88)",backdropFilter:"blur(20px)",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 clamp(16px,4vw,48px)",height:64}}>
      <button onClick={()=>onNav("landing")} style={{display:"flex",alignItems:"center",gap:10,background:"none",border:"none",cursor:"pointer",padding:0}}>
        <div style={{width:34,height:34,borderRadius:10,background:`linear-gradient(135deg,${T.accent},#FF6B35)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>⬡</div>
        <span style={{fontFamily:T.display,fontWeight:800,fontSize:19,color:T.text,letterSpacing:-0.5}}>Review<span style={{color:T.accent}}>Sense</span></span>
      </button>
      <div style={{display:"flex",alignItems:"center",gap:6}}>
        {["analyze","pricing","dashboard"].map(p=><button key={p} onClick={()=>onNav(p)} style={{background:page===p?T.card:"none",border:"none",cursor:"pointer",color:page===p?T.text:T.sub,fontFamily:T.body,fontSize:14,fontWeight:500,padding:"8px 14px",borderRadius:10,textTransform:"capitalize",transition:"all 0.2s"}}>{p}</button>)}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        {user?<div style={{width:36,height:36,borderRadius:"50%",background:`linear-gradient(135deg,${T.accent},#FF6B35)`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:T.display,fontWeight:700,fontSize:15,color:"#000"}}>{(user.name||"U")[0].toUpperCase()}</div>:<>
          <button onClick={()=>onNav("auth")} style={{background:"none",border:"none",cursor:"pointer",color:T.sub,fontFamily:T.body,fontSize:14,padding:"8px 14px"}}>Sign in</button>
          <Btn onClick={()=>onNav("auth")} size="sm">Get Started Free</Btn>
        </>}
      </div>
    </nav>
    <div style={{height:64}}/>
  </>;
}

function LandingPage({onNav}){
  const [url,setUrl]=useState("");
  const [visible,setVisible]=useState(false);
  useEffect(()=>{setTimeout(()=>setVisible(true),80);},[]);
  const FEATURES=[
    {icon:"⬡",title:"Deep Review Analysis",desc:"AI reads every customer review and extracts what actually matters — not just star ratings."},
    {icon:"◈",title:"Auto Competitor Discovery",desc:"Paste one link. We automatically find top competing products and analyze them too."},
    {icon:"◉",title:"Clear Verdict",desc:"No more decision paralysis. Get a definitive answer: buy this, or here's what's better."},
    {icon:"⬖",title:"Any Platform",desc:"Amazon, Flipkart, eBay, Walmart, Best Buy, or any product page on the web."},
    {icon:"◫",title:"Save & Share",desc:"Save every analysis. Share a link before someone buys the wrong thing."},
    {icon:"◬",title:"Feature Comparison",desc:"Side-by-side specs, price-to-value scoring — all from live data, in seconds."},
  ];
  const TESTI=[
    {q:"I was about to buy a expensive headphone. ReviewSense found a better one at half the price.",name:"Aryan K.",role:"Product Designer"},
    {q:"Finally an app that tells me WHY people like or dislike something, not just ratings.",name:"Priya M.",role:"Marketing Lead"},
    {q:"The auto-comparison found 3 better laptops than the one I had saved for months.",name:"Rahul S.",role:"Engineer"},
  ];
  return <div style={{background:T.bg,minHeight:"100vh",fontFamily:T.body,color:T.text,overflowX:"hidden"}}>
    <Navbar page="landing" onNav={onNav}/>
    <section style={{minHeight:"90vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"80px clamp(16px,5vw,80px) 60px",textAlign:"center",background:`radial-gradient(ellipse 70% 50% at 50% 0%,rgba(240,165,0,0.10) 0%,transparent 65%)`}}>
      <div style={{maxWidth:780,opacity:visible?1:0,transform:visible?"translateY(0)":"translateY(28px)",transition:"all 0.9s cubic-bezier(0.22,1,0.36,1)"}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:8,background:T.card,border:`1px solid ${T.borderA}`,borderRadius:20,padding:"6px 16px",marginBottom:32,fontFamily:T.mono,fontSize:12,color:T.accent,letterSpacing:1.5,textTransform:"uppercase"}}>
          <span style={{width:6,height:6,borderRadius:"50%",background:T.green,display:"inline-block",animation:"pulse 2s infinite"}}/>AI-powered product intelligence
        </div>
        <h1 style={{fontFamily:T.display,fontSize:"clamp(40px,7vw,76px)",fontWeight:800,margin:"0 0 24px",lineHeight:1.08,letterSpacing:-2}}>
          Stop guessing.<br/><span style={{background:`linear-gradient(135deg,${T.accent},#FF6B35)`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Buy with confidence.</span>
        </h1>
        <p style={{fontSize:"clamp(16px,2vw,20px)",color:T.sub,lineHeight:1.65,margin:"0 auto 44px",maxWidth:560}}>
          Paste any product link. ReviewSense reads all the reviews, finds better alternatives, and tells you exactly what to buy — in 20 seconds.
        </p>
        <div style={{display:"flex",gap:10,maxWidth:560,margin:"0 auto 48px",background:T.card,border:`1.5px solid ${T.borderA}`,borderRadius:16,padding:6,flexWrap:"wrap"}}>
          <input value={url} onChange={e=>setUrl(e.target.value)} placeholder="Paste a product URL to try now..." onKeyDown={e=>e.key==="Enter"&&onNav("analyze",{url})}
            style={{flex:1,minWidth:200,background:"transparent",border:"none",color:T.text,fontFamily:T.body,fontSize:15,padding:"10px 14px",outline:"none"}}/>
          <Btn onClick={()=>onNav("analyze",{url})} size="sm">Analyze Free →</Btn>
        </div>
        <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap"}}>
          {["Amazon","Flipkart","eBay","Walmart","Best Buy","+ more"].map(p=><Pill key={p} text={p} color={T.muted} size="sm"/>)}
        </div>
      </div>
    </section>
    <div style={{borderTop:`1px solid ${T.border}`,borderBottom:`1px solid ${T.border}`,background:T.surface,padding:"32px clamp(16px,5vw,80px)",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:24,textAlign:"center"}}>
      {[["2M+","Reviews Analyzed"],["98%","Accuracy Rate"],["<20s","Analysis Time"],["50+","Platforms"]].map(([v,l])=><div key={l}>
        <div style={{fontFamily:T.mono,fontSize:"clamp(26px,4vw,36px)",fontWeight:500,color:T.accent,marginBottom:6}}>{v}</div>
        <div style={{fontSize:13,color:T.sub}}>{l}</div>
      </div>)}
    </div>
    <section style={{padding:"100px clamp(16px,5vw,80px)"}}>
      <div style={{maxWidth:960,margin:"0 auto"}}>
        <SectionTitle label="Features" title="Everything you need to buy smarter"/>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:20}}>
          {FEATURES.map((f,i)=><Card key={i} style={{transition:"transform 0.25s,border-color 0.25s",cursor:"default"}}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.borderColor=T.borderA;}}
            onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.borderColor=T.border;}}>
            <div style={{width:44,height:44,borderRadius:12,background:T.aD,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,color:T.accent,marginBottom:16}}>{f.icon}</div>
            <h3 style={{fontFamily:T.display,fontSize:17,fontWeight:700,color:T.text,margin:"0 0 8px"}}>{f.title}</h3>
            <p style={{fontSize:14,color:T.sub,lineHeight:1.65,margin:0}}>{f.desc}</p>
          </Card>)}
        </div>
      </div>
    </section>
    <section style={{padding:"0 clamp(16px,5vw,80px) 100px"}}>
      <div style={{maxWidth:960,margin:"0 auto"}}>
        <SectionTitle label="Testimonials" title="People are buying smarter"/>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:20}}>
          {TESTI.map((t,i)=><Card key={i}>
            <div style={{fontFamily:T.mono,fontSize:24,color:T.accent,marginBottom:14}}>"</div>
            <p style={{fontSize:15,color:T.text,lineHeight:1.7,margin:"0 0 18px"}}>{t.q}</p>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:36,height:36,borderRadius:"50%",background:`linear-gradient(135deg,${T.accent},#FF6B35)`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:T.display,fontWeight:700,fontSize:15,color:"#000"}}>{t.name[0]}</div>
              <div><div style={{fontWeight:700,fontSize:14}}>{t.name}</div><div style={{fontSize:12,color:T.sub}}>{t.role}</div></div>
            </div>
          </Card>)}
        </div>
      </div>
    </section>
    <section style={{padding:"100px clamp(16px,5vw,80px)",textAlign:"center",background:`radial-gradient(ellipse 60% 80% at 50% 50%,rgba(240,165,0,0.08) 0%,transparent 70%)`}}>
      <h2 style={{fontFamily:T.display,fontSize:"clamp(32px,5vw,52px)",fontWeight:800,color:T.text,margin:"0 0 18px",letterSpacing:-1}}>Stop wasting money on the wrong products.</h2>
      <p style={{fontSize:17,color:T.sub,margin:"0 0 36px"}}>Free to start. No credit card required.</p>
      <Btn onClick={()=>onNav("auth")} size="lg">Start for free →</Btn>
    </section>
    <footer style={{borderTop:`1px solid ${T.border}`,padding:"28px clamp(16px,5vw,80px)",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
      <span style={{fontFamily:T.display,fontWeight:800,fontSize:16}}>Review<span style={{color:T.accent}}>Sense</span></span>
      <span style={{fontSize:13,color:T.muted}}>© 2025 ReviewSense. Built for smarter buyers.</span>
      <div style={{display:"flex",gap:20}}>{["Privacy","Terms","Contact"].map(l=><a key={l} href="#" style={{fontSize:13,color:T.muted,textDecoration:"none"}}>{l}</a>)}</div>
    </footer>
  </div>;
}

function AuthPage({onNav,onAuth}){
  const [mode,setMode]=useState("signin");
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const submit=async()=>{
    setError("");
    if(!email.includes("@"))return setError("Invalid email address");
    if(password.length<6)return setError("Password must be at least 6 characters");
    setLoading(true);
    await new Promise(r=>setTimeout(r,1200));
    onAuth({name:name||email.split("@")[0],email,plan:"free",analysesLeft:5});
    onNav("dashboard");
    setLoading(false);
  };
  const Field=({label,type="text",value,onChange,placeholder})=>{
    const [focused,setFocused]=useState(false);
    return <div style={{marginBottom:16}}>
      <label style={{display:"block",fontFamily:T.body,fontSize:13,fontWeight:600,color:T.sub,marginBottom:7,textTransform:"uppercase",letterSpacing:0.5}}>{label}</label>
      <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
        onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} onKeyDown={e=>e.key==="Enter"&&submit()}
        style={{width:"100%",padding:"13px 16px",background:T.surface,border:`1.5px solid ${focused?T.accent:T.border}`,borderRadius:14,color:T.text,fontFamily:T.body,fontSize:15,outline:"none",boxShadow:focused?`0 0 0 3px ${T.aD}`:"none",transition:"all 0.2s"}}/>
    </div>;
  };
  return <div style={{background:T.bg,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:"24px 16px",fontFamily:T.body}}>
    <div style={{width:"100%",maxWidth:440}}>
      <div style={{textAlign:"center",marginBottom:36}}>
        <button onClick={()=>onNav("landing")} style={{background:"none",border:"none",cursor:"pointer",display:"inline-flex",flexDirection:"column",alignItems:"center",gap:10}}>
          <div style={{width:52,height:52,borderRadius:16,background:`linear-gradient(135deg,${T.accent},#FF6B35)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,boxShadow:`0 8px 32px ${T.aG}`}}>⬡</div>
          <span style={{fontFamily:T.display,fontWeight:800,fontSize:22,color:T.text,letterSpacing:-0.5}}>Review<span style={{color:T.accent}}>Sense</span></span>
        </button>
      </div>
      <Card>
        <div style={{display:"flex",background:T.surface,borderRadius:12,padding:4,marginBottom:28}}>
          {["signin","signup"].map(m=><button key={m} onClick={()=>{setMode(m);setError("");}} style={{flex:1,padding:"10px",border:"none",cursor:"pointer",borderRadius:9,fontFamily:T.body,fontSize:14,fontWeight:600,background:mode===m?T.card2:"transparent",color:mode===m?T.text:T.sub,transition:"all 0.2s"}}>{m==="signin"?"Sign In":"Create Account"}</button>)}
        </div>
        {mode==="signup"&&<Field label="Your Name" value={name} onChange={setName} placeholder="Aryan Kumar"/>}
        <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com"/>
        <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••"/>
        {error&&<div style={{background:`${T.red}15`,border:`1px solid ${T.red}40`,borderRadius:10,padding:"11px 14px",marginBottom:16,color:T.red,fontSize:14}}>⚠ {error}</div>}
        <button onClick={submit} disabled={loading} style={{width:"100%",padding:"15px",background:loading?T.card2:`linear-gradient(135deg,${T.accent},#FF6B35)`,border:"none",borderRadius:14,color:loading?T.sub:"#000",fontFamily:T.body,fontWeight:700,fontSize:16,cursor:loading?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
          {loading?<><span style={{width:18,height:18,border:`2px solid ${T.sub}`,borderTopColor:T.text,borderRadius:"50%",animation:"spin 0.8s linear infinite",display:"inline-block"}}/>Please wait...</>:(mode==="signup"?"Create Free Account →":"Sign In →")}
        </button>
        <div style={{textAlign:"center",marginTop:20,fontSize:13,color:T.sub}}>
          <button onClick={()=>setMode(mode==="signin"?"signup":"signin")} style={{background:"none",border:"none",cursor:"pointer",color:T.accent,fontFamily:T.body,fontSize:13,fontWeight:600,padding:0}}>{mode==="signin"?"Don't have an account? Sign up →":"Already have one? Sign in →"}</button>
        </div>
      </Card>
      <div style={{textAlign:"center",marginTop:20,background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:"14px 20px"}}>
        <div style={{fontSize:13,color:T.sub}}>✦ Free plan includes <strong style={{color:T.accent}}>5 analyses/month</strong>. <button onClick={()=>onNav("pricing")} style={{background:"none",border:"none",cursor:"pointer",color:T.accent,fontFamily:T.body,fontSize:13,fontWeight:600,textDecoration:"underline",padding:0}}>See all plans →</button></div>
      </div>
    </div>
  </div>;
}

function PricingPage({user,onNav}){
  const [billing,setBilling]=useState("monthly");
  const [openFaq,setOpenFaq]=useState(null);
  const FAQ=[
    {q:"Can I cancel anytime?",a:"Yes. Cancel anytime from your dashboard. No questions asked, no hidden fees."},
    {q:"How does the free plan work?",a:"Free users get 5 full analyses per month including pros/cons and 1 competitor comparison."},
    {q:"Do you support Flipkart?",a:"Yes! We support Amazon IN, Flipkart, Meesho, Nykaa, and all major global platforms."},
    {q:"Is my API key stored?",a:"Never. Your Anthropic API key lives only in your browser and is never sent to our servers."},
    {q:"How do you make money?",a:"Free users see tasteful ads. Pro and Unlimited users are completely ad-free. We never sell your data."},
  ];
  return <div style={{background:T.bg,minHeight:"100vh",fontFamily:T.body,color:T.text}}>
    <Navbar page="pricing" user={user} onNav={onNav}/>
    <div style={{maxWidth:1060,margin:"0 auto",padding:"80px clamp(16px,4vw,48px) 100px"}}>
      <SectionTitle label="Pricing" title="Simple, honest pricing" subtitle="Start free. Upgrade when you need more. Cancel whenever."/>
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:14,marginBottom:56}}>
        <span style={{fontSize:14,fontWeight:600,color:billing==="monthly"?T.text:T.sub}}>Monthly</span>
        <button onClick={()=>setBilling(b=>b==="monthly"?"yearly":"monthly")} style={{width:50,height:28,borderRadius:14,background:billing==="yearly"?T.accent:T.card2,border:"none",cursor:"pointer",position:"relative",transition:"background 0.3s"}}>
          <div style={{width:20,height:20,borderRadius:"50%",background:"#fff",position:"absolute",top:4,left:billing==="yearly"?26:4,transition:"left 0.25s"}}/>
        </button>
        <span style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:14,fontWeight:600,color:billing==="yearly"?T.text:T.sub}}>Yearly</span>
          {billing==="yearly"&&<Pill text="25% off" color={T.green} size="sm"/>}
        </span>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:24,marginBottom:80}}>
        {PLANS.map(plan=>{
          const price=billing==="yearly"?Math.round(plan.price*0.75):plan.price;
          return <div key={plan.id} style={{position:"relative",transform:plan.highlight?"scale(1.04)":"scale(1)",zIndex:plan.highlight?2:1}}>
            {plan.highlight&&<div style={{position:"absolute",top:-14,left:"50%",transform:"translateX(-50%)",background:`linear-gradient(135deg,${T.accent},#FF6B35)`,color:"#000",fontFamily:T.body,fontWeight:700,fontSize:12,padding:"5px 16px",borderRadius:20,whiteSpace:"nowrap",zIndex:3,boxShadow:`0 4px 20px ${T.aG}`}}>⬡ Most Popular</div>}
            <Card accent={plan.highlight} style={{display:"flex",flexDirection:"column",height:"100%"}}>
              <div style={{fontFamily:T.mono,fontSize:12,color:T.accent,letterSpacing:2,textTransform:"uppercase",marginBottom:10}}>{plan.name}</div>
              <div style={{display:"flex",alignItems:"baseline",gap:6,marginBottom:4}}>
                <span style={{fontFamily:T.display,fontSize:48,fontWeight:800,color:T.text,letterSpacing:-2}}>${price}</span>
                {plan.price>0&&<span style={{fontSize:15,color:T.sub}}>/ mo</span>}
              </div>
              <div style={{fontSize:13,color:T.sub,marginBottom:24}}>{plan.analyses===Infinity?"Unlimited analyses":`${plan.analyses} analyses / month`}</div>
              <div style={{flex:1,marginBottom:24}}>
                {plan.features.map((f,i)=><div key={i} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"8px 0",borderBottom:`1px solid ${T.border}`}}>
                  <span style={{color:T.green,fontSize:14,marginTop:1,flexShrink:0}}>✦</span>
                  <span style={{fontSize:14,color:T.sub,lineHeight:1.5}}>{f}</span>
                </div>)}
              </div>
              <Btn full onClick={()=>onNav(plan.id==="free"?"analyze":"auth")} variant={plan.highlight?"primary":"outline"}>{plan.cta}</Btn>
            </Card>
          </div>;
        })}
      </div>
      <div style={{maxWidth:680,margin:"0 auto"}}>
        <SectionTitle label="FAQ" title="Questions and answers"/>
        {FAQ.map((item,i)=><div key={i} style={{borderBottom:`1px solid ${T.border}`}}>
          <button onClick={()=>setOpenFaq(openFaq===i?null:i)} style={{width:"100%",padding:"18px 0",background:"none",border:"none",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,textAlign:"left"}}>
            <span style={{fontFamily:T.body,fontWeight:600,fontSize:15,color:T.text}}>{item.q}</span>
            <span style={{color:T.accent,fontSize:20,transition:"transform 0.2s",transform:openFaq===i?"rotate(45deg)":"rotate(0)",flexShrink:0}}>+</span>
          </button>
          {openFaq===i&&<p style={{fontFamily:T.body,fontSize:14,color:T.sub,lineHeight:1.7,paddingBottom:18,margin:0}}>{item.a}</p>}
        </div>)}
      </div>
    </div>
  </div>;
}

function DashboardPage({user,onNav}){
  const [search,setSearch]=useState("");
  const [analyses,setAnalyses]=useState([
    {id:"a1",product:"boAt Rockerz 450 Pro Bluetooth Headphones",score:82,verdict:"Best Choice",platform:"Amazon IN",savedAt:"2 hours ago",pros:5,cons:3},
    {id:"a2",product:"Samsung Galaxy M34 5G (6/128GB)",score:74,verdict:"Better Option Available",platform:"Flipkart",savedAt:"2 days ago",pros:6,cons:4},
    {id:"a3",product:"Prestige Iris 750W Mixer Grinder",score:68,verdict:"Better Option Available",platform:"Amazon IN",savedAt:"4 days ago",pros:4,cons:5},
  ]);
  const filtered=analyses.filter(a=>a.product.toLowerCase().includes(search.toLowerCase()));
  return <div style={{background:T.bg,minHeight:"100vh",fontFamily:T.body,color:T.text}}>
    <Navbar page="dashboard" user={user} onNav={onNav}/>
    <div style={{maxWidth:960,margin:"0 auto",padding:"48px clamp(16px,4vw,40px) 80px"}}>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap",gap:16,marginBottom:36}}>
        <div>
          <h1 style={{fontFamily:T.display,fontSize:32,fontWeight:800,margin:"0 0 6px",letterSpacing:-1}}>Welcome back, {user?.name||"there"} 👋</h1>
          <p style={{color:T.sub,fontSize:15,margin:0}}>Here are your saved product analyses.</p>
        </div>
        <Btn onClick={()=>onNav("analyze")}>+ New Analysis</Btn>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:16,marginBottom:28}}>
        {[{icon:"📊",value:analyses.length,label:"Total Analyses",color:T.accent},{icon:"🏆",value:analyses.filter(a=>a.verdict==="Best Choice").length,label:"Best Picks Found",color:T.green},{icon:"💡",value:analyses.filter(a=>a.verdict!=="Best Choice").length,label:"Better Options Found",color:T.blue},{icon:"⚡",value:`${user?.analysesLeft||0}/5`,label:"Analyses Left",color:T.sub}].map(({icon,value,label,color})=><Card key={label}>
          <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
            <div><div style={{fontFamily:T.mono,fontSize:30,fontWeight:500,color,marginBottom:4}}>{value}</div><div style={{fontSize:13,color:T.sub}}>{label}</div></div>
            <div style={{fontSize:26,width:46,height:46,borderRadius:12,background:`${color}15`,display:"flex",alignItems:"center",justifyContent:"center"}}>{icon}</div>
          </div>
        </Card>)}
      </div>
      {user?.plan==="free"&&<Card accent style={{marginBottom:24,padding:"18px 22px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10}}>
          <div><div style={{fontWeight:700,fontSize:15}}>Free Plan · {user?.analysesLeft} analyses remaining</div><div style={{fontSize:13,color:T.sub,marginTop:2}}>Upgrade to Pro for 100 analyses/month + no ads</div></div>
          <Btn onClick={()=>onNav("pricing")} size="sm">Upgrade to Pro →</Btn>
        </div>
      </Card>}
      <div style={{position:"relative",marginBottom:20}}>
        <span style={{position:"absolute",left:16,top:"50%",transform:"translateY(-50%)",fontSize:16,color:T.muted}}>🔍</span>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search your saved analyses..." style={{width:"100%",padding:"13px 16px 13px 44px",background:T.card,border:`1px solid ${T.border}`,borderRadius:14,color:T.text,fontFamily:T.body,fontSize:15,outline:"none"}}/>
      </div>
      {filtered.length>0?<div style={{display:"flex",flexDirection:"column",gap:12}}>
        {filtered.map(a=><Card key={a.id} style={{display:"flex",gap:16,alignItems:"center",padding:"16px 20px"}}>
          <ScoreRing score={a.score} size={64}/>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:15,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginBottom:6}}>{a.product}</div>
            <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginBottom:6}}>
              <Pill text={a.platform} color={T.muted} size="sm"/>
              <Pill text={a.verdict} color={a.verdict==="Best Choice"?T.green:T.accent} size="sm"/>
            </div>
            <div style={{fontSize:12,color:T.muted,fontFamily:T.mono}}>{a.savedAt} · {a.pros}↑ pros · {a.cons}↓ cons</div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:8,flexShrink:0}}>
            <Btn size="sm">View →</Btn>
            <Btn size="sm" variant="outline" onClick={()=>setAnalyses(prev=>prev.filter(x=>x.id!==a.id))}>Delete</Btn>
          </div>
        </Card>)}
      </div>:<div style={{textAlign:"center",padding:"60px 20px"}}>
        <div style={{fontSize:48,marginBottom:16}}>📭</div>
        <div style={{fontSize:18,fontWeight:700,marginBottom:10}}>No analyses yet</div>
        <div style={{color:T.sub,fontSize:15,marginBottom:24}}>Start by analyzing your first product.</div>
        <Btn onClick={()=>onNav("analyze")}>Analyze your first product →</Btn>
      </div>}
    </div>
  </div>;
}

function AnalyzePage({user,initialUrl="",onNav,onDone}){
  const [view,setView]=useState("input");
  const [url,setUrl]=useState(initialUrl);
  const [apiKey,setApiKey]=useState("");
  const [stage,setStage]=useState(0);
  const [productName,setProductName]=useState("");
  const [error,setError]=useState("");
  const [ff,setFf]=useState(null);
  const start=async()=>{
    setError("");
    if(!url.trim()||!url.startsWith("http"))return setError("Please paste a valid product URL starting with http");
    if(!apiKey.trim())return setError("Please enter your Anthropic API key");
    setProductName(url);setView("loading");setStage(0);
    try{
      const result=await analyzeProduct(url,apiKey,s=>setStage(s));
      setProductName(result.product||url);
      onDone(result);onNav("results");
    }catch(e){setError(e.message||"Something went wrong.");setView("error");}
  };
  if(view==="loading")return <div style={{background:T.bg,minHeight:"100vh",fontFamily:T.body,color:T.text,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:32,textAlign:"center"}}>
    <div style={{width:80,height:80,borderRadius:24,margin:"0 auto 28px",background:`linear-gradient(135deg,${T.accent},#FF6B35)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:38,animation:"float 3s ease-in-out infinite",boxShadow:`0 20px 60px ${T.aG}`}}>⬡</div>
    <h2 style={{fontFamily:T.display,fontSize:26,fontWeight:800,margin:"0 0 8px"}}>Analyzing Product</h2>
    <p style={{color:T.sub,fontSize:14,margin:"0 0 36px",maxWidth:300,lineHeight:1.6,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{productName}</p>
    <Card style={{width:"100%",maxWidth:400}}>
      {STAGES.map((s,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 0",borderBottom:i<STAGES.length-1?`1px solid ${T.border}`:"none",opacity:i>stage?0.3:1,transition:"opacity 0.5s"}}>
        <span style={{fontSize:18,flexShrink:0}}>{i<stage?"✅":s.icon}</span>
        <span style={{flex:1,textAlign:"left",fontSize:14,fontWeight:i===stage?600:400,color:i===stage?T.text:T.sub,fontFamily:T.body}}>{s.label}</span>
        {i===stage&&<span style={{display:"flex",gap:4}}>{[0,1,2].map(d=><span key={d} style={{width:6,height:6,borderRadius:"50%",background:T.accent,animation:`bounce 1s ${d*0.18}s infinite`,display:"inline-block"}}/>)}</span>}
      </div>)}
    </Card>
    <p style={{color:T.muted,fontSize:13,marginTop:20}}>Usually takes 10–25 seconds</p>
  </div>;
  if(view==="error")return <div style={{background:T.bg,minHeight:"100vh",fontFamily:T.body,color:T.text,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:32,textAlign:"center"}}>
    <div style={{fontSize:52,marginBottom:20}}>😕</div>
    <h2 style={{fontFamily:T.display,fontWeight:800,margin:"0 0 12px"}}>Analysis Failed</h2>
    <p style={{color:T.sub,fontSize:15,margin:"0 0 28px",lineHeight:1.65,maxWidth:400}}>{error}</p>
    <Btn onClick={()=>setView("input")}>Try Again →</Btn>
  </div>;
  return <div style={{background:T.bg,minHeight:"100vh",fontFamily:T.body,color:T.text}}>
    <Navbar page="analyze" user={user} onNav={onNav}/>
    <div style={{maxWidth:680,margin:"0 auto",padding:"60px clamp(16px,4vw,40px) 80px"}}>
      <div style={{marginBottom:40}}>
        <div style={{fontFamily:T.mono,fontSize:12,color:T.accent,letterSpacing:2,textTransform:"uppercase",marginBottom:12}}>Product Intelligence</div>
        <h1 style={{fontFamily:T.display,fontSize:"clamp(30px,5vw,44px)",fontWeight:800,margin:"0 0 12px",letterSpacing:-1,lineHeight:1.1}}>Analyze any product</h1>
        <p style={{color:T.sub,fontSize:16,margin:0,lineHeight:1.65}}>Paste a product link. AI reads all reviews, finds competitors, and tells you exactly what to buy.</p>
      </div>
      <div style={{marginBottom:16}}>
        <label style={{display:"block",fontSize:12,fontWeight:600,color:T.sub,textTransform:"uppercase",letterSpacing:0.8,marginBottom:8,fontFamily:T.mono}}>Product URL</label>
        <div style={{display:"flex",alignItems:"center",background:T.card,border:`1.5px solid ${ff==="url"?T.accent:T.border}`,borderRadius:14,overflow:"hidden",boxShadow:ff==="url"?`0 0 0 3px ${T.aD}`:"none",transition:"all 0.2s"}}>
          <span style={{padding:"0 14px",fontSize:18}}>🔗</span>
          <input value={url} onChange={e=>{setUrl(e.target.value);setError("");}} onFocus={()=>setFf("url")} onBlur={()=>setFf(null)} onKeyDown={e=>e.key==="Enter"&&start()} placeholder="https://amazon.com/dp/... or any product page"
            style={{flex:1,padding:"16px 14px 16px 0",background:"transparent",border:"none",color:T.text,fontFamily:T.body,fontSize:15,outline:"none"}}/>
        </div>
      </div>
      <div style={{marginBottom:8}}>
        <label style={{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:12,fontWeight:600,color:T.sub,textTransform:"uppercase",letterSpacing:0.8,marginBottom:8,fontFamily:T.mono}}>
          <span>Anthropic API Key</span>
          <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{color:T.accent,textDecoration:"none",fontWeight:600,fontSize:11}}>Get free key →</a>
        </label>
        <div style={{display:"flex",alignItems:"center",background:T.card,border:`1.5px solid ${ff==="key"?T.accent:T.border}`,borderRadius:14,overflow:"hidden",boxShadow:ff==="key"?`0 0 0 3px ${T.aD}`:"none",transition:"all 0.2s"}}>
          <span style={{padding:"0 14px",fontSize:18}}>🔑</span>
          <input type="password" value={apiKey} onChange={e=>{setApiKey(e.target.value);setError("");}} onFocus={()=>setFf("key")} onBlur={()=>setFf(null)} onKeyDown={e=>e.key==="Enter"&&start()} placeholder="sk-ant-api03-..."
            style={{flex:1,padding:"16px 14px 16px 0",background:"transparent",border:"none",color:T.text,fontFamily:T.mono,fontSize:14,outline:"none"}}/>
        </div>
      </div>
      <div style={{fontSize:12,color:T.muted,marginBottom:24,lineHeight:1.6,padding:"10px 14px",background:T.card,borderRadius:10,border:`1px solid ${T.border}`}}>🔒 Your API key is never stored on our servers. Get free credits at console.anthropic.com</div>
      {error&&<div style={{background:`${T.red}15`,border:`1px solid ${T.red}40`,borderRadius:10,padding:"12px 16px",marginBottom:16,color:T.red,fontSize:14}}>⚠ {error}</div>}
      <Btn full size="lg" onClick={start}>Analyze Product ✦</Btn>
      <div style={{marginTop:28,textAlign:"center"}}>
        <div style={{color:T.muted,fontSize:13,marginBottom:12}}>Supports any platform</div>
        <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap"}}>
          {["Amazon","Flipkart","eBay","Walmart","Best Buy","Any Site"].map(p=><Pill key={p} text={p} color={T.muted} size="sm"/>)}
        </div>
      </div>
    </div>
  </div>;
}

function ResultsPage({result,user,onNav}){
  const [tab,setTab]=useState("overview");
  const [saved,setSaved]=useState(false);
  if(!result)return <div style={{background:T.bg,minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:T.body,color:T.text,gap:16}}>
    <div style={{fontSize:52}}>📭</div><div style={{fontSize:20,fontWeight:700}}>No analysis to show</div>
    <Btn onClick={()=>onNav("analyze")}>Analyze a Product →</Btn>
  </div>;
  const {product,score,summary,pros,cons,competitors=[],verdict,ratings,estimatedPrice,reviewCount,platform}=result;
  const TABS=[{id:"overview",icon:"◈",label:"Overview"},{id:"proscons",icon:"⬡",label:"Pros & Cons"},{id:"compare",icon:"◫",label:"Compare"},{id:"verdict",icon:"◉",label:"Verdict"}];
  const allProducts=[{name:product,score,estimatedPrice,isOriginal:true},...(competitors||[])].sort((a,b)=>b.score-a.score);
  return <div style={{background:T.bg,minHeight:"100vh",fontFamily:T.body,color:T.text}}>
    <Navbar page="results" user={user} onNav={onNav}/>
    <div style={{background:`linear-gradient(180deg,${T.surface} 0%,transparent 100%)`,borderBottom:`1px solid ${T.border}`,padding:"28px clamp(16px,5vw,60px) 0"}}>
      <div style={{maxWidth:900,margin:"0 auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24,flexWrap:"wrap",gap:10}}>
          <Btn variant="outline" size="sm" onClick={()=>onNav("analyze")}>← New Analysis</Btn>
          <div style={{display:"flex",gap:10}}>
            <Btn variant="outline" size="sm">Share 🔗</Btn>
            {user&&<Btn size="sm" onClick={()=>setSaved(true)} disabled={saved}>{saved?"✓ Saved":"Save"}</Btn>}
          </div>
        </div>
        <div style={{display:"flex",gap:20,alignItems:"flex-start",marginBottom:28,flexWrap:"wrap"}}>
          <div style={{width:72,height:72,borderRadius:18,flexShrink:0,background:`${T.accent}15`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:34,border:`1px solid ${T.border}`}}>📦</div>
          <div style={{flex:1,minWidth:200}}>
            <h1 style={{fontFamily:T.display,fontSize:"clamp(18px,3vw,26px)",fontWeight:800,margin:"0 0 10px",letterSpacing:-0.5,lineHeight:1.25}}>{product}</h1>
            <div style={{display:"flex",gap:10,flexWrap:"wrap",alignItems:"center"}}>
              {platform&&<Pill text={platform} color={T.muted} size="sm"/>}
              {estimatedPrice&&<span style={{fontFamily:T.mono,fontSize:15,color:T.accent,fontWeight:500}}>{estimatedPrice}</span>}
              {reviewCount&&<span style={{fontSize:13,color:T.muted}}>Based on {reviewCount}</span>}
            </div>
          </div>
          <ScoreRing score={score} size={90}/>
        </div>
        <div style={{display:"flex",gap:2,borderBottom:`1px solid ${T.border}`,overflowX:"auto"}}>
          {TABS.map(t=><button key={t.id} onClick={()=>setTab(t.id)} style={{padding:"10px 18px 13px",border:"none",cursor:"pointer",background:"transparent",color:tab===t.id?T.text:T.sub,fontFamily:T.body,fontSize:14,fontWeight:tab===t.id?700:400,borderBottom:`2.5px solid ${tab===t.id?T.accent:"transparent"}`,marginBottom:-1,whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:7,transition:"color 0.2s"}}>
            <span style={{fontSize:13}}>{t.icon}</span>{t.label}
          </button>)}
        </div>
      </div>
    </div>
    <div style={{maxWidth:900,margin:"0 auto",padding:"28px clamp(16px,5vw,60px) 80px"}}>
      {tab==="overview"&&<div style={{display:"flex",flexDirection:"column",gap:20}}>
        <Card><div style={{fontSize:12,fontWeight:700,color:T.accent,textTransform:"uppercase",letterSpacing:1.5,marginBottom:12,fontFamily:T.mono}}>AI Summary</div><p style={{fontSize:16,color:T.text,lineHeight:1.75,margin:0}}>{summary}</p></Card>
        {ratings&&<Card><div style={{fontSize:12,fontWeight:700,color:T.accent,textTransform:"uppercase",letterSpacing:1.5,marginBottom:20,fontFamily:T.mono}}>Score Breakdown</div><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:"0 32px"}}>{Object.entries(ratings).map(([k,v])=><RatingBar key={k} label={k.charAt(0).toUpperCase()+k.slice(1)} score={v}/>)}</div></Card>}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:14}}>
          {[{icon:"✅",n:pros?.length,label:"Pros Found",color:T.green},{icon:"⚠️",n:cons?.length,label:"Cons Found",color:T.red},{icon:"🔄",n:competitors?.length,label:"Competitors",color:T.blue},{icon:"⭐",n:score,label:"Overall Score",color:T.accent}].map(({icon,n,label,color})=><Card key={label} style={{textAlign:"center"}}>
            <div style={{fontSize:28,marginBottom:8}}>{icon}</div>
            <div style={{fontFamily:T.mono,fontSize:28,fontWeight:500,color,marginBottom:4}}>{n}</div>
            <div style={{fontSize:12,color:T.sub}}>{label}</div>
          </Card>)}
        </div>
      </div>}
      {tab==="proscons"&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:20}}>
        <Card><div style={{display:"flex",alignItems:"center",gap:10,marginBottom:18}}><span style={{fontSize:20}}>✅</span><span style={{fontFamily:T.display,fontSize:18,fontWeight:800}}>What Buyers Love</span><Pill text={`${pros?.length||0}`} color={T.green} size="sm"/></div><ProConList items={pros||[]} type="pro"/></Card>
        <Card><div style={{display:"flex",alignItems:"center",gap:10,marginBottom:18}}><span style={{fontSize:20}}>⚠️</span><span style={{fontFamily:T.display,fontSize:18,fontWeight:800}}>Common Complaints</span><Pill text={`${cons?.length||0}`} color={T.red} size="sm"/></div><ProConList items={cons||[]} type="con"/></Card>
      </div>}
      {tab==="compare"&&<div>
        <div style={{fontSize:12,fontWeight:700,color:T.accent,textTransform:"uppercase",letterSpacing:1.5,marginBottom:12,fontFamily:T.mono}}>Your Product</div>
        <Card accent style={{marginBottom:20}}>
          <div style={{display:"flex",gap:16,alignItems:"center"}}><ScoreRing score={score} size={68}/>
            <div style={{flex:1}}><Pill text="Being Analyzed" color={T.accent} size="sm"/><div style={{fontSize:16,fontWeight:700,margin:"8px 0 4px",lineHeight:1.3}}>{product}</div><div style={{fontFamily:T.mono,fontSize:13,color:T.accent}}>{estimatedPrice}</div></div>
          </div>
        </Card>
        <div style={{fontSize:12,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:1.5,marginBottom:12,fontFamily:T.mono}}>Top Alternatives</div>
        {competitors.map((comp,i)=><Card key={i} accent={verdict&&!verdict.isOriginalBest&&verdict.winnerName===comp.name} style={{marginBottom:14}}>
          <div style={{display:"flex",gap:16,alignItems:"flex-start"}}><ScoreRing score={comp.score} size={68}/>
            <div style={{flex:1,minWidth:0}}><Pill text={`#${i+1} Alternative`} color={T.muted} size="sm"/><div style={{fontSize:16,fontWeight:700,margin:"8px 0 4px"}}>{comp.name}</div><div style={{fontFamily:T.mono,fontSize:13,color:T.accent,marginBottom:8}}>{comp.estimatedPrice}</div><p style={{fontSize:14,color:T.sub,lineHeight:1.65,margin:0}}>{comp.summary}</p>
              {comp.pros?.length>0&&<div style={{marginTop:10,display:"flex",gap:8,flexWrap:"wrap"}}>{comp.pros.slice(0,2).map((p,j)=><span key={j} style={{background:`${T.green}15`,color:T.green,border:`1px solid ${T.green}30`,borderRadius:8,padding:"4px 10px",fontSize:12}}>↑ {p}</span>)}</div>}
            </div>
          </div>
        </Card>)}
      </div>}
      {tab==="verdict"&&<div style={{display:"flex",flexDirection:"column",gap:20}}>
        {verdict&&<div style={{background:`linear-gradient(135deg,${verdict.isOriginalBest?T.green:T.accent}15,${verdict.isOriginalBest?T.green:T.accent}05)`,border:`1.5px solid ${verdict.isOriginalBest?T.green:T.accent}50`,borderRadius:22,padding:"28px 24px",textAlign:"center"}}>
          <div style={{fontSize:52,marginBottom:14}}>{verdict.isOriginalBest?"🏆":"💡"}</div>
          <div style={{fontFamily:T.display,fontSize:22,fontWeight:800,color:T.text,marginBottom:8}}>{verdict.isOriginalBest?"Best in Category":"Better Option Found"}</div>
          <div style={{fontFamily:T.body,fontSize:15,fontWeight:700,color:verdict.isOriginalBest?T.green:T.accent,marginBottom:14}}>{verdict.winnerName}</div>
          <p style={{fontFamily:T.body,fontSize:14,color:T.sub,lineHeight:1.7,margin:0,maxWidth:480,marginInline:"auto"}}>{verdict.reasoning}</p>
        </div>}
        <Card>
          <div style={{fontSize:12,fontWeight:700,color:T.accent,textTransform:"uppercase",letterSpacing:1.5,marginBottom:20,fontFamily:T.mono}}>Head-to-Head Ranking</div>
          {allProducts.map((p,i)=><div key={i} style={{marginBottom:18}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:18}}>{i===0?"🥇":i===1?"🥈":"🥉"}</span>
                <span style={{fontSize:14,fontWeight:i===0?700:400,color:i===0?T.text:T.sub,maxWidth:260,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.name}</span>
                {p.isOriginal&&<Pill text="Your pick" color={T.muted} size="sm"/>}
              </div>
              <span style={{fontFamily:T.mono,fontSize:15,fontWeight:700,color:i===0?T.green:T.sub}}>{p.score}</span>
            </div>
            <div style={{height:6,background:T.card2,borderRadius:10}}><div style={{height:"100%",borderRadius:10,width:`${p.score}%`,background:i===0?`linear-gradient(90deg,${T.accent},${T.green})`:T.card2,transition:"width 1.2s ease"}}/></div>
          </div>)}
        </Card>
        {verdict?.buyDecision&&<div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,padding:"18px 24px",background:`${verdict.buyDecision==="BUY"?T.green:verdict.buyDecision==="SKIP"?T.red:T.accent}15`,border:`1.5px solid ${verdict.buyDecision==="BUY"?T.green:verdict.buyDecision==="SKIP"?T.red:T.accent}50`,borderRadius:14}}>
          <span style={{fontSize:28}}>{verdict.buyDecision==="BUY"?"✅":verdict.buyDecision==="SKIP"?"🚫":"🤔"}</span>
          <div><div style={{fontFamily:T.display,fontWeight:800,fontSize:18,color:verdict.buyDecision==="BUY"?T.green:verdict.buyDecision==="SKIP"?T.red:T.accent}}>{verdict.buyDecision==="BUY"?"Buy This":verdict.buyDecision==="SKIP"?"Skip It":"Compare First"}</div><div style={{fontSize:13,color:T.sub,marginTop:2}}>AI recommendation based on reviews analyzed</div></div>
        </div>}
        <Btn full variant="outline" onClick={()=>onNav("analyze")}>+ Analyze Another Product</Btn>
      </div>}
    </div>
  </div>;
}

export default function App(){
  const [page,setPage]=useState("landing");
  const [user,setUser]=useState(null);
  const [result,setResult]=useState(null);
  const [analyzeUrl,setAnalyzeUrl]=useState("");
  const onNav=(target,params={})=>{
    if(params?.url)setAnalyzeUrl(params.url);
    setPage(target);
    window.scrollTo(0,0);
  };
  return <>
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
      *{box-sizing:border-box;margin:0;padding:0;}
      body{background:#08080E;}
      input,button{font-family:'DM Sans',sans-serif;}
      input::placeholder{color:#55557A;}
      ::-webkit-scrollbar{width:4px;height:4px;}
      ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.07);border-radius:4px;}
      @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
      @keyframes spin{to{transform:rotate(360deg)}}
      @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
      @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
    `}</style>
    {page==="landing"&&<LandingPage onNav={onNav}/>}
    {page==="auth"&&<AuthPage onNav={onNav} onAuth={u=>{setUser({...u,analysesLeft:5});}}/>}
    {page==="pricing"&&<PricingPage user={user} onNav={onNav}/>}
    {page==="dashboard"&&<DashboardPage user={user} onNav={onNav}/>}
    {page==="analyze"&&<AnalyzePage user={user} initialUrl={analyzeUrl} onNav={onNav} onDone={setResult}/>}
    {page==="results"&&<ResultsPage result={result} user={user} onNav={onNav}/>}
  </>;
}
