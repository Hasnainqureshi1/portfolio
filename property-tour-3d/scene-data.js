export const SCENE_SPEC={
  seed:71084780,
  player:{radius:.22,eyeHeight:1.62,speed:1.4,maxDeltaSeconds:.05,maxSubstep:.05,fov:65,near:.05,far:60},
  disclosure:"3D preview · Estimated from photos",
  rooms:[
    {id:"living",name:"Living area",spawn:[1.7,1.62,1.8],lookDirection:[0,0,1]},
    {id:"bedroom",name:"Bedroom",spawn:[6,1.62,4.1],lookDirection:[0,0,1]}
  ],
  floors:[
    {id:"living-main",room:"living",bounds:[0,4.2,0,6.2],ceiling:{type:"slopeZ",atMinZ:2.55,atMaxZ:3.05}},
    {id:"living-alcove",room:"living",bounds:[0,2.4,6.2,7.6],ceiling:{type:"flat",height:2.55}},
    {id:"bedroom",room:"bedroom",bounds:[4.35,7.75,3.2,7.6],ceiling:{type:"flat",height:2.55}},
    {id:"threshold",room:null,bounds:[4.2,4.35,4.6,5.6],ceiling:{type:"flat",height:2.15}}
  ],
  walls:[
    {id:"living-south",start:[0,0],end:[4.2,0],topHeights:[2.55,2.55],thickness:.15,doorPanel:{from:.35,to:1.25}},
    {id:"living-west",start:[0,0],end:[0,6.2],topHeights:[2.55,3.05],thickness:.15},
    {id:"living-east",start:[4.2,0],end:[4.2,6.2],topHeights:[2.55,3.05],thickness:.15,opening:{kind:"door",from:4.6,to:5.6,sill:0,head:2.15,collideAcross:false}},
    {id:"living-north-return",start:[2.4,6.2],end:[4.2,6.2],topHeights:[3.05,3.05],thickness:.15},
    {id:"alcove-west",start:[0,6.2],end:[0,7.6],topHeights:[2.55,2.55],thickness:.15,opening:{kind:"window",from:.25,to:1.05,sill:.75,head:2.25,collideAcross:true}},
    {id:"alcove-north",start:[0,7.6],end:[2.4,7.6],topHeights:[2.55,2.55],thickness:.15,opening:{kind:"window",from:.25,to:2.15,sill:.75,head:2.25,collideAcross:true}},
    {id:"alcove-east",start:[2.4,6.2],end:[2.4,7.6],topHeights:[2.55,2.55],thickness:.15},
    {id:"bedroom-west",start:[4.35,3.2],end:[4.35,7.6],topHeights:[2.55,2.55],thickness:.15,opening:{kind:"door",from:1.4,to:2.4,sill:0,head:2.15,collideAcross:false}},
    {id:"bedroom-south",start:[4.35,3.2],end:[7.75,3.2],topHeights:[2.55,2.55],thickness:.15,doorPanel:{from:2.1,to:2.95}},
    {id:"bedroom-east",start:[7.75,3.2],end:[7.75,7.6],topHeights:[2.55,2.55],thickness:.15},
    {id:"bedroom-north",start:[4.35,7.6],end:[7.75,7.6],topHeights:[2.55,2.55],thickness:.15,opening:{kind:"window",from:.95,to:2.25,sill:.85,head:2.15,collideAcross:true}}
  ],
  fixtures:[
    {id:"fan",position:[6.05,2.3,5.55],radius:.55,blades:5},
    {id:"pendant",position:[3.25,2.25,1.7]},
    {id:"kitchen-context",bounds:[2.25,4,.15,.75],maxHeight:2.2,counterHeight:.92,floorCollider:true}
  ]
};

export const PHOTO_DATA={
  living:[
    ["living-15.jpeg","Toward the window alcove","Dark plank flooring, pale walls, sloping ceiling and bright window alcove."],
    ["living-16.jpeg","Window alcove and entry","Wide living-area view showing the window alcove and entrance."],
    ["living-17.jpeg","Window alcove detail","Large window with horizontal blinds, side window and pale walls."],
    ["living-18.jpeg","Living area from the entry side","Long pale wall, dark floor and window alcove beyond."],
    ["living-19.jpeg","Entry and dining side","Entrance, kitchen half-wall, dark cabinets and dining pendant."],
    ["living-20.jpeg","Reverse view toward kitchen","Broad view across the living floor toward the kitchen context."],
    ["living-21.jpeg","Alcove looking inward","Window at left, living area ahead and framed opening at right."]
  ],
  bedroom:[
    ["bedroom-22.jpeg","Bedroom overview","Five-blade ceiling fan, dark flooring, window blinds and open doorway."],
    ["bedroom-26.jpeg","Bedroom alternate angle","Pale walls, window and broad opening from another angle."],
    ["bedroom-27.jpeg","Bedroom toward inner doors","Bedroom reverse view toward inner passage and closet."]
  ]
};
