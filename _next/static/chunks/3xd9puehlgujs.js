(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,54663,e=>{"use strict";var t=e.i(95281);let i=(e,t)=>({camera:e,target:t}),r={history:i([-5,25,66],[-2,15.5,0]),skyline:i([-20,57,67],[2.3,17,0]),tower:i([6,23,55],[1,16.8,0]),bridge:i([-6.8,29,46],[-6.5,24,0]),southBridge:i([6.3,29,46],[7.4,24,0]),cantilever:i([-19.5,33,49],[-13.3,26,0]),bearing:i([5.2,10.6,25],[-2.5,5.45,0]),pool:i([4.8,9.5,25.4],[.4,3.9,0]),lift:i([-4,24,67],[-1,16.4,0]),workshop:i([5.6,8.5,20.7],[0,2.7,0]),edge:i([6.6,10,21.8],[0,4.85,0]),below:i([5.3,7.15,23.5],[-.2,3.35,0])};function n(e,i){if(i<2026)return"history";if(2050===i)return"edge";switch((0,t.mbsStop)(e,i)){case 0:return"skyline";case 1:return"bearing";case 2:return"pool";case 3:return e.workshop?"workshop":"lift";default:return 4===e.answerPart?"bearing":6===e.answerPart?"pool":"edge"}}e.s(["mbsCamera",0,function(e,t){let i=n(e,t);if("skyline"===i){if(1===e.component)return r.tower;if(2===e.component)return 4===e.roofPart?r.southBridge:r.bridge;if(3===e.component)return r.cantilever}return"edge"===i&&e.below?r.below:r[i]},"mbsPlate",0,n])},53970,e=>{"use strict";var t=e.i(43476),i=e.i(71645),r=e.i(60099),n=e.i(43216),o=e.i(48546),a=e.i(94800),s=e.i(90072);e.s(["default",0,function({labels:e,exhibit:l,selected:c,onInspect:d}){let u=(0,i.useRef)(new Map),f=(0,i.useRef)(new Map),{camera:p,size:h,invalidate:m}=(0,o.useThree)(),v=["Caverns","NEWater","Power","Coast","MBS"].includes(l),y="Coast"===l||"MBS"===l;return(0,a.useFrame)(()=>{p.updateMatrixWorld();let t=e.map(e=>{let t=new s.Vector3(...e.position).project(p);return{p:e,v:t,x:(t.x+1)*h.width/2,y:(1-t.y)*h.height/2}}).sort((e,t)=>e.x-t.x),i=[];t.forEach(({p:e,v:r,x:n,y:o},a)=>{let s=u.current.get(e.id);if(!s)return;let l=Math.max(24,Math.min(h.width-24,n)),c=Math.max(28,Math.min(h.height-28,o-22));if(h.width<600)l=(a+.5)*h.width/t.length,c=h.height-26;else{let e=0;for(;i.some(e=>Math.abs(e.x-l)<(y?47:38)&&Math.abs(e.y-c)<(y?47:38))&&e++<8;)c=Math.max(25,c-(y?48:40))}i.push({x:l,y:c}),s.style.transform=`translate(${l-n}px,${c-o}px)`,s.setAttribute("data-placed","true"),r.x=l/h.width*2-1,r.y=1-c/h.height*2,r.unproject(p),f.current.get(e.id)?.geometry.setPositions([...e.position,...r.toArray()])})}),(0,t.jsx)(t.Fragment,{children:e.map(e=>(0,t.jsxs)("group",{children:[(0,t.jsx)(n.Line,{ref:t=>{t?f.current.set(e.id,t):f.current.delete(e.id)},points:[e.position,[e.position[0],e.position[1]+2,e.position[2]]],depthTest:!v,depthWrite:!v,renderOrder:5*!!v,color:"#e5d09c",lineWidth:1}),(0,t.jsx)(r.Html,{position:e.position,center:!0,zIndexRange:[8,0],children:(0,t.jsx)("button",{ref:t=>{t?(u.current.set(e.id,t),m()):u.current.delete(e.id)},className:`mrt-hotspot ${l.toLowerCase()}-hotspot`,"aria-label":`Inspect ${l} structure ${e.id}: ${e.title}`,"aria-pressed":c===e.id,onClick:()=>d(e.id),children:String(e.id).padStart(2,"0")})})]},e.id))})}])},69360,(e,t,i)=>{t.exports={source_id:"natural-earth",source_crs:"EPSG:4326",projected_crs:"EPSG:3414",origin_m:[28e3,35e3],runtime_axes:"x=east,z=south,y=up",unit:"metres",rings:[[[14185.39,-6446.6],[16956.75,-5821.36],[18496.41,-5254.54],[18931.18,-4575.18],[17645.27,-2446.91],[15752.55,-183.64],[13470.33,1625.21],[10970.67,2358.71],[8226.45,2660.26],[6052.82,3488.18],[2158.38,6138.33],[1515.34,6732.24],[1198.35,7110.18],[618.7,7357.65],[-812.31,7573.61],[-3529.41,7519.6],[-4869.84,7177.63],[-5440.42,6516.23],[-6391.37,4999.94],[-8700.86,3947.04],[-11481.3,3303.54],[-13863.25,3046.97],[-18699.65,3172.67],[-20664.96,2695.61],[-21470.91,1165.77],[-20990.76,-579.93],[-17666.61,-5254.49],[-17186.47,-7346.64],[-16633.95,-8525.43],[-15384.07,-9789.66],[-13907.82,-10680.44],[-12839.16,-10855.86],[-10412.05,-10540.79],[-7912.47,-10855.66],[-4815.15,-12326.85],[-3157.84,-12808.25],[-196.42,-12637.26],[2656.34,-11710.42],[11033.66,-7553.28],[14185.39,-6446.6]]],lon_lat_rings:[[[103.960785,1.391099],[103.985688,1.385443],[103.999522,1.380316],[104.003429,1.374172],[103.991873,1.354926],[103.974864,1.334459],[103.954356,1.318101],[103.931895,1.311469],[103.907237,1.308743],[103.887706,1.301256],[103.852712,1.277289],[103.846934,1.271918],[103.844086,1.2685],[103.838878,1.266262],[103.82602,1.264309],[103.801606,1.264797],[103.789561,1.26789],[103.784434,1.273871],[103.77589,1.287584],[103.755138,1.297105],[103.730154,1.302924],[103.708751,1.305243],[103.665294,1.304104],[103.647634,1.308417],[103.640391,1.322252],[103.644705,1.338039],[103.674571,1.380316],[103.678884,1.399237],[103.683849,1.409898],[103.695079,1.421332],[103.708344,1.429389],[103.717947,1.430976],[103.739757,1.428127],[103.762218,1.430976],[103.79005,1.444281],[103.804942,1.448635],[103.831554,1.447089],[103.857188,1.438707],[103.932465,1.401109],[103.960785,1.391099]]],geometry_epoch:null,note:"Generalised Natural Earth context; not a historical or 2026 survey coastline.",input_sha256:"ce1ac7036499a0edd641fbc093cd209a98f96a49d2eca8480aaacad35138a7f6"}},31067,e=>{"use strict";function t(){return(t=Object.assign.bind()).apply(null,arguments)}e.s(["default",()=>t])},60099,43216,e=>{"use strict";let t,i,r,n;var o=e.i(31067),a=e.i(71645),s=e.i(88014),l=e.i(90072),c=e.i(48546),d=e.i(94800);let u=new l.Vector3,f=new l.Vector3,p=new l.Vector3,h=new l.Vector2;function m(e,t,i){let r=u.setFromMatrixPosition(e.matrixWorld);r.project(t);let n=i.width/2,o=i.height/2;return[r.x*n+n,-(r.y*o)+o]}let v=e=>1e-10>Math.abs(e)?0:e;function y(e,t,i=""){let r="matrix3d(";for(let i=0;16!==i;i++)r+=v(t[i]*e.elements[i])+(15!==i?",":")");return i+r}let g=(r=[1,-1,1,1,1,-1,1,1,1,-1,1,1,1,-1,1,1],e=>y(e,r)),x=(n=e=>[1/e,1/e,1/e,1,-1/e,-1/e,-1/e,-1,1/e,1/e,1/e,1,1,1,1,1],(e,t)=>y(e,n(t),"translate(-50%,-50%)")),w=a.forwardRef(({children:e,eps:t=.001,style:i,className:r,prepend:n,center:y,fullscreen:w,portal:S,distanceFactor:b,sprite:E=!1,transform:M=!1,occlude:_,onOcclude:A,castShadow:L,receiveShadow:P,material:z,geometry:U,zIndexRange:C=[0x1000037,0],calculatePosition:B=m,as:O="div",wrapperClass:T,pointerEvents:D="auto",...R},I)=>{let{gl:W,camera:j,scene:V,size:H,raycaster:N,events:F,viewport:$}=(0,c.useThree)(),[G]=a.useState(()=>document.createElement(O)),k=a.useRef(null),q=a.useRef(null),K=a.useRef(0),J=a.useRef([0,0]),X=a.useRef(null),Z=a.useRef(null),Q=(null==S?void 0:S.current)||F.connected||W.domElement.parentNode,Y=a.useRef(null),ee=a.useRef(!1),et=a.useMemo(()=>{var e;return _&&"blending"!==_||Array.isArray(_)&&_.length&&(e=_[0])&&"object"==typeof e&&"current"in e},[_]);a.useLayoutEffect(()=>{let e=W.domElement;_&&"blending"===_?(e.style.zIndex=`${Math.floor(C[0]/2)}`,e.style.position="absolute",e.style.pointerEvents="none"):(e.style.zIndex=null,e.style.position=null,e.style.pointerEvents=null)},[_]),a.useLayoutEffect(()=>{if(q.current){let e=k.current=s.createRoot(G);if(V.updateMatrixWorld(),M)G.style.cssText="position:absolute;top:0;left:0;pointer-events:none;overflow:hidden;";else{let e=B(q.current,j,H);G.style.cssText=`position:absolute;top:0;left:0;transform:translate3d(${e[0]}px,${e[1]}px,0);transform-origin:0 0;`}return Q&&(n?Q.prepend(G):Q.appendChild(G)),()=>{Q&&Q.removeChild(G),e.unmount()}}},[Q,M]),a.useLayoutEffect(()=>{T&&(G.className=T)},[T]);let ei=a.useMemo(()=>M?{position:"absolute",top:0,left:0,width:H.width,height:H.height,transformStyle:"preserve-3d",pointerEvents:"none"}:{position:"absolute",transform:y?"translate3d(-50%,-50%,0)":"none",...w&&{top:-H.height/2,left:-H.width/2,width:H.width,height:H.height},...i},[i,y,w,H,M]),er=a.useMemo(()=>({position:"absolute",pointerEvents:D}),[D]);a.useLayoutEffect(()=>{var t,n;ee.current=!1,M?null==(t=k.current)||t.render(a.createElement("div",{ref:X,style:ei},a.createElement("div",{ref:Z,style:er},a.createElement("div",{ref:I,className:r,style:i,children:e})))):null==(n=k.current)||n.render(a.createElement("div",{ref:I,style:ei,className:r,children:e}))});let en=a.useRef(!0);(0,d.useFrame)(e=>{if(q.current){j.updateMatrixWorld(),q.current.updateWorldMatrix(!0,!1);let e=M?J.current:B(q.current,j,H);if(M||Math.abs(K.current-j.zoom)>t||Math.abs(J.current[0]-e[0])>t||Math.abs(J.current[1]-e[1])>t){var i;let t,r,n,o,a=(i=q.current,t=u.setFromMatrixPosition(i.matrixWorld),r=f.setFromMatrixPosition(j.matrixWorld),n=t.sub(r),o=j.getWorldDirection(p),n.angleTo(o)>Math.PI/2),s=!1;et&&(Array.isArray(_)?s=_.map(e=>e.current):"blending"!==_&&(s=[V]));let c=en.current;s?en.current=function(e,t,i,r){let n=u.setFromMatrixPosition(e.matrixWorld),o=n.clone();o.project(t),h.set(o.x,o.y),i.setFromCamera(h,t);let a=i.intersectObjects(r,!0);if(a.length){let e=a[0].distance;return n.distanceTo(i.ray.origin)<e}return!0}(q.current,j,N,s)&&!a:en.current=!a,c!==en.current&&(A?A(!en.current):G.style.display=en.current?"block":"none");let d=Math.floor(C[0]/2),m=_?et?[C[0],d]:[d-1,0]:C;if(G.style.zIndex=`${function(e,t,i){if(t instanceof l.PerspectiveCamera||t instanceof l.OrthographicCamera){let r=u.setFromMatrixPosition(e.matrixWorld),n=f.setFromMatrixPosition(t.matrixWorld),o=r.distanceTo(n),a=(i[1]-i[0])/(t.far-t.near),s=i[1]-a*t.far;return Math.round(a*o+s)}}(q.current,j,m)}`,M){let[e,t]=[H.width/2,H.height/2],i=j.projectionMatrix.elements[5]*t,{isOrthographicCamera:r,top:n,left:o,bottom:a,right:s}=j,l=g(j.matrixWorldInverse),c=r?`scale(${i})translate(${v(-(s+o)/2)}px,${v((n+a)/2)}px)`:`translateZ(${i}px)`,d=q.current.matrixWorld;E&&((d=j.matrixWorldInverse.clone().transpose().copyPosition(d).scale(q.current.scale)).elements[3]=d.elements[7]=d.elements[11]=0,d.elements[15]=1),G.style.width=H.width+"px",G.style.height=H.height+"px",G.style.perspective=r?"":`${i}px`,X.current&&Z.current&&(X.current.style.transform=`${c}${l}translate(${e}px,${t}px)`,Z.current.style.transform=x(d,1/((b||10)/400)))}else{let t=void 0===b?1:function(e,t){if(t instanceof l.OrthographicCamera)return t.zoom;if(!(t instanceof l.PerspectiveCamera))return 1;{let i=u.setFromMatrixPosition(e.matrixWorld),r=f.setFromMatrixPosition(t.matrixWorld);return 1/(2*Math.tan(t.fov*Math.PI/180/2)*i.distanceTo(r))}}(q.current,j)*b;G.style.transform=`translate3d(${e[0]}px,${e[1]}px,0) scale(${t})`}J.current=e,K.current=j.zoom}}if(!et&&Y.current&&!ee.current)if(M){if(X.current){let e=X.current.children[0];if(null!=e&&e.clientWidth&&null!=e&&e.clientHeight){let{isOrthographicCamera:t}=j;if(t||U)R.scale&&(Array.isArray(R.scale)?R.scale instanceof l.Vector3?Y.current.scale.copy(R.scale.clone().divideScalar(1)):Y.current.scale.set(1/R.scale[0],1/R.scale[1],1/R.scale[2]):Y.current.scale.setScalar(1/R.scale));else{let t=(b||10)/400,i=e.clientWidth*t,r=e.clientHeight*t;Y.current.scale.set(i,r,1)}ee.current=!0}}}else{let t=G.children[0];if(null!=t&&t.clientWidth&&null!=t&&t.clientHeight){let e=1/$.factor,i=t.clientWidth*e,r=t.clientHeight*e;Y.current.scale.set(i,r,1),ee.current=!0}Y.current.lookAt(e.camera.position)}});let eo=a.useMemo(()=>({vertexShader:M?void 0:`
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
      `}),[M]);return a.createElement("group",(0,o.default)({},R,{ref:q}),_&&!et&&a.createElement("mesh",{castShadow:L,receiveShadow:P,ref:Y},U||a.createElement("planeGeometry",null),z||a.createElement("shaderMaterial",{side:l.DoubleSide,vertexShader:eo.vertexShader,fragmentShader:eo.fragmentShader})))});e.s(["Html",0,w],60099);var S=l,b=l;let E=new b.Box3,M=new b.Vector3;class _ extends b.InstancedBufferGeometry{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry",this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute("position",new b.Float32BufferAttribute([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute("uv",new b.Float32BufferAttribute([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,i=this.attributes.instanceEnd;return void 0!==t&&(t.applyMatrix4(e),i.applyMatrix4(e),t.needsUpdate=!0),null!==this.boundingBox&&this.computeBoundingBox(),null!==this.boundingSphere&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let i=new b.InstancedInterleavedBuffer(t,6,1);return this.setAttribute("instanceStart",new b.InterleavedBufferAttribute(i,3,0)),this.setAttribute("instanceEnd",new b.InterleavedBufferAttribute(i,3,3)),this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e,t=3){let i;e instanceof Float32Array?i=e:Array.isArray(e)&&(i=new Float32Array(e));let r=new b.InstancedInterleavedBuffer(i,2*t,1);return this.setAttribute("instanceColorStart",new b.InterleavedBufferAttribute(r,t,0)),this.setAttribute("instanceColorEnd",new b.InterleavedBufferAttribute(r,t,t)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new b.WireframeGeometry(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){null===this.boundingBox&&(this.boundingBox=new b.Box3);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;void 0!==e&&void 0!==t&&(this.boundingBox.setFromBufferAttribute(e),E.setFromBufferAttribute(t),this.boundingBox.union(E))}computeBoundingSphere(){null===this.boundingSphere&&(this.boundingSphere=new b.Sphere),null===this.boundingBox&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(void 0!==e&&void 0!==t){let i=this.boundingSphere.center;this.boundingBox.getCenter(i);let r=0;for(let n=0,o=e.count;n<o;n++)M.fromBufferAttribute(e,n),r=Math.max(r,i.distanceToSquared(M)),M.fromBufferAttribute(t,n),r=Math.max(r,i.distanceToSquared(M));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}applyMatrix(e){return console.warn("THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4()."),this.applyMatrix4(e)}}var A=l,L=e.i(8560),P=e.i(31497);class z extends A.ShaderMaterial{constructor(e){super({type:"LineMaterial",uniforms:A.UniformsUtils.clone(A.UniformsUtils.merge([L.UniformsLib.common,L.UniformsLib.fog,{worldUnits:{value:1},linewidth:{value:1},resolution:{value:new A.Vector2(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}}])),vertexShader:`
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
			`,clipping:!0}),this.isLineMaterial=!0,this.onBeforeCompile=function(){this.transparent?this.defines.USE_LINE_COLOR_ALPHA="1":delete this.defines.USE_LINE_COLOR_ALPHA},Object.defineProperties(this,{color:{enumerable:!0,get:function(){return this.uniforms.diffuse.value},set:function(e){this.uniforms.diffuse.value=e}},worldUnits:{enumerable:!0,get:function(){return"WORLD_UNITS"in this.defines},set:function(e){!0===e?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}},linewidth:{enumerable:!0,get:function(){return this.uniforms.linewidth.value},set:function(e){this.uniforms.linewidth.value=e}},dashed:{enumerable:!0,get:function(){return"USE_DASH"in this.defines},set(e){!!e!="USE_DASH"in this.defines&&(this.needsUpdate=!0),!0===e?this.defines.USE_DASH="":delete this.defines.USE_DASH}},dashScale:{enumerable:!0,get:function(){return this.uniforms.dashScale.value},set:function(e){this.uniforms.dashScale.value=e}},dashSize:{enumerable:!0,get:function(){return this.uniforms.dashSize.value},set:function(e){this.uniforms.dashSize.value=e}},dashOffset:{enumerable:!0,get:function(){return this.uniforms.dashOffset.value},set:function(e){this.uniforms.dashOffset.value=e}},gapSize:{enumerable:!0,get:function(){return this.uniforms.gapSize.value},set:function(e){this.uniforms.gapSize.value=e}},opacity:{enumerable:!0,get:function(){return this.uniforms.opacity.value},set:function(e){this.uniforms.opacity.value=e}},resolution:{enumerable:!0,get:function(){return this.uniforms.resolution.value},set:function(e){this.uniforms.resolution.value.copy(e)}},alphaToCoverage:{enumerable:!0,get:function(){return"USE_ALPHA_TO_COVERAGE"in this.defines},set:function(e){!!e!="USE_ALPHA_TO_COVERAGE"in this.defines&&(this.needsUpdate=!0),!0===e?(this.defines.USE_ALPHA_TO_COVERAGE="",this.extensions.derivatives=!0):(delete this.defines.USE_ALPHA_TO_COVERAGE,this.extensions.derivatives=!1)}}}),this.setValues(e)}}let U=P.version>=125?"uv1":"uv2",C=new S.Vector4,B=new S.Vector3,O=new S.Vector3,T=new S.Vector4,D=new S.Vector4,R=new S.Vector4,I=new S.Vector3,W=new S.Matrix4,j=new S.Line3,V=new S.Vector3,H=new S.Box3,N=new S.Sphere,F=new S.Vector4;function $(e,t,r){return F.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),F.multiplyScalar(1/F.w),F.x=i/r.width,F.y=i/r.height,F.applyMatrix4(e.projectionMatrixInverse),F.multiplyScalar(1/F.w),Math.abs(Math.max(F.x,F.y))}class G extends S.Mesh{constructor(e=new _,t=new z({color:0xffffff*Math.random()})){super(e,t),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,i=e.attributes.instanceEnd,r=new Float32Array(2*t.count);for(let e=0,n=0,o=t.count;e<o;e++,n+=2)B.fromBufferAttribute(t,e),O.fromBufferAttribute(i,e),r[n]=0===n?0:r[n-1],r[n+1]=r[n]+B.distanceTo(O);let n=new S.InstancedInterleavedBuffer(r,2,1);return e.setAttribute("instanceDistanceStart",new S.InterleavedBufferAttribute(n,1,0)),e.setAttribute("instanceDistanceEnd",new S.InterleavedBufferAttribute(n,1,1)),this}raycast(e,r){let n,o,a=this.material.worldUnits,s=e.camera;null!==s||a||console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');let l=void 0!==e.params.Line2&&e.params.Line2.threshold||0;t=e.ray;let c=this.matrixWorld,d=this.geometry,u=this.material;if(i=u.linewidth+l,null===d.boundingSphere&&d.computeBoundingSphere(),N.copy(d.boundingSphere).applyMatrix4(c),a)n=.5*i;else{let e=Math.max(s.near,N.distanceToPoint(t.origin));n=$(s,e,u.resolution)}if(N.radius+=n,!1!==t.intersectsSphere(N)){if(null===d.boundingBox&&d.computeBoundingBox(),H.copy(d.boundingBox).applyMatrix4(c),a)o=.5*i;else{let e=Math.max(s.near,H.distanceToPoint(t.origin));o=$(s,e,u.resolution)}H.expandByScalar(o),!1!==t.intersectsBox(H)&&(a?function(e,r){let n=e.matrixWorld,o=e.geometry,a=o.attributes.instanceStart,s=o.attributes.instanceEnd,l=Math.min(o.instanceCount,a.count);for(let o=0;o<l;o++){j.start.fromBufferAttribute(a,o),j.end.fromBufferAttribute(s,o),j.applyMatrix4(n);let l=new S.Vector3,c=new S.Vector3;t.distanceSqToSegment(j.start,j.end,c,l),c.distanceTo(l)<.5*i&&r.push({point:c,pointOnLine:l,distance:t.origin.distanceTo(c),object:e,face:null,faceIndex:o,uv:null,[U]:null})}}(this,r):function(e,r,n){let o=r.projectionMatrix,a=e.material.resolution,s=e.matrixWorld,l=e.geometry,c=l.attributes.instanceStart,d=l.attributes.instanceEnd,u=Math.min(l.instanceCount,c.count),f=-r.near;t.at(1,R),R.w=1,R.applyMatrix4(r.matrixWorldInverse),R.applyMatrix4(o),R.multiplyScalar(1/R.w),R.x*=a.x/2,R.y*=a.y/2,R.z=0,I.copy(R),W.multiplyMatrices(r.matrixWorldInverse,s);for(let r=0;r<u;r++){if(T.fromBufferAttribute(c,r),D.fromBufferAttribute(d,r),T.w=1,D.w=1,T.applyMatrix4(W),D.applyMatrix4(W),T.z>f&&D.z>f)continue;if(T.z>f){let e=T.z-D.z,t=(T.z-f)/e;T.lerp(D,t)}else if(D.z>f){let e=D.z-T.z,t=(D.z-f)/e;D.lerp(T,t)}T.applyMatrix4(o),D.applyMatrix4(o),T.multiplyScalar(1/T.w),D.multiplyScalar(1/D.w),T.x*=a.x/2,T.y*=a.y/2,D.x*=a.x/2,D.y*=a.y/2,j.start.copy(T),j.start.z=0,j.end.copy(D),j.end.z=0;let l=j.closestPointToPointParameter(I,!0);j.at(l,V);let u=S.MathUtils.lerp(T.z,D.z,l),p=u>=-1&&u<=1,h=I.distanceTo(V)<.5*i;if(p&&h){j.start.fromBufferAttribute(c,r),j.end.fromBufferAttribute(d,r),j.start.applyMatrix4(s),j.end.applyMatrix4(s);let i=new S.Vector3,o=new S.Vector3;t.distanceSqToSegment(j.start,j.end,o,i),n.push({point:o,pointOnLine:i,distance:t.origin.distanceTo(o),object:e,face:null,faceIndex:r,uv:null,[U]:null})}}}(this,s,r))}}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(C),this.material.uniforms.resolution.value.set(C.z,C.w))}}class k extends _{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(e){let t=e.length-3,i=new Float32Array(2*t);for(let r=0;r<t;r+=3)i[2*r]=e[r],i[2*r+1]=e[r+1],i[2*r+2]=e[r+2],i[2*r+3]=e[r+3],i[2*r+4]=e[r+4],i[2*r+5]=e[r+5];return super.setPositions(i),this}setColors(e,t=3){let i=e.length-t,r=new Float32Array(2*i);if(3===t)for(let n=0;n<i;n+=t)r[2*n]=e[n],r[2*n+1]=e[n+1],r[2*n+2]=e[n+2],r[2*n+3]=e[n+3],r[2*n+4]=e[n+4],r[2*n+5]=e[n+5];else for(let n=0;n<i;n+=t)r[2*n]=e[n],r[2*n+1]=e[n+1],r[2*n+2]=e[n+2],r[2*n+3]=e[n+3],r[2*n+4]=e[n+4],r[2*n+5]=e[n+5],r[2*n+6]=e[n+6],r[2*n+7]=e[n+7];return super.setColors(r,t),this}fromLine(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}}class q extends G{constructor(e=new k,t=new z({color:0xffffff*Math.random()})){super(e,t),this.isLine2=!0,this.type="Line2"}}let K=a.forwardRef(function({points:e,color:t=0xffffff,vertexColors:i,linewidth:r,lineWidth:n,segments:s,dashed:d,...u},f){var p,h;let m=(0,c.useThree)(e=>e.size),v=a.useMemo(()=>s?new G:new q,[s]),[y]=a.useState(()=>new z),g=(null==i||null==(p=i[0])?void 0:p.length)===4?4:3,x=a.useMemo(()=>{let r=s?new _:new k,n=e.map(e=>{let t=Array.isArray(e);return e instanceof l.Vector3||e instanceof l.Vector4?[e.x,e.y,e.z]:e instanceof l.Vector2?[e.x,e.y,0]:t&&3===e.length?[e[0],e[1],e[2]]:t&&2===e.length?[e[0],e[1],0]:e});if(r.setPositions(n.flat()),i){t=0xffffff;let e=i.map(e=>e instanceof l.Color?e.toArray():e);r.setColors(e.flat(),g)}return r},[e,s,i,g]);return a.useLayoutEffect(()=>{v.computeLineDistances()},[e,v]),a.useLayoutEffect(()=>{d?y.defines.USE_DASH="":delete y.defines.USE_DASH,y.needsUpdate=!0},[d,y]),a.useEffect(()=>()=>{x.dispose(),y.dispose()},[x]),a.createElement("primitive",(0,o.default)({object:v,ref:f},u),a.createElement("primitive",{object:x,attach:"geometry"}),a.createElement("primitive",(0,o.default)({object:y,attach:"material",color:t,vertexColors:!!i,resolution:[m.width,m.height],linewidth:null!=(h=null!=r?r:n)?h:1,dashed:d,transparent:4===g},u)))});e.s(["Line",0,K],43216)},48546,e=>{"use strict";var t=e.i(70950);e.s(["useThree",()=>t.C])},94800,e=>{"use strict";var t=e.i(70950);e.s(["useFrame",()=>t.D])},31497,e=>{"use strict";let t=parseInt(e.i(90072).REVISION.replace(/\D+/g,""));e.s(["version",0,t])}]);