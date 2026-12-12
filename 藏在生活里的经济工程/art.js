const ink='#203640',cream='#fff2cf',red='#c84d32',blue='#39738b',gold='#e9ab3c',green='#41806b'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const label=(x,y,t,s=18,c=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="bold" fill="${c}">${t}</text>`
const path=(d,c,l='none',w=2)=>`<path d="${d}" fill="${c}" stroke="${l}" stroke-width="${w}"/>`
const group=(x,y,t,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${t}</g>`
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function person(x,y,i,s=1){
 return group(x,y,rect(-6,-16,4,16,ink)+rect(2,-16,4,16,ink)+rect(-8,-32,16,21,[red,blue,gold,green,'#945972'][i%5],5)+dot(0,-37,7,'#efad7d')+path('M-7 -36Q-10 -45 0 -45Q8 -45 7 -39L-2 -40L-6 -34Z',ink),s)
}
function tree(x,y,s=1){
 return group(x,y,rect(-4,-62,8,62,'#764938')+dot(0,-79,30,'#28624f')+dot(-10,-70,19,'#458560')+dot(7,-90,18,'#78a85d')+path('M0 0V-86 M0 -52L-17 -71 M0 -63L14 -78','none','#674333',3),s)
}
function carriage(x,y){
 return group(x,y,rect(0,0,210,59,'#f4e9c8',11)+rect(0,34,210,9,red)+rep(6,i=>rect(10+33*i,9,26,20,blue,4))+rep(2,i=>rect(42+i*98,5,30,51,'#b4ccca',2)+rect(45+i*98,10,24,19,ink,3)+rect(56+i*98,6,2,49,cream))+rep(4,i=>dot(20+i*56,60,6,ink)))
}
