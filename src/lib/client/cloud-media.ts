import {api} from './util.js';
import type {Version} from '#lib/types.js';
type Progress=(stage:string,n:number)=>void;
async function send(blob:Blob,ext:string,progress:Progress){
 await api('POST','/api/storage',{action:'capacity',size:blob.size});
 const session=await api('POST','/api/upload',{action:'begin',ext,size:blob.size,video:blob.type==='video/webm'});
 try{
  const parts:{partNumber:number;etag:string}[]=[],step=8*1024**2;
  for(let i=0;i<blob.size;i+=step){
   const url='/api/upload?'+new URLSearchParams({...session,part:String(parts.length+1)});
   const put=()=>fetch(url,{method:'PUT',headers:{'x-review-room':'1'},body:blob.slice(i,i+step)});
   const result=await put().catch(put);
   if(!result.ok)throw Error('Upload interrupted. Check your connection.');
   parts.push(await result.json());progress('Uploading',Math.min(100,(i+step)/blob.size*100));
  }
  return (await api('POST','/api/upload',{...session,action:'finish',parts})).file as string;
 }catch(e){await api('POST','/api/upload',{...session,action:'abort'}).catch(()=>{});throw e}
}
async function raster(source:CanvasImageSource,w:number,h:number,thumb=false){
 const canvas=document.createElement('canvas'),scale=thumb?Math.min(1,640/Math.max(w,h)):1;
 canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
 canvas.getContext('2d')!.drawImage(source,0,0,canvas.width,canvas.height);
 return new Promise<Blob>((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('Image is too large for this device.')),thumb?'image/jpeg':'image/png',.81));
}
async function waveform(file:Blob){
 const data=await new OfflineAudioContext(2,1,16000).decodeAudioData(await file.arrayBuffer());
 const bands:number[][]=[];let energy=0;
 for(let channel=0;channel<Math.min(2,data.numberOfChannels);channel++){
  const a=data.getChannelData(channel),stride=Math.max(32,Math.ceil(a.length/30000)),band=[];
  for(let i=0;i<a.length;i+=stride){let max=0;
   for(let j=i;j<i+stride&&j<a.length;j++){max=Math.max(max,Math.abs(a[j]));energy+=a[j]*a[j]}
   band.push(Math.min(255,Math.round(max*255)))}
  bands.push(band)
 }
 return {duration:data.duration,rms:Number((10*Math.log10(Math.max(1e-10,energy/data.length/bands.length))).toFixed(1)),bands};
}
export async function prepare(file:File,quality:number,progress:Progress,second?:File){
 progress('Preparing',0);
 const image=file.type.startsWith('image/'),audio=file.type.startsWith('audio/');
 const v:Version={name:file.name,kind:image?'image':audio?'audio':'video',size:file.size,n:1,status:'needs-review',file:'',created:''};
 if(image){
  const img=await createImageBitmap(file);v.w=img.width;v.h=img.height;
  const py={tile:Math.max(v.w,v.h),levels:0,areas:[]};
  if(second){
   const ref=await createImageBitmap(second);
   if(img.width!==ref.width||img.height!==ref.height)throw Error('Pair images with the same dimensions.');
   const other=await raster(ref,v.w,v.h);ref.close();
   v.pair={...py,reference:await send(other,'png',progress),name:second.name,left:'Render',right:'Reference'};
   v.size=other.size
  }else{v.image=py;v.size=0}
  const png=file.type==='image/png'?file:await raster(img,v.w,v.h);
  v.poster=await send(await raster(img,v.w,v.h,true),'jpg',()=>{});img.close();
  v.file=await send(png,'png',progress);v.size+=png.size;
 }else if(audio){
  const ext=file.name.split('.').pop()!.toLowerCase();
  if(!['mp3','wav','m4a','aac','flac','ogg','webm'].includes(ext))throw Error('Choose MP3, WAV, M4A, AAC, FLAC, OGG or WebM audio.');
  const peaks=await waveform(file);v.dur=peaks.duration;v.channels=peaks.bands.length;
  v.peaks=await send(new Blob([JSON.stringify(peaks)]),'json',()=>{});
  v.file=await send(file,ext,progress)
 }else{
  const {optimize}=await import('./optimize.js');
  const {blob:video,codec}=await optimize(file,quality,n=>progress('Optimizing',100*n));
  const el=document.createElement('video');el.muted=true;el.playsInline=true;el.preload='auto';
  const url=URL.createObjectURL(video);
  try{
   await new Promise<void>((resolve,reject)=>{
    el.onloadeddata=()=>resolve();el.onerror=()=>reject(Error('Video playback unsupported on this device.'));el.src=url
   });
   v.w=el.videoWidth;v.h=el.videoHeight;v.dur=el.duration;v.codec=codec;v.size=video.size;
   v.poster=await send(await raster(el,v.w,v.h,true),'jpg',()=>{});
  }finally{URL.revokeObjectURL(url)}
  v.file=await send(video,'webm',progress)
 }
 return v
}
