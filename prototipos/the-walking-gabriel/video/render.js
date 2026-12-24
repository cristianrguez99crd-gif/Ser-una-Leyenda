// Uso: node render.js capítulo [ancho] [procesos] [fotogramas sueltos, p. ej. 10,50,90]
// Dibuja el vídeo descrito en salida/<capítulo>/plan.json y lo une con su mezcla.wav en reel.mp4
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const SAL='salida/'+process.argv[2],W=+(process.argv[3]||1080),H=Math.round(W*16/9/2)*2,K=+(process.argv[4]||3),only=process.argv[5]?.split(',').map(Number);
const plan=JSON.parse(fs.readFileSync(SAL+'/plan.json')),dir=SAL+'/f';fs.mkdirSync(dir,{recursive:true});
const font=fs.readFileSync('node_modules/@fontsource/bangers/files/bangers-latin-400-normal.woff2').toString('base64');
const todo=only||[...Array(plan.n).keys()].filter(f=>!fs.existsSync(`${dir}/${String(f).padStart(5,'0')}.jpg`));
(async()=>{const t0=Date.now();
 await Promise.all([...Array(Math.min(K,todo.length)).keys()].map(async k=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']}),p=await b.newPage();
  p.on('pageerror',e=>{console.error(e.message);process.exitCode=1});
  await p.goto('file://'+path.resolve('video.html'));
  await p.evaluate(async([f,plan,W,H])=>{const a=new FontFace('Bangers',`url(data:font/woff2;base64,${f})`);await a.load();document.fonts.add(a);video.preparar(plan,W,H)},[font,plan,W,H]);
  for(let i=k;i<todo.length;i+=K){const f=todo[i],d=await p.evaluate(f=>{video.pintar(f);return document.getElementById('c').toDataURL('image/jpeg',.95).slice(23)},f);
   fs.writeFileSync(`${dir}/${String(f).padStart(5,'0')}.jpg`,Buffer.from(d,'base64'))}
  await b.close()}));
 console.log(todo.length,'fotogramas en',((Date.now()-t0)/1000).toFixed(1),'s');
 if(!only)execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',''+plan.fps,'-i',dir+'/%05d.jpg','-i',SAL+'/mezcla.wav','-vf','scale=1080:1920:flags=lanczos,fps=30','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-af','loudnorm=I=-15:TP=-1.5','-ar','48000','-movflags','+faststart','-shortest',SAL+'/reel.mp4']);
})();
