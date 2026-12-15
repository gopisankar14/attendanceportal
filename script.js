const ATTENDANCE_KEY="campustrack-attendance-v1";
const SUBJECT_KEY="campustrack-subjects-v1";
const defaultSubjects=[{id:1,name:"Python Programming",mark:86},{id:2,name:"Database Management",mark:78},{id:3,name:"Web Development",mark:92}];
const $=selector=>document.querySelector(selector);
function readStorage(key,fallback){try{const value=localStorage.getItem(key);return value?JSON.parse(value):fallback;}catch{return fallback;}}
let attendance=readStorage(ATTENDANCE_KEY,{});
let subjects=readStorage(SUBJECT_KEY,defaultSubjects);
const today=new Date();
const dateString=date=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
$("#today-date").textContent=today.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric",year:"numeric"});
$("#attendance-date").value=dateString(today);
function saveAttendance(){localStorage.setItem(ATTENDANCE_KEY,JSON.stringify(attendance));}
function saveSubjects(){localStorage.setItem(SUBJECT_KEY,JSON.stringify(subjects));}
function selectedStatus(){return attendance[$("#attendance-date").value]||null;}
function renderAttendance(){
  const status=selectedStatus();
  $("#present-button").classList.toggle("selected",status==="Present");
  $("#absent-button").classList.toggle("selected",status==="Absent");
  $("#attendance-feedback").textContent=status?`Marked ${status.toLowerCase()} for ${$("#attendance-date").value}.`:"No attendance marked for this date yet.";
  const records=Object.values(attendance);const total=records.length;const present=records.filter(value=>value==="Present").length;
  const rate=total?Math.round(present/total*100):0;
  $("#attendance-rate").textContent=total?rate+"%":"—";
  $("#attendance-bar").style.width=rate+"%";
  $("#attendance-detail").textContent=total?`${present} of ${total} recorded day${total===1?"":"s"} present`:"No attendance records yet";
}
function renderSubjects(){
  const average=subjects.length?subjects.reduce((sum,s)=>sum+s.mark,0)/subjects.length:null;
  $("#average-mark").textContent=average===null?"—":average.toFixed(1)+"%";
  $("#subject-count").textContent=subjects.length;
  $("#subject-list").innerHTML=subjects.length?subjects.map(s=>`<div class="subject-row"><strong>${escapeHTML(s.name)}</strong><div class="mark-track" aria-label="${s.mark}%"><span style="width:${s.mark}%"></span></div><span class="mark-number">${s.mark}</span><button class="remove-subject" data-remove="${s.id}" aria-label="Remove ${escapeHTML(s.name)}">Remove</button></div>`).join(""):"<p class='muted'>No subjects added yet. Use “Add subject” to start.</p>";
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));}
function markAttendance(status){const date=$("#attendance-date").value;if(!date)return;attendance[date]=status;saveAttendance();renderAttendance();}
$("#present-button").addEventListener("click",()=>markAttendance("Present"));
$("#absent-button").addEventListener("click",()=>markAttendance("Absent"));
$("#attendance-date").addEventListener("change",renderAttendance);
$("#add-subject").addEventListener("click",()=>{$("#subject-form").hidden=false;$("#subject-name").focus();});
$("#cancel-subject").addEventListener("click",()=>{$("#subject-form").reset();$("#subject-form").hidden=true;});
$("#subject-form").addEventListener("submit",event=>{
  event.preventDefault();
  const name=$("#subject-name").value.trim();const mark=Number($("#subject-mark").value);
  if(!name||!Number.isFinite(mark)||mark<0||mark>100)return;
  subjects.push({id:Date.now(),name,mark});saveSubjects();renderSubjects();$("#subject-form").reset();$("#subject-form").hidden=true;
});
$("#subject-list").addEventListener("click",event=>{
  const button=event.target.closest("[data-remove]");if(!button)return;
  const subject=subjects.find(s=>s.id===Number(button.dataset.remove));
  if(subject&&confirm(`Remove ${subject.name}?`)){subjects=subjects.filter(s=>s.id!==subject.id);saveSubjects();renderSubjects();}
});
renderAttendance();renderSubjects();