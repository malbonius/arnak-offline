// Twisted Paths shared supply. Indices follow the paired scans in twisted-art.
export const tpSites={
 'tp-site1-0':'compass wine','tp-site1-1':'coin tablet coconut',
 'tp-site2-0':'jewel wine','tp-site2-1':'arrowhead arrowhead coconut'
}
export const tpGuardians=[
 ['car compass arrowhead','car car'],['ship compass arrowhead','ship ship'],
 ['discard jewel','draw'],['boot boot tablet','coin']
].map(([cost,boon])=>({cost,boon}))

export const tpAssistants=[
 ['upgrade','tablet tablet'],
 ['compass','bottom'],
 ['coinShip','compassesShips'],
 ['compassBoot','bootJewel'],
 ['coinBoot','compass plane'],
 ['coinCar','compassesCars'],
 ['tablet','arrowhead'],
 ['fear arrowhead','tablet exile']
]
export const tpChoice={
 coinShip:['coin','ship'],compassesShips:['compass compass','ship ship'],
 compassBoot:['compass','boot'],coinBoot:['coin','boot'],
 coinCar:['coin','car'],compassesCars:['compass compass','car car']
}
export const tpLabels={
 'tablet tablet':'2 tablets','compass plane':'1 compass and 1 plane',
 'fear arrowhead':'1 Fear and 1 arrowhead','tablet exile':'1 tablet and exile a card',
 coinShip:'1 coin or 1 ship',compassesShips:'2 compasses or 2 ships',
 compassBoot:'1 compass or 1 boot',bootJewel:'Pay 1 boot for a jewel',
 coinBoot:'1 coin or 1 boot',coinCar:'1 coin or 1 car',compassesCars:'2 compasses or 2 cars'
}
export const tpBonusEffects=['coinOrCompass','restoreBoon','coconut']
export const tpBonusBag=tpBonusEffects.flatMap((_,i)=>Array(2).fill('tp-bonus-'+i))
export const tpIdolEffects=['restoreBoon','fear arrowhead','coinOrCompass']
