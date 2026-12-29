window.baize={SET,OWN,wipe,banter,talking,Q,get storm(){return STORM},get ch(){return CH},get pre(){return PRE},strike,thunder,rideToggle,moths,bells,arms,get rd(){return RD},get fs(){return FS},turnRoom,G,P,frame,startChapter,balls,get shot(){return shot},get hunters(){return hunters},get level(){return level},doDash,doWard,usePower,runHand,runJump,runPower,findHold,speak,clip,MUS,TL,get run(){return RUN},get keys(){return keys},usePower,sfx,snd,audio,get decoy(){return decoy},get hush(){return hush},endTalk:()=>T&&endTalk(),renderer};
document.querySelectorAll('#title h1 span').forEach(sp=>{sp.innerHTML=[...sp.textContent].map(c=>c===' '?' ':`<i style="rotate:${rnd(-5,5).toFixed(1)}deg;translate:0 ${rnd(-.05,.05).toFixed(2)}em;scale:${rnd(.92,1.08).toFixed(2)}">${c}</i>`).join('')});
setTouch(matchMedia('(pointer:coarse)').matches);me().g.visible=true;toTitle();requestAnimationFrame(loop);
</script>
</body>
</html>
