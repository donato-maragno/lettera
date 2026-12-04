export const DICTIONARIES = [
 {code:'en',name:'English',nativeName:'English',definitionLanguage:'en'},
 {code:'it',name:'Italian',nativeName:'Italiano',definitionLanguage:'it'},
 {code:'es',name:'Spanish',nativeName:'Español',definitionLanguage:'en',kaikki:'Spanish'},
 {code:'de',name:'German',nativeName:'Deutsch',definitionLanguage:'en',kaikki:'German'},
 {code:'fr',name:'French',nativeName:'Français',definitionLanguage:'en',kaikki:'French'},
 {code:'pt',name:'Portuguese',nativeName:'Português',definitionLanguage:'en',kaikki:'Portuguese'},
 {code:'nl',name:'Dutch',nativeName:'Nederlands',definitionLanguage:'en',kaikki:'Dutch'},
 {code:'pl',name:'Polish',nativeName:'Polski',definitionLanguage:'en',kaikki:'Polish'}
];
export const dictionaryFor = code => DICTIONARIES.find(d => d.code === code) ||
 {code,name:code,nativeName:code,definitionLanguage:'en'};
export const definitionLanguageFor = row => dictionaryFor(row.lang).definitionLanguage;
export function sourceFor(row){
 if(row.lang==='it')return {url:'https://it.wiktionary.org/wiki/'+encodeURIComponent(row.word),label:'Wikizionario',credit:'Source: Wikizionario contributors, CC BY-SA 4.0. Formatting adapted.'};
 const url='https://en.wiktionary.org/wiki/'+encodeURIComponent(row.word)+(row.source==='wiktionary'?'#'+encodeURIComponent(dictionaryFor(row.lang).name):'');
 const credit=row.source==='wiktionary'?'Source: English Wiktionary contributors, extracted via Kaikki/Wiktextract. CC BY-SA 4.0. Senses combined and formatting adapted.':row.source==='wordnet'?'Source: WordNet 3.0. Copyright 2006 by Princeton University. The linked Wiktionary entry may differ.':'Source: Webster’s Unabridged Dictionary. Historical definition; linked Wiktionary entry may differ.';
 return {url,label:'Wiktionary',credit};
}
