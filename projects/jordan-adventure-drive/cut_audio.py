import numpy as np, wave, glob, subprocess, os
src=glob.glob('/workspace/scratch/8f20a508e7d5/drive-audio-source/*.wav')[0]
w=wave.open(src);rate=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float64)/32768
for name,start,end,loop,target in [('idle',.25,3.7,True,.13),('rev',4.8,8.25,True,.16),('gravel',9.4,12.95,True,.095),('brake',13.95,15.75,False,.11),('impact',15.95,17.32,False,.22),('landing',17.93,19.2,False,.22),('ignition',19.93,21.45,False,.22)]:
 x=a[round(start*rate):round(end*rate)].copy()
 if loop:
  n=int(rate*.22);f=np.linspace(0,1,n)[:,None];mix=x[-n:]*(1-f)+x[:n]*f;x=np.concatenate((x[n:-n],mix),axis=0)
 else:
  n=min(round(rate*.02),len(x)//3);x[:n]*=np.linspace(0,1,n)[:,None];n=min(round(rate*.12),len(x)//3);x[-n:]*=np.linspace(1,0,n)[:,None]
 rms=np.sqrt(np.mean(x*x));peak=np.max(np.abs(x));x*=min(target/max(rms,1e-8),.88/max(peak,1e-8))
 tmp='/tmp/jad-'+name+'.wav'
 with wave.open(tmp,'wb') as y:y.setnchannels(2);y.setsampwidth(2);y.setframerate(rate);y.writeframes((np.clip(x,-.99,.99)*32767).astype(np.int16).tobytes())
 subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp,'-ar','32000','-ac','1','-codec:a','libmp3lame','-b:a','64k',name+'.mp3'],check=True)
