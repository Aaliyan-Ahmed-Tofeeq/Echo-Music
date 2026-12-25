import {useEffect,useId,useRef,useState} from 'react'
import {displacementPixels} from './glassMath'

// One bounded map per surface, regenerated only when its dimensions change.
// The SVG filter is applied to the backdrop itself, never the labels/icons.
export function PrismGlass({enabled=true,shape='capsule',strength=16}:{enabled?:boolean;shape?:'capsule'|'panel';strength?:number}){
 const rawId=useId(),id='echo-prism-'+rawId.replace(/[^a-zA-Z0-9_-]/g,'')
 const surface=useRef<HTMLDivElement>(null)
 const [map,setMap]=useState('')
 const [canWarp,setCanWarp]=useState(false)
 const [size,setSize]=useState({w:1,h:1})
 useEffect(()=>{
   if(!enabled||!surface.current)return
   const supported=typeof CSS!=='undefined'&&CSS.supports('backdrop-filter','url(#echo-filter) blur(2px)')
   setCanWarp(supported)
   if(!supported)return
   const element=surface.current
   let last=''
   const generate=()=>{
     const w=Math.round(element.clientWidth),h=Math.round(element.clientHeight)
     if(w<4||h<4)return
     const key=w+'x'+h
     if(key===last)return
     last=key;setSize({w,h})
     const mapWidth=Math.min(w,640),mapHeight=Math.min(h,140)
     const canvas=document.createElement('canvas');canvas.width=mapWidth;canvas.height=mapHeight
     const ctx=canvas.getContext('2d');if(!ctx)return
     const pixels=displacementPixels(mapWidth,mapHeight,w,h,shape==='capsule'?h/2:24,Math.min(18,h*.35))
     const image=ctx.createImageData(mapWidth,mapHeight);image.data.set(pixels);ctx.putImageData(image,0,0)
     setMap(canvas.toDataURL('image/png'))
   }
   generate()
   const observer=new ResizeObserver(generate);observer.observe(element)
   return()=>observer.disconnect()
 },[enabled,shape])
 if(!enabled)return <div aria-hidden="true" className="prism-layer prism-disabled"/>
 const warp=canWarp&&!!map
 return <div ref={surface} aria-hidden="true" className={'prism-layer '+(warp?'prism-warp':'prism-fallback')} style={warp?{backdropFilter:'url(#'+id+') blur(3px) saturate(1.22)'}:undefined}>
   {warp&&<svg className="prism-defs" width="0" height="0" aria-hidden="true"><defs><filter id={id} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB" filterUnits="objectBoundingBox" primitiveUnits="userSpaceOnUse"><feImage href={map} x="0" y="0" width={size.w} height={size.h} preserveAspectRatio="none" result="lensmap"/><feDisplacementMap in="SourceGraphic" in2="lensmap" scale={strength} xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg>}
 </div>
}
