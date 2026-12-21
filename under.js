(()=>{
const rooms=[
['龙渊','0, −299','130 × 86','潭底 −49　水面 −36　洞顶 +29','从观潭台向北望，悬珠在潭面上方 15 格。沿两侧折梯下行，岸台比水面高 4 格。','去生息泉可走东侧上层石廊，在 Y −24 沿平廊向东。'],
['藏锋殿','−45, −185','39 × 45','地坪 −8　顶 +15','从天枢阁井底向西，穿过成对的兵器架，北端石台上立着一柄长剑。','西门外的阶道继续下降 17 格，通往镇魂窟。'],
['藏符室','45, −185','37 × 41','地坪 −8　顶 +15','从天枢阁向东进入藏符室。兵符和印信沿两侧石架分列，核验石案设在北壁前。','案后菱形印纹与藏锋殿剑台后的圆环相对。'],
['镇魂窟','−134, −185','59 × 49','地坪 −25　顶 −1','从藏锋殿西门下阶，两列石碑沿南北两壁展开，中央留出直抵西壁的祭道。','每列七碑，碑脚嵌灯。西壁中央的光纹正对入口。'],
['生息泉','88, −299','37 × 37','池底 −32　岸台 −24　顶 −3','从龙渊东侧平廊入内，泉池偏向东北，西岸和南岸留出宽阔的干台。','池底的光环与穹顶相对，方解石沿池岸围合。']
];
const q=s=>document.querySelector(s);
function pick(i){
const [title,pos,size,level,layout,style]=rooms[i];
rooms.forEach((_,j)=>{
q('#u'+j).classList.toggle('active',i===j);
const b=q('#uTabs [data-room="'+j+'"]');b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)
});
const img=['dragon','arsenal','seal','memorial','spring'][i]+'33.webp';
q('#roomInfo').innerHTML='<h3>'+title+'</h3><div>中心 X, Z　'+pos+'<br>平面约 '+size+' 格<br>Y　'+level+'</div><p>'+layout+'</p><p>'+style+'</p><a href="'+img+'"><img style="display:block;width:100%;border-radius:5px" src="'+img+'" alt="'+title+'方块渲染"></a>';
}
rooms.forEach((_,i)=>{q('#u'+i).onclick=q('#uTabs [data-room="'+i+'"]').onclick=()=>pick(i)});
pick(0);
for(const [a,b] of [['terrainSwitch','uEarth'],['roomsSwitch','uWorks']])q('#'+a).onchange=e=>q('#'+b).style.display=e.target.checked?'':'none';
const data=window.section33;
const line=values=>values.map((y,i)=>(i?'L':'M')+(i-370)+' '+(-y-1)).join('');
const colors=['#936b44','#768679','#31869c','#ffd064'];
q('#uSlice').innerHTML=`
<rect x="-380" y="-116" width="240" height="192" fill="#e6ece5"/>
<g shape-rendering="crispEdges">${data.paths.map((d,i)=>`<path fill="${colors[i]}" d="${d}"/>`).join('')}</g>
<path fill="none" stroke="#995c35" stroke-dasharray="2 1" stroke-width=".8" d="${line(data.old)}"/>
<path fill="none" stroke="#244848" stroke-width=".8" d="${line(data.ridge)}"/>
<g fill="#193b3d">
<path stroke="#995c35" stroke-width=".8" stroke-dasharray="2 1" d="M-368 -104h14"/>
<text x="-351" y="-102">32 版山线</text>
<path stroke="#244848" stroke-width=".8" d="M-309 -104h14"/>
<text x="-292" y="-102">33 版山线</text>
<text x="-183" y="-107" text-anchor="middle">天枢阁</text>
<text x="-299" y="-89" text-anchor="middle">+84</text>
<text x="-292" y="-52">山脊 +36</text>
<path d="M-299 -37L-292 -49" stroke="#193b3d" stroke-width=".6"/>
<text x="-299" y="-5" text-anchor="middle">龙渊</text>
<text x="-238" y="4" text-anchor="middle">北廊</text>
<text x="-369" y="71">北　Z −370</text>
<text x="-299" y="71" text-anchor="middle">潭面 −36　潭底 −49</text>
<text x="-151" y="71" text-anchor="end">Z −150　南</text>
</g>`;
})();
