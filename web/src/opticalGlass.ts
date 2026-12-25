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
${bevelGLSL}
void main(){
 vec2 p=vec2(gl_FragCoord.x/pixels.x,1.0-gl_FragCoord.y/pixels.y)*size-size*.5;
 vec2 h=size*.5-vec2(.55);
 float d=sdRound(p,h,radius);
 vec2 n=edgeNormal(p,h,radius);
 float profile=lensProfile(d,bevel);
 if(mode<.5){
  // FeDisplacementMap samples the real browser backdrop using this shader field.
  vec2 displacement=-n*profile;
  if(d>0.) displacement=vec2(0.);
  gl_FragColor=vec4(.5+.5*displacement,.5,1.);
  return;
 }
 float mask=1.-smoothstep(-.7,.5,d);
 float rim=exp(-pow((d+1.05)/.84,2.));
 float inner=exp(-pow((d+bevel*.78)/max(1.2,bevel*.13),2.));
 vec2 light=normalize(vec2(-.65,-.85)+pointer*.68);
 float reflection=pow(max(0.,dot(n,light)),3.);
 float caustic=pow(max(0.,dot(n,-light)),5.);
 float shade=pow(max(0.,dot(n,vec2(.25,.96))),2.);
 // Specular rim, a secondary internal caustic, and a darker lower bevel.
 float white=rim*(.17+.57*reflection)+inner*.20*caustic;
 float black=rim*.22*shade+profile*.075*shade;
 float a=clamp(white+black,0.,.82)*mask;
 vec3 rgb=mix(vec3(.12,.09,.12),vec3(1.,.985,.97),white/max(.001,white+black));
 gl_FragColor=vec4(rgb,a);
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
 const loc={size:gl.getUniformLocation(program,'size'),pixels:gl.getUniformLocation(program,'pixels'),pointer:gl.getUniformLocation(program,'pointer'),radius:gl.getUniformLocation(program,'radius'),bevel:gl.getUniformLocation(program,'bevel'),mode:gl.getUniformLocation(program,'mode')}
 let w=1,h=1,r=1,b=1
 function draw(mode:number,x=0,y=0){
  if(gl!.isContextLost())return
  gl!.viewport(0,0,canvas.width,canvas.height);gl!.uniform2f(loc.size,w,h);gl!.uniform2f(loc.pixels,canvas.width,canvas.height);gl!.uniform2f(loc.pointer,x,y);gl!.uniform1f(loc.radius,r);gl!.uniform1f(loc.bevel,b);gl!.uniform1f(loc.mode,mode);gl!.drawArrays(gl!.TRIANGLES,0,6)
 }
 return {
  resize(width:number,height:number,radius:number,bevel:number){w=width;h=height;r=radius;b=bevel;const scale=Math.min(window.devicePixelRatio||1,1.5,1000/w);canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));draw(0);const map=canvas.toDataURL('image/png');draw(1);return map},
  shine(x:number,y:number){draw(1,x,y)},
  dispose(){gl.deleteBuffer(buffer);gl.deleteProgram(program)}
 }
}
