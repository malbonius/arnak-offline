import {validSolo} from './solo.mjs'
import {missingLineup,simple} from './simple-leaders.mjs'
// Artwork is local to the device. Only explicit rules belong in a saved game.
import {availableRoles} from './leaders.mjs'
export function standardOptions(island,seats){
  return {pool:'base',island,track:island,staff:'standard',leaders:Array(seats).fill(null)}
}
import {validParts} from './modules.mjs'
export function validOptions(settings,island,seats){
 const rev=settings?.replacements
 if(rev!==undefined&&(!rev||!['key','miner','plane'].every(k=>typeof rev[k]==='boolean')))return false
 if(settings?.solo!==undefined){
   if(!validSolo(settings,seats)||!Array.isArray(settings.leaders)||settings.leaders.length!==2||
      settings.leaders[0]!==null||settings.leaders[1]!==null&&!simple(settings.leaders[1])&&!availableRoles(true).includes(settings.leaders[1]))return false
   const {solo,...rest}=settings
   return validOptions({...rest,leaders:[null,null]},island,seats)
 }
 if(settings?.parts!==undefined){
   const {track,staff,leaders,encounters}=settings
   return validParts(settings,seats)&&settings.island===island&&
     (track===island||['bird','snake'].includes(island)&&['monkey','lizard','tree','waterfall'].includes(track))&&
     ['standard','red'].includes(staff)&&(encounters===undefined||typeof encounters==='boolean')&&
     Array.isArray(leaders)&&leaders.length===seats&&(leaders.every(r=>r===null)||
       new Set(leaders).size===seats&&leaders.every(r=>simple(r)||availableRoles(true).includes(r)))
 }
  if(['spider','owl'].includes(island)&&(!settings?.tp||settings.track!==island))return false
  return !!settings&&(settings.tp===undefined||typeof settings.tp==='boolean')&&(settings.encounters===undefined||typeof settings.encounters==='boolean')&&(settings.me===undefined||typeof settings.me==='boolean')&&['base','el'].includes(settings.pool)&&settings.island===island&&(settings.track===island||settings.me&&['waterfall','tree'].includes(settings.track)||settings.pool==='el'&&['monkey','lizard'].includes(settings.track))&&
    ['standard','red'].includes(settings.staff)&&Array.isArray(settings.leaders)&&settings.leaders.length===seats&&
    (settings.leaders.every(role=>role===null)||
      new Set(settings.leaders).size===seats&&(settings.pool==='el'?settings.leaders.every(role=>availableRoles(settings.me).includes(role)):!!settings.me&&missingLineup(settings.leaders)))
}
