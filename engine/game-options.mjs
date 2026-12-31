// Artwork is local to the device. Only explicit rules belong in a saved game.
// Version 1.1 supports base play and keeps unimplemented modules unavailable.
export function standardOptions(island,seats){
  return {pool:'base',island,track:island,staff:'standard',leaders:Array(seats).fill(null)}
}
export function validOptions(settings,island,seats){
  return !!settings&&settings.pool==='base'&&settings.island===island&&settings.track===island&&
    settings.staff==='standard'&&Array.isArray(settings.leaders)&&settings.leaders.length===seats&&
    settings.leaders.every(role=>role===null)
}
