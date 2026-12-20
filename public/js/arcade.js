(() => {
  'use strict';
  const get = (id) => document.getElementById(id);
  const board = get('arcade-board'), start = get('arcade-start');
  const status = get('arcade-status'), scoreLabel = get('arcade-score');
  if (!board || !start || !status || !scoreLabel) return;
  const ctx = board.getContext('2d');
  if (!ctx) { status.textContent = 'This browser cannot open the game board.'; start.disabled = true; return; }
  const modes = [...document.querySelectorAll('[data-mode]')];
  const controls = [...document.querySelectorAll('[data-control]')];
  const N = 16, C = board.width / N;
  const dirs = { up:[0,-1], down:[0,1], left:[-1,0], right:[1,0] };
  const random = (n) => Math.floor(Math.random()*n);
  const occupied = (list,x,y) => list.some(([a,b]) => a===x && b===y);
  let mode='snake', state='ready', timer=null, score=0;
  let snake, direction, queued, snack, basket, drops, lives, ticks;

  function placeSnack() {
    const free = [];
    for (let y=0;y<N;y++) for(let x=0;x<N;x++) if(!occupied(snake,x,y)) free.push([x,y]);
    return free.length ? free[random(free.length)] : null;
  }
  function clearTimer() {
    if (timer !== null) window.clearInterval(timer);
    timer=null;
  }
  function reset() {
    clearTimer(); score=0; state='ready';
    snake=[[7,8],[6,8],[5,8]]; direction=dirs.right; queued=null; snack=placeSnack();
    basket=7; drops=[]; lives=3; ticks=0;
  }
  function box(x,y,color,inset=3) {
    ctx.fillStyle=color; ctx.fillRect(x*C+inset,y*C+inset,C-2*inset,C-2*inset);
  }
  function dot(x,y,color) {
    ctx.fillStyle=color; ctx.beginPath(); ctx.arc((x+.5)*C,(y+.5)*C,C*.29,0,2*Math.PI); ctx.fill();
  }
  function draw() {
    ctx.fillStyle='#211a2b'; ctx.fillRect(0,0,board.width,board.height);
    ctx.fillStyle='#574764';
    for(let y=0;y<N;y++) for(let x=0;x<N;x++) ctx.fillRect(x*C+C/2,y*C+C/2,2,2);
    if(mode==='snake') {
      snake.forEach(([x,y],i)=>box(x,y,i ? '#a6cba4' : '#e9f7b9',i ? 4 : 2));
      if(snack) dot(...snack,'#ffadbf');
    } else {
      drops.forEach(([x,y])=>dot(x,y,'#ffca91'));
      for(let x=basket;x<=basket+1;x++) box(x,N-1,'#d4b3f0',2);
    }
  }
  function show(message) {
    status.textContent=message;
    start.textContent=({ready:'Start',running:'Pause',paused:'Resume',ended:'Play again'})[state];
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    controls.forEach(b=>{b.disabled=mode==='catch'&&!['left','right'].includes(b.dataset.control);});
  }
  function count(){scoreLabel.textContent=String(score);}
  function finish(message){clearTimer();state='ended';show(message);}
  function stepSnake() {
    if(queued){direction=queued;queued=null;}
    const x=snake[0][0]+direction[0], y=snake[0][1]+direction[1];
    const ate=snack&&snack[0]===x&&snack[1]===y;
    if(x<0||x>=N||y<0||y>=N||occupied(ate?snake:snake.slice(0,-1),x,y)){
      finish('Orbit ended. Score: '+score+'. Select Play again for another orbit.');return;
    }
    snake.unshift([x,y]);
    if(ate){
      score++;count();snack=placeSnack();
      if(!snack)finish('You filled the whole board. Score: '+score+'!');
    }else snake.pop();
  }
  function stepCatch() {
    if(++ticks%5===0)drops.push([random(N),0]);
    if(ticks%2!==0)return;
    const next=[];let missed=false;
    for(const [x,y] of drops){
      if(y+1===N-1){
        if(x===basket||x===basket+1){score++;count();}
        else{lives--;missed=true;}
      }else next.push([x,y+1]);
    }
    drops=next;
    if(lives<=0)finish('Snack stand closed. Score: '+score+'. Select Play again to restart.');
    else if(missed)show(lives+' '+(lives===1?'chance':'chances')+' left.');
  }
  function action() {
    if(state==='running'){clearTimer();state='paused';show('Paused. Select Resume to continue.');return;}
    if(state==='ended'){reset();count();draw();}
    state='running';show(mode==='snake'?'Orbit Snake is running. Use arrows to steer.':'Snack Catch is running. Move left or right. '+lives+' chances left.');
    timer=window.setInterval(()=>{if(mode==='snake')stepSnake();else stepCatch();draw();},mode==='snake'?210:100);
  }
  function move(key) {
    if(state!=='running'||!Object.hasOwn(dirs,key))return false;
    const d=dirs[key];
    if(mode==='catch'){
      if(key!=='left'&&key!=='right')return false;
      basket=Math.max(0,Math.min(N-2,basket+d[0]));draw();return true;
    }
    if(!queued&&!(d[0]===-direction[0]&&d[1]===-direction[1]))queued=d;
    return true;
  }
  function select(kind) {
    mode=kind;reset();count();draw();
    board.setAttribute('aria-label',kind==='snake'?'Orbit Snake game board':'Snack Catch game board');
    show(kind==='snake'?'Collect treats and avoid the walls or your own tail. Select Start.':'Catch falling snacks with the two-tile basket. Three misses end the round. Select Start.');
  }
  const fromHash=()=>window.location.hash==='#catch'?'catch':'snake';
  start.addEventListener('click',()=>{action();if(state==='running')board.focus({preventScroll:true});});
  modes.forEach(b=>b.addEventListener('click',()=>{
    select(b.dataset.mode);
    try{window.history.replaceState(null,'','#'+mode);}catch(_error){ /* The active game still works. */ }
  }));
  controls.forEach(b=>b.addEventListener('click',()=>move(b.dataset.control)));
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.target!==board&&!controls.includes(event.target))return;
    if(event.target===board&&(event.code==='Space'||event.key==='Escape')){
      if(event.key==='Escape'&&state!=='running')return;
      event.preventDefault();if(!event.repeat)action();return;
    }
    const key=/^Arrow(Up|Down|Left|Right)$/.exec(event.key)?.[1]?.toLowerCase();
    if(key&&move(key))event.preventDefault();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='running')action();});
  window.addEventListener('hashchange',()=>select(fromHash()));
  select(fromHash());
})();
