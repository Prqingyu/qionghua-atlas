(()=>{
const rooms=[
['龙渊','0, −299','98 × 60','潭底 −10　石台 +1　拱顶 +58',23,'从南廊进入，先在低顶石台看见水面，再向北打开整座穹窟。错断岩脊沿潭壁盘旋上升，东岸石廊通向生息泉。','龙族休憩与复原。海晶灯集中于水下和岸线，岩檐间留暗。'],
['藏锋殿','−34, −185','25 × 31','地坪 +7　顶 +24',6,'天枢阁西侧的兵器库。长轴两侧用厚石墩分出兵器龛，中央空出整条验兵道，北端设一座独立剑台。','顶上覆岩较薄，梁下收拱。用深板岩、铁栅和少量暗铜，沿龛底嵌灯。'],
['藏符室','34, −185','19 × 25','地坪 +7　顶 +18',12,'东侧小室存放兵符、印信与封存的军令。沿墙排开石龛，内侧设一张核验石案。','太仪殿保留议事与指挥功能。密室只供核验、保管，沿墙用嵌入式石柜。'],
['镇魂窟','−134, −185','45 × 33','地坪 −19　顶 −1',10,'从兵器库西门降下 26 格，抵达战后祭奠的石窟。两侧刻名，尽端留一面素岩，视线从阶道一直落到岩壁。','削去四角，深灰石地面压一道浅色边线。仅在碑座脚下布灯，保留拱顶的暗部。'],
['生息泉','67, −304','25 × 25','池底 −8　岸台 +1　顶 +8',10,'从龙渊东岸沿平廊进入泉室。高处留干台，池沿内收，南岸设下水阶。泉池与龙渊各自蓄水。','以生命之神为灵感，白色方解石沿水线露出，石隙只点少量苔藓。地面园林可延续同样的泉岸。']
];
const q=s=>document.querySelector(s);
function pick(i){
const [title,pos,size,level,cover,layout,style]=rooms[i];
rooms.forEach((_,j)=>{
q('#u'+j).classList.toggle('active',i===j);
const b=q('#uTabs [data-room="'+j+'"]');b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)
});
const img=i===0?'dragon31.webp':['dragon','arsenal','seal','memorial','spring'][i]+'30.webp';
q('#roomInfo').innerHTML='<h3>'+title+'</h3><div>中心 X, Z　'+pos+'<br>平面约 '+size+' 格　·　最薄覆岩 '+cover+' 格<br>Y　'+level+'</div><p>'+layout+'</p><p>'+style+'</p><a href="'+img+'"><img style="display:block;width:100%;border-radius:5px" src="'+img+'" alt="'+title+'方块渲染"></a>';
}
rooms.forEach((_,i)=>{q('#u'+i).onclick=q('#uTabs [data-room="'+i+'"]').onclick=()=>pick(i)});
pick(0);
for(const [a,b] of [['terrainSwitch','uEarth'],['roomsSwitch','uWorks']])q('#'+a).onchange=e=>q('#'+b).style.display=e.target.checked?'':'none';
const data=window.section29;
const line=(key,a=-370,b=-150)=>data[key].slice(a+370,b+371).map((y,i)=>(i?'L':'M')+(a+i)+' '+(-y)).join('');
const base='V53H-370Z';
q('#uSlice').innerHTML='<rect x="-380" y="-103" width="240" height="171" fill="#e6ece5"/>'+
'<path fill="#d7b579" d="'+line('new')+base+'"/><path fill="#7e9081" d="'+line('old')+base+'"/>'+
'<path fill="none" stroke="#775129" stroke-width=".7" d="'+line('new')+'"/>'+
'<path fill="#19393f" d="'+line('roof',-329,-269)+'V10H-329Z"/>'+
'<path d="M-269 -6L-185 -12V-7L-269 -1Z" fill="#19393f"/>'+
'<path d="M-329 -1H-321V10H-329ZM-277 -1H-269V10H-277Z" fill="#879589"/>'+
'<path d="M-321 3H-277V10H-321Z" fill="#4f9fab" stroke="#bde6de" stroke-width=".5"/>'+
'<path fill="none" stroke="#f9f3d5" stroke-dasharray="2 1" stroke-width=".8" d="'+line('old')+'"/>'+
'<path stroke="#255466" stroke-width=".7" d="M-370 53H-150"/>'+
'<path fill="none" stroke="#674725" stroke-width=".55" d="M-299 -84V-90H-266 M-296 -58H-252L-242 -68H-227 M-185 -30V-54"/>'+
'<g fill="#193b3d"><text x="-264" y="-88">新山线  +84</text><text x="-225" y="-66">龙渊拱顶  +58</text><text x="-185" y="-57" text-anchor="middle">天枢阁</text><text x="-368" y="-52">虚线 · 原山线</text><text x="-368" y="62">主湖水位参照　Y −53</text></g>'+
'<g fill="#fff9e6"><text x="-299" y="-22" text-anchor="middle">龙渊</text><text x="-299" y="21" text-anchor="middle">潭面 −3　潭底 −10</text><text x="-248" y="5">北廊缓降</text><text x="-203" y="5">分流台 +7</text><text x="-369" y="46">北　Z −370</text><text x="-151" y="46" text-anchor="end">南　Z −150</text></g>';
})();
