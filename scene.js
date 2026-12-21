const view=document.querySelector("main"), layer=document.querySelector("#landscape")
const captions=[["夕凪","風がやみ、","空は湖にとける。"],["月影","月の光が","水面に揺れる。"],["朝霧","淡い霧の向こう、","山が目覚める。"]]
let current=0
const scenes=[layer.firstElementChild]
function show(step) {
  current=(current+step+3)%3
  const n=current
  if(!scenes[n]){
    const pic=scenes[0].cloneNode(true)
    pic.classList.remove("visible")
    pic.querySelectorAll("source").forEach(el=>el.srcset=el.srcset.replace("0.webp",n+".webp"))
    pic.querySelector("img").src="assets/wide"+n+".webp"
    layer.append(pic)
    scenes[n]=pic
  }
  scenes[n].querySelector("img").decode().then(()=>{
    if(n!==current)return
    scenes.forEach((s,i)=>s.classList.toggle("visible",n===i))
    view.dataset.scene=n
    document.querySelector(".folio em").textContent="0"+(n+1)
    document.querySelectorAll(".ink h2,.ink span").forEach((el,i)=>el.textContent=captions[n][i])
  }).catch(()=>{current=Number(view.dataset.scene)})
}
document.querySelectorAll(".step").forEach(el=>el.onclick=()=>show(Number(el.dataset.step)))
document.addEventListener("keydown",e=>{
  if(e.key==="ArrowRight")show(1)
  if(e.key==="ArrowLeft")show(-1)
})
let start
view.addEventListener("touchstart",e=>start=e.touches[0].clientX,{passive:true})
view.addEventListener("touchend",e=>{
  let dx=e.changedTouches[0].clientX-start
  if(Math.abs(dx)>55)show(dx<0?1:-1)
},{passive:true})
let ctx
const sound=document.querySelector("#sound")
sound.onclick=async()=>{
  if(!ctx){
    ctx=new AudioContext()
    const noise=ctx.createBuffer(1,ctx.sampleRate*9,ctx.sampleRate),d=noise.getChannelData(0)
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
    for(const [rate,freq] of [[.127,520],[.18,1300]]){
      const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),vol=ctx.createGain(),lfo=ctx.createOscillator(),depth=ctx.createGain()
      src.buffer=noise;src.loop=true;src.playbackRate.value=1+rate
      filter.frequency.value=freq
      vol.gain.value=.083;depth.gain.value=.065;lfo.frequency.value=rate
      lfo.connect(depth).connect(vol.gain);src.connect(filter).connect(vol).connect(ctx.destination)
      src.start();lfo.start()
    }
  }
  if(sound.getAttribute("aria-pressed")==="true")await ctx.suspend()
  else await ctx.resume()
  sound.setAttribute("aria-pressed",String(ctx.state==="running"))
}
