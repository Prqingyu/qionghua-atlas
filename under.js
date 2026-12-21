(()=>{
const rooms=[
['龙渊','0, −299','130 × 86','潭底 −49　水面 −36　洞顶 +29','从观潭台向北望，悬珠高出潭面 15 格。沿两侧折梯下行，岸台比水面高 4 格。','去生命之泉须沿东侧石廊向北。到 X 51、Z −299 处继续下阶。'],
['藏锋殿','−49, −185','51 × 55','地坪 −8　顶 +18','从天枢阁井底向西，沿中道穿过两侧兵器架，抬头可见木阁。','出西门再下 17 格，便到镇魂窟。'],
['藏符室','49, −185','51 × 55','地坪 −8　顶 +18','从天枢阁井底向东进入藏符室。隔着中央竖井，西侧同样大小的石室是藏锋殿。','从东门下阶，通往陈列山河沙盘的石库。'],
['镇魂窟','−134, −185','59 × 49','地坪 −25　顶 −1','从藏锋殿西门下阶，两列石碑沿南北两壁展开，中央留出直抵西壁的祭道。','每列七碑，碑脚嵌灯。西壁中央的光纹正对入口。'],
['生命之泉','0, −386','74 × 58','岸台 −32','从龙渊东岸向北下阶，到 Z −330 向西折，走到 X 21 再折向北。','两道转角挡住了视线。到 Z −370 附近，才看见暖泉与神树。'],
['山河库','134, −185','59 × 49','地坪 −25　顶 −1','出藏符室东门，沿阶下降 17 格，进入与镇魂窟东西对称的山河库。','中央陈列山河沙盘，木阁环绕四周。']
];
const q=s=>document.querySelector(s);
function pick(i){
const [title,pos,size,level,layout,style]=rooms[i];
rooms.forEach((_,j)=>{
q('#u'+j).classList.toggle('active',i===j);
const b=q('#uTabs [data-room="'+j+'"]');b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)
});
const img=['dragon','arsenal','seal','memorial','spring','archive'][i]+'34.webp';
q('#roomInfo').innerHTML='<h3>'+title+'</h3><div>中心 X, Z　'+pos+'<br>平面约 '+size+' 格<br>Y　'+level+'</div><p>'+layout+'</p><p>'+style+'</p><a href="'+img+'"><img style="display:block;width:100%;border-radius:5px" src="'+img+'" alt="'+title+'方块渲染"></a>';
}
rooms.forEach((_,i)=>{q('#u'+i).onclick=q('#uTabs [data-room="'+i+'"]').onclick=()=>pick(i)});
pick(0);
for(const [a,b] of [['terrainSwitch','uEarth'],['roomsSwitch','uWorks']])q('#'+a).onchange=e=>q('#'+b).style.display=e.target.checked?'':'none';
const data=window.section34;
const line=values=>values.map((y,i)=>(i?'L':'M')+(i-435)+' '+(-y-1)).join('');
const colors=['#936b44','#768679','#31869c','#ffd064'];
q('#uSlice').innerHTML=`
<rect x="-445" y="-116" width="305" height="192" fill="#e6ece5"/>
<g shape-rendering="crispEdges">${data.paths.map((d,i)=>`<path fill="${colors[i]}" d="${d}"/>`).join('')}</g>
<path fill="none" stroke="#995c35" stroke-dasharray="2 1" stroke-width=".8" d="${line(data.old)}"/>
<path fill="none" stroke="#244848" stroke-width=".8" d="${line(data.ridge)}"/>
<g fill="#193b3d">
<path stroke="#995c35" stroke-width=".8" stroke-dasharray="2 1" d="M-368 -104h14"/>
<text x="-351" y="-102">33 版山线</text>
<path stroke="#244848" stroke-width=".8" d="M-309 -104h14"/>
<text x="-292" y="-102">34 版山线</text>
<text x="-183" y="-107" text-anchor="middle">天枢阁</text>
<text x="-386" y="-55" text-anchor="middle">生命之泉</text>
<text x="-292" y="-52">山脊 +36</text>
<path d="M-299 -37L-292 -49" stroke="#193b3d" stroke-width=".6"/>
<text x="-299" y="-5" text-anchor="middle">龙渊</text>
<text x="-238" y="4" text-anchor="middle">北廊</text>
<text x="-435" y="71">北　Z −435</text>
<text x="-299" y="71" text-anchor="middle">潭面 −36　潭底 −49</text>
<text x="-151" y="71" text-anchor="end">Z −150　南</text>
</g>`;
})();
