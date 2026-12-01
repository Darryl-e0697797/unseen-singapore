(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,54663,e=>{"use strict";var t=e.i(95281);let r=(e,t)=>({camera:e,target:t}),i={history:r([-5,25,66],[-2,15.5,0]),skyline:r([-20,57,67],[2.3,17,0]),tower:r([6,23,55],[1,16.8,0]),bridge:r([-6.8,29,46],[-6.5,24,0]),southBridge:r([6.3,29,46],[7.4,24,0]),cantilever:r([-19.5,33,49],[-13.3,26,0]),bearing:r([5.2,10.6,25],[-2.5,5.45,0]),pool:r([4.8,9.5,25.4],[.4,3.9,0]),lift:r([-4,24,67],[-1,16.4,0]),workshop:r([5.6,8.5,20.7],[0,2.7,0]),edge:r([6.6,10,21.8],[0,4.85,0]),below:r([5.3,7.15,23.5],[-.2,3.35,0])};function n(e,r){if(r<2026)return"history";if(2050===r)return"edge";switch((0,t.mbsStop)(e,r)){case 0:return"skyline";case 1:return"bearing";case 2:return"pool";case 3:return e.workshop?"workshop":"lift";default:return 4===e.answerPart?"bearing":6===e.answerPart?"pool":"edge"}}e.s(["mbsCamera",0,function(e,t){let r=n(e,t);if("skyline"===r){if(1===e.component)return i.tower;if(2===e.component)return 4===e.roofPart?i.southBridge:i.bridge;if(3===e.component)return i.cantilever}return"edge"===r&&e.below?i.below:i[r]},"mbsPlate",0,n])},83614,e=>{"use strict";var t=e.i(43476),r=e.i(71645),i=e.i(48546),n=e.i(90072),o=e.i(54663),a=e.i(95281),s=e.i(53970),l=e.i(90469);let c=new Set(["waterfront","tower-1","tower-2","tower-3","atrium","roof-t1","roof-t2","roof-t3","north-bridge","north-cantilever"]);function d(e,t,r){let{role:i,stage:n}=e.userData;switch(t){case"skyline":return 0===n;case"bearing":return 1===n;case"pool":return 2===n||"sample-base"===i;case"lift":return c.has(i)||i.startsWith("lift-");case"workshop":return i.startsWith("workshop-");case"edge":return"sample-base"===i||4===n&&i!==(r?"edge-apron":"edge-supports");default:return!1}}function u(e,t,r){switch(e){case 1:return 1===r?"tower-3":5===r?"tower-1":"tower-2";case 2:return"bearing"===t?"bearing-span":4===r?"south-bridge":"north-bridge";case 3:return"north-cantilever";case 4:return"bearing-seat";case 5:return"edge"===t?"edge-shell":"pool-right";case 6:return"pool-seal";case 7:return"lift-section";case 8:return"workshop-seal";case 9:return"edge-supports";default:return""}}e.s(["default",0,function({value:e,onInspect:c,year:f,reduceMotion:p}){let{scene:m}=(0,l.useModel)("/models/world-mbs.glb"),{gl:h,invalidate:v}=(0,i.useThree)(),g=(0,o.mbsPlate)(e,f),y=Number("lift"===g?e.raised:"workshop"===g?e.tested:("bearing"===g||"pool"===g)&&e.shifted),x=function(e,t,i){let[n,o]=(0,r.useState)({plate:e,fraction:t}),a=(0,r.useRef)({plate:e,fraction:t});return(n.plate!==e&&o({plate:e,fraction:t}),(0,r.useLayoutEffect)(()=>{let r,n=a.current.plate===e?a.current.fraction:t;if(i||n===t){a.current={plate:e,fraction:t};let r=requestAnimationFrame(()=>o({plate:e,fraction:t}));return()=>cancelAnimationFrame(r)}let s=performance.now(),l=("lift"===e?690:390)*Math.abs(t-n),c=i=>{let d=Math.min(1,(i-s)/l);a.current={plate:e,fraction:n+d*d*(3-2*d)*(t-n)},o(a.current),d<1&&(r=requestAnimationFrame(c))};return r=requestAnimationFrame(c),()=>cancelAnimationFrame(r)},[e,t,i]),i||n.plate!==e)?t:n.fraction}(g,y,p),{root:w,parts:b,outlines:S}=(0,r.useMemo)(()=>{let e=m.clone(!0),t=new Map;return e.traverse(e=>{e instanceof n.Mesh&&(e.material=e.material.clone(),e.material.polygonOffset=!0,e.material.polygonOffsetFactor=1,e.material.polygonOffsetUnits=1,t.set(e.userData.role,e))}),{root:e,parts:t,outlines:new Map}},[m]);(0,r.useEffect)(()=>()=>{for(let e of(b.forEach(e=>e.material.dispose()),S.forEach(({line:e})=>{e.geometry.dispose(),e.material.dispose()}),Object.keys(h.domElement.dataset)))e.startsWith("mbs")&&delete h.domElement.dataset[e];"mbs"===h.domElement.dataset.modelLoaded&&delete h.domElement.dataset.modelLoaded},[b,S,h]);let E=(0,r.useMemo)(()=>(0,a.mbsVisibleParts)(e,f).flatMap(t=>{let r=b.get(u(t,g,e.roofPart));return r&&d(r,g,e.below)?[{id:t,title:a.mbsParts[t-1].title,position:function(e,t){let[r,i,n]=e.userData.drawing_anchor;if("bearing-seat"===e.userData.role)return[r+2*t,i,n];if("pool-seal"===e.userData.role)return[r+1.5*t,i+.48*t,n];if("workshop-seal"===e.userData.role)return[r+.825*t,i+.3*t,n];let o=e.userData.motion_delta;return o?[r+o[0]*t,i+o[1]*t,n+o[2]*t]:[r,i,n]}(r,x)}]:[]}),[e,f,b,x,g]);return(0,r.useLayoutEffect)(()=>{let t=[],r={},i=u(e.component,g,e.roofPart);b.forEach((o,a)=>{o.visible=d(o,g,e.below);let s=S.get(a);if(s&&(s.line.visible=!1),!o.visible)return;t.push(a);let{drawing_number:l,motion_delta:c,roof_part:u}=o.userData;o.position.set(0,0,0),c&&o.position.set(...c).multiplyScalar(x),o.morphTargetInfluences&&(o.morphTargetInfluences[0]=x);let f=e.component>0&&l===e.component&&("skyline"!==g||a===i),p="skyline"===g&&e.roofPart>0,m=p&&u===e.roofPart;if(o.material.color.setScalar(!p||m||f?1:.45),o.material.emissive.set(f||m?"#9d663b":"#000000"),o.material.emissiveIntensity=f?.28:.18,o.castShadow=!e.low&&!["waterfront","sample-base","pool-water","weight-arrow","workshop-water","edge-water","lift-lines"].includes(a),o.receiveShadow=!e.low,f||m){let e=S.get(a);if(e||(e=function(e){let t=new n.EdgesGeometry(e.geometry,54),r=new n.LineBasicMaterial({color:"#ffda88",transparent:!0,opacity:.94,depthWrite:!1}),i=new n.LineSegments(t,r);i.renderOrder=3,e.add(i);let o=Float32Array.from(t.getAttribute("position").array),a=e.geometry.morphAttributes.position?.[0];if(!a)return{line:i,original:o};let s=e.geometry.getAttribute("position"),l=(e,t,r)=>e.toFixed(5)+","+t.toFixed(5)+","+r.toFixed(5),c=new Map;for(let e=0;e<s.count;e++)c.set(l(s.getX(e),s.getY(e),s.getZ(e)),e);let d=new Float32Array(o.length);for(let e=0;e<o.length;e+=3){let t=c.get(l(o[e],o[e+1],o[e+2]));void 0!==t&&(d[e]=a.getX(t),d[e+1]=a.getY(t),d[e+2]=a.getZ(t))}return{line:i,original:o,delta:d}}(o),S.set(a,e)),e.line.visible=!0,e.delta){let t=e.line.geometry.getAttribute("position");for(let r=0;r<e.original.length;r++)t.array[r]=e.original[r]+x*e.delta[r];t.needsUpdate=!0}}(c||o.morphTargetInfluences)&&(r[a]=c?o.position.toArray():[o.morphTargetInfluences[0]])}),Object.assign(h.domElement.dataset,{modelLoaded:"mbs",mbsPlate:g,mbsFocus:String((0,a.mbsStop)(e,f)),mbsRoles:t.join(" "),mbsQuality:e.low?"low":"full",mbsSelected:String(e.component),mbsFraction:x.toFixed(3),mbsRoofPart:String(e.roofPart),mbsPose:JSON.stringify(r),mbsAnchors:JSON.stringify(Object.fromEntries(E.map(e=>[e.id,e.position])))}),v()},[g,x,e,f,b,S,E,h,v]),(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("primitive",{object:w}),(0,t.jsx)(s.default,{exhibit:"MBS",labels:E,selected:e.component,onInspect:c})]})}])},53970,e=>{"use strict";var t=e.i(43476),r=e.i(71645),i=e.i(60099),n=e.i(43216),o=e.i(48546),a=e.i(94800),s=e.i(90072);e.s(["default",0,function({labels:e,exhibit:l,selected:c,onInspect:d}){let u=(0,r.useRef)(new Map),f=(0,r.useRef)(new Map),{camera:p,size:m,invalidate:h}=(0,o.useThree)(),v=["Caverns","NEWater","Power","Coast","MBS"].includes(l),g="Coast"===l||"MBS"===l;return(0,a.useFrame)(()=>{p.updateMatrixWorld();let t=e.map(e=>{let t=new s.Vector3(...e.position).project(p);return{p:e,v:t,x:(t.x+1)*m.width/2,y:(1-t.y)*m.height/2}}).sort((e,t)=>e.x-t.x),r=[];t.forEach(({p:e,v:i,x:n,y:o},a)=>{let s=u.current.get(e.id);if(!s)return;let l=Math.max(24,Math.min(m.width-24,n)),c=Math.max(28,Math.min(m.height-28,o-22));if(m.width<600)l=(a+.5)*m.width/t.length,c=m.height-26;else{let e=0;for(;r.some(e=>Math.abs(e.x-l)<(g?47:38)&&Math.abs(e.y-c)<(g?47:38))&&e++<8;)c=Math.max(25,c-(g?48:40))}r.push({x:l,y:c}),s.style.transform=`translate(${l-n}px,${c-o}px)`,s.setAttribute("data-placed","true"),i.x=l/m.width*2-1,i.y=1-c/m.height*2,i.unproject(p),f.current.get(e.id)?.geometry.setPositions([...e.position,...i.toArray()])})}),(0,t.jsx)(t.Fragment,{children:e.map(e=>(0,t.jsxs)("group",{children:[(0,t.jsx)(n.Line,{ref:t=>{t?f.current.set(e.id,t):f.current.delete(e.id)},points:[e.position,[e.position[0],e.position[1]+2,e.position[2]]],depthTest:!v,depthWrite:!v,renderOrder:5*!!v,color:"#e5d09c",lineWidth:1}),(0,t.jsx)(i.Html,{position:e.position,center:!0,zIndexRange:[8,0],children:(0,t.jsx)("button",{ref:t=>{t?(u.current.set(e.id,t),h()):u.current.delete(e.id)},className:`mrt-hotspot ${l.toLowerCase()}-hotspot`,"aria-label":`Inspect ${l} structure ${e.id}: ${e.title}`,"aria-pressed":c===e.id,onClick:()=>d(e.id),children:String(e.id).padStart(2,"0")})})]},e.id))})}])},31067,e=>{"use strict";function t(){return(t=Object.assign.bind()).apply(null,arguments)}e.s(["default",()=>t])},60099,43216,e=>{"use strict";let t,r,i,n;var o=e.i(31067),a=e.i(71645),s=e.i(88014),l=e.i(90072),c=e.i(48546),d=e.i(94800);let u=new l.Vector3,f=new l.Vector3,p=new l.Vector3,m=new l.Vector2;function h(e,t,r){let i=u.setFromMatrixPosition(e.matrixWorld);i.project(t);let n=r.width/2,o=r.height/2;return[i.x*n+n,-(i.y*o)+o]}let v=e=>1e-10>Math.abs(e)?0:e;function g(e,t,r=""){let i="matrix3d(";for(let r=0;16!==r;r++)i+=v(t[r]*e.elements[r])+(15!==r?",":")");return r+i}let y=(i=[1,-1,1,1,1,-1,1,1,1,-1,1,1,1,-1,1,1],e=>g(e,i)),x=(n=e=>[1/e,1/e,1/e,1,-1/e,-1/e,-1/e,-1,1/e,1/e,1/e,1,1,1,1,1],(e,t)=>g(e,n(t),"translate(-50%,-50%)")),w=a.forwardRef(({children:e,eps:t=.001,style:r,className:i,prepend:n,center:g,fullscreen:w,portal:b,distanceFactor:S,sprite:E=!1,transform:M=!1,occlude:A,onOcclude:_,castShadow:L,receiveShadow:P,material:U,geometry:z,zIndexRange:O=[0x1000037,0],calculatePosition:C=h,as:B="div",wrapperClass:T,pointerEvents:D="auto",...I},R)=>{let{gl:j,camera:W,scene:F,size:V,raycaster:H,events:N,viewport:k}=(0,c.useThree)(),[$]=a.useState(()=>document.createElement(B)),G=a.useRef(null),q=a.useRef(null),J=a.useRef(0),X=a.useRef([0,0]),Z=a.useRef(null),K=a.useRef(null),Y=(null==b?void 0:b.current)||N.connected||j.domElement.parentNode,Q=a.useRef(null),ee=a.useRef(!1),et=a.useMemo(()=>{var e;return A&&"blending"!==A||Array.isArray(A)&&A.length&&(e=A[0])&&"object"==typeof e&&"current"in e},[A]);a.useLayoutEffect(()=>{let e=j.domElement;A&&"blending"===A?(e.style.zIndex=`${Math.floor(O[0]/2)}`,e.style.position="absolute",e.style.pointerEvents="none"):(e.style.zIndex=null,e.style.position=null,e.style.pointerEvents=null)},[A]),a.useLayoutEffect(()=>{if(q.current){let e=G.current=s.createRoot($);if(F.updateMatrixWorld(),M)$.style.cssText="position:absolute;top:0;left:0;pointer-events:none;overflow:hidden;";else{let e=C(q.current,W,V);$.style.cssText=`position:absolute;top:0;left:0;transform:translate3d(${e[0]}px,${e[1]}px,0);transform-origin:0 0;`}return Y&&(n?Y.prepend($):Y.appendChild($)),()=>{Y&&Y.removeChild($),e.unmount()}}},[Y,M]),a.useLayoutEffect(()=>{T&&($.className=T)},[T]);let er=a.useMemo(()=>M?{position:"absolute",top:0,left:0,width:V.width,height:V.height,transformStyle:"preserve-3d",pointerEvents:"none"}:{position:"absolute",transform:g?"translate3d(-50%,-50%,0)":"none",...w&&{top:-V.height/2,left:-V.width/2,width:V.width,height:V.height},...r},[r,g,w,V,M]),ei=a.useMemo(()=>({position:"absolute",pointerEvents:D}),[D]);a.useLayoutEffect(()=>{var t,n;ee.current=!1,M?null==(t=G.current)||t.render(a.createElement("div",{ref:Z,style:er},a.createElement("div",{ref:K,style:ei},a.createElement("div",{ref:R,className:i,style:r,children:e})))):null==(n=G.current)||n.render(a.createElement("div",{ref:R,style:er,className:i,children:e}))});let en=a.useRef(!0);(0,d.useFrame)(e=>{if(q.current){W.updateMatrixWorld(),q.current.updateWorldMatrix(!0,!1);let e=M?X.current:C(q.current,W,V);if(M||Math.abs(J.current-W.zoom)>t||Math.abs(X.current[0]-e[0])>t||Math.abs(X.current[1]-e[1])>t){var r;let t,i,n,o,a=(r=q.current,t=u.setFromMatrixPosition(r.matrixWorld),i=f.setFromMatrixPosition(W.matrixWorld),n=t.sub(i),o=W.getWorldDirection(p),n.angleTo(o)>Math.PI/2),s=!1;et&&(Array.isArray(A)?s=A.map(e=>e.current):"blending"!==A&&(s=[F]));let c=en.current;s?en.current=function(e,t,r,i){let n=u.setFromMatrixPosition(e.matrixWorld),o=n.clone();o.project(t),m.set(o.x,o.y),r.setFromCamera(m,t);let a=r.intersectObjects(i,!0);if(a.length){let e=a[0].distance;return n.distanceTo(r.ray.origin)<e}return!0}(q.current,W,H,s)&&!a:en.current=!a,c!==en.current&&(_?_(!en.current):$.style.display=en.current?"block":"none");let d=Math.floor(O[0]/2),h=A?et?[O[0],d]:[d-1,0]:O;if($.style.zIndex=`${function(e,t,r){if(t instanceof l.PerspectiveCamera||t instanceof l.OrthographicCamera){let i=u.setFromMatrixPosition(e.matrixWorld),n=f.setFromMatrixPosition(t.matrixWorld),o=i.distanceTo(n),a=(r[1]-r[0])/(t.far-t.near),s=r[1]-a*t.far;return Math.round(a*o+s)}}(q.current,W,h)}`,M){let[e,t]=[V.width/2,V.height/2],r=W.projectionMatrix.elements[5]*t,{isOrthographicCamera:i,top:n,left:o,bottom:a,right:s}=W,l=y(W.matrixWorldInverse),c=i?`scale(${r})translate(${v(-(s+o)/2)}px,${v((n+a)/2)}px)`:`translateZ(${r}px)`,d=q.current.matrixWorld;E&&((d=W.matrixWorldInverse.clone().transpose().copyPosition(d).scale(q.current.scale)).elements[3]=d.elements[7]=d.elements[11]=0,d.elements[15]=1),$.style.width=V.width+"px",$.style.height=V.height+"px",$.style.perspective=i?"":`${r}px`,Z.current&&K.current&&(Z.current.style.transform=`${c}${l}translate(${e}px,${t}px)`,K.current.style.transform=x(d,1/((S||10)/400)))}else{let t=void 0===S?1:function(e,t){if(t instanceof l.OrthographicCamera)return t.zoom;if(!(t instanceof l.PerspectiveCamera))return 1;{let r=u.setFromMatrixPosition(e.matrixWorld),i=f.setFromMatrixPosition(t.matrixWorld);return 1/(2*Math.tan(t.fov*Math.PI/180/2)*r.distanceTo(i))}}(q.current,W)*S;$.style.transform=`translate3d(${e[0]}px,${e[1]}px,0) scale(${t})`}X.current=e,J.current=W.zoom}}if(!et&&Q.current&&!ee.current)if(M){if(Z.current){let e=Z.current.children[0];if(null!=e&&e.clientWidth&&null!=e&&e.clientHeight){let{isOrthographicCamera:t}=W;if(t||z)I.scale&&(Array.isArray(I.scale)?I.scale instanceof l.Vector3?Q.current.scale.copy(I.scale.clone().divideScalar(1)):Q.current.scale.set(1/I.scale[0],1/I.scale[1],1/I.scale[2]):Q.current.scale.setScalar(1/I.scale));else{let t=(S||10)/400,r=e.clientWidth*t,i=e.clientHeight*t;Q.current.scale.set(r,i,1)}ee.current=!0}}}else{let t=$.children[0];if(null!=t&&t.clientWidth&&null!=t&&t.clientHeight){let e=1/k.factor,r=t.clientWidth*e,i=t.clientHeight*e;Q.current.scale.set(r,i,1),ee.current=!0}Q.current.lookAt(e.camera.position)}});let eo=a.useMemo(()=>({vertexShader:M?void 0:`
          /*
            This shader is from the THREE's SpriteMaterial.
            We need to turn the backing plane into a Sprite
            (make it always face the camera) if "transfrom"
            is false.
          */
          #include <common>

          void main() {
            vec2 center = vec2(0., 1.);
            float rotation = 0.0;

            // This is somewhat arbitrary, but it seems to work well
            // Need to figure out how to derive this dynamically if it even matters
            float size = 0.03;

            vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
            vec2 scale;
            scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
            scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );

            bool isPerspective = isPerspectiveMatrix( projectionMatrix );
            if ( isPerspective ) scale *= - mvPosition.z;

            vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale * size;
            vec2 rotatedPosition;
            rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
            rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
            mvPosition.xy += rotatedPosition;

            gl_Position = projectionMatrix * mvPosition;
          }
      `,fragmentShader:`
        void main() {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
        }
      `}),[M]);return a.createElement("group",(0,o.default)({},I,{ref:q}),A&&!et&&a.createElement("mesh",{castShadow:L,receiveShadow:P,ref:Q},z||a.createElement("planeGeometry",null),U||a.createElement("shaderMaterial",{side:l.DoubleSide,vertexShader:eo.vertexShader,fragmentShader:eo.fragmentShader})))});e.s(["Html",0,w],60099);var b=l,S=l;let E=new S.Box3,M=new S.Vector3;class A extends S.InstancedBufferGeometry{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry",this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute("position",new S.Float32BufferAttribute([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute("uv",new S.Float32BufferAttribute([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,r=this.attributes.instanceEnd;return void 0!==t&&(t.applyMatrix4(e),r.applyMatrix4(e),t.needsUpdate=!0),null!==this.boundingBox&&this.computeBoundingBox(),null!==this.boundingSphere&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let r=new S.InstancedInterleavedBuffer(t,6,1);return this.setAttribute("instanceStart",new S.InterleavedBufferAttribute(r,3,0)),this.setAttribute("instanceEnd",new S.InterleavedBufferAttribute(r,3,3)),this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e,t=3){let r;e instanceof Float32Array?r=e:Array.isArray(e)&&(r=new Float32Array(e));let i=new S.InstancedInterleavedBuffer(r,2*t,1);return this.setAttribute("instanceColorStart",new S.InterleavedBufferAttribute(i,t,0)),this.setAttribute("instanceColorEnd",new S.InterleavedBufferAttribute(i,t,t)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new S.WireframeGeometry(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){null===this.boundingBox&&(this.boundingBox=new S.Box3);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;void 0!==e&&void 0!==t&&(this.boundingBox.setFromBufferAttribute(e),E.setFromBufferAttribute(t),this.boundingBox.union(E))}computeBoundingSphere(){null===this.boundingSphere&&(this.boundingSphere=new S.Sphere),null===this.boundingBox&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(void 0!==e&&void 0!==t){let r=this.boundingSphere.center;this.boundingBox.getCenter(r);let i=0;for(let n=0,o=e.count;n<o;n++)M.fromBufferAttribute(e,n),i=Math.max(i,r.distanceToSquared(M)),M.fromBufferAttribute(t,n),i=Math.max(i,r.distanceToSquared(M));this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}applyMatrix(e){return console.warn("THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4()."),this.applyMatrix4(e)}}var _=l,L=e.i(8560),P=e.i(31497);class U extends _.ShaderMaterial{constructor(e){super({type:"LineMaterial",uniforms:_.UniformsUtils.clone(_.UniformsUtils.merge([L.UniformsLib.common,L.UniformsLib.fog,{worldUnits:{value:1},linewidth:{value:1},resolution:{value:new _.Vector2(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}}])),vertexShader:`
				#include <common>
				#include <fog_pars_vertex>
				#include <logdepthbuf_pars_vertex>
				#include <clipping_planes_pars_vertex>

				uniform float linewidth;
				uniform vec2 resolution;

				attribute vec3 instanceStart;
				attribute vec3 instanceEnd;

				#ifdef USE_COLOR
					#ifdef USE_LINE_COLOR_ALPHA
						varying vec4 vLineColor;
						attribute vec4 instanceColorStart;
						attribute vec4 instanceColorEnd;
					#else
						varying vec3 vLineColor;
						attribute vec3 instanceColorStart;
						attribute vec3 instanceColorEnd;
					#endif
				#endif

				#ifdef WORLD_UNITS

					varying vec4 worldPos;
					varying vec3 worldStart;
					varying vec3 worldEnd;

					#ifdef USE_DASH

						varying vec2 vUv;

					#endif

				#else

					varying vec2 vUv;

				#endif

				#ifdef USE_DASH

					uniform float dashScale;
					attribute float instanceDistanceStart;
					attribute float instanceDistanceEnd;
					varying float vLineDistance;

				#endif

				void trimSegment( const in vec4 start, inout vec4 end ) {

					// trim end segment so it terminates between the camera plane and the near plane

					// conservative estimate of the near plane
					float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
					float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
					float nearEstimate = - 0.5 * b / a;

					float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

					end.xyz = mix( start.xyz, end.xyz, alpha );

				}

				void main() {

					#ifdef USE_COLOR

						vLineColor = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

					#endif

					#ifdef USE_DASH

						vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
						vUv = uv;

					#endif

					float aspect = resolution.x / resolution.y;

					// camera space
					vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
					vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

					#ifdef WORLD_UNITS

						worldStart = start.xyz;
						worldEnd = end.xyz;

					#else

						vUv = uv;

					#endif

					// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
					// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
					// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
					// perhaps there is a more elegant solution -- WestLangley

					bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

					if ( perspective ) {

						if ( start.z < 0.0 && end.z >= 0.0 ) {

							trimSegment( start, end );

						} else if ( end.z < 0.0 && start.z >= 0.0 ) {

							trimSegment( end, start );

						}

					}

					// clip space
					vec4 clipStart = projectionMatrix * start;
					vec4 clipEnd = projectionMatrix * end;

					// ndc space
					vec3 ndcStart = clipStart.xyz / clipStart.w;
					vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

					// direction
					vec2 dir = ndcEnd.xy - ndcStart.xy;

					// account for clip-space aspect ratio
					dir.x *= aspect;
					dir = normalize( dir );

					#ifdef WORLD_UNITS

						// get the offset direction as perpendicular to the view vector
						vec3 worldDir = normalize( end.xyz - start.xyz );
						vec3 offset;
						if ( position.y < 0.5 ) {

							offset = normalize( cross( start.xyz, worldDir ) );

						} else {

							offset = normalize( cross( end.xyz, worldDir ) );

						}

						// sign flip
						if ( position.x < 0.0 ) offset *= - 1.0;

						float forwardOffset = dot( worldDir, vec3( 0.0, 0.0, 1.0 ) );

						// don't extend the line if we're rendering dashes because we
						// won't be rendering the endcaps
						#ifndef USE_DASH

							// extend the line bounds to encompass  endcaps
							start.xyz += - worldDir * linewidth * 0.5;
							end.xyz += worldDir * linewidth * 0.5;

							// shift the position of the quad so it hugs the forward edge of the line
							offset.xy -= dir * forwardOffset;
							offset.z += 0.5;

						#endif

						// endcaps
						if ( position.y > 1.0 || position.y < 0.0 ) {

							offset.xy += dir * 2.0 * forwardOffset;

						}

						// adjust for linewidth
						offset *= linewidth * 0.5;

						// set the world position
						worldPos = ( position.y < 0.5 ) ? start : end;
						worldPos.xyz += offset;

						// project the worldpos
						vec4 clip = projectionMatrix * worldPos;

						// shift the depth of the projected points so the line
						// segments overlap neatly
						vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
						clip.z = clipPose.z * clip.w;

					#else

						vec2 offset = vec2( dir.y, - dir.x );
						// undo aspect ratio adjustment
						dir.x /= aspect;
						offset.x /= aspect;

						// sign flip
						if ( position.x < 0.0 ) offset *= - 1.0;

						// endcaps
						if ( position.y < 0.0 ) {

							offset += - dir;

						} else if ( position.y > 1.0 ) {

							offset += dir;

						}

						// adjust for linewidth
						offset *= linewidth;

						// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
						offset /= resolution.y;

						// select end
						vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

						// back to clip space
						offset *= clip.w;

						clip.xy += offset;

					#endif

					gl_Position = clip;

					vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

					#include <logdepthbuf_vertex>
					#include <clipping_planes_vertex>
					#include <fog_vertex>

				}
			`,fragmentShader:`
				uniform vec3 diffuse;
				uniform float opacity;
				uniform float linewidth;

				#ifdef USE_DASH

					uniform float dashOffset;
					uniform float dashSize;
					uniform float gapSize;

				#endif

				varying float vLineDistance;

				#ifdef WORLD_UNITS

					varying vec4 worldPos;
					varying vec3 worldStart;
					varying vec3 worldEnd;

					#ifdef USE_DASH

						varying vec2 vUv;

					#endif

				#else

					varying vec2 vUv;

				#endif

				#include <common>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <clipping_planes_pars_fragment>

				#ifdef USE_COLOR
					#ifdef USE_LINE_COLOR_ALPHA
						varying vec4 vLineColor;
					#else
						varying vec3 vLineColor;
					#endif
				#endif

				vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

					float mua;
					float mub;

					vec3 p13 = p1 - p3;
					vec3 p43 = p4 - p3;

					vec3 p21 = p2 - p1;

					float d1343 = dot( p13, p43 );
					float d4321 = dot( p43, p21 );
					float d1321 = dot( p13, p21 );
					float d4343 = dot( p43, p43 );
					float d2121 = dot( p21, p21 );

					float denom = d2121 * d4343 - d4321 * d4321;

					float numer = d1343 * d4321 - d1321 * d4343;

					mua = numer / denom;
					mua = clamp( mua, 0.0, 1.0 );
					mub = ( d1343 + d4321 * ( mua ) ) / d4343;
					mub = clamp( mub, 0.0, 1.0 );

					return vec2( mua, mub );

				}

				void main() {

					#include <clipping_planes_fragment>

					#ifdef USE_DASH

						if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

						if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

					#endif

					float alpha = opacity;

					#ifdef WORLD_UNITS

						// Find the closest points on the view ray and the line segment
						vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
						vec3 lineDir = worldEnd - worldStart;
						vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

						vec3 p1 = worldStart + lineDir * params.x;
						vec3 p2 = rayEnd * params.y;
						vec3 delta = p1 - p2;
						float len = length( delta );
						float norm = len / linewidth;

						#ifndef USE_DASH

							#ifdef USE_ALPHA_TO_COVERAGE

								float dnorm = fwidth( norm );
								alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

							#else

								if ( norm > 0.5 ) {

									discard;

								}

							#endif

						#endif

					#else

						#ifdef USE_ALPHA_TO_COVERAGE

							// artifacts appear on some hardware if a derivative is taken within a conditional
							float a = vUv.x;
							float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
							float len2 = a * a + b * b;
							float dlen = fwidth( len2 );

							if ( abs( vUv.y ) > 1.0 ) {

								alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

							}

						#else

							if ( abs( vUv.y ) > 1.0 ) {

								float a = vUv.x;
								float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
								float len2 = a * a + b * b;

								if ( len2 > 1.0 ) discard;

							}

						#endif

					#endif

					vec4 diffuseColor = vec4( diffuse, alpha );
					#ifdef USE_COLOR
						#ifdef USE_LINE_COLOR_ALPHA
							diffuseColor *= vLineColor;
						#else
							diffuseColor.rgb *= vLineColor;
						#endif
					#endif

					#include <logdepthbuf_fragment>

					gl_FragColor = diffuseColor;

					#include <tonemapping_fragment>
					#include <${P.version>=154?"colorspace_fragment":"encodings_fragment"}>
					#include <fog_fragment>
					#include <premultiplied_alpha_fragment>

				}
			`,clipping:!0}),this.isLineMaterial=!0,this.onBeforeCompile=function(){this.transparent?this.defines.USE_LINE_COLOR_ALPHA="1":delete this.defines.USE_LINE_COLOR_ALPHA},Object.defineProperties(this,{color:{enumerable:!0,get:function(){return this.uniforms.diffuse.value},set:function(e){this.uniforms.diffuse.value=e}},worldUnits:{enumerable:!0,get:function(){return"WORLD_UNITS"in this.defines},set:function(e){!0===e?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}},linewidth:{enumerable:!0,get:function(){return this.uniforms.linewidth.value},set:function(e){this.uniforms.linewidth.value=e}},dashed:{enumerable:!0,get:function(){return"USE_DASH"in this.defines},set(e){!!e!="USE_DASH"in this.defines&&(this.needsUpdate=!0),!0===e?this.defines.USE_DASH="":delete this.defines.USE_DASH}},dashScale:{enumerable:!0,get:function(){return this.uniforms.dashScale.value},set:function(e){this.uniforms.dashScale.value=e}},dashSize:{enumerable:!0,get:function(){return this.uniforms.dashSize.value},set:function(e){this.uniforms.dashSize.value=e}},dashOffset:{enumerable:!0,get:function(){return this.uniforms.dashOffset.value},set:function(e){this.uniforms.dashOffset.value=e}},gapSize:{enumerable:!0,get:function(){return this.uniforms.gapSize.value},set:function(e){this.uniforms.gapSize.value=e}},opacity:{enumerable:!0,get:function(){return this.uniforms.opacity.value},set:function(e){this.uniforms.opacity.value=e}},resolution:{enumerable:!0,get:function(){return this.uniforms.resolution.value},set:function(e){this.uniforms.resolution.value.copy(e)}},alphaToCoverage:{enumerable:!0,get:function(){return"USE_ALPHA_TO_COVERAGE"in this.defines},set:function(e){!!e!="USE_ALPHA_TO_COVERAGE"in this.defines&&(this.needsUpdate=!0),!0===e?(this.defines.USE_ALPHA_TO_COVERAGE="",this.extensions.derivatives=!0):(delete this.defines.USE_ALPHA_TO_COVERAGE,this.extensions.derivatives=!1)}}}),this.setValues(e)}}let z=P.version>=125?"uv1":"uv2",O=new b.Vector4,C=new b.Vector3,B=new b.Vector3,T=new b.Vector4,D=new b.Vector4,I=new b.Vector4,R=new b.Vector3,j=new b.Matrix4,W=new b.Line3,F=new b.Vector3,V=new b.Box3,H=new b.Sphere,N=new b.Vector4;function k(e,t,i){return N.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),N.multiplyScalar(1/N.w),N.x=r/i.width,N.y=r/i.height,N.applyMatrix4(e.projectionMatrixInverse),N.multiplyScalar(1/N.w),Math.abs(Math.max(N.x,N.y))}class $ extends b.Mesh{constructor(e=new A,t=new U({color:0xffffff*Math.random()})){super(e,t),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,r=e.attributes.instanceEnd,i=new Float32Array(2*t.count);for(let e=0,n=0,o=t.count;e<o;e++,n+=2)C.fromBufferAttribute(t,e),B.fromBufferAttribute(r,e),i[n]=0===n?0:i[n-1],i[n+1]=i[n]+C.distanceTo(B);let n=new b.InstancedInterleavedBuffer(i,2,1);return e.setAttribute("instanceDistanceStart",new b.InterleavedBufferAttribute(n,1,0)),e.setAttribute("instanceDistanceEnd",new b.InterleavedBufferAttribute(n,1,1)),this}raycast(e,i){let n,o,a=this.material.worldUnits,s=e.camera;null!==s||a||console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');let l=void 0!==e.params.Line2&&e.params.Line2.threshold||0;t=e.ray;let c=this.matrixWorld,d=this.geometry,u=this.material;if(r=u.linewidth+l,null===d.boundingSphere&&d.computeBoundingSphere(),H.copy(d.boundingSphere).applyMatrix4(c),a)n=.5*r;else{let e=Math.max(s.near,H.distanceToPoint(t.origin));n=k(s,e,u.resolution)}if(H.radius+=n,!1!==t.intersectsSphere(H)){if(null===d.boundingBox&&d.computeBoundingBox(),V.copy(d.boundingBox).applyMatrix4(c),a)o=.5*r;else{let e=Math.max(s.near,V.distanceToPoint(t.origin));o=k(s,e,u.resolution)}V.expandByScalar(o),!1!==t.intersectsBox(V)&&(a?function(e,i){let n=e.matrixWorld,o=e.geometry,a=o.attributes.instanceStart,s=o.attributes.instanceEnd,l=Math.min(o.instanceCount,a.count);for(let o=0;o<l;o++){W.start.fromBufferAttribute(a,o),W.end.fromBufferAttribute(s,o),W.applyMatrix4(n);let l=new b.Vector3,c=new b.Vector3;t.distanceSqToSegment(W.start,W.end,c,l),c.distanceTo(l)<.5*r&&i.push({point:c,pointOnLine:l,distance:t.origin.distanceTo(c),object:e,face:null,faceIndex:o,uv:null,[z]:null})}}(this,i):function(e,i,n){let o=i.projectionMatrix,a=e.material.resolution,s=e.matrixWorld,l=e.geometry,c=l.attributes.instanceStart,d=l.attributes.instanceEnd,u=Math.min(l.instanceCount,c.count),f=-i.near;t.at(1,I),I.w=1,I.applyMatrix4(i.matrixWorldInverse),I.applyMatrix4(o),I.multiplyScalar(1/I.w),I.x*=a.x/2,I.y*=a.y/2,I.z=0,R.copy(I),j.multiplyMatrices(i.matrixWorldInverse,s);for(let i=0;i<u;i++){if(T.fromBufferAttribute(c,i),D.fromBufferAttribute(d,i),T.w=1,D.w=1,T.applyMatrix4(j),D.applyMatrix4(j),T.z>f&&D.z>f)continue;if(T.z>f){let e=T.z-D.z,t=(T.z-f)/e;T.lerp(D,t)}else if(D.z>f){let e=D.z-T.z,t=(D.z-f)/e;D.lerp(T,t)}T.applyMatrix4(o),D.applyMatrix4(o),T.multiplyScalar(1/T.w),D.multiplyScalar(1/D.w),T.x*=a.x/2,T.y*=a.y/2,D.x*=a.x/2,D.y*=a.y/2,W.start.copy(T),W.start.z=0,W.end.copy(D),W.end.z=0;let l=W.closestPointToPointParameter(R,!0);W.at(l,F);let u=b.MathUtils.lerp(T.z,D.z,l),p=u>=-1&&u<=1,m=R.distanceTo(F)<.5*r;if(p&&m){W.start.fromBufferAttribute(c,i),W.end.fromBufferAttribute(d,i),W.start.applyMatrix4(s),W.end.applyMatrix4(s);let r=new b.Vector3,o=new b.Vector3;t.distanceSqToSegment(W.start,W.end,o,r),n.push({point:o,pointOnLine:r,distance:t.origin.distanceTo(o),object:e,face:null,faceIndex:i,uv:null,[z]:null})}}}(this,s,i))}}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(O),this.material.uniforms.resolution.value.set(O.z,O.w))}}class G extends A{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(e){let t=e.length-3,r=new Float32Array(2*t);for(let i=0;i<t;i+=3)r[2*i]=e[i],r[2*i+1]=e[i+1],r[2*i+2]=e[i+2],r[2*i+3]=e[i+3],r[2*i+4]=e[i+4],r[2*i+5]=e[i+5];return super.setPositions(r),this}setColors(e,t=3){let r=e.length-t,i=new Float32Array(2*r);if(3===t)for(let n=0;n<r;n+=t)i[2*n]=e[n],i[2*n+1]=e[n+1],i[2*n+2]=e[n+2],i[2*n+3]=e[n+3],i[2*n+4]=e[n+4],i[2*n+5]=e[n+5];else for(let n=0;n<r;n+=t)i[2*n]=e[n],i[2*n+1]=e[n+1],i[2*n+2]=e[n+2],i[2*n+3]=e[n+3],i[2*n+4]=e[n+4],i[2*n+5]=e[n+5],i[2*n+6]=e[n+6],i[2*n+7]=e[n+7];return super.setColors(i,t),this}fromLine(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}}class q extends ${constructor(e=new G,t=new U({color:0xffffff*Math.random()})){super(e,t),this.isLine2=!0,this.type="Line2"}}let J=a.forwardRef(function({points:e,color:t=0xffffff,vertexColors:r,linewidth:i,lineWidth:n,segments:s,dashed:d,...u},f){var p,m;let h=(0,c.useThree)(e=>e.size),v=a.useMemo(()=>s?new $:new q,[s]),[g]=a.useState(()=>new U),y=(null==r||null==(p=r[0])?void 0:p.length)===4?4:3,x=a.useMemo(()=>{let i=s?new A:new G,n=e.map(e=>{let t=Array.isArray(e);return e instanceof l.Vector3||e instanceof l.Vector4?[e.x,e.y,e.z]:e instanceof l.Vector2?[e.x,e.y,0]:t&&3===e.length?[e[0],e[1],e[2]]:t&&2===e.length?[e[0],e[1],0]:e});if(i.setPositions(n.flat()),r){t=0xffffff;let e=r.map(e=>e instanceof l.Color?e.toArray():e);i.setColors(e.flat(),y)}return i},[e,s,r,y]);return a.useLayoutEffect(()=>{v.computeLineDistances()},[e,v]),a.useLayoutEffect(()=>{d?g.defines.USE_DASH="":delete g.defines.USE_DASH,g.needsUpdate=!0},[d,g]),a.useEffect(()=>()=>{x.dispose(),g.dispose()},[x]),a.createElement("primitive",(0,o.default)({object:v,ref:f},u),a.createElement("primitive",{object:x,attach:"geometry"}),a.createElement("primitive",(0,o.default)({object:g,attach:"material",color:t,vertexColors:!!r,resolution:[h.width,h.height],linewidth:null!=(m=null!=i?i:n)?m:1,dashed:d,transparent:4===y},u)))});e.s(["Line",0,J],43216)},48546,e=>{"use strict";var t=e.i(70950);e.s(["useThree",()=>t.C])},94800,e=>{"use strict";var t=e.i(70950);e.s(["useFrame",()=>t.D])},31497,e=>{"use strict";let t=parseInt(e.i(90072).REVISION.replace(/\D+/g,""));e.s(["version",0,t])}]);