window.HULE_TOUR={
 source:'《胡乐老街改造方案(10)》',
 modes:{
  afternoon:{name:'午后非遗半日游',start:14*60,end:17*60+20,stops:[
   {id:'gate',start:840,end:860,title:'入街签到与导览',action:'checkin',description:'在入口领取游览手册，沿导视认识老街；居民侧巷保持通行。'},
   {id:'workshop',start:860,end:920,title:'三灯工坊 · 制作鱼灯',action:'craft',description:'选纸色、蒙灯身、装鱼尾、点亮作品。原方案手作环节60分钟。'},
   {id:'sketch_courtyard',start:920,end:960,title:'写生院落 · 留住一角',action:'sketch',description:'观察粉墙、黛瓦与院落，选好构图后完成一张写生。'},
   {id:'plaza',start:960,end:990,title:'民俗广场 · 三灯同行',action:'lantern',description:'在广场认识三灯，参与小型灯队；河灯在可回收水槽中互动。'},
   {id:'banquet',start:990,end:1040,title:'百家长桌宴 · 围桌入席',action:'meal',description:'在居民经营的宴席入座，选择餐食并上菜；服务走道留空。'}
  ]},
  evening:{name:'傍晚三灯慢游',start:1080,end:1220,stops:[
   {id:'gate',start:1080,end:1090,title:'入街集合',action:'checkin',description:'傍晚场建议排班，集合后走游客主路，保持居民通道安静。'},
   {id:'market',start:1090,end:1110,title:'乡野小集 · 认识本地物产',action:'market',description:'在摊位中挑选茶叶或竹编，交易为本地互动模拟，不产生真实付款。'},
   {id:'plaza',start:1110,end:1130,title:'广场三灯 · 灯队集合',action:'lantern',description:'灯队在广场中集结，灯光低亮度，四周保留通行空间。'},
   {id:'bridge',start:1130,end:1150,title:'石桥听溪 · 临水观灯',action:'photo',description:'在桥头观景停靠点拍照，避免占用桥上通行。'},
   {id:'banquet',start:1150,end:1200,title:'长桌晚宴',action:'meal',description:'入席、选餐与上菜，结束后到文创小集收尾。'},
   {id:'market',start:1200,end:1220,title:'文创与离街',action:'farewell',description:'整理作品和行囊，沿入口方向离街。建议20:20结束，早于方案20:30上限。'}
  ]}
 },
 formatTime:m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(Math.floor(m%60)).padStart(2,'0')}`
};
