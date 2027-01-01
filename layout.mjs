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
export const snakeAreas=[
 [],
 [[514,941,86,46],[611,941,86,46]],
 [[499,875,56,47],[565,875,58,47],[628,875,52,47]],
 [[516,805,88,45],[609,805,88,45]],
 [[564,731,178,55]],
 [[523,656,96,44],[617,656,72,44]],
 [[501,590,55,47],[599,590,102,47]],
 [[563,519,179,46]],
 [[561,458,169,32]]
]
export const snakeBonuses=[
 [498,875],[566,875],[627,875],[498,805],[628,805],
 [498,656],[629,656],[498,590],[601,590],[498,519],[566,519],[627,519]
]

// Monkey Temple, measured on the supplied 660 × 1879 reference.
const monkeyPoint=([x,y])=>[465+x*235/660,306+y*679/1879]
export const monkeyTiles=[[293,67],[212,181],[380,181],[127,282],[293,282],[459,282]].map(monkeyPoint)
export const monkeyFeet=[128,226,326,427].map(x=>monkeyPoint([x,427]))
export const monkeySecrets={3:monkeyPoint([304,1456]),5:monkeyPoint([272,881]),8:monkeyPoint([588,425])}
export const monkeyAreas=[
 [],
 [[94,1780,136,92],[248,1780,132,92],[440,1780,204,92]],
 [[128,1626,198,104],[318,1626,142,104],[477,1626,132,104]],
 [[288,1455,490,124]],
 [[162,1170,246,344],[473,1269,150,146],[473,1068,150,140]],
 [[289,878,484,114]],
 [[128,729,201,97],[397,729,288,97]],
 [[183,575,302,101],[451,575,173,101]],
 [[278,429,394,93]]
].map(row=>row.map(([x,y,w,h])=>[...monkeyPoint([x,y]),w*235/660,h*679/1879]))

// Lizard and Monkey use the same size overlay. The guardian has its own hit area.
export const lizardGuard=monkeyPoint([370,1172])
export const lizardIdols=monkeyPoint([508,746])
export const lizardBonuses=[
 [107,1598],[460,1598],[107,1435],null,[460,1435],[118,1117],
 [113,909],[230,909],[346,909],[463,909],
 [101,583],[208,583],[374,583],[481,583]
].map(p=>p&&monkeyPoint(p))
export const lizardAreas=[
 [],
 [[101,1767,154,118],[285,1767,156,118],[467,1767,152,118]],
 [[144,1596,242,110],[419,1596,230,110]],
 [[103,1435,155,105],[288,1435,154,105],[463,1435,147,105]],
 [[286,1175,498,285]],
 [[284,914,490,132]],
 [[167,746,271,101],[420,746,116,101]],
 [[289,584,491,119]],
 [[281,424,398,90]]
].map(row=>row.map(([x,y,w,h])=>[...monkeyPoint([x,y]),w*235/660,h*679/1879]))

// Waterfall Temple, in the coordinates of the supplied 650 × 1812 preview.
const fallPoint=([x,y])=>[465+x*235/650,306+y*679/1812]
export const falls={
 tiles:[[286,69],[211,181],[372,181],[126,279],[287,279],[449,279]].map(fallPoint),
 feet:[123,223,322,421].map(x=>fallPoint([x,423])),
 secret:fallPoint([569,430]),
 bonuses:[...[1415,872].flatMap(y=>[134,232,330,430].map(x=>fallPoint([x,y]))),fallPoint([207,566]),fallPoint([439,566])],
 covers:{3:[194,355].map(x=>fallPoint([x,1510])),6:[202,363].map(x=>fallPoint([x,781]))},
 shortcut:fallPoint([55,602]),
 hidden:fallPoint([161,1143]),
 areas:[
   [],
   [[128,1716,124,64],[365,1716,242,64]],
   [[300,1577,392,55]],
   [[282,1414,393,92]],
   [[161,1150,223,247],[448,1248,143,78],[446,1058,151,87]],
   [[282,871,393,92]],
   [[263,713,463,56]],
   [[206,568,99,97],[438,568,99,97]],
   [[278,429,403,84]]
 ].map(row=>row.map(([x,y,w,h])=>[...fallPoint([x,y]),w*235/650,h*679/1812]))
}
