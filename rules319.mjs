// Cells are numbered from the top left. The two optional givens share a valid completion.
export const givens=[19,45];
export function clash(a,b){
 const dx=Math.abs(a%8-b%8),dy=Math.abs((a>>3)-(b>>3));
 return !dx||!dy||dx===dy
}
export function crowned(cells){
 return cells.length===8&&cells.every((a,i)=>Number.isInteger(a)&&a>=0&&a<64&&!cells.slice(i+1).some(b=>clash(a,b)))
}
export const payroll=[
 ['Carlo Sala','05:00','12:00','2,10'],['Elio Costa','05:30','13:30','2,40'],['Dario Villa','06:00','15:00','2,70'],['Neri Fabbri','06:15','12:15','1,80'],['Berto Ronchi','07:00','15:00','2,40'],
 ['Ettore Neri','08:00','14:00','1,80'],['Silvio Mora','08:30','17:30','2,70'],['Aldo Sarti','09:00','16:00','2,10'],['Piero Valli','09:30','17:30','2,40'],['Elia Riva','10:00','18:00','2,40'],
 ['Dante Serra','11:00','17:00','1,80'],['Giulio Fonti','12:00','19:00','2,10'],['Luigi Olmi','12:30','21:30','2,70'],['Rocco Valle','13:00','21:00','2,40'],['Mario Sala','14:00','20:00','1,80']
];
export const deaths=[['Mario Sala','21:10'],['Elio Costa','17:20'],['Neri Fabbri','19:40'],['Giulio Fonti','22:50'],['Berto Ronchi','20:25'],['Aldo Sarti','07:40'],['Piero Valli','23:45'],['Ettore Neri','15:35'],['Dante Serra','18:10'],['Rocco Valle','23:25']];
export function falseShift(i,j){
 const [name,start]=payroll[i], [dead,at]=deaths[j];return name===dead&&start>at
}
export const votives=[1,4,0,5,2,3],signs=[3,1,4,0,2];
export const aligned=a=>a.every((e,k)=>e===[1,3,2][k]);
export const engage=(a,i)=>a.map((e,k)=>(e+(k===i?1:k===(i+1)%3?3:0))%4);
export const stopped=a=>a.every(e=>!e);
// The capoturno speaks first. Only the displayed page unlocks Arthur.
export const canTakeBadge=d=>!!(d.register&&(d.clues&4)&&!d.found&&!d.spent);
export const archiveReady=d=>!!(d.spent&&d.key&&d.free&&d.clues===15&&d.register);
export function obstruction(d){
 if(!d.found&&!(d.clues&4))return 'Devo parlare con il capoturno nella sala turni, oltre la porta dell’Archivio.';
 if(!d.found&&!d.register)return 'Devo aprire il registro del capoturno nella sala turni.';
 if(!d.found)return 'Devo trovare Arthur nella galleria a ovest e recuperare la sua piastrina.';
 if(!d.spent||!d.key)return 'La piastrina deve entrare nella dinamo. Devo fermare il contatore sul 17.';
 if(!d.free)return 'Sento un’anima che soffre… Non posso lasciarla qui. Devo tornare all’infermeria, oltre la porta dell’Archivio.';
 if(!(d.clues&1))return 'Mi manca la testimonianza del fotografo, a ovest dell’Archivio.';
 if(!(d.clues&4))return 'Devo ascoltare il capoturno nella sala turni.';
 if(!d.register)return 'Devo leggere la riga 17 del registro nella sala turni.';
 if(!d.plate)return 'Devo aprire il doppio fondo al bivio dell’Archivio.';
 return ''
}


export const X=103,TOP=9.9;
export function stairHeight(x,z,h){
 if(h>8.85&&x>-.32)return TOP;
 if(z>=1.94)return h<3.3?0:6.6;
 if(z<=-1.94)return h<6.6?3.3:TOP;
 if(x>0)return 3.3+(z+1.94)*3.3/3.88;
 return (h>4.95?6.6:0)+(1.94-z)*3.3/3.88
}
export function stairBlock(x,z,h){
 if(Math.abs(x)>2.25||Math.abs(z)>3.27)return true;
 if(h>8.88&&x>-.32&&z>1.92)return true;
 if(Math.abs(z)<2.06){
  if(h>9.02&&x>-.32)return false;
  if(Math.abs(x)<.68)return true;
  if(x>.68&&h<1.6)return true
 }
 if(z>1.93&&x>-.6&&h<1.5)return true;
 if(h>8.7&&z>-.66&&z<2.11&&x>-.75&&x<-.29)return true;
 return Math.abs(stairHeight(x,z,h)-h)>1.24
}
