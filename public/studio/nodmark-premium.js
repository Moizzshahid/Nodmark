/* Nodmark Studio Pulse — project intelligence without fake AI */
function installStudioPulse(){
  const originalSide=side;
  side=()=>{
    originalSide();
    const anchor=document.querySelector('aside [data-v="@home"]');
    if(anchor&&!document.querySelector('aside [data-v="@pulse"]'))anchor.insertAdjacentHTML('afterend','<button data-v="@pulse" class="'+(view==="@pulse"?"on":"")+'"><i data-lucide="activity"></i><span>Studio Pulse</span></button>');
    const nav=document.querySelector("#tabs");
    if(nav)nav.innerHTML=[["@home","house","Home"],["@pulse","activity","Pulse"],["@projects","layout-grid","Projects"],["all","list-checks","Tasks"],["@calendar","calendar","Calendar"],["@approvals","circle-check","Approvals"]].map(([v,i,l])=>'<button data-v="'+v+'" class="'+(view===v?"on":"")+'"><i data-lucide="'+i+'"></i>'+l+'</button>').join("");
  };
  const baseMain=main;
  const escText=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const health=p=>{
    const tasks=S.tasks.filter(t=>t.p===p),open=tasks.filter(t=>t.s!==4),late=open.filter(t=>t.due&&t.due<new Date().toLocaleDateString("en-CA")),waiting=(S.appr||[]).filter(a=>a.p===p&&a.s==="Waiting").length,unpaid=(S.inv||[]).filter(i=>i.p===p&&!i.paid).length,done=tasks.length?Math.round((tasks.length-open.length)/tasks.length*100):0;
    let score=100-Math.min(45,late.length*18)-Math.min(25,waiting*12)-Math.min(20,unpaid*8)-(tasks.length===0?12:0);
    return {tasks,open,late,waiting,unpaid,done,score:Math.max(0,score)};
  };
  const updateFor=p=>{
    const h=health(p),m=S.meta?.[p]||{},name=S.profile?.studio||"Our studio";
    const completed=h.tasks.filter(t=>t.s===4).slice(-3).map(t=>t.t);
    const next=h.open.filter(t=>t.due).sort((a,b)=>a.due.localeCompare(b.due))[0];
    return [ "Project update — "+p, "", "Hello,", "", "Here’s the latest update from "+name+".",
      completed.length?"Completed: "+completed.join(", "):"We’re getting the work organised and moving into the next steps.",
      next?"Next up: "+next.t+(next.due?" (target "+next.due+")":""):"Next up: confirm the next milestone together.",
      h.waiting?"Waiting on your review: "+h.waiting+" approval item(s).":"",
      m.doc?"Project brief is up to date in our shared workspace.":"",
      "", "I’ll keep you posted as the work progresses."].filter(Boolean).join("\n");
  };
  const pulse=()=>{
    const ps=Object.values(S.folders||{}).flat(),all=S.tasks||[],open=all.filter(t=>t.s!==4),late=open.filter(t=>t.due&&t.due<new Date().toLocaleDateString("en-CA")),waiting=(S.appr||[]).filter(a=>a.s==="Waiting"),unpaid=(S.inv||[]).filter(i=>!i.paid),risks=[];
    ps.forEach(p=>{const h=health(p);if(h.late.length)risks.push({p,kind:"Overdue work",detail:h.late.length+" task(s) past their due date",rank:0});if(h.waiting)risks.push({p,kind:"Client review",detail:h.waiting+" approval(s) waiting",rank:1});if(h.unpaid)risks.push({p,kind:"Payment follow-up",detail:h.unpaid+" unpaid invoice(s)",rank:2});if(!h.tasks.length)risks.push({p,kind:"No tasks yet",detail:"Add the first next step",rank:3})});
    const projectRows=ps.map(p=>{const h=health(p);return '<div class="pulse-project"><div class="pulse-project-top"><div><strong>'+escText(p)+'</strong><span class="muted">'+escText(S.meta?.[p]?.client||"No client linked")+'</span></div><span class="pulse-score">'+h.score+' / 100</span></div><div class="pulse-track"><i style="width:'+h.score+'%"></i></div><div class="pulse-meta"><span>'+h.done+'% complete</span><span>'+h.open.length+' open</span><span>'+h.late.length+' overdue</span></div><div class="pulse-actions"><button data-pulse-open="'+escText(p)+'">Open project</button><button class="quiet" data-pulse-copy="'+escText(p)+'">Copy client update</button></div></div>'}).join("");
    return '<div class="pg pulse-page"><div class="pulse-heading"><div><span class="eyebrow">WORKSPACE INTELLIGENCE</span><h1>Studio Pulse</h1><p class="muted">A clear view of what needs attention, what is moving, and what to tell clients.</p></div><span class="pulse-date">'+new Date().toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"})+'</span></div>'+
      '<section class="pulse-kpis"><div><span>Active work</span><strong>'+open.length+'</strong><small>Tasks not yet complete</small></div><div><span>Past due</span><strong class="'+(late.length?"risk":"")+'">'+late.length+'</strong><small>Needs a revised plan</small></div><div><span>Awaiting review</span><strong>'+waiting.length+'</strong><small>Client decisions</small></div><div><span>Unpaid invoices</span><strong>'+unpaid.length+'</strong><small>Payment follow-ups</small></div></section>'+
      '<div class="pulse-columns"><section><div class="pulse-section-head"><div><h2>Attention needed</h2><p>Specific next actions, not another dashboard full of charts.</p></div></div>'+(risks.length?'<div class="pulse-risk-list">'+risks.sort((a,b)=>a.rank-b.rank).map(r=>'<button class="pulse-risk" data-pulse-open="'+escText(r.p)+'"><span class="risk-dot"></span><span><b>'+escText(r.kind)+'</b><small>'+escText(r.p)+' · '+escText(r.detail)+'</small></span><span class="arrow">›</span></button>').join("")+'</div>':'<div class="pulse-clear"><b>Your studio is clear.</b><span>No overdue tasks, pending approvals or unpaid invoices were found.</span></div>')+'</section>'+
      '<section><div class="pulse-section-head"><div><h2>Project momentum</h2><p>Progress and delivery health across your projects.</p></div></div><div class="pulse-project-list">'+(projectRows||'<div class="pulse-clear"><b>No projects yet.</b><span>Create a project to start tracking momentum.</span></div>')+'</div></section></div>'+
      '<section class="pulse-principle"><div><span class="eyebrow">A BETTER CLIENT HANDOFF</span><h2>Turn project activity into a clear update.</h2><p>Each project gets a ready-to-edit status update built from its actual tasks, deadlines and approvals. Nothing is sent automatically.</p></div><span class="pulse-mark">N</span></section></div>';
  };
  main=()=>{if(view==="@pulse"){$("#main").innerHTML=pulse();return}baseMain()};
  document.addEventListener("click",async e=>{
    const open=e.target.closest("[data-pulse-open]"),copy=e.target.closest("[data-pulse-copy]");
    if(open){view=open.dataset.pulseOpen;sel=null;draw();return}
    if(copy){const text=updateFor(copy.dataset.pulseCopy);try{await navigator.clipboard.writeText(text);window.alert("Client update copied. Review it before sending.")}catch{window.alert("Clipboard unavailable in this browser.")}}
  });
}
