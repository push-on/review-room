import {api} from './util.js';
import {phrases} from './cloud-phrases.js';
import {Input,ALL_FORMATS,UrlSource,Conversion,Output,BufferTarget,Mp4OutputFormat} from 'mediabunny';
export async function transcribe(endpoint:string,v:number,src:string,opt:{key:string;model:string;language:string;speakers:boolean;duration:number}){
 const input=new Input({source:new UrlSource(new URL(src,location.origin)),formats:ALL_FORMATS});
 const target=new BufferTarget();
 try{
 const job=await Conversion.init({input,output:new Output({target,format:new Mp4OutputFormat()}),tracks:'primary',video:{discard:true},audio:{codec:'aac'},tags:{}});
 if(!job.isValid)throw Error('Could not extract audio in this browser.');
 await job.execute();
 }finally{input.dispose()}
 const body=new FormData();
 body.set('model_id',opt.model);body.set('timestamps_granularity','word');body.set('diarize',String(opt.speakers));body.set('tag_audio_events','false');
 if(opt.language.trim())body.set('language_code',opt.language.trim());
 body.set('file',new Blob([target.buffer!],{type:'audio/mp4'}),'audio.m4a');
 const response=await fetch('https://api.elevenlabs.io/v1/speech-to-text',{method:'POST',headers:{'xi-api-key':opt.key},redirect:'error',body});
 if(!response.ok)throw Error('Scribe was unable to transcribe this audio. Check your key and credits.');
 const lines=phrases(await response.json(),opt.duration,opt.speakers);
 return api('POST',endpoint,{v,transcript:{lines,language:opt.language,model:opt.model,provider:'elevenlabs'}})
}
