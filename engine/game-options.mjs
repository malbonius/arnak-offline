import {missingLineup} from './simple-leaders.mjs'
// Artwork is local to the device. Only explicit rules belong in a saved game.
import {availableRoles} from './leaders.mjs'
export function standardOptions(island,seats){
  return {pool:'base',island,track:island,staff:'standard',leaders:Array(seats).fill(null)}
}
export function validOptions(settings,island,seats){
  if(['spider','owl'].includes(island)&&(!settings?.tp||settings.track!==island))return false
  return !!settings&&(settings.tp===undefined||typeof settings.tp==='boolean')&&(settings.encounters===undefined||typeof settings.encounters==='boolean')&&(settings.me===undefined||typeof settings.me==='boolean')&&['base','el'].includes(settings.pool)&&settings.island===island&&(settings.track===island||settings.me&&['waterfall','tree'].includes(settings.track)||settings.pool==='el'&&['monkey','lizard'].includes(settings.track))&&
    ['standard','red'].includes(settings.staff)&&Array.isArray(settings.leaders)&&settings.leaders.length===seats&&
    (settings.leaders.every(role=>role===null)||
      new Set(settings.leaders).size===seats&&(settings.pool==='el'?settings.leaders.every(role=>availableRoles(settings.me).includes(role)):!!settings.me&&missingLineup(settings.leaders)))
}
