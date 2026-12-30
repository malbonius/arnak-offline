// Centres on the 700 × 985 reference scan. Regions scale to the view width.
export const views=['Board','Market','Island','Research','Supply','Hand']
export const regions={
 Board:[0,0,700,985], Island:[0,306,465,679], Research:[465,306,235,679], Supply:[0,0,660,254]
}
export const market=[51,170,290,409,529,648]
export const sites=[[64,774],[180,740],[295,767],[407,772],[60,612],[176,598],[287,624],[412,627],[63,441],[178,431],[295,415],[409,444]]
export const camps=[[53,913,71,966],[145,895,162,948],[236,883,254,936],[328,893,345,949],[419,914,435,967]]
export const temple=[[569,330],[539,363],[600,363],[507,407],[568,407],[628,407]]
export const research=[[500,866],[576,866],[565,792],[504,720],[567,720],[633,720],[536,651],[508,586],[584,586],[506,518],[626,518]]
export const resources={tablet:[74,56],arrowhead:[220,56],jewel:[366,56],coin:[74,180],compass:[220,180]}
// Row, then column. Each rectangle is [centre X, centre Y, width, height].
// The printed bonus squares are offset inside several of these spaces.
export const researchAreas=[
 [],
 [[523,937,102,52],[620,937,72,52]],
 [[505,866,69,50],[602,866,106,50]],
 [[547,792,139,47]],
 [[502,720,54,49],[567,720,54,49],[632,720,51,49]],
 [[565,651,178,48]],
 [[511,586,69,49],[607,586,96,49]],
 [[526,519,103,49],[624,519,59,49]],
 [[561,458,169,32]]
]
export const footprints=[[495,458],[531,458],[567,458],[603,458]]
