/**
 * Normalize a Canadian/U.S. local number to ###-###-#### for account contacts.
 * This product currently supports only NANP numbers; international support
 * can be added when the signup UI supports country selection.
 */
export function normalizeNorthAmericanPhone(input){
 if(typeof input!=='string'||input.length>40||!/^[\d\s()+.\-]+$/.test(input))return null;
 let digits=input.replace(/\D/g,'');
 if(digits.length===11&&digits.startsWith('1'))digits=digits.slice(1);
 if(digits.length!==10)return null;
 return digits.slice(0,3)+'-'+digits.slice(3,6)+'-'+digits.slice(6);
}
