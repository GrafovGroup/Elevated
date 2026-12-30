'use strict'
// Photographic material maps. Each trapezoid lists back edge y, left and
// right corners at that edge, then the two corners at the near edge.
function cabinRenderer(canvas,images){
  const W=1254
  const views={
    yorkville:{top:[223,261,994,79,1176],bottom:[1020,262,993,45,1210],bar:[286,706,685,14,350,906]},
    pacific:{top:[180,255,985,128,1119],bottom:[1045,257,986,87,1162],bar:[280,700,687,18,340,905]},
    metropolitan:{top:[247,248,1004,54,1197],bottom:[1057,249,1004,64,1199],bar:[278,734,698,17,338,914]}
  }
  const walls={walnut:'yorkville',oak:'pacific',marble:'metropolitan',smoke:'pacific'}
  const floors={stone:'yorkville',terrazzo:'pacific',slate:'metropolitan'}
  const ceilings={perimeter:'yorkville',panel:'pacific',linear:'metropolitan'}
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const metals={
    bronze:['#50321c','#cc955f','#fff0bd','#ecc28c','#ab713d','#724120','#462408','#efbb79'],
    steel:['#424242','#bbbdbf','#fff','#f1f5f6','#b8babd','#7a7b7e','#373638','#d7d5d1'],
    black:['#0b0908','#403f3d','#777572','#444341','#282725','#151412','#0a0908','#3e3d3a'],
    copper:['#69281a','#ec9367','#ffe1c3','#ffac81','#d66b43','#973e23','#5d2014','#ed8c60']
  }
  function ramp(x,y,dx,dy,colors){
    const grad=ctx.createLinearGradient(x,y,x+dx,y+dy)
    colors.forEach((col,j)=>grad.addColorStop(j/(colors.length-1),col))
    return grad
  }
  function rod(x,y,w,h,r,fill){
    ctx.fillStyle=fill
    ctx.beginPath()
    ctx.roundRect(x,y,w,h,r)
    ctx.fill()
  }
  function rail([x,y,w,h,b1,b2],metal){
    const c=metals[metal]
    ctx.save()
    ctx.shadowColor='#13090075'
    ctx.shadowOffsetY=5
    ctx.shadowBlur=9
    for(const b of [b1,b2]){
      rod(b-11,y+9,22,21,7,ramp(b-11,y,22,0,[c[0],c[4],c[1],c[3],c[4],c[0]]))
    }
    rod(x-1,y-2,w+2,h+5,5,ramp(x,y-2,0,h+5,c))
    ctx.shadowColor='transparent'
    rod(x,y-1,w,h+3,4,ramp(x,y,w,0,['#0003','#fff2','#fff0','#0002','#fff3','#0002']))
    ctx.restore()
  }
  // Reproject each plane by depth. The side walls, button panel and jambs
  // stay outside the lit floor and ceiling polygons.
  function plane(dest,source,img,isTop){
    const [y,l,r,frontL,frontR]=dest
    const [sy,sl,sr,sFrontL,sFrontR]=source
    const size=isTop?y:W-y, sourceSize=isTop?sy:W-sy
    ctx.save()
    for(let j=0;j<size;j++){
      const d=(j+.5)/size
      const dx=l+(frontL-l)*d-1, right=r+(frontR-r)*d+1
      const sx=sl+(sFrontL-sl)*d+3, sRight=sr+(sFrontR-sr)*d-3
      const v=sourceSize-4
      const iy=isTop?sy-3-(j+1)*v/size:sy+3+j*v/size
      ctx.drawImage(img,sx,iy,sRight-sx,v/size,dx,isTop?y-j-1:y+j,right-dx,1)
    }
    ctx.beginPath()
    ctx.moveTo(frontL,isTop?0:W)
    ctx.lineTo(l,y);ctx.lineTo(r,y);ctx.lineTo(frontR,isTop?0:W)
    ctx.lineWidth=2.7;ctx.strokeStyle='#180f0877';ctx.stroke()
    ctx.restore()
  }
  function smokedOak(){
    const buf=ctx.getImageData(0,0,W,W)
    const a=buf.data
    for(let j=0;j<a.length;j+=4){
      const b=(a[j]*.25+a[j+1]*.65+a[j+2]*.1)/255
      const y=18+Math.pow(b,5)*207
      a[j]=y*1.07;a[j+1]=y*.96;a[j+2]=y*.85
    }
    ctx.putImageData(buf,0,0)
  }
  let last='',base,output
  return function draw({walls:wall,floor,ceiling,light,rail:bar,level}){
    const id=[wall,floor,ceiling,bar].join(',')
    if(last!==id){
      const w=walls[wall],f=floors[floor],c=ceilings[ceiling]
      const view=views[w]
      ctx.drawImage(images[w],0,0,W,W)
      if(wall==='smoke')smokedOak()
      if(w!==c||wall==='smoke')plane(view.top,views[c].top,images[c],true)
      if(w!==f||wall==='smoke')plane(view.bottom,views[f].bottom,images[f],false)
      rail(view.bar,bar)
      base=ctx.getImageData(0,0,W,W)
      output=ctx.createImageData(W,W)
      last=id
    }
    // Channel curves keep luminous fixtures brighter than reflected light.
    const white={warm:[1.075,.965,.82],neutral:[1,1,1],cool:[.87,.984,1.15]}[light]
    const [red,green,blue]=white.map(k=>Uint8ClampedArray.from({length:256},(_,x)=>{
      const highlight=(x/255)**5
      return x*(level/100)*(k+(.98-k)*highlight)
    }))
    const input=base.data,out=output.data
    for(let j=0;j<out.length;j+=4){
      out[j]=red[input[j]]
      out[j+1]=green[input[j+1]]
      out[j+2]=blue[input[j+2]]
      out[j+3]=255
    }
    ctx.putImageData(output,0,0)
  }
}

