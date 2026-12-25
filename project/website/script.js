const views = ["chat","fees","documents","admin"];
const navButtons = document.querySelectorAll("[data-view]");
const crumb = document.getElementById("crumb");
const sidebar = document.getElementById("sidebar");
const messages = document.getElementById("messages");
const userInput = document.getElementById("userInput");
const languageSelect = document.getElementById("languageSelect");
const toast = document.getElementById("toast");
let messageTotal = 1;
let documents = [];

function showToast(message){
  toast.textContent = message; toast.classList.add("show");
  clearTimeout(showToast.timer); showToast.timer=setTimeout(()=>toast.classList.remove("show"),2600);
}
function navigate(view){
  if(!views.includes(view)) return;
  views.forEach(v=>document.getElementById("view-"+v).classList.toggle("active",v===view));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  const names={chat:"Ask assistant",fees:"Fee information",documents:"Documents",admin:"Admin dashboard"};
  crumb.textContent=names[view]; sidebar.classList.remove("open");
  if(view==="admin") updateAdmin();
  window.scrollTo({top:0,behavior:"smooth"});
}
navButtons.forEach(b=>b.addEventListener("click",e=>{e.preventDefault();navigate(b.dataset.view)}));
document.getElementById("menuToggle").addEventListener("click",()=>sidebar.classList.toggle("open"));
document.getElementById("clearChat").addEventListener("click",()=>{
  messages.innerHTML='<div class="date-divider"><span>TODAY</span></div>';
  messageTotal=0; appendMessage("assistant","Hello again! What fee-related question can I help you with?");
  showToast("Conversation cleared");
});
document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>sendQuestion(b.dataset.question)));
document.getElementById("chatForm").addEventListener("submit",e=>{e.preventDefault();sendQuestion(userInput.value)});
userInput.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();document.getElementById("chatForm").requestSubmit()}});
function appendMessage(role,text,source=false){
  const row=document.createElement("div"); row.className="message-row "+(role==="user"?"user-row":"assistant-row");
  const avatar=document.createElement("div"); avatar.className=role==="user"?"mini-avatar":"mini-avatar"; avatar.textContent=role==="user"?"GV":"✦";
  const content=document.createElement("div");content.className="message-content";
  const author=document.createElement("div");author.className="message-author";author.textContent=role==="user"?"You":"FeeAssist";
  const time=document.createElement("span");time.textContent=new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});author.appendChild(time);
  const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=text;
  content.append(author,bubble);
  if(source){const note=document.createElement("div");note.className="source-note";note.textContent="ⓘ Demo response · Connect the RAG backend for verified document citations.";content.appendChild(note)}
  if(role==="user")row.append(content);else row.append(avatar,content);
  messages.appendChild(row);messages.scrollTop=messages.scrollHeight;messageTotal++;updateAdmin();
}
function sendQuestion(question){
  question=String(question||"").trim();if(!question)return;
  appendMessage("user",question);userInput.value="";
  const lang=languageSelect.value;
  setTimeout(()=>appendMessage("assistant",demoAnswer(question,lang),true),450);
}
function demoAnswer(q,lang){
  const s=q.toLowerCase();
  if(lang==="te") return "మీ ప్రశ్నకు ధన్యవాదాలు. ఈ డెమో వెబ్‌సైట్‌లో అధికారిక కళాశాల ఫీజు పత్రాలు ఇంకా కనెక్ట్ చేయబడలేదు. దయచేసి ఖచ్చితమైన మొత్తం మరియు గడువు తేదీ కోసం కళాశాల అకౌంట్స్ కార్యాలయాన్ని సంప్రదించండి. RAG బ్యాకెండ్ కనెక్ట్ చేసిన తర్వాత పత్రాల ఆధారంగా సమాధానాలు అందించబడతాయి.";
  if(lang==="hi") return "आपके प्रश्न के लिए धन्यवाद। इस डेमो वेबसाइट में कॉलेज के आधिकारिक शुल्क दस्तावेज़ अभी कनेक्ट नहीं हैं। सही राशि और अंतिम तिथि के लिए कृपया कॉलेज के लेखा कार्यालय से पुष्टि करें। RAG बैकएंड जोड़ने के बाद दस्तावेज़ों के आधार पर उत्तर दिए जाएंगे।";
  let topic="fee-related information";
  if(s.includes("tuition"))topic="tuition fee";
  else if(s.includes("exam"))topic="examination fee";
  else if(s.includes("hostel")||s.includes("mess"))topic="hostel fee";
  else if(s.includes("scholar"))topic="scholarship";
  else if(s.includes("refund"))topic="refund policy";
  else if(s.includes("date")||s.includes("deadline")||s.includes("last date"))topic="payment deadline";
  return `I can help you find information about ${topic}. However, this starter demo does not yet have your college's official fee documents connected, so I can't confirm an amount, eligibility rule or deadline. Please check with the college accounts office for the verified detail. Once the Python RAG backend and approved documents are connected, I can retrieve the relevant passage and answer with its source.`;
}
const fileInput=document.getElementById("fileInput"),dropZone=document.getElementById("dropZone");
fileInput.addEventListener("change",()=>handleFiles(fileInput.files));
["dragenter","dragover"].forEach(evt=>dropZone.addEventListener(evt,e=>{e.preventDefault();dropZone.classList.add("dragging")}));
["dragleave","drop"].forEach(evt=>dropZone.addEventListener(evt,e=>{e.preventDefault();dropZone.classList.remove("dragging")}));
dropZone.addEventListener("drop",e=>handleFiles(e.dataTransfer.files));
function handleFiles(fileList){
  [...fileList].forEach(file=>{
    const ext=file.name.split(".").pop().toLowerCase();
    if(!["pdf","txt","doc","docx"].includes(ext)){showToast("Unsupported file type: "+file.name);return}
    if(file.size>10*1024*1024){showToast(file.name+" is larger than 10 MB");return}
    if(documents.some(d=>d.name===file.name)){showToast("That file is already listed");return}
    documents.push({name:file.name,size:file.size,type:ext,id:Date.now()+Math.random()});
  });
  renderDocuments();fileInput.value="";
}
function renderDocuments(){
  const list=document.getElementById("documentList");
  document.getElementById("docCount").textContent=documents.length;
  document.getElementById("fileCount").textContent=documents.length+" FILE"+(documents.length===1?"":"S");
  document.getElementById("documentSummary").textContent=documents.length?`${documents.length} document${documents.length===1?"":"s"} added to this browser session.`:"No documents uploaded yet.";
  if(!documents.length){list.innerHTML='<div class="empty-state"><div>▧</div><strong>Your knowledge base is empty</strong><p>Upload official fee structures, circulars or policy documents to get started.</p></div>'}
  else{
    list.innerHTML="";
    documents.forEach(doc=>{
      const item=document.createElement("div");item.className="document-item";
      const icon=document.createElement("div");icon.className="file-icon";icon.textContent=doc.type.toUpperCase();
      const info=document.createElement("div");info.className="file-info";
      const name=document.createElement("strong");name.textContent=doc.name;
      const meta=document.createElement("small");meta.textContent=formatSize(doc.size)+" · Added to demo list · Not indexed";
      info.append(name,meta);
      const remove=document.createElement("button");remove.className="remove-file";remove.textContent="×";remove.title="Remove document";
      remove.addEventListener("click",()=>{documents=documents.filter(d=>d.id!==doc.id);renderDocuments();showToast("Document removed")});
      item.append(icon,info,remove);list.appendChild(item);
    });
  }
  updateAdmin();
}
function formatSize(bytes){if(bytes<1024)return bytes+" B";if(bytes<1048576)return (bytes/1024).toFixed(1)+" KB";return (bytes/1048576).toFixed(1)+" MB"}
function updateAdmin(){
  document.getElementById("adminDocCount").textContent=documents.length;
  document.getElementById("messageCount").textContent=messageTotal;
}
renderDocuments();updateAdmin();
