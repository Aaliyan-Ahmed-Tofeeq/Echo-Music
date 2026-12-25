// 2D rounded-slab optical approximation. The same bevel profile is embedded
// in public/liquid-glass.html, where the entire backdrop is rendered by WebGL.
export const bevelGLSL = `
float sdRound(vec2 p, vec2 halfSize, float r) {
 vec2 q=abs(p)-halfSize+r;
 return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;
}
vec2 edgeNormal(vec2 p,vec2 h,float r){
 vec2 q=abs(p)-h+r;
 vec2 n=max(q,0.0);
 if(length(n)<0.001) n=q.x>q.y?vec2(1,0):vec2(0,1);
 return normalize(n)*sign(p+vec2(0.00001));
}
// Curved bevel: near-neutral flat face, increasing slope towards the outer rim.
float lensProfile(float d,float bevel){
 float t=clamp(1.0+d/bevel,0.0,1.0);
 return pow(t,1.45)*(0.72+0.28*t);
}
`
const vertex=`attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}`
const fragment=`precision highp float;
uniform vec2 size;
uniform vec2 pixels;
uniform vec2 pointer;
uniform float radius;
uniform float bevel;
uniform float mode;
uniform float span;
uniform float dispersion;
${bevelGLSL}
void main(){
 vec2 p=vec2(gl_FragCoord.x/pixels.x,1.0-gl_FragCoord.y/pixels.y)*size-size*.5;
 vec2 h=size*.5-vec2(.55);
 float d=sdRound(p,h,radius);
 vec2 n=edgeNormal(p,h,radius);
 float profile=lensProfile(d,bevel);
 if(mode<2.5){
  // Same refraction/dispersion equations as the standalone slab. Render three
  // displacement maps so the native compositor can sample real DOM RGB separately.
  float split=(mode-1.)*dispersion*pow(profile,2.8);
  vec2 displacement=n*(-bevel*2.*profile+split);
  if(d>0.) displacement=vec2(0.);
  gl_FragColor=vec4(.5+displacement/span,.5,1.);
  return;
 }
 float mask=1.-smoothstep(-.7,.5,d);
 float rim=exp(-pow((d+max(1.,bevel*.04))/max(.85,bevel*.035),2.));
 float inner=exp(-pow((d+bevel*.82)/max(1.2,bevel*.13),2.));
 vec2 light=normalize(vec2(-.65,-.90)+pointer*.85);
 float facing=pow(max(0.,dot(n,light)),3.);
 float opposed=pow(max(0.,dot(n,-light)),4.);
 float fresnel=pow(profile,2.);
 float gleam=exp(-pow((p.x-pointer.x*h.x*.7)/max(14.,h.x*.20),2.))*pow(profile,4.);
 // Exact composition of the study's warm Fresnel reflection, dark facing-away
 // bevel, near-white specular rim, internal caustic, and moving gleam.
 float first=fresnel*(.06+.23*facing);
 float dark=fresnel*.15*opposed;
 float second=clamp(rim*(.20+.70*facing)+inner*.23*opposed,0.,1.);
 float third=gleam*.14;
 float trans=(1.-first)*(1.-dark)*(1.-second)*(1.-third);
 vec3 color=vec3(.99,.99,.96)*first*(1.-dark)*(1.-second)*(1.-third)
  +vec3(1.,.99,.96)*(second*(1.-third)+third);
 float alpha=1.-trans;
 gl_FragColor=vec4(color/max(.001,alpha),alpha*mask);
}`
export function createOpticalGlass(canvas:HTMLCanvasElement){
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,preserveDrawingBuffer:true})
 if(!gl)return null
 function shader(type:number,source:string){
  const s=gl!.createShader(type)!;gl!.shaderSource(s,source);gl!.compileShader(s)
  if(!gl!.getShaderParameter(s,gl!.COMPILE_STATUS)){const error=gl!.getShaderInfoLog(s);gl!.deleteShader(s);throw Error(error||'Glass shader failed')}
  return s
 }
 let vs:WebGLShader|undefined,fs:WebGLShader|undefined
 const program=gl.createProgram()!,buffer=gl.createBuffer()!
 try{
  vs=shader(gl.VERTEX_SHADER,vertex);fs=shader(gl.FRAGMENT_SHADER,fragment);gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'Glass link failed')
 }catch{gl.deleteProgram(program);gl.deleteBuffer(buffer);if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return null}
 gl.deleteShader(vs);gl.deleteShader(fs)
 gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW)
 const attr=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0)
 const loc={size:gl.getUniformLocation(program,'size'),pixels:gl.getUniformLocation(program,'pixels'),pointer:gl.getUniformLocation(program,'pointer'),radius:gl.getUniformLocation(program,'radius'),bevel:gl.getUniformLocation(program,'bevel'),mode:gl.getUniformLocation(program,'mode'),span:gl.getUniformLocation(program,'span'),dispersion:gl.getUniformLocation(program,'dispersion')}
 let w=1,h=1,r=1,b=1,span=1,dispersion=1
 function draw(mode:number,x=0,y=0){
  if(gl!.isContextLost())return
  gl!.viewport(0,0,canvas.width,canvas.height);gl!.uniform2f(loc.size,w,h);gl!.uniform2f(loc.pixels,canvas.width,canvas.height);gl!.uniform2f(loc.pointer,x,y);gl!.uniform1f(loc.radius,r);gl!.uniform1f(loc.bevel,b);gl!.uniform1f(loc.mode,mode);gl!.uniform1f(loc.span,span);gl!.uniform1f(loc.dispersion,dispersion);gl!.drawArrays(gl!.TRIANGLES,0,6)
 }
 return {
  resize(width:number,height:number,radius:number,bevel:number){
   w=width;h=height;r=radius;b=bevel;dispersion=Math.min(2.4,Math.max(1.1,b*.10));span=2*(2*b+dispersion+1);
   const scale=Math.min(window.devicePixelRatio||1,1.5,1000/w);canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
   draw(2);const red=canvas.toDataURL('image/png');draw(1);const green=canvas.toDataURL('image/png');draw(0);const blue=canvas.toDataURL('image/png');draw(3);
   return {red,green,blue,span}
  },
  shine(x:number,y:number){draw(3,x,y)},
  dispose(){gl.deleteBuffer(buffer);gl.deleteProgram(program)}
 }
}
