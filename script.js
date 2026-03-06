
const DB = {
  _g(k){try{return JSON.parse(localStorage.getItem(k))||[];}catch{return[];}},
  _s(k,v){localStorage.setItem(k,JSON.stringify(v));},
  _id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,5);},

  seed(){
    if(localStorage.getItem('_seeded'))return;
    const aid='a1';
    this._s('users',[
      {id:aid,name:'Editor',email:'admin@blog.com',pw:btoa('admin123'),role:'admin'},
      {id:'u1',name:'Alex',email:'alex@blog.com',pw:btoa('reader123'),role:'user'},
    ]);
    this._s('cats',[
      {id:'c1',name:'Technology',color:'#2563eb'},
      {id:'c2',name:'Design',    color:'#d97706'},
      {id:'c3',name:'Culture',   color:'#059669'},
      {id:'c4',name:'Opinion',   color:'#dc2626'},
    ]);
    this._s('posts',[
      {id:'p1',title:'The Quiet Revolution of Local-First Software',
       excerpt:'A new generation of apps is rethinking the cloud. What does it mean for data ownership, privacy, and the future of computing?',
       content:`<h2>The Cloud Bargain</h2><p>When you store your data in the cloud, you enter an implicit bargain: in exchange for sync and access, you surrender control. Your notes, documents, and creative work live on someone else's servers.</p><blockquote>"Your data, on your device, forever. That's the promise of local-first."</blockquote><p>Local-first software flips this model. Data lives on your device first. Tools like Obsidian and Linear have demonstrated that local-first can be both powerful and delightful.</p><h2>Why It Matters</h2><p>For users, local-first means ownership. Your creative work stored in open formats, readable decades from now — not locked inside proprietary cloud containers. It's a return to the original promise of personal computing.</p>`,
       cat:'c1',author:aid,authorName:'Editor',tags:['software','privacy'],status:'published',views:2847,likes:['u1'],date:'2025-01-15'},
      {id:'p2',title:'In Defense of Ugly Websites',
       excerpt:"Not every website needs to be beautiful. Some of the most useful corners of the web look like they were designed in 1998. That's not a bug.",
       content:`<h2>The Beauty Trap</h2><p>Craigslist looks like it was built during the Clinton administration. Wikipedia's design hasn't fundamentally changed in fifteen years. And yet these are among the most useful, most-visited sites on the internet.</p><p>Beauty is expensive. Every animation is a tradeoff. Every custom font is a HTTP request. Every visual flourish is cognitive load the user must process before they can do the thing they came to do.</p><blockquote>"The best interface is the one you don't notice."</blockquote><h2>The Permission to Be Simple</h2><p>If you're building something for the web, you have permission to make it simple. Sometimes a well-structured HTML file with a thoughtful stylesheet is the right answer — and the brave one.</p>`,
       cat:'c2',author:aid,authorName:'Editor',tags:['design','web'],status:'published',views:5210,likes:[],date:'2025-02-03'},
      {id:'p3',title:'The Long Goodbye to Linear Time',
       excerpt:"Algorithms have shattered our sense of chronological order. We no longer experience media in time — we experience it in relevance.",
       content:`<h2>The Algorithmic Present</h2><p>There was a time when media was organized by when it happened. The morning newspaper covered yesterday. The evening news covered today. That world is gone.</p><p>Today's feeds don't surface what's newest — they surface what's <em>engaging</em>. A post from three years ago can appear above one from three minutes ago if the algorithm decides it's more likely to get a reaction.</p><blockquote>"We've traded chronological order for algorithmic order. We didn't vote for this."</blockquote><p>The past and present blur together. You're not experiencing a stream of time. You're experiencing a curated lake of relevance.</p>`,
       cat:'c3',author:aid,authorName:'Editor',tags:['media','culture'],status:'published',views:3421,likes:['u1'],date:'2025-02-20'},
      {id:'p4',title:'Stop Calling Everything a Platform',
       excerpt:"The word 'platform' has been stretched so thin it no longer means anything. And that's by design.",
       content:`<h2>The Platform Illusion</h2><p>Every product is a platform now. Your to-do app is a productivity platform. Your invoicing tool is a financial operations platform. What happened to just being an app?</p><p>The word "platform" implies a foundation others can build on. Real platforms — iOS, AWS — have ecosystems, APIs, third-party developers. Calling your product a platform when it has none of that is aspirational at best, misleading at worst.</p><blockquote>"Earn the word. Don't wear it like a costume."</blockquote>`,
       cat:'c4',author:aid,authorName:'Editor',tags:['opinion','tech'],status:'published',views:1893,likes:[],date:'2025-03-01'},
    ]);
    this._s('comments',[
      {id:'cm1',postId:'p1',authorId:'u1',authorName:'Alex',text:'Obsidian changed my note-taking life. Local-first is the future.',parentId:null,date:'2025-01-16'},
      {id:'cm2',postId:'p1',authorId:'a1',authorName:'Editor',text:'Agreed — and the plugin ecosystem proves you don\'t need a cloud backend.',parentId:'cm1',date:'2025-01-16'},
      {id:'cm3',postId:'p2',authorId:'u1',authorName:'Alex',text:'Craigslist loading in 100ms while Notion takes 4 seconds says everything.',parentId:null,date:'2025-02-04'},
    ]);
    localStorage.setItem('_seeded','1');
  },
  login(email,pw){
    const u=this._g('users').find(u=>u.email===email&&u.pw===btoa(pw));
    if(!u)throw new Error('Wrong email or password');
    localStorage.setItem('_sess',JSON.stringify({id:u.id,name:u.name,role:u.role}));
    return u;
  },
  register(name,email,pw){
    const us=this._g('users');
    if(us.find(u=>u.email===email))throw new Error('Email already in use');
    const u={id:this._id(),name,email,pw:btoa(pw),role:'user'};
    us.push(u);this._s('users',us);
    localStorage.setItem('_sess',JSON.stringify({id:u.id,name:u.name,role:u.role}));
    return u;
  },
  logout(){localStorage.removeItem('_sess');},
  me(){try{return JSON.parse(localStorage.getItem('_sess'));}catch{return null;}},
  posts(f={}){
    let ps=this._g('posts').filter(p=>p.status==='published');
    if(f.cat)  ps=ps.filter(p=>p.cat===f.cat);
    if(f.tag)  ps=ps.filter(p=>(p.tags||[]).includes(f.tag));
    if(f.q){const q=f.q.toLowerCase();ps=ps.filter(p=>p.title.toLowerCase().includes(q)||p.excerpt.toLowerCase().includes(q));}
    return ps.sort((a,b)=>new Date(b.date)-new Date(a.date));
  },
  allPosts(){return this._g('posts').sort((a,b)=>new Date(b.date)-new Date(a.date));},
  getPost(id){return this._g('posts').find(p=>p.id===id);},
  savePost(d){
    const ps=this._g('posts');
    if(d.id){const i=ps.findIndex(p=>p.id===d.id);if(i>=0)ps[i]={...ps[i],...d};this._s('posts',ps);return ps[i];}
    const p={...d,id:this._id(),views:0,likes:[],date:new Date().toISOString().slice(0,10)};
    ps.unshift(p);this._s('posts',ps);return p;
  },
  deletePost(id){this._s('posts',this._g('posts').filter(p=>p.id!==id));this._s('comments',this._g('comments').filter(c=>c.postId!==id));},
  viewPost(id){const ps=this._g('posts'),p=ps.find(p=>p.id===id);if(p){p.views=(p.views||0)+1;this._s('posts',ps);}},
  likePost(id,uid){const ps=this._g('posts'),p=ps.find(p=>p.id===id);if(!p)return[];p.likes=p.likes.includes(uid)?p.likes.filter(u=>u!==uid):[...p.likes,uid];this._s('posts',ps);return p.likes;},
  comments(pid){return this._g('comments').filter(c=>c.postId===pid).sort((a,b)=>new Date(a.date)-new Date(b.date));},
  allComments(){return this._g('comments').sort((a,b)=>new Date(b.date)-new Date(a.date));},
  addComment(postId,authorId,authorName,text,parentId=null){
    const cs=this._g('comments'),c={id:this._id(),postId,authorId,authorName,text,parentId,date:new Date().toISOString().slice(0,10)};
    cs.push(c);this._s('comments',cs);return c;
  },
  deleteComment(id){this._s('comments',this._g('comments').filter(c=>c.id!==id));},
  cats(){return this._g('cats');},
  getCat(id){return this._g('cats').find(c=>c.id===id);},
  saveCat(d){const cs=this._g('cats');if(d.id){const i=cs.findIndex(c=>c.id===d.id);if(i>=0)cs[i]={...cs[i],...d};this._s('cats',cs);}else{cs.push({...d,id:this._id()});this._s('cats',cs);}},
  deleteCat(id){this._s('cats',this._g('cats').filter(c=>c.id!==id));},
  users(){return this._g('users').map(u=>({...u,pw:undefined}));},
  updateUser(id,d){const us=this._g('users'),i=us.findIndex(u=>u.id===id);if(i>=0){us[i]={...us[i],...d};this._s('users',us);}},
  deleteUser(id){this._s('users',this._g('users').filter(u=>u.id!==id));},
};

DB.seed();
let currentPost = null;
let activeCat = '', activeTag = '';

function show(page) {
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('page-'+page).classList.add('active');
  if(page==='home')    renderHome();
  if(page==='admin')   { checkAdmin(); adminTab('dashboard'); }
  if(page==='login')   { document.getElementById('loginErr').innerHTML=''; }
  if(page==='register'){ document.getElementById('regErr').innerHTML=''; }
  renderNav();
}

function renderNav() {
  const u = DB.me();
  document.getElementById('navUser').innerHTML = u
    ? `<span style="font-size:14px">${u.name}</span>
       ${u.role==='admin'?'<button class="ghost btn sm" onclick="show(\'admin\')">Admin</button>':''}
       <button class="ghost btn sm" onclick="DB.logout();renderNav();show(\'home\')">Logout</button>`
    : `<button class="ghost btn sm" onclick="show('login')">Sign in</button>
       <button class="btn sm" onclick="show('register')">Join</button>`;
}

function flash(msg){
  const el=document.getElementById('msg');
  el.textContent=msg;el.style.display='block';
  setTimeout(()=>el.style.display='none',2500);
}

function e(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

function checkAdmin(){
  const u=DB.me();
  if(!u||u.role!=='admin'){show('login');}
}
function renderHome() {
  const cats = DB.cats();
  const allTags = [...new Set(DB.posts().flatMap(p=>p.tags||[]))];
  let fHtml = `<button class="filters-btn ${!activeCat&&!activeTag?'on':''}" onclick="activeCat='';activeTag='';renderHome()">All</button>`;
  cats.forEach(c=>{
    fHtml+=`<button class="filters-btn ${activeCat===c.id?'on':''}" onclick="activeCat='${c.id}';activeTag='';renderHome()">${c.name}</button>`;
  });
  allTags.forEach(t=>{
    fHtml+=`<button class="filters-btn ${activeTag===t?'on':''}" onclick="activeTag='${t}';activeCat='';renderHome()">#${t}</button>`;
  });
  document.getElementById('homeFilters').innerHTML = fHtml;

  const posts = DB.posts({cat:activeCat,tag:activeTag});
  if(!posts.length){document.getElementById('homeGrid').innerHTML='<div class="empty">No posts found.</div>';return;}
  document.getElementById('homeGrid').innerHTML = posts.map(p=>{
    const cat=DB.getCat(p.cat);
    return `<div class="card" onclick="openPost('${p.id}')">
      ${cat?`<div class="cat" style="color:${cat.color}">${cat.name}</div>`:''}
      <h3>${e(p.title)}</h3>
      <p>${e(p.excerpt)}</p>
      <div class="meta">${p.authorName} · ${p.date} · ${p.views||0} views · ♥ ${(p.likes||[]).length}</div>
    </div>`;
  }).join('');
}
function openPost(id) {
  currentPost = DB.getPost(id);
  if(!currentPost)return;
  DB.viewPost(id);
  renderPost();
  show('post');
}

function renderPost() {
  const p = currentPost;
  const u = DB.me();
  const cat = DB.getCat(p.cat);
  const liked = u && (p.likes||[]).includes(u.id);
  const comments = DB.comments(p.id);
  const roots = comments.filter(c=>!c.parentId);

  document.getElementById('postContent').innerHTML = `
    <div class="post-header">
      ${cat?`<div class="cat" style="color:${cat.color}">${cat.name}</div>`:''}
      <h1>${e(p.title)}</h1>
      <div class="meta">
        <span>${p.authorName} · ${p.date} · ${(p.views||0)} views</span>
        <button class="like-btn ${liked?'on':''}" onclick="likePost()">♥ ${(p.likes||[]).length}</button>
      </div>
    </div>
    <div class="prose">${p.content}</div>
    <div class="comments">
      <h3>Comments (${comments.length})</h3>
      ${u
        ? `<div class="comment-form" style="margin-bottom:20px">
             <textarea id="newComment" rows="3" placeholder="Share your thoughts…" style="margin-bottom:8px"></textarea>
             <button class="btn sm" onclick="postComment(null)">Post Comment</button>
           </div>`
        : `<p style="color:#666;font-size:14px;margin-bottom:20px"><a style="cursor:pointer;text-decoration:underline" onclick="show('login')">Sign in</a> to comment.</p>`}
      <div id="commentList">${roots.map(c=>commentHTML(c,comments)).join('')}</div>
    </div>`;
}

function commentHTML(c, all) {
  const u = DB.me();
  const replies = all.filter(r=>r.parentId===c.id);
  const canDel = u && (u.id===c.authorId||u.role==='admin');
  return `<div class="comment-box" id="c-${c.id}">
    <span class="who">${e(c.authorName)}</span><span class="when">${c.date}</span>
    ${canDel?`<button class="del-btn" onclick="delComment('${c.id}')">delete</button>`:''}
    <div class="txt">${e(c.text)}</div>
    ${u?`<button class="reply-btn" onclick="showReply('${c.id}')">↩ reply</button>`:''}
    <div id="rf-${c.id}"></div>
    ${replies.length?`<div class="replies">${replies.map(r=>commentHTML(r,all)).join('')}</div>`:''}
  </div>`;
}

function showReply(id) {
  const u=DB.me(); if(!u)return show('login');
  document.getElementById('rf-'+id).innerHTML=`
    <div style="display:flex;gap:8px;margin-top:8px">
      <textarea id="rt-${id}" rows="2" style="flex:1;border:1px solid #ccc;padding:6px;font-size:13px;font-family:inherit"></textarea>
      <div style="display:flex;flex-direction:column;gap:4px">
        <button class="btn sm" onclick="postComment('${id}')">Reply</button>
        <button class="btn sm ghost" onclick="document.getElementById('rf-${id}').innerHTML=''">Cancel</button>
      </div>
    </div>`;
}

function postComment(parentId) {
  const u=DB.me(); if(!u)return show('login');
  const ta=parentId?document.getElementById('rt-'+parentId):document.getElementById('newComment');
  const text=ta?.value?.trim(); if(!text)return;
  DB.addComment(currentPost.id,u.id,u.name,text,parentId);
  currentPost=DB.getPost(currentPost.id);
  if(!parentId)ta.value='';
  renderPost(); flash('Comment posted!');
}

function delComment(id){
  if(!confirm('Delete comment?'))return;
  DB.deleteComment(id);
  currentPost=DB.getPost(currentPost.id);
  renderPost(); flash('Deleted');
}

function likePost(){
  const u=DB.me(); if(!u)return show('login');
  DB.likePost(currentPost.id,u.id);
  currentPost=DB.getPost(currentPost.id);
  renderPost();
}
function doSearch(){
  const q=document.getElementById('searchBox').value.trim();
  if(!q)return;
  const posts=DB.posts({q});
  document.getElementById('searchHeading').textContent=`"${q}"`;
  document.getElementById('searchCount').textContent=`${posts.length} result${posts.length!==1?'s':''}`;
  document.getElementById('searchGrid').innerHTML=posts.length
    ?posts.map(p=>`<div class="card" onclick="openPost('${p.id}')">
        <h3>${e(p.title)}</h3><p>${e(p.excerpt)}</p>
        <div class="meta">${p.authorName} · ${p.date}</div>
      </div>`).join('')
    :'<div class="empty">No results found.</div>';
  show('search');
}
function doLogin(){
  try {
    const u=DB.login(document.getElementById('loginEmail').value,document.getElementById('loginPw').value);
    renderNav(); show(u.role==='admin'?'admin':'home');
  } catch(err){
    document.getElementById('loginErr').innerHTML=`<div class="error">${err.message}</div>`;
  }
}

function doRegister(){
  const name=document.getElementById('regName').value.trim();
  const email=document.getElementById('regEmail').value.trim();
  const pw=document.getElementById('regPw').value;
  if(!name||!email||!pw){document.getElementById('regErr').innerHTML='<div class="error">All fields required</div>';return;}
  try{DB.register(name,email,pw);renderNav();show('home');flash('Welcome!');}
  catch(err){document.getElementById('regErr').innerHTML=`<div class="error">${err.message}</div>`;}
}
let editingPostId = null;
let editingCatId  = null;

function adminTab(tab) {
  checkAdmin();
  document.querySelectorAll('.admin-nav a[id^="tab-"]').forEach(a=>a.classList.remove('on'));
  const el=document.getElementById('tab-'+tab); if(el)el.classList.add('on');
  const c=document.getElementById('adminContent');

  if(tab==='dashboard') {
    const posts=DB.allPosts(), users=DB.users(), comments=DB.allComments();
    const pub=posts.filter(p=>p.status==='published');
    c.innerHTML=`<h2>Dashboard</h2>
      <div class="stats">
        <div class="stat"><div class="num">${posts.length}</div><div class="lbl">Posts</div></div>
        <div class="stat"><div class="num">${pub.length}</div><div class="lbl">Published</div></div>
        <div class="stat"><div class="num">${users.length}</div><div class="lbl">Users</div></div>
        <div class="stat"><div class="num">${comments.length}</div><div class="lbl">Comments</div></div>
      </div>
      <h3 style="margin-bottom:12px">Recent Posts</h3>
      <table><tr><th>Title</th><th>Status</th><th>Date</th><th>Views</th></tr>
        ${posts.slice(0,6).map(p=>`<tr><td>${e(p.title)}</td><td><span class="badge ${p.status==='published'?'pub':'dft'}">${p.status}</span></td><td>${p.date}</td><td>${p.views||0}</td></tr>`).join('')}
      </table>`;
  }

  else if(tab==='posts') {
    const posts=DB.allPosts();
    c.innerHTML=`<h2>Posts <button class="btn sm" style="float:right" onclick="startNewPost()">+ New</button></h2>
      <table><tr><th>Title</th><th>Status</th><th>Date</th><th>Actions</th></tr>
        ${posts.map(p=>`<tr>
          <td>${e(p.title)}</td>
          <td><span class="badge ${p.status==='published'?'pub':'dft'}">${p.status}</span></td>
          <td>${p.date}</td>
          <td class="row-actions">
            <button class="btn sm ghost" onclick="startEditPost('${p.id}')">Edit</button>
            <button class="btn sm red"   onclick="deletePost('${p.id}')">Del</button>
          </td>
        </tr>`).join('')}
      </table>`;
  }

  else if(tab==='editor') {
    const cats=DB.cats();
    const p=editingPostId?DB.getPost(editingPostId):null;
    c.innerHTML=`<h2>${p?'Edit Post':'New Post'} <button class="btn sm ghost" style="float:right" onclick="adminTab('posts')">← Back</button></h2>
      <input class="editor-title" id="eTitle" placeholder="Post title…" value="${p?e(p.title):''}">
      <div class="toolbar">
        <button onclick="ec('bold')"><b>B</b></button>
        <button onclick="ec('italic')"><i>I</i></button>
        <button onclick="ec('underline')"><u>U</u></button>
        <button onclick="eb('h2')">H2</button>
        <button onclick="eb('blockquote')">❝</button>
        <button onclick="eLink()">Link</button>
      </div>
      <div class="editor-body" id="eBody" contenteditable="true" data-ph="Write your post content…">${p?p.content:''}</div>
      <div class="editor-side">
        <div>
          <label>Excerpt</label>
          <textarea class="editor-body" style="min-height:80px;margin-top:6px;font-family:inherit;font-size:14px" id="eExcerpt">${p?e(p.excerpt):''}</textarea>
        </div>
        <div class="side-panel">
          <label>Status</label>
          <select id="eStatus">
            <option value="draft" ${p?.status==='draft'?'selected':''}>Draft</option>
            <option value="published" ${p?.status==='published'||!p?'selected':''}>Published</option>
          </select>
          <label>Category</label>
          <select id="eCat">
            <option value="">None</option>
            ${cats.map(ct=>`<option value="${ct.id}" ${p?.cat===ct.id?'selected':''}>${ct.name}</option>`).join('')}
          </select>
          <label>Tags (comma-separated)</label>
          <input type="text" id="eTags" value="${p?(p.tags||[]).join(', '):''}">
          <div style="margin-top:16px;display:flex;gap:8px">
            <button class="btn" onclick="savePost()">Save</button>
            <button class="btn ghost" onclick="adminTab('posts')">Cancel</button>
          </div>
        </div>
      </div>`;
    if(p&&p.content)document.getElementById('eBody').innerHTML=p.content;
  }

  else if(tab==='comments') {
    const comments=DB.allComments(), posts=DB.allPosts();
    c.innerHTML=`<h2>Comments</h2>
      <table><tr><th>Comment</th><th>Author</th><th>Post</th><th>Action</th></tr>
        ${comments.map(cm=>{
          const post=posts.find(p=>p.id===cm.postId);
          return `<tr>
            <td>${e(cm.text.substring(0,80))}${cm.text.length>80?'…':''}</td>
            <td>${e(cm.authorName)}</td>
            <td>${post?e(post.title.substring(0,30))+'…':'—'}</td>
            <td><button class="btn sm red" onclick="adminDelComment('${cm.id}')">Del</button></td>
          </tr>`;
        }).join('')}
      </table>`;
  }

  else if(tab==='users') {
    const users=DB.users(), me=DB.me();
    c.innerHTML=`<h2>Users</h2>
      <table><tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr>
        ${users.map(u=>`<tr>
          <td>${e(u.name)}</td>
          <td>${e(u.email)}</td>
          <td><button class="btn sm ghost" onclick="toggleRole('${u.id}','${u.role}')">${u.role}</button></td>
          <td>${u.id!==me.id?`<button class="btn sm red" onclick="adminDelUser('${u.id}')">Del</button>`:'<span style="color:#999">You</span>'}</td>
        </tr>`).join('')}
      </table>`;
  }

  else if(tab==='categories') {
    const cats=DB.cats();
    const ed=editingCatId?cats.find(c=>c.id===editingCatId):null;
    c.innerHTML=`<h2>Categories</h2>
      <div style="display:grid;grid-template-columns:280px 1fr;gap:20px;align-items:start">
        <div class="side-panel">
          <b style="font-size:15px">${ed?'Edit':'New'} Category</b>
          <label>Name</label><input type="text" id="cName" value="${ed?e(ed.name):''}">
          <label>Color</label>
          <div style="display:flex;gap:8px;align-items:center;margin-top:6px">
            <input type="color" id="cPicker" value="${ed?.color||'#2563eb'}" oninput="document.getElementById('cColor').value=this.value" style="width:36px;height:32px;border:none;padding:0;cursor:pointer">
            <input type="text" id="cColor" value="${ed?.color||'#2563eb'}" oninput="document.getElementById('cPicker').value=this.value">
          </div>
          <div style="margin-top:16px;display:flex;gap:8px">
            <button class="btn" onclick="saveCat()">Save</button>
            ${ed?`<button class="btn ghost" onclick="editingCatId=null;adminTab('categories')">Cancel</button>`:''}
          </div>
        </div>
        <table><tr><th>Name</th><th>Color</th><th>Actions</th></tr>
          ${cats.map(ct=>`<tr>
            <td><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${ct.color};margin-right:6px"></span>${e(ct.name)}</td>
            <td style="font-family:monospace;font-size:13px">${ct.color}</td>
            <td class="row-actions">
              <button class="btn sm ghost" onclick="editingCatId='${ct.id}';adminTab('categories')">Edit</button>
              <button class="btn sm red"   onclick="adminDelCat('${ct.id}')">Del</button>
            </td>
          </tr>`).join('')}
        </table>
      </div>`;
  }
}
function ec(cmd){document.getElementById('eBody').focus();document.execCommand(cmd,false,null);}
function eb(tag){document.getElementById('eBody').focus();document.execCommand('formatBlock',false,tag);}
function eLink(){const u=prompt('URL:');if(u){document.getElementById('eBody').focus();document.execCommand('createLink',false,u);}}
function startNewPost()  { editingPostId=null; adminTab('editor'); }
function startEditPost(id){ editingPostId=id;  adminTab('editor'); }

function savePost(){
  const u=DB.me();
  const title  =document.getElementById('eTitle').value.trim();
  const content=document.getElementById('eBody').innerHTML;
  const excerpt=document.getElementById('eExcerpt').value.trim()||content.replace(/<[^>]*>/g,'').substring(0,200)+'…';
  const status =document.getElementById('eStatus').value;
  const cat    =document.getElementById('eCat').value;
  const tags   =document.getElementById('eTags').value.split(',').map(t=>t.trim().toLowerCase()).filter(Boolean);
  if(!title){alert('Title is required');return;}
  DB.savePost({id:editingPostId||undefined,title,content,excerpt,status,cat,tags,author:u.id,authorName:u.name});
  editingPostId=null;
  flash('Saved!'); adminTab('posts');
}

function deletePost(id){if(!confirm('Delete post?'))return;DB.deletePost(id);flash('Deleted');adminTab('posts');}

function adminDelComment(id){if(!confirm('Delete?'))return;DB.deleteComment(id);flash('Deleted');adminTab('comments');}

function toggleRole(id,cur){
  const me=DB.me(); if(id===me.id){flash('Cannot change own role');return;}
  DB.updateUser(id,{role:cur==='admin'?'user':'admin'}); adminTab('users');
}
function adminDelUser(id){
  const me=DB.me(); if(id===me.id){flash('Cannot delete yourself');return;}
  if(!confirm('Delete user?'))return; DB.deleteUser(id); flash('Deleted'); adminTab('users');
}
function saveCat(){
  const name=document.getElementById('cName').value.trim();
  const color=document.getElementById('cColor').value;
  if(!name){alert('Name required');return;}
  DB.saveCat({id:editingCatId||undefined,name,color});
  editingCatId=null; flash('Saved!'); adminTab('categories');
}
function adminDelCat(id){if(!confirm('Delete?'))return;DB.deleteCat(id);adminTab('categories');}
renderNav();
renderHome();
