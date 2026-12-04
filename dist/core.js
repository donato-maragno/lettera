export const TOPICS = [
 {id:'nature',name:'Nature & landscape',terms:'nature natural tree plant flower forest garden mountain river ocean sea water earth animal bird wildlife landscape natura naturale albero pianta fiore bosco foresta giardino montagna fiume mare acqua terra animale uccello paesaggio botanica zoologia'},
 {id:'art',name:'Art & design',terms:'art artistic painting painter design architecture sculpture color colour creative drawing music artist arte artistico pittura pittore disegno architettura scultura colore creativo musica artista estetica'},
 {id:'science',name:'Science & technology',terms:'science scientific technology machine computer energy physics chemical mathematics space astronomy scienza scientifico tecnologia macchina informatica energia fisica chimica matematica spazio astronomia'},
 {id:'emotion',name:'Feelings & connection',terms:'love affection emotion feeling friendship joy happiness sorrow heart beloved amore affetto emozione sentimento amicizia gioia felicità tristezza cuore persona relazione'},
 {id:'travel',name:'Travel & places',terms:'travel journey place city country road voyage island adventure geography viaggio luogo città paese strada isola avventura geografia percorso porto'},
 {id:'food',name:'Food & culture',terms:'food cooking cuisine wine bread fruit tradition culture language history cibo cucina vino pane frutto alimento tradizione cultura lingua storia gastronomia'},
 {id:'ideas',name:'Ideas & philosophy',terms:'idea thought philosophy meaning mind knowledge existence time wisdom idea pensiero filosofia significato mente conoscenza esistenza tempo saggezza concetto'},
 {id:'sound',name:'Sound & poetry',terms:'sound poetry poem rhythm music song voice harmony verse suono poesia poema ritmo musica canto voce armonia verso letteratura'}
];
export const normalize = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
export function counts(s){const out={};for(const c of s)out[c]=(out[c]||0)+1;return out;}
export function matchesWord(word, letters, repeat, extra){
 const wanted=counts(normalize(letters).replace(/[^\p{L}]/gu,''));
 if(!Object.keys(wanted).length)return false;
 const actual=counts(normalize(word));
 for(const [c,n] of Object.entries(wanted))if((actual[c]||0)<n||(!repeat&&actual[c]!==n))return false;
 return extra||Object.keys(actual).every(c=>wanted[c]);
}
const topicMatchers=TOPICS.map(t=>({...t,regex:new RegExp('(?:^|[^\\p{L}])('+normalize(t.terms).split(' ').join('|')+')(?![\\p{L}])','gu')}));
export function scoreDefinition(word,description,topics){
 const text=normalize(description);let score=0,tag='Dictionary match';
 for(const t of topicMatchers){if(!topics.includes(t.id))continue;const hits=new Set([...text.matchAll(t.regex)].map(m=>m[1]));const points=hits.size*10;if(points>score){score=points;tag=t.name;}else if(points)score+=points*.1;}
 // Prefer lexical definitions to conjugations and cross-reference-only entries.
 let quality=0;if(/^(?:[1-9].?\s*)?(?:of|see|same as|plural|past tense|forma|prima persona|seconda persona|terza persona|participio|plurale|femminile|maschile)/i.test(description))quality-=18;
 if(word.length>13)quality-=4;
 return {score:score+quality,tag};
}
