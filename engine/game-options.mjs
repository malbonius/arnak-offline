// Artwork is local to the device. Only explicit rules belong in a saved game.
// Leader assignments and alternate research overlays are reserved for later versions.
export function standardOptions(island,seats){
  return {pool:'base',island,track:island,staff:'standard',leaders:Array(seats).fill(null)}
}
export function validOptions(settings,island,seats){
  return !!settings&&['base','el'].includes(settings.pool)&&settings.island===island&&settings.track===island&&
    ['standard','red'].includes(settings.staff)&&Array.isArray(settings.leaders)&&settings.leaders.length===seats&&
    settings.leaders.every(role=>role===null)
}
