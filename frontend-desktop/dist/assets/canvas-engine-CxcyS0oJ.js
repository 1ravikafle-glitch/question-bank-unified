let j={},se=null;function De(e={}){j={...e},se=null}function Ge(){return se??(se=(async()=>{if(j.canvasKit)return j.canvasKit;if(typeof j.load=="function")return j.load();let e=j.init??globalThis.CanvasKitInit;if(typeof e!="function"){const n="canvaskit-wasm";try{e=(await import(n)).default}catch(t){throw new Error("CanvasKit is not available. Install the optional peer dependency canvaskit-wasm and call configureCanvasKit({init, locateFile}), or load canvaskit.js with a <script> tag.",{cause:t})}}return e(j.locateFile?{locateFile:j.locateFile}:void 0)})()),se}function ve(e,n){const t={},i={};let a=!1;try{for(const r of["material","content","endpoint"]){const o=n[r];if(typeof o!="string")throw new TypeError(`Missing ${r} SkSL source`);let c="";const w=e.RuntimeEffect.Make(o,y=>{c=y});if(!w)throw new Error(`${r}: ${c}`);t[r]=w;const S=Array.from({length:w.getUniformCount()},(y,v)=>({name:w.getUniformName(v),...w.getUniform(v)}));i[r]={layout:S,keys:new Set(S.map(y=>y.name)),count:w.getUniformFloatCount(),children:[...o.matchAll(/uniform\s+shader\s+(\w+)\s*;/g)].map(y=>y[1])}}}catch(r){throw Object.values(t).forEach(o=>o.delete()),r}return{shader(r,o,c){if(a)throw new Error("Glass effects disposed");const w=t[r];if(!w)throw new RangeError(`Unknown pass: ${r}`);const S=i[r],y=new Float32Array(S.count);for(const p of S.layout){const z=p.name,l=o[z],u=typeof l=="number"?[l]:l,f=p.rows*p.columns;if(!u||u.length!==f||!Array.from(u).every(Number.isFinite))throw new TypeError(`${z} requires ${f} finite components`);y.set(u,p.slot)}for(const p of Object.keys(o))if(!S.keys.has(p))throw new TypeError(`Unknown uniform: ${p}`);const v=S.children.map(p=>{if(!(c!=null&&c[p]))throw new TypeError(`Missing shader child: ${p}`);return c[p]});for(const p of Object.keys(c))if(!S.children.includes(p))throw new TypeError(`Unknown child: ${p}`);return w.makeShaderWithChildren(y,v)},layout(r){if(a)throw new Error("Glass effects disposed");if(!t[r])throw new RangeError(`Unknown pass: ${r}`);return i[r].layout.map(c=>({...c}))},dispose(){a||(a=!0,Object.values(t).forEach(r=>r.delete()))}}}function V(e,{width:n,height:t,pad:i=32,magnification:a=1.25}){if(![n,t,i,a].every(Number.isFinite)||n<=0||t<=0||i<0||a<1||a>2.5)throw new RangeError("Invalid material geometry");const r=Object.fromEntries(e.layout("material").map(o=>[o.name,o.columns*o.rows===1?0:Array(o.columns*o.rows).fill(0)]));return Object.assign(r,{uSize:[n,t],uPad:i,uBackdrop:[0,0,n+2*i,t+2*i],uRadii:Array(4).fill(Math.min(n,t)/2),uRefractBand:24,uRefractDepth:12,uIor:1.5,uBevelPower:2,uCornerPower:2,uFieldRange:1,uFieldScale:1,uBevel:2,uLight:[0,-1],uSpecularPow:4,uCounterLight:1,uEdgeLight:1,uTint:[1,1,1,0],uProfile:3,uFormation:1,uHeldLens:1,uHeldMagnification:1-1/a,uFineShare:1,uWideScale:.25,uTouch:[n/2,t/2],uMaterialize:1,uPoseA:[1,0,0,1],uPoseAInv:[1,0,0,1],uPoseD:[1,1,1,0]}),r}const ke=[[0,.435],[31,.514],[50,.565],[62,.6],[100,.733]],Ae=[[0,.416],[29,.439],[50,.451],[62,.51],[86,.655],[100,.737]];function ze(e,n){let t=0;for(;t<e.length-2&&e[t+1][0]<=n;)t++;const[i,a]=e[t],[r,o]=e[t+1];return a+(o-a)*(n-i)/(r-i)}function Fe(e,{width:n,height:t,pad:i=2,radius:a=20,density:r=1,dark:o=!1,tintAmount:c=50,materialize:w=1,reducedTransparency:S=0,increasedContrast:y=0,tint:v=null,light:p=[-.35,-.94]}){if(![r,c,w,S,y].every(Number.isFinite)||r<=0||c<0||c>100||[w,S,y].some(m=>m<0||m>1)||typeof o!="boolean")throw new RangeError("Invalid material options: positive density, tint 0..100, preferences 0..1, boolean dark required");const z=Array.from(p??[]);if(z.length!==2||z.some(m=>!Number.isFinite(m)))throw new RangeError("Light requires two finite components");const l=v==null?null:Array.from(v);if(l&&(l.length!==4||l.some(m=>!Number.isFinite(m)||m<0||m>1)))throw new RangeError("Tint requires four sRGB components between 0 and 1");const u=typeof a=="number"?Array(4).fill(a):Array.from(a??[]);if(u.length!==4||u.some(m=>!Number.isFinite(m)||m<0))throw new RangeError("Radius requires one or four nonnegative finite pixel values");const f=V(e,{width:n,height:t,pad:i,magnification:1}),h=c/100,s=Math.min(n,t)/2,d=u.map(m=>Math.min(m,s)),g=o?0:241/255;return Object.assign(f,{uRadii:d,uRefractBand:.6*Math.max(...d),uRefractDepth:14*r,uProfile:1,uFormation:0,uHeldLens:0,uHeldMagnification:0,uHeldGlow:1,uAberration:.07,uBlur:(.5+1.5*h*h)/.6*r,uWideKernel:10*r,uFineShare:.95*Math.pow(1-h,1.5),uTint:[g,g,g,Math.round(ze(o?Ae:ke,c)*255)/255],uLift:o?35/255:0,uBevel:1.33*r,uBevelPeak:.25,uSpecular:.25,uSpecularPow:6,uCounterLight:1,uEdgeLight:0,uLight:z,uLegibility:.6,uScale:Math.max(0,Math.min(1,(Math.min(n,t)/r-56)/264)),uMaterialize:w,uFrost:S,uContrast:y}),l&&(f.uTint=l.map(m=>Math.round(m*255)/255)),f}const Pe=`uniform shader sharp;
uniform shader wide;
uniform float2 origin;
uniform float strip;
uniform float threshold;
half4 main(float2 p) {
  if(p.y>=threshold) return wide.eval(float2(p.x,p.y-strip)*4.0+origin);
  return sharp.eval(p+origin);
}`;function le(e){const n=e.RuntimeEffect.Make(Pe);if(!n)throw new Error("Could not compile backdrop coordinate adapter");let t=null;function i(){t==null||t.image.delete(),t=null}return{reset:i,shader(a,r,o,c,w){var p,z;if(!(w>=1)){const l=r.makeShaderOptions(e.TileMode.Clamp,e.TileMode.Clamp,e.FilterMode.Linear,e.MipmapMode.None);try{const u=Math.max(1,r.height()-c+1),f=u+Math.max(0,c/4)+1;return{strip:f,shader:n.makeShaderWithChildren(new Float32Array([o,c,f,u]),[l,l])}}finally{l.delete()}}const S=t&&(t.canvas===a||((z=(p=t.canvas).isAliasOf)==null?void 0:z.call(p,a)));if(!t||t.source!==r||!S||t.sigma!==w){i();const l=Math.ceil(r.width()/4),u=Math.ceil(r.height()/4),f=a.makeSurface({width:l,height:u,colorType:e.ColorType.RGBA_8888,alphaType:e.AlphaType.Premul,colorSpace:e.ColorSpace.SRGB});if(!f)throw new Error("Could not allocate the glass tone buffer");let h,s,d;try{h=new e.Paint,s=e.ImageFilter.MakeBlur(w,w,e.TileMode.Clamp,null);const g=f.getCanvas();g.clear(e.TRANSPARENT),g.scale(.25,.25),d=r.makeShaderOptions(e.TileMode.Clamp,e.TileMode.Clamp,e.FilterMode.Linear,e.MipmapMode.None),h.setShader(d),h.setImageFilter(s),g.drawPaint(h),f.flush(),t={source:r,canvas:a,sigma:w,image:f.makeImageSnapshot()}}finally{h==null||h.delete(),s==null||s.delete(),d==null||d.delete(),f.delete()}}const y=r.makeShaderOptions(e.TileMode.Clamp,e.TileMode.Clamp,e.FilterMode.Linear,e.MipmapMode.None);let v;try{v=t.image.makeShaderOptions(e.TileMode.Clamp,e.TileMode.Clamp,e.FilterMode.Linear,e.MipmapMode.None,e.Matrix.scaled(4,4));const l=Math.max(1,r.height()-c+1),u=l+Math.max(0,c/4)+1;return{strip:u,shader:n.makeShaderWithChildren(new Float32Array([o,c,u,l]),[y,v])}}finally{y.delete(),v==null||v.delete()}},dispose(){i(),n.delete()}}}const Be=Object.freeze({material:`
uniform shader content;        // padded backdrop, opaque by construction, unblurred
uniform shader field;          // sampled distance field, used only when uShapeKind is 1

uniform float2  uSize;         // panel size, px (not counting padding)
uniform float   uPad;          // px of backdrop recorded beyond each edge
uniform float4  uBackdrop;     // l, t, r, b of the region that actually holds recorded pixels
uniform float3  uBase;         // opaque ground the backdrop is painted on
uniform float4  uRadii;        // corner radii: top-left, top-right, bottom-right, bottom-left
uniform float4  uFuse;         // a rounded rect this shape fuses with: centre x, y, half width, half height
uniform float2  uFuseShape;    // that rect's corner radius, and the fusion width; width 0 disables it

uniform float   uRefractBand;  // px from the rim over which refraction acts
uniform float   uRefractDepth; // px of displacement at the rim
uniform float   uIor;          // index of refraction; shapes the falloff, not its magnitude
uniform float   uBevelPower;   // bevel profile exponent: 2 a circular arc, 4 squircle-matched
uniform float   uCornerPower;  // OUTLINE corner exponent: 2 a circular arc, 4 an Apple squircle
uniform float   uShapeKind;    // 0 analytic rounded rect, 1 sampled field
uniform float   uFieldRange;   // px the sampled field's 0..1 range spans, centred on zero
uniform float   uFieldScale;   // layer px -> field texel; the field is stored downscaled
uniform float   uAberration;   // per-channel split as a fraction of the displacement
uniform float   uMirror;       // amplitude of the mirrored edge band (legacy profile only)
uniform float   uBlur;         // px radius of the fine interior scatter, tapering to 0 at the rim

uniform float   uProfile;      // 0 the legacy Snell bevel, 1 the measured fold lens (MODEL.md section 5)
uniform float   uFormation;    // measured lens: 0 a committed pull (small inward offset), 1 the fully formed fold
uniform float   uHeldLens;     // GlassProfile.Held: how far the tab-bar lens has formed, 0 to 1
uniform float   uHeldMagnification; // interior zoom of the held lens at full formation (GlassStyle.heldMagnification)
uniform float   uHeldGlow;     // share of the held lens inward rim glow that is drawn (GlassStyle.heldGlow)
uniform float   uFoldCorners;  // 0 folds every edge, 1 only corner arcs (GlassStyle.foldAtCorners); 1 + c also lenses the arcs at rest by c (GlassStyle.capFold)
uniform float   uRimMirror;    // reflective rim band fraction for the measured family; 0 the fold (GlassStyle.rimMirror)
uniform float   uRimMirrorGain; // mirrored depth per unit of band; 0 or 1 the plain mirror (GlassStyle.rimMirrorGain)
uniform float   uHeldGlowFloor; // 0 adds the held glow, 1 lays it as a floor under darker glass (GlassStyle.heldGlowFloor)
uniform float   uSoftDetail;   // 0 the along-axis high-pass with a dithered scatter, 1 a plain soft copy (GlassStyle.softDetail)
uniform float   uHeldEdgeTone; // grey of the held lens's outermost pixels, drawn as a line; 0 off (GlassStyle.heldEdgeTone)
uniform float   uHeldGlowReach; // px the held glow reaches inward; 0 uses the bevel (GlassStyle.heldGlowReach)
uniform float   uHeldEdgeRecovery; // layer-pixel recovery length; 0 preserves the narrow side contour
uniform float   uRestMap;      // resting-corner source map: 0 legacy, 1 the measured table (GlassRestMap)
uniform float   uWideStrip;    // layer row where a quarter-scale blurred copy of the backdrop starts; 0 disables it
uniform float   uWideScale;    // scale of that copy (0.25)
uniform float   uFineShare;    // share of fine detail in the backdrop term, w(t) = 0.78 (1 - t/100)
uniform float   uWideKernel;   // px sigma of the wide kernel; also the fine term's spread across the element
uniform float   uLift;         // fixed luminance lift after the tint (the dark material's 35/255)
uniform float   uLiftAdapt;    // how far the lift falls with the wide-kernel luma (system backdrops: 0.864)

uniform float   uBevel;        // px width of the lit bevel (uRefractBand is 4-7x this)
uniform float2  uLight;        // unit vector toward the key light
uniform float   uSpecular;     // rim highlight intensity, 0..1
uniform float   uSpecularPow;  // rim highlight tightness
uniform float   uCounterLight; // how much of the key light reaches the side facing away, 0..1
uniform float   uEdgeLight;    // brightness of the outermost line relative to the bevel lobe
uniform float   uBevelPeak;    // where in the bevel the highlight peaks: 0 at the edge (chamfer), 0.4 inside (bead)
uniform float   uEdgeShadow;   // dark separating contour at the outermost pixel, 0..1
uniform float   uCapEdgeShadow; // the contour times 1 + this x nx^2: darker where it faces sideways (GlassStyle.capEdgeShadow)
uniform float2  uOuterContour;  // x: the dark contour outside the outline at the unlit sides, y: its share at the lit poles (GlassStyle.outerContour)
uniform float   uRimSoft;      // px the compressed rim image is smeared along the normal
uniform float   uTintAbsorb;   // 0 tint as a blend, 1 tint as an absorbing medium
uniform float   uFresnel;      // Schlick rim reflectance gain
uniform float   uHiChroma;     // how much of the highlight is lightness rather than white
uniform float   uInnerShadow;  // strength of the inner thickness line

uniform float4  uTint;         // rgb + strength
uniform float4  uTintMaskX;   // inverse map from local pixels to native footprint: m00,m01,tx,enabled
uniform float4  uTintMaskY;   // m10,m11,ty,unused; footprint reuses field for pose bodies
uniform float   uAdaptive;     // how far the tint tone-maps against backdrop brightness
uniform float   uLegibility;   // how far local backdrop contrast raises tint strength
uniform float   uScale;        // element-size factor: 0 small and clear, 1 large and opaque
uniform float   uFlip;         // whole-element light/dark inversion, 0..1, decided by the host

uniform float2  uTouch;        // touch point in panel-local px
uniform float   uTouchAmt;     // press amount, 0..1
uniform float   uMaterialize;  // 0 the shader is a pass-through of the backdrop, 1 full material
uniform float   uFrost;        // Reduce Transparency, 0..1
uniform float   uContrast;     // Increase Contrast, 0..1
uniform float   uDebugCoverage;// diagnostic only: 1 = constant magenta times the production coverage, no material

uniform float4  uBody;         // V3 body: left centre x, right centre x, left radius, right radius, in the centred frame
uniform float   uBodyY;        // that body's shared centre y, same frame
uniform float   uBodyKind;     // 1 = V3 two-disk body, 2 = the pose body, 0 = uRadii
uniform float4  uPoseA;        // the 2x2 pose matrix A, row major
uniform float4  uPoseAInv;     // its inverse
uniform float4  uPoseC;        // (cx, cy) reference centre, (bx, by) = k / R
uniform float4  uPoseD;        // (spine, radius, scaleX, band)
uniform float   uEndpointAlpha;// 1 emits the opaque endpoint B1 instead of B1 premultiplied by coverage
uniform float   uEdgeFold;     // straight-run fold strength a in f(u) = u + a (1-u)^3; 0 keeps the shallow rest offset


// The Ln norm. At n = 2 this is \`length\`, so the rounded rect below is bit-identical to a
// circular-cornered one; at n = 4 the corner becomes the superellipse Apple actually uses.
float lnNorm(float2 v, float n) {
    if (n <= 2.001 && n >= 1.999) {
        return length(v);
    }
    return pow(pow(v.x, n) + pow(v.y, n), 1.0 / n);
}

// The outward unit normal of sdRoundRect, in closed form.
//
// Only valid away from the medial axis, where the true gradient is discontinuous; the caller
// checks that before using it. \`gradRadius\` is deliberately larger than the outline's radius,
// which rotates the normal through the corner over a wider arc than the outline turns and
// removes the direction kink where the corner meets the flat run. It does not move the outline.
//
// The closed-form gradient and the wider-radius trick are Kyant0/AndroidLiquidGlass's; the Ln
// corner, the degenerate guards and the caller's medial-axis handling are ours. See NOTICE.
float2 gradRoundRect(float2 p, float2 halfSize, float4 r, float power, float widen) {
    float2 rr = (p.x > 0.0) ? r.yz : r.xw;
    float radius = (p.y > 0.0) ? rr.y : rr.x;
    radius = min(radius, min(halfSize.x, halfSize.y));
    float gradRadius = min(radius * widen, min(halfSize.x, halfSize.y));
    float2 q = abs(p) - halfSize + gradRadius;
    float2 s = float2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
    if (q.x > 0.0 && q.y > 0.0) {
        float L = lnNorm(q, power);
        if (L <= 1e-5) {
            return s * float2(0.70710678, 0.70710678);
        }
        float2 w = float2(
            pow(q.x / L, power - 1.0),
            pow(q.y / L, power - 1.0));
        float wl = length(w);
        return (wl <= 1e-5) ? s * float2(0.70710678, 0.70710678) : s * (w / wl);
    }
    // Flat run: the nearest edge is whichever of the two is closer.
    float ax = step(q.y, q.x);
    return s * float2(ax, 1.0 - ax);
}

// Whether the closed-form normal applies: an analytic shape (no sampled field), a band that stops short
// of the inradius (three quarters of it) so the medial axis is never reached, and no fusion. The same
// decision in every shader; a shader that cannot describe its geometry this way must not call it.
float analyticNormalEligible(float shapeKind, float band, float2 halfSize, float fuseWidth) {
    float inradius = min(halfSize.x, halfSize.y);
    return (shapeKind < 0.5 && band < inradius * 0.75 && fuseWidth <= 0.0) ? 1.0 : 0.0;
}

// The measured lens maps a corner's rim onto the ring inside it, so its normal has to be the true one
// (radial from the corner's centre); the wider arc that smooths the legacy profile's direction kink would
// bend the ring. Axis fade is 1 wherever this applies.
float2 analyticNormal(float2 p, float2 halfSize, float4 r, float power, float profile) {
    return gradRoundRect(p, halfSize, r, power, mix(1.5, 1.0, step(0.5, profile)));
}



float4 bodyQuery(float2 p, float4 uBody, float uBodyY) {
    float clx = uBody.x;
    float crx = uBody.y;
    float rl  = uBody.z;
    float rr  = uBody.w;
    float h   = max(crx - clx, 1e-4);
    float b   = clamp((rl - rr) / h, -0.999999, 0.999999);
    float a   = sqrt(max(1.0 - b * b, 0.0));

    float along = p.x - clx;
    float signY = (p.y >= uBodyY) ? 1.0 : -1.0;
    float perp  = abs(p.y - uBodyY);

    float k = a * along - b * perp;
    if (k < 0.0) {
        float2 w = float2(along, perp);
        float len = length(w);
        float2 n = (len > 1e-5) ? (w / len) : float2(-1.0, 0.0);
        return float4(len - rl, n.x, n.y * signY, 1.0 / max(rl, 1e-4));
    }
    if (k > a * h) {
        float2 w = float2(along - h, perp);
        float len = length(w);
        float2 n = (len > 1e-5) ? (w / len) : float2(1.0, 0.0);
        return float4(len - rr, n.x, n.y * signY, 1.0 / max(rr, 1e-4));
    }
    // The straight tangent run: its outward normal is (b, ±a), which is exactly the direction
    // that makes one line touch both circles.
    return float4(b * along + a * perp - rl, b, a * signY, 0.0);
}

/** The optical band of a body: 0.6 of its smaller end radius, the same ratio a bar uses. */
float bodyBand(float4 uBody) {
    return 0.6 * min(uBody.z, uBody.w);
}

/**
 * How far the nearest boundary feature is an end arc rather than a straight tangent run, 1 to 0,
 * blended over a short geometric distance so the transport profile does not step where the
 * nearest feature changes identity. The blend coordinate is the same \`k\` the query branches on,
 * so it is geometry rather than a screen-space heuristic.
 */
float bodyCorner(float2 p, float4 uBody, float uBodyY) {
    float clx = uBody.x;
    float h   = max(uBody.y - clx, 1e-4);
    float b   = clamp((uBody.z - uBody.w) / h, -0.999999, 0.999999);
    float a   = sqrt(max(1.0 - b * b, 0.0));
    float k   = a * (p.x - clx) - b * abs(p.y - uBodyY);
    float soft = max(0.25 * min(uBody.z, uBody.w), 1.0);
    float left  = 1.0 - smoothstep(0.0, soft, k);
    float right = smoothstep(a * h - soft, a * h, k);
    return clamp(max(left, right), 0.0, 1.0);
}



// The stable inverse of section 6.2. Returns z; \`valid\` is 0 when the discriminant is negative,
// which cannot happen on or inside the body and means "outside coverage", not NaN.
float3 poseInverse(float2 x, float4 uPoseAInv, float4 uPoseC) {
    float2 d = x - uPoseC.xy;
    float2 y = float2(uPoseAInv.x * d.x + uPoseAInv.y * d.y,
                      uPoseAInv.z * d.x + uPoseAInv.w * d.y);
    float2 b = uPoseC.zw;
    float h = dot(b, y);
    float disc = 1.0 + 4.0 * h;
    if (disc < 0.0) return float3(y, 0.0);
    // 2 / (1 + sqrt(1 + 4h)): the root that stays continuous at h = 0 instead of cancelling.
    float lambda = 2.0 / (1.0 + sqrt(disc));
    return float3(lambda * y, 1.0);
}

/**
 * \`(coverageDistance, normalX, normalY, curvature)\` for the pose body, matching the four-vector
 * the old two-disk \`bodyQuery\` returned so the optical passes downstream are unchanged.
 *
 * coverageDistance is the first-order normal-corrected distance \`d/|grad|\`. It is NOT an exact
 * deep Euclidean SDF and is deliberately named for what it is used for.
 */
float4 poseQuery(float2 x, float4 uPoseA, float4 uPoseAInv, float4 uPoseC, float4 uPoseD) {
    float spine  = uPoseD.x;
    float radius = uPoseD.y;
    float scaleX = uPoseD.z;

    float3 zi = poseInverse(x, uPoseAInv, uPoseC);
    float2 z = zi.xy;
    if (zi.z < 0.5) {
        float len = max(length(z), 1e-4);
        return float4(len, z.x / len, z.y / len, 0.0);
    }

    // The canonical capsule. Candidate B evaluates it directly in z, which keeps the piecewise
    // material stretch out of boundary lighting; candidate A evaluates it in q and carries C in
    // the Jacobian below. Both describe the same contour.
    float2 e;
    float halfSpine;
    if (scaleX == 1.0) {
        halfSpine = spine;
        e = float2(z.x - clamp(z.x, -halfSpine, halfSpine), z.y);
    } else {
        float2 q = float2(z.x / max(scaleX, 1e-6), z.y);
        halfSpine = spine / max(scaleX, 1e-6);
        e = float2(q.x - clamp(q.x, -halfSpine, halfSpine), q.y);
    }
    float len = length(e);
    float d = len - radius;
    float2 n0 = (len > 1e-5) ? (e / len) : float2(0.0, 1.0);

    // J = A * DF_k(z) * (C for candidate A);  DF_k(z) = s I + z b^T
    float2 b = uPoseC.zw;
    float s = 1.0 + dot(b, z);
    float j0 = s + z.x * b.x;
    float j1 = z.x * b.y;
    float j2 = z.y * b.x;
    float j3 = s + z.y * b.y;
    if (scaleX != 1.0) { j0 *= scaleX; j2 *= scaleX; }
    float m0 = uPoseA.x * j0 + uPoseA.y * j2;
    float m1 = uPoseA.x * j1 + uPoseA.y * j3;
    float m2 = uPoseA.z * j0 + uPoseA.w * j2;
    float m3 = uPoseA.z * j1 + uPoseA.w * j3;
    float det = m0 * m3 - m1 * m2;
    float invDet = (abs(det) > 1e-9) ? (1.0 / det) : 0.0;
    // grad = J^-T n0, written out rather than left to the reader's transpose.
    float2 g = float2(invDet * (m3 * n0.x - m2 * n0.y),
                      invDet * (-m1 * n0.x + m0 * n0.y));
    float gl = length(g);
    if (gl <= 1e-7) return float4(d, n0.x, n0.y, 0.0);

    // Curvature, transported to first order by the tangential stretch: exact for an affine map,
    // an approximation once the taper is on, which is why it is named transported.
    float kappa = 0.0;
    if (len > 1e-5 && radius > 1e-5) {
        float2 t = float2(-n0.y, n0.x);
        float2 st = float2(m0 * t.x + m1 * t.y, m2 * t.x + m3 * t.y);
        kappa = (1.0 / radius) / max(length(st), 1e-5);
    }
    return float4(d / gl, g.x / gl, g.y / gl, kappa);
}

/** The optical band, precomputed on the CPU as the canonical band under the smallest stretch. */
float poseBand(float4 uPoseD) { return uPoseD.w; }

/**
 * How far the nearest feature is an end cap rather than the straight run, 1 to 0, blended over a
 * short geometric distance so the transport profile does not step where the nearest feature
 * changes identity. Evaluated in z, where the joins are at +-spine whatever the pose is.
 */
float poseCorner(float2 x, float4 uPoseAInv, float4 uPoseC, float4 uPoseD) {
    float3 zi = poseInverse(x, uPoseAInv, uPoseC);
    float spine = uPoseD.x;
    float scaleX = uPoseD.z;
    float zx = (scaleX == 1.0) ? zi.x : (zi.x / max(scaleX, 1e-6));
    float halfSpine = (scaleX == 1.0) ? spine : (spine / max(scaleX, 1e-6));
    float soft = max(0.25 * uPoseD.y, 1.0);
    // Full from where the cap begins, ramping in along the run, as cornerWeight and bodyCorner do;
    // straddling the cap start left the cap's shoulders and a circular body's middle at half.
    return clamp(smoothstep(halfSpine - soft, halfSpine, abs(zx)), 0.0, 1.0);
}


// A rounded rectangle whose corners are Lame curves rather than circular arcs.
//
// Apple's shapes are squircles, and Compose's RoundedCornerShape is a circular arc, so a
// panel drawn with the platform shape and lit by a circular-corner field is subtly wrong at
// exactly the place the eye checks. Swapping the corner's L2 norm for an Ln one fixes the
// outline without changing anything else; the field is no longer a true Euclidean distance in
// the corner, but its zero set is exact and its gradient points the right way, which is all
// the refraction and the lighting read from it.
float sdRoundRect(float2 p, float2 halfSize, float4 r) {
    float2 rr = (p.x > 0.0) ? r.yz : r.xw;
    float radius = (p.y > 0.0) ? rr.y : rr.x;
    radius = min(radius, min(halfSize.x, halfSize.y));
    float2 q = abs(p) - halfSize + radius;
    return min(max(q.x, q.y), 0.0) + lnNorm(max(q, float2(0.0)), uCornerPower) - radius;
}

// Two shapes fused rather than merely overlapped: the polynomial smooth minimum, which pulls
// the surface out by up to k/4 where the two outlines cross and leaves each alone beyond k.
//
// This is what a tab bar does under a finger on iOS 27. The selection lens is proud of the bar,
// and where its outline crosses the bar's the silhouette does not make a crease: it bows out to
// meet it. Measured on the reference at the settled lens, the bar's top edge is 12 px above both
// outlines at the crossing and rejoins the flat run about 40 px away, which is k = 48 px, 16 pt
// (FINDINGS 23).
float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
}


// The sRGB transfer is approximated as gamma 2.0 rather than the exact piecewise 2.4. The error
// is a fraction of a code value, on a term that is itself a highlight, and it buys three squares
// and three square roots in place of six pow calls.
float3 toLinearApprox(float3 c) { return c * c; }
float3 fromLinearApprox(float3 c) { return sqrt(max(c, float3(0.0))); }

float3 linearToOklab(float3 c) {
    float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
    float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
    float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
    float l_ = pow(max(l, 0.0), 0.3333333333);
    float m_ = pow(max(m, 0.0), 0.3333333333);
    float s_ = pow(max(s, 0.0), 0.3333333333);
    return float3(
        0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
        1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
        0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_);
}

float3 oklabToLinear(float3 lab) {
    float l_ = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
    float m_ = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
    float s_ = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
    float l = l_ * l_ * l_;
    float m = m_ * m_ * m_;
    float s = s_ * s_ * s_;
    return float3(
         4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
}

// Apply \`amount\` of highlight to \`col\`. \`chroma\` crossfades between adding white, which is what
// this did before and what the measured presets still do, and raising lightness and chroma in
// Oklab. Lightness is deliberately allowed past its own ceiling: the core of a lobe should still
// clip to white, which is what a specular does, and only the shoulder should stay coloured. That
// asymmetry is most of the difference between glass that glows and a white overlay.
half3 applyHighlight(half3 col, float amount, float chroma) {
    if (amount <= 0.0) {
        return col;
    }
    half3 additive = col + half3(half(amount));
    if (chroma <= 0.0) {
        return additive;
    }
    float3 lab = linearToOklab(toLinearApprox(float3(col)));
    lab.x = lab.x + amount * 0.90;
    lab.yz = lab.yz * (1.0 + amount * 1.20);
    half3 lifted = half3(fromLinearApprox(clamp(oklabToLinear(lab), float3(0.0), float3(1.0))));
    return mix(additive, lifted, half(clamp(chroma, 0.0, 1.0)));
}


// One backdrop sample, bounded by the region that actually holds recorded pixels.
//
// The layer is filled with the ground before the backdrop is drawn into it, so it is opaque by
// construction and any alpha shortfall here is filtering error at its own boundary rather than
// real transparency. Dividing it out reconstructs the colour; compositing toward the ground
// instead paints a halo of the ground colour around every panel.
// The shape, as a signed distance in px: negative inside, zero on the outline.
//
// Rectangles, rounded rectangles, capsules, circles and squircles all have a closed form and
// are evaluated directly. Anything else - a star, a blob, a hand-drawn GenericShape - has no
// closed form, so the host rasterises it once and measures it, and this reads the measurement.
// The two paths are interchangeable from here on: everything downstream asks the same two
// questions of whichever one is in play.
float sdShape(float2 p, float2 halfSize) {
    if (uBodyKind > 0.5) {
        // A selector body joins a neighbour through the same neck (GlassTabBarAccessory.lensFusion).
        float b = (uBodyKind > 1.5) ? poseQuery(p, uPoseA, uPoseAInv, uPoseC, uPoseD).x : bodyQuery(p, uBody, uBodyY).x;
        if (uFuseShape.y > 0.0) {
            b = smin(b, sdRoundRect(p - uFuse.xy, uFuse.zw, float4(uFuseShape.x)), uFuseShape.y);
        }
        return b;
    }
    if (uShapeKind < 0.5) {
        float d = sdRoundRect(p, halfSize, uRadii);
        if (uFuseShape.y > 0.0) {
            d = smin(d, sdRoundRect(p - uFuse.xy, uFuse.zw, float4(uFuseShape.x)), uFuseShape.y);
        }
        return d;
    }
    // Field coordinates are the padded layer's, so undo the centring the caller applied — and
    // then scale into the field's own resolution, which is lower than the layer's because a
    // distance field is smooth and bilinear sampling puts back more than the halving takes out.
    float2 layerCoord = (p + halfSize + float2(uPad)) * uFieldScale;
    float stored = float(field.eval(layerCoord).r);
    return (stored - 0.5) * 2.0 * uFieldRange;
}

half3 backdropAt(float2 p) {
    float2 q = clamp(p, uBackdrop.xy, uBackdrop.zw);
    half4 c = content.eval(q);
    return (c.a > half(0.004)) ? c.rgb / c.a : half3(uBase);
}

float2 rotate(float2 v, float2 rot) {
    return float2(v.x * rot.x - v.y * rot.y, v.x * rot.y + v.y * rot.x);
}

// A cheap per-pixel angle; any hash with no visible structure will do.
float2 tapRotation(float2 coord) {
    float3 q = fract(float3(coord.x, coord.y, coord.x) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    float a = fract((q.x + q.y) * q.z) * 6.2831853;
    return float2(cos(a), sin(a));
}

// Nineteen taps: three rings of six at staggered angles plus the centre. Too few to blur
// legible text on their own, so the whole pattern is rotated per pixel and the ghosts break up
// into noise, which the eye integrates as blur. Only ever called with a radius that falls to
// zero at the rim, so the expensive case never coincides with the case that needs detail.
half3 blurredAt(float2 p, float radius, float2 rot) {
    if (radius < 0.5) {
        return backdropAt(p);
    }
    if (radius < 4.0) {
        // The measured fine kernel is under a point, and a sub-point Gaussian needs no nineteen
        // taps: a rotated square at 0.8 of the radius plus a double-weighted centre is within
        // noise of it and costs a quarter as much. Measured on a Pixel 7 with six panels: the
        // frame time this saves is the difference between the material and the budget.
        float r = radius * 0.8;
        half3 sum = backdropAt(p) * half(2.0);
        sum += backdropAt(p + r * rotate(float2( 1.0,  0.0), rot));
        sum += backdropAt(p + r * rotate(float2( 0.0,  1.0), rot));
        sum += backdropAt(p + r * rotate(float2(-1.0,  0.0), rot));
        sum += backdropAt(p + r * rotate(float2( 0.0, -1.0), rot));
        return sum * half(1.0 / 6.0);
    }
    float inner = radius * 0.55;
    float mid = radius * 0.8;
    half3 sum = backdropAt(p);
    sum += backdropAt(p + inner * rotate(float2( 1.000,  0.000), rot));
    sum += backdropAt(p + inner * rotate(float2( 0.500,  0.866), rot));
    sum += backdropAt(p + inner * rotate(float2(-0.500,  0.866), rot));
    sum += backdropAt(p + inner * rotate(float2(-1.000,  0.000), rot));
    sum += backdropAt(p + inner * rotate(float2(-0.500, -0.866), rot));
    sum += backdropAt(p + inner * rotate(float2( 0.500, -0.866), rot));
    sum += backdropAt(p + radius * rotate(float2( 0.866,  0.500), rot));
    sum += backdropAt(p + radius * rotate(float2( 0.000,  1.000), rot));
    sum += backdropAt(p + radius * rotate(float2(-0.866,  0.500), rot));
    sum += backdropAt(p + radius * rotate(float2(-0.866, -0.500), rot));
    sum += backdropAt(p + radius * rotate(float2( 0.000, -1.000), rot));
    sum += backdropAt(p + radius * rotate(float2( 0.866, -0.500), rot));
    sum += backdropAt(p + mid * rotate(float2( 0.966,  0.259), rot));
    sum += backdropAt(p + mid * rotate(float2( 0.259,  0.966), rot));
    sum += backdropAt(p + mid * rotate(float2(-0.707,  0.707), rot));
    sum += backdropAt(p + mid * rotate(float2(-0.966, -0.259), rot));
    sum += backdropAt(p + mid * rotate(float2(-0.259, -0.966), rot));
    sum += backdropAt(p + mid * rotate(float2( 0.707, -0.707), rot));
    return sum * half(1.0 / 19.0);
}

// The measured material's fine term is one-dimensional (MODEL.md section 2a, FINDINGS 22): it
// carries detail along a bar and none at all across it. Two readings of the Photos toolbar pill
// pin it down. Where the target's 8 px stripe band ends under the pill the detail stops within
// two rows, so nothing is averaged across; and the target's 20-row black band under the same
// pill leaves no step at all, though it is a 122-level boundary. Content that does not vary
// along the bar produces no fine term, which is what a high-pass along one axis does.
//
// So the detail is the fine sample minus the backdrop averaged along the element's long axis,
// five taps spanning the along-axis wide kernel, jittered per pixel so periodic content does not
// beat against the tap spacing. Five rather than seven: the pair at 2.25 sigma carries 5% of the
// weight and cost 1.5 ms a frame on an S24.
half3 axisMeanAt(float2 p, float span, float2 rot) {
    float2 t = (uSize.x >= uSize.y) ? float2(1.0, 0.0) : float2(0.0, 1.0);
    float k = span * (0.85 + 0.3 * abs(rot.x));
    half3 sum = backdropAt(p);
    half3 acc = (backdropAt(p + t * (0.75 * k)) + backdropAt(p - t * (0.75 * k))) * half(0.7548);
    acc += (backdropAt(p + t * (1.60 * k)) + backdropAt(p - t * (1.60 * k))) * half(0.4043);
    return (sum + acc) * half(1.0 / 3.3182);
}

float luma(half3 c) {
    return dot(float3(c), float3(0.2126, 0.7152, 0.0722));
}

// Superellipse bevel height h(e) = T * (1 - (1-e)^p)^(1/p), for e = depth/band in [0,1].
// This returns dh/ds, the surface slope: p = 2 is a true circular arc, p = 4 the
// squircle-matched profile. The slope is 0 at the inner edge of the band and diverges at the
// rim, so e is clamped a hair inside both ends.
float bevelSlope(float e, float p) {
    float u = 1.0 - clamp(e, 0.002, 0.998);
    float up = pow(u, p);
    return pow(u, p - 1.0) / pow(max(1.0 - up, 1e-4), 1.0 - 1.0 / p);
}

// Exact Snell deviation for a surface of that slope, returned as tan(theta - theta_t) via the
// tangent difference identity, so it contains no transcendental at all.
//
// The usual shortcut is slope * (1 - 1/n), which overestimates by about a fifth at this
// profile's own peak and diverges at the rim, which is why every shader that uses it also
// carries an ad-hoc clamp. The exact form is self-bounding: as the slope goes vertical it
// tends to sqrt(n^2 - 1), so no clamp is needed and the index of refraction becomes a knob on
// the shape of the falloff rather than on its magnitude.
float snellShift(float slope, float ior) {
    float inv = inversesqrt(1.0 + slope * slope);
    float si = slope * inv;
    float ci = inv;
    float st = si / max(ior, 1.0001);
    float ct = sqrt(max(1.0 - st * st, 0.0));
    return (si * ct - ci * st) / max(ci * ct + si * st, 1e-4);
}


// One radial source field for a standalone lens, shared verbatim by material and ink.
// f(r) = r [1 - m (1-r^2)^2], 0<=r<=1. f(1)=1 and f'(1)=1;
// f'(r)>=1-m>0 for m<=0.6, so it cannot fold or hide an internal annulus.
float2 clearLensDelta(float2 p, float2 halfSize, float magnification) {
    float2 q = p / max(halfSize, float2(0.001));
    float r2 = clamp(dot(q, q), 0.0, 1.0);
    float shoulder = 1.0 - r2;
    return -p * (clamp(magnification, 0.0, 0.6) * shoulder * shoulder);
}

// The lens under a finger on a tab bar (FINDINGS 19; measured model, section 2c). Over the outer
// half of the band a pixel at depth u shows the exterior from 1.3u - 0.29 W: the content just
// outside the rim is pulled in and compressed 1.3x (the bar's own edge line lands 10 px inside
// the lens's rim, the header text above an App Store bar becomes a thin stripe along it). From
// half the band inward the content is shown where it is. The source content between 0.36 W and
// 0.5 W is never displayed: the seam hides the bar's end and the gap beside it when the lens
// hangs over the end of a bar. Blended from identity, so a resting indicator in the same family
// has no optics at all.
float heldSource(float u) {
    return (u < 0.5) ? (1.3 * u - 0.29) : u;
}

// The same outward correspondence, connected to the interior instead of cut at half the band.
//
// The captures never established that the 0.14 W step at u = 0.5 was a true discontinuity, and a
// smooth ray path meeting one source plane has a continuous source coordinate, so the sharp ink
// map does not carry that jump (V3-MODEL section 10.3). w(u) fades the outward term out across
// 0.45..0.55; below 0.45 this is exactly 1.3u - 0.29 and above 0.55 it is identity. The 1.3 and
// 0.29 are inherited effective-map values, not a recovered index or thickness, and the
// connection band is authored regularization.
float heldSourceContinuous(float u) {
    float w = 1.0 - smoothstep(0.45, 0.55, u);
    return u + w * (0.3 * u - 0.29);
}


// The lens of chrome at rest, at the curved parts of an outline only (FINDINGS 18): the shipping map. A
// pixel at depth u = d/W inside a rounded end shows the ring 0.55 W (0.33 R) inside, the same ring for the
// whole of 0.14-0.38 W, then eases to identity by 0.76 W; the outer 0.14 W shows slightly deeper content
// again. A straight run shows none of it (the dock's top edge leaves a boundary 30 px inside in place).
float restSourceLegacy(float u) {
    if (u >= 0.76) {
        return u;
    } else if (u >= 0.62) {
        return 0.64 + 0.857 * (u - 0.62);
    } else if (u >= 0.38) {
        return 0.55 + 0.375 * (u - 0.38);
    } else if (u >= 0.14) {
        return 0.55;
    }
    return 0.55 + 0.93 * (0.14 - u);
}

// The measured resting-corner map (GlassRestMap.Measured; GlassRestMapTable is the authority and this text
// is generated from it). Fitted on the Photos toolbar's 72 px ends over 190 measured landmark pairs: the
// source depth falls from 0.876 W at the rim band's inner edge to a minimum of 0.643 W at 0.44 W, rises
// again and meets identity at 0.833 W with slope 1. Below 0.139 W (d < 6 px at R = 72) it is a constant,
// unmeasured extension. At radii other than 72 reference px this is a scale extrapolation.
float restSourceMeasured(float u) {
    if (u >= 0.833333) {
        return u;
    }
    if (u >= 0.729167) {
        float h = 0.104166;
        float t = (u - 0.729167) / h;
        float t2 = t * t;
        float t3 = t2 * t;
        return (2.0 * t3 - 3.0 * t2 + 1.0) * 0.745278 + (t3 - 2.0 * t2 + t) * h * 0.608446
            + (-2.0 * t3 + 3.0 * t2) * 0.833333 + (t3 - t2) * h * 1.000000;
    }
    if (u >= 0.625000) {
        return 0.681898 + 0.608446 * (u - 0.625000);
    }
    if (u >= 0.532407) {
        return 0.649884 + 0.345750 * (u - 0.532407);
    }
    if (u >= 0.439815) {
        return 0.642755 + 0.076994 * (u - 0.439815);
    }
    if (u >= 0.347222) {
        return 0.661713 + -0.204746 * (u - 0.347222);
    }
    if (u >= 0.300926) {
        return 0.681921 + -0.436496 * (u - 0.300926);
    }
    if (u >= 0.254630) {
        return 0.711296 + -0.634504 * (u - 0.254630);
    }
    if (u >= 0.219907) {
        return 0.741898 + -0.881317 * (u - 0.219907);
    }
    if (u >= 0.185185) {
        return 0.784259 + -1.220005 * (u - 0.185185);
    }
    if (u >= 0.162037) {
        return 0.823079 + -1.677033 * (u - 0.162037);
    }
    if (u >= 0.138889) {
        return 0.875903 + -2.282012 * (u - 0.138889);
    }
    return 0.875903;
}

float restSource(float u) {
    return (uRestMap > 0.5) ? restSourceMeasured(u) : restSourceLegacy(u);
}


// Whether a point's nearest bit of outline is a corner arc (1) or a straight run (0), with a
// short blend along the run so the rest lens does not begin at a seam. Inside a corner's own
// quadrant both q components are positive; along a run one is negative by the distance to the
// arc. A circle is all arc. Radii are clamped as sdRoundRect clamps them.
float cornerWeight(float2 p, float2 halfSize, float4 r) {
    float2 rr = (p.x > 0.0) ? r.yz : r.xw;
    float radius = (p.y > 0.0) ? rr.y : rr.x;
    radius = min(radius, min(halfSize.x, halfSize.y));
    float2 q = abs(p) - halfSize + radius;
    float soft = max(radius * 0.2, 1.0);
    return smoothstep(-soft, 0.0, min(q.x, q.y));
}

// The measured cover-sheet lens, as a lookup: a pixel at depth u = d/W inside the edge shows
// backdrop content from depth s = foldSource(u) * W. Fitted on 13k frames of a real finger pull
// and reproduced at Tint 0, 50 and 100 (MODEL.md section 5): identity from 0.9 W inward; a 2x
// stretch over 0.52-0.9 W showing 0.71-0.9 W; a stationary seam at 0.70 W over 0.28-0.52 W;
// and the outer 0.28 W showing 0.71-1.07 W upside down. Content 0-0.69 W inside the edge is never
// displayed and nothing outside the edge is sampled. Static chrome and a committed (fast) pull
// show none of it, only a slight inward offset, so \`formation\` blends between the two.
float foldSource(float u, float formation, float corner) {
    float full;
    if (u >= 0.9) {
        full = u;
    } else if (u >= 0.52) {
        full = 0.71 + 0.5 * (u - 0.52);
    } else if (u >= 0.28) {
        full = 0.70;
    } else {
        full = 0.71 + 1.2857 * (0.28 - u);
    }
    // At rest a straight run shows almost nothing: a fast sheet pull shows only a 2-7 px inward
    // offset across its 90 px band (FINDINGS 1b-iii), and the dock's top edge leaves what is
    // under it in place. A corner arc at rest shows the measured rest lens (restSource). Both
    // give way to the full fold as the lens forms under a tracked drag.
    // The straight-run candidate of V3-MODEL section 10.2: f(u) = u + a (1-u)^3, which joins
    // identity in value, first and second derivative and, for a > 1/3, folds once at
    // uFold = 1 - 1/sqrt(3a) with minimum source depth 1 - 2/(3 sqrt(3a)). Page structure
    // therefore appears twice near a straight edge, with opposite orientation, which is the
    // mechanism the reference shows. \`a\` is authored, not measured. At 0 this degenerates to the
    // shallow inward offset the measured sheet pull showed, which every existing consumer keeps.
    float v = 1.0 - u;
    float straight = (uEdgeFold > 0.0)
        ? (u + uEdgeFold * v * v * v)
        : (u + 0.06 * v * v);
    float rest = mix(straight, restSource(u), clamp(corner, 0.0, 1.0));
    return mix(rest, full, clamp(formation, 0.0, 1.0));
}


// GlassStyle.rimMirrorGain: how much deeper content the mirrored rim reaches per unit of band.
// 1 (or unset) is the plain mirror; below 1 the cap content is drawn out radially toward the rim.
float rimGain() { return (uRimMirrorGain > 0.0) ? clamp(uRimMirrorGain, 0.05, 1.0) : 1.0; }

// The measured family's source map, or the reflective rim (GlassStyle.rimMirror): within b of
// the band a pixel at depth u shows depth 2b - u, mirrored about b; inside it, identity.
// A moving held lens (GlassStyle.rimMirror with the held family): blend the held map toward the
// reflective rim at its caps by uFormation, here the lens's travel. Still lenses keep the map.
float heldMirror(float u, float map, float corner) {
    if (uRimMirror <= 0.0) return map;
    float b = clamp(uRimMirror, 0.0, 1.0);
    float mirrored = (u < b) ? (b + (b - u) * rimGain()) : u;
    float k = clamp(uFormation, 0.0, 1.0) * mix(1.0, corner, clamp(uFoldCorners, 0.0, 1.0));
    return mix(map, mirrored, k);
}

// The colour-split zone of the measured family: the fold's measured outer 0.28, or the
// reflective rim's own mirrored band when GlassStyle.rimMirror is set.
float rimZone(float u) {
    if (uRimMirror <= 0.0) return 1.0 - smoothstep(0.24, 0.32, u);
    float b = clamp(uRimMirror, 0.0, 1.0);
    return 1.0 - smoothstep(b * 0.8, b * 1.1, u);
}

float measuredSource(float u, float formation, float corner) {
    if (uRimMirror <= 0.0) return foldSource(u, formation, corner);
    float b = clamp(uRimMirror, 0.0, 1.0);
    float mirrored = (u < b) ? (b + (b - u) * rimGain()) : u;
    return mix(u, mirrored, clamp(formation, 0.0, 1.0));
}

// The wide tone kernel. The host records a quarter-scale copy of the padded backdrop under a
// real Gaussian blur into a strip below the sharp copy; sampling it is one bilinear tap. It only
// ever decides the material's tone, never its detail.
half3 wideAt(float2 p) {
    float2 q = clamp(p, uBackdrop.xy, uBackdrop.zw);
    float2 c = float2(q.x * uWideScale, uWideStrip + q.y * uWideScale);
    half4 s = content.eval(c);
    return (s.a > half(0.004)) ? s.rgb / s.a : half3(uBase);
}

// Tone-map one tint colour across the backdrop's brightness, the way a pane of coloured glass
// does: it darkens and saturates over bright ground, lifts and desaturates over dark ground,
// and stays recognisably the same colour throughout. At uAdaptive 0 it does nothing at all,
// which is what Apple's clear variant requires — it "does not have adaptive behaviours".
half3 toneMappedTint(half3 tint, float bgLuma, float adapt) {
    float g = clamp(bgLuma, 0.0, 1.0);
    float value = mix(1.0, mix(1.10, 0.88, g), adapt);
    float sat   = mix(1.0, mix(0.88, 1.06, g), adapt);
    half mean = half(dot(float3(tint), float3(1.0 / 3.0)));
    half3 shifted = half3(mean) + (tint - half3(mean)) * half(sat);
    return clamp(shifted * half(value), half3(0.0), half3(1.0));
}

// The outer contour's opacity at a pixel [band] deep in its profile, for an outline normal [n]:
// zero at the lit poles (or uOuterContour.y of the side value), full at the unlit sides.
float outerContourAlpha(float2 n, float band) {
    float side = pow(max(1.0 - abs(dot(n, uLight)), 0.0), 0.75);
    return clamp(band * uOuterContour.x * mix(uOuterContour.y, 1.0, side), 0.0, 1.0);
}

half4 main(float2 coord) {
    // The panel is inset inside the padded backdrop.
    float2 local = coord - float2(uPad);
    float2 halfSize = uSize * 0.5;
    float2 p = local - halfSize;

    float d = sdShape(p, halfSize);
    float coverage = 1.0 - smoothstep(-0.75, 0.75, d);
    // The contour outside the outline (GlassStyle.outerContour): about 1.5 px wide, centred
    // 0.25 px outside, so the outermost wholly covered pixel is untouched, as measured.
    float outerBand = (uOuterContour.x > 0.0) ? clamp(1.0 - abs(d - 0.25) / 0.75, 0.0, 1.0) : 0.0;
    if (coverage <= 0.0) {
        if (outerBand <= 0.0) return half4(0.0);
        // Wholly outside: only the contour. Black at its opacity darkens what is behind it.
        float oe = 1.0;
        float2 og = float2(sdShape(p + float2(oe, 0.0), halfSize) - sdShape(p - float2(oe, 0.0), halfSize),
            sdShape(p + float2(0.0, oe), halfSize) - sdShape(p - float2(0.0, oe), halfSize));
        float2 on = og / max(length(og), 1e-5);
        return half4(0.0, 0.0, 0.0, half(outerContourAlpha(on, outerBand)));
    }
    if (uDebugCoverage > 0.5) {
        // Padding/coordinate diagnostic (Astra round 7): the geometry, field, recording and draw-back path
        // exactly as in production, with the material replaced by a flat colour, so a silhouette can be read
        // from coverage alone.
        return half4(1.0, 0.0, 1.0, 1.0) * half(coverage);
    }

    float scale = clamp(uScale, 0.0, 1.0);

    // Geometry. A one-pixel epsilon collapses the gradient magnitude from 1 to 0 to 1 across
    // the medial axis of a pill and leaves a one-pixel seam of zero refraction down its middle.
    // Widening the epsilon to the scale of the band lets the two sides cancel gradually, and
    // the gradient magnitude that falls out doubles as a confidence term that fades the lens
    // toward the axis instead of letting its direction flip.
    //
    // When the shape is analytic and its band stops short of the axis, none of that applies and
    // the normal has a closed form: four fewer field evaluations per pixel, and no fade.
    float inradius = min(halfSize.x, halfSize.y);
    float2 n;
    float axisFade;
    if (uBodyKind > 1.5) {
        // The pose body carries its own transformed normal from the same shared query that
        // produced d, so a deforming outline never falls back to a differenced estimate.
        float4 pq = poseQuery(p, uPoseA, uPoseAInv, uPoseC, uPoseD);
        n = float2(pq.y, pq.z);
        axisFade = 1.0;
    } else if (uBodyKind > 0.5) {
        // The V3 body carries its own exact normal from the same shared query that produced d,
        // so a deforming outline never falls back to a differenced estimate of itself.
        float4 bq = bodyQuery(p, uBody, uBodyY);
        n = float2(bq.y, bq.z);
        axisFade = 1.0;
    } else if (analyticNormalEligible(uShapeKind, uRefractBand, halfSize, uFuseShape.y) > 0.5) {
        // The shared closed-form normal (GlassNormalSource.kt); the content and container shaders take
        // the same decision for equivalent geometry, so the three paths bend alike.
        n = analyticNormal(p, halfSize, uRadii, uCornerPower, uProfile);
        axisFade = 1.0;
    } else {
        float eps = clamp(uRefractBand * 0.3, 1.0, 16.0);
        float2 ex = float2(eps, 0.0);
        float2 ey = float2(0.0, eps);
        float2 g = float2(
            sdShape(p + ex, halfSize) - sdShape(p - ex, halfSize),
            sdShape(p + ey, halfSize) - sdShape(p - ey, halfSize));
        float gLen = length(g);
        n = g / max(gLen, 1e-5);
        axisFade = smoothstep(0.15, 0.80, gLen / (2.0 * eps));
    }

    float depth = max(-d, 0.0);

    // A dome field for wide shapes whose band reaches their own centre line.
    //
    // Distance-to-edge collapses along the medial axis of a long pill: the two sides cancel, the
    // gradient has no direction, and the fade above gives up refraction exactly down the spine.
    // Past an aspect ratio of 1.5, and once the band approaches the inradius, blend the distance
    // field into a dome instead — a smooth rectangular radius that is zero at the centre and one
    // on every edge, with a closed-form gradient everywhere and no axis to collapse on. The idea
    // is chrisbanes/haze's; the blend into our own field and profile is ours.
    //
    // Only the refraction reads this. The lighting keeps the true distance, because the lit edge
    // belongs to the outline and not to the dome.
    float aspect = max(halfSize.x, halfSize.y) / max(min(halfSize.x, halfSize.y), 1e-4);
    float domeWeight = (uBodyKind > 0.5) ? 0.0 :
        smoothstep(1.5, 3.0, aspect) *
        smoothstep(0.75, 1.0, uRefractBand / max(inradius, 1e-4));
    float opticalDepth = depth;
    if (domeWeight > 0.001) {
        float2 q = p / max(halfSize, float2(1e-4));
        float2 q2 = q * q;
        float domeRadius = sqrt(clamp(q2.x + q2.y - q2.x * q2.y, 0.0, 1.0));
        opticalDepth = mix(depth, (1.0 - domeRadius) * uRefractBand, domeWeight);
        float2 domeGrad = float2(q.x * (1.0 - q2.y), q.y * (1.0 - q2.x));
        float domeLen = length(domeGrad);
        if (domeLen > 1e-4) {
            n = normalize(mix(n, domeGrad / domeLen, domeWeight));
        }
        axisFade = mix(axisFade, 1.0, domeWeight);
    }

    float e = clamp(opticalDepth / max(uRefractBand, 0.001), 0.0, 1.0);
    float pw = max(uBevelPower, 1.5);
    float slope = bevelSlope(e, pw);

    // Refraction, normalised by the shift at the rim so uRefractDepth is literally the peak
    // displacement in px. Faded over the inner quarter of the band so the warp field is C1
    // where it meets the flat interior; a kink there resamples as a visible ring. The 1.5px
    // guard stops the outermost antialiased pixel fetching from beyond coverage.
    float bend = snellShift(slope, uIor) / max(snellShift(bevelSlope(0.0, pw), uIor), 1e-4);
    bend *= smoothstep(1.0, 0.75, e) * axisFade * smoothstep(0.0, 1.5, depth);
    // The dome has no rim of its own, so its bend must still die at the real outline.
    bend *= mix(1.0, smoothstep(0.0, 2.0, depth), domeWeight);
    bend = clamp(bend, 0.0, 1.0);

    float mat = clamp(uMaterialize, 0.0, 1.0);
    float lens = uRefractDepth * mix(0.85, 1.25, scale) * mat;

    // The touch magnifier. Apple describes the material moving in tandem with the interaction
    // and illuminating from within, starting under the fingertip; this is the optical half of
    // that — the backdrop swells slightly toward the finger. A Gaussian of sigma = the panel's
    // short edge, so a press near one end still lifts the far end a little, which is what lets
    // a press on one member of a container light its neighbours with no extra term.
    float2 touchDelta = local - uTouch;
    float touchSigma = max(min(uSize.x, uSize.y), 1.0);
    float touchFall = exp(-dot(touchDelta, touchDelta) / (touchSigma * touchSigma))
        * clamp(uTouchAmt, 0.0, 1.0);
    float2 base = coord - touchDelta * (touchFall * 0.17);
    // Interior magnification of the held lens ([GlassStyle.heldMagnification]): the aperture
    // zooms about the body's centre, so the held item reads larger and the bar's own edge is
    // carried outward inside the lens, which is what the calm held references show. Zero for
    // every other profile, and it rises and falls with the lens itself.
    // The held magnification belongs to the INK pass only. Magnifying the material here carried
    // the bar's own edge outward inside the lens, and the strip between that edge and the rim
    // read as a grey haze over the page (FABLE r10 optics audit, items 2 and 13); in every
    // reference the bar's hairline lands 11-12 px INSIDE the rim and the overhang shows the
    // page. uHeldMagnification stays declared for the shared uniform contract.
    float magUnused = uHeldMagnification * 0.0;
    base += float2(magUnused, 0.0);

    // Sampling outward pulls the surroundings inward and compresses them into the rim band.
    // That is the only direction consistent with sampling "an area larger than itself", and it
    // is why the host has to record uPad beyond the edge.
    float measured = step(0.5, uProfile);
    float2 push = n * bend * lens;
    // Dispersion. Legacy: blue carries the higher index and lands furthest out, as a fraction
    // of the displacement. Measured: red shows content 0.07 W deeper than blue, and only in the
    // mirrored zone; the stretched zone has no colour split at all (FINDINGS 1b).
    float split = uAberration * bend;
    float2 pushR = push * (1.0 - split);
    float2 pushB = push * (1.0 + split);
    if (measured > 0.5 && uProfile < 2.5) {
        // Inward only. A pixel at depth d shows content from depth s inside the same edge.
        float W = max(uRefractBand, 0.001);
        float u = clamp(depth / W, 0.0, 1.0);
        // Chrome at rest lenses at its corner arcs only; a field shape has no runs to exempt.
        float corner = (uBodyKind > 1.5)
            ? poseCorner(p, uPoseAInv, uPoseC, uPoseD)
            : ((uBodyKind > 0.5)
                ? bodyCorner(p, uBody, uBodyY)
                : ((uShapeKind < 0.5) ? cornerWeight(p, halfSize, uRadii) : 1.0));
        // The fold family, or the held-lens family blended from identity (GlassProfile.Held).
        float heldFamily = step(1.5, uProfile);
        float held = heldFamily * clamp(uHeldLens, 0.0, 1.0);
        float src = mix(measuredSource(u, uFormation * mix(1.0, corner, clamp(uFoldCorners, 0.0, 1.0)), corner), mix(u, heldMirror(u, heldSource(u), corner), held), heldFamily);
        // GlassStyle.capFold (uFoldCorners above 1): the rounded ends of a resting bar lens what lies
        // beyond them, as the held lens does, while its straight runs keep the rest offset.
        float capLens = clamp(uFoldCorners - 1.0, 0.0, 1.0) * corner * (1.0 - heldFamily);
        src = mix(src, heldSource(u), capLens);
        float shift = (depth < W) ? (src * W - depth) : 0.0;
        // The fold samples inward only; the held lens pulls the exterior in, so its shift may
        // point outward, into the margin the host recorded for it.
        shift = mix(max(shift, 0.0), shift, max(heldFamily, capLens)) * mat * axisFade * smoothstep(0.0, 1.5, depth);
        // Dispersion lives in the fold's mirrored zone, and in the held lens's whole outer band.
        // The colour split lives where the fold does: at the caps when uFoldCorners confines it.
        float foldMask = mix(1.0, corner, clamp(uFoldCorners, 0.0, 1.0));
        float mirrorZone = mix(rimZone(u) * clamp(uFormation, 0.0, 1.0) * foldMask,
            (1.0 - smoothstep(0.45, 0.55, u)) * held, heldFamily);
        float delta = uAberration * W * 0.5 * mirrorZone * mat;
        push = -n * shift;
        // The fold shows red the deeper content; the held lens shows blue the deeper content,
        // so blue's copy of the pulled-in edge lands outermost (FINDINGS 19).
        float heldOrder = heldFamily * (1.0 - ((uRimMirror > 0.0) ? clamp(uFormation, 0.0, 1.0) * foldMask : 0.0));
        float dR = mix(delta, -delta, heldOrder);
        pushR = -n * (shift + dR);
        pushB = -n * mix(max(shift - delta, 0.0), shift + delta, heldOrder);
        bend = clamp(abs(shift) / W, 0.0, 1.0);
    }
    if (uProfile >= 2.5) {
        // Do not layer a tab fold or fingertip-centred warp over a free magnifier.
        base = coord + clearLensDelta(p, halfSize, uHeldMagnification * mat);
        push = float2(0.0);
        pushR = float2(0.0);
        pushB = float2(0.0);
        bend = 0.0;
    }
    half3 sharp;
    float soften = uRimSoft * bend;
    if (soften > 0.05) {
        // Smear each channel along the normal, by an amount that grows with the bend.
        //
        // Where the rim compresses a hard boundary it lands as a single bright line, which reads
        // as a drawn stroke rather than as compressed image. Averaging three taps across the
        // direction the compression runs turns that line into the short gradient the reference
        // actually shows. After QWEA0/Liquid-Glass-Android, which calls it rimSoft.
        float2 sm = n * soften;
        float2 cr = base + pushR;
        float2 cg = base + push;
        float2 cb = base + pushB;
        sharp = half3(
            (backdropAt(cr).r + backdropAt(cr - sm).r + backdropAt(cr + sm).r) / 3.0,
            (backdropAt(cg).g + backdropAt(cg - sm).g + backdropAt(cg + sm).g) / 3.0,
            (backdropAt(cb).b + backdropAt(cb - sm).b + backdropAt(cb + sm).b) / 3.0);
    } else {
        sharp = half3(
            backdropAt(base + pushR).r,
            backdropAt(base + push).g,
            backdropAt(base + pushB).b);
    }

    // Scatter, keyed to distance from the edge. Squared, so the crisp compressed image stays
    // tight against the rim while the displacement itself still spans the whole band.
    // A soft copy ([GlassStyle.softDetail]) samples its scatter unrotated: the rotation is what
    // turns a sparse kernel's ghosts into grain.
    float2 rot = (uSoftDetail >= 0.5) ? float2(1.0, 0.0) : tapRotation(coord);
    // At Tinted the fine share is 0 and the fine scatter would be thrown away: skip it.
    half3 soft = (uWideStrip >= 1.0 && uFineShare < 0.02)
        ? sharp
        : blurredAt(base + push, uBlur * mat * e, rot);
    float rimSharp = (1.0 - e) * (1.0 - e);
    half3 bg;
    if (uWideKernel * mat >= 2.0) {
        // Across a bar the phone keeps no detail at all, in the edge band as in the middle
        // (FINDINGS 22), so the rim's crisp copy may only contribute its colour fringe. The
        // fine term is already sharp along the axis here, because its scatter falls to zero at
        // the rim; mixing the crisp copy back in whole is what drew a step the phone has not
        // got, 23 levels against 9 over the target's black band.
        half3 axis = half3(backdropAt(base + push));
        bg = soft + (sharp - axis) * half(rimSharp);
    } else {
        bg = mix(soft, sharp, half(rimSharp));
    }

    if (measured < 0.5) {
        // The mirrored edge band of the legacy profile: a broad, soft, upside-down echo of
        // nearby content over roughly the outer third of the surface. The measured profile
        // needs none: its fold IS the mirror.
        float mirrorWidth = max(14.0, min(halfSize.x, halfSize.y) * 0.7);
        float mirrorBand = 1.0 - clamp(depth / mirrorWidth, 0.0, 1.0);
        float mirrorMask = mirrorBand * mirrorBand * axisFade * smoothstep(0.0, 1.5, depth);
        half3 echo = backdropAt(base - n * (mirrorMask * lens * 3.0));
        bg = mix(bg, echo, half(clamp(mirrorMask * uMirror * mat, 0.0, 1.0)));
    }

    // The measured material is two kernels: a fine one that carries the detail seen through
    // the glass and a wide one (about 25 pt) that decides its tone, mixed by the fine share.
    // Sixteen-pixel stripes keep 36% of their contrast at Tint 50 where a single blur wide
    // enough to explain the tone would leave 3% (MODEL.md section 2a).
    half3 wide = bg;
    if (uWideStrip >= 1.0 && mat > 0.001) {
        wide = wideAt(base);
        // The fine term is a high-pass along the element's long axis, not a share of a second
        // blurred copy: the tone comes from the wide kernel and the detail is what the backdrop
        // does along the bar, which is why a boundary running across a bar leaves no step on the
        // phone (FINDINGS 22). The along-axis average is the wide kernel's own sigma, so where
        // the backdrop does not vary across the bar the two cancel exactly and the wide kernel
        // is left alone, and where it does not vary along the bar this is the old two-kernel mix
        // with no halo. The 0.7 calibrates the seven taps against the strip's own Gaussian: at
        // 1.0 the step response overshoots by 11 levels, at 0.7 by none.
        half3 line = axisMeanAt(base + push, uWideKernel * 0.7 * mat, rot);
        // A soft copy takes its detail against the wide kernel's own tone: the two-kernel mix,
        // with no ghost copies of the glyphs along the bar ([GlassStyle.softDetail]).
        line = mix(line, wide, half(clamp(uSoftDetail, 0.0, 1.0)));
        bg = wide + (bg - line) * half(clamp(uFineShare, 0.0, 1.0));
    }

    float bgLuma = luma(bg);

    // Local contrast, free: the rim sample and the interior sample already bracket the
    // backdrop's high frequencies, so their luma difference stands in for text scrolling
    // underneath. Apple raises tint and dynamic range exactly then, to keep controls legible.
    float contrast = clamp(abs(luma(sharp) - luma(soft)) * 4.0, 0.0, 1.0);

    half3 tinted = (measured > 0.5)
        ? half3(uTint.rgb)
        : toneMappedTint(half3(uTint.rgb), bgLuma, uAdaptive);
    tinted = mix(tinted, half3(1.0) - tinted, half(clamp(uFlip, 0.0, 1.0)));

    // Larger elements sit a little more opaque. Kept gentle: the material has to stay
    // transparent enough that the refracted detail survives, which is the whole point.
    // Reduce Transparency has no Android setting behind it, so uFrost is whatever in-app
    // control the app exposes. It raises opacity rather than disabling the material, which
    // keeps the shape and the lighting intact for anyone who still wants to see the edges.
    // The measured opacity is per role and already includes the element's size, so it is not
    // scaled by size again; the legacy path keeps its gentle size term.
    // Navigation's dark inset is a treatment of the bar substrate. A still-compressed
    // recovering body must not paint that inset onto the page above/below the bar.
    // Refraction, highlights and the geometric coverage stay independent of this tint mask.
    // A held lens tints what it shows, so its mask is read where the refracted view comes
    // from: read at the pixel, the bar's footprint tinted the black band the lens pulls in
    // beyond the bar's image (pass 14). Every other profile keeps the pixel's own mask.
    float heldMask = step(1.5, uProfile) * (1.0 - step(2.5, uProfile)) * step(0.001, uHeldLens);
    float2 maskLocal = local + (base + push - coord) * heldMask;
    float2 maskPoint = float2(dot(uTintMaskX.xy, maskLocal) + uTintMaskX.z,
        dot(uTintMaskY.xy, maskLocal) + uTintMaskY.z);
    float tintCoverage = (uTintMaskX.w > 0.5)
        ? clamp(float(field.eval(maskPoint).a), 0.0, 1.0) : 1.0;
    float strength = uTint.a * tintCoverage * mix(mix(0.9, 1.25, scale), 1.0, measured)
        + contrast * uLegibility * 0.25
        + clamp(uFrost, 0.0, 1.0) * 0.35;
    strength = clamp(strength * mat, 0.0, 0.95);
    // Two ways to apply a tint, and they differ over textured ground.
    //
    // A blend pulls every pixel the same distance toward one colour, which flattens the
    // backdrop's own light and shade. Multiplying by the tint instead scales what is there, so
    // the structure survives; a small additive term, strongest where the backdrop is darkest,
    // keeps the hue readable over black. That is how a coloured transparent medium behaves.
    // After QWEA0/Liquid-Glass-Android.
    //
    // The blend is the default because its strength is fitted to measurement: the value that
    // lifts pure black by 20 and passes 64% of white text is what pins this material.
    half3 blended = mix(bg, tinted, half(strength));
    half3 col;
    float absorb = clamp(uTintAbsorb, 0.0, 1.0);
    if (absorb > 0.001) {
        half3 absorbed = bg * mix(half3(1.0), tinted, half(0.85));
        half3 scattered = tinted * half(0.38 * (1.0 - clamp(bgLuma, 0.0, 1.0)));
        half3 medium = mix(bg, clamp(absorbed + scattered, half3(0.0), half3(1.0)), half(strength));
        col = mix(blended, medium, half(absorb));
    } else {
        col = blended;
    }
    // The measured lift: the dark in-app material is black at its opacity plus a fixed 35/255;
    // the system backdrops lift by 142/255 minus 0.864 of the mean luma behind them, which is
    // what makes Control Center read light over dark content and dark over light.
    float lift = (uLift - uLiftAdapt * luma(wide)) * tintCoverage;
    // Clamped only when it adapts: a fixed lift may be negative (the resting tab-bar indicator).
    lift = ((uLiftAdapt > 0.0) ? max(lift, 0.0) : lift) * mat;
    col += half3(half(lift));

    float facing = dot(n, uLight);
    float heldAmt = step(1.5, uProfile) * (1.0 - step(2.5, uProfile)) * clamp(uHeldLens, 0.0, 1.0);
    // Two rim geometries. At uBevelPeak 0 the bevel is a chamfer: brightest at the very edge,
    // fading inward, which is what a hairline-edged bar wants. Above 0 it is a bead: dark at
    // the edge, brightest a fraction of the bevel's width inside it, fading again toward the
    // interior — the profile the reference lens shows, rising over about three points from a
    // dark outermost pixel to its peak and falling over three more.
    float peakAt = clamp(uBevelPeak, 0.0, 0.9) * uBevel;
    float bevelBand = (peakAt < 0.5)
        ? smoothstep(uBevel, 0.0, depth)
        : smoothstep(0.0, peakAt, depth) * smoothstep(uBevel, peakAt, depth);

    // The faint dark line that reads as thickness, sitting just inside the bevel rather than on
    // the rim. Deliberately weak — see note 5 about outlines.
    float innerLine = max(smoothstep(uBevel * 2.2, 0.0, depth) - bevelBand, 0.0);
    col -= half3(half(innerLine * uInnerShadow * mix(0.9, 1.15, scale) * mat));

    // Schlick, using the same bevel slope the refraction used, so the rim brightens where it
    // turns away from the viewer. It stands in for an environment we do not have.
    float cosI = inversesqrt(1.0 + slope * slope);
    float f0 = (uIor - 1.0) / (uIor + 1.0);
    f0 = f0 * f0;
    float fresnel = f0 + (1.0 - f0) * pow(max(1.0 - cosI, 0.0), 5.0);

    // The bevel is lit where its normal faces the light, with a counter-lobe opposite: a bead
    // lit from one side only reads as a gradient rather than as a solid. How much reaches the
    // far side is the style's call — a free-standing lens is lit from above and wants a little,
    // while a bar measured against the reference is lit identically top and bottom and wants
    // all of it. The counter-lobe tightens as it weakens, so the historical 0.35 keeps the
    // narrower lobe it was tuned with.
    //
    // The edge line is the outermost two pixels, and it is *entirely* directional: where the
    // normal is perpendicular to the light there is no line at all. A floor here reads as a
    // stroke drawn round the shape, and the reference has none — its lens is a bright line top
    // and bottom and a one-pixel dark step at the sides. What defines the shape where nothing
    // is lit is uEdgeShadow, below. Its brightness is set apart from the
    // bevel lobe's: the reference bar is a hairline with almost no lobe behind it, and the
    // reference lens is a broad lobe whose peak sits inside an edge that stays dark.
    float counterLight = clamp(uCounterLight, 0.0, 1.0);
    float counterPow = uSpecularPow * mix(1.6, 1.0, smoothstep(0.35, 1.0, counterLight));
    float key = pow(max(facing, 0.0), uSpecularPow) * bevelBand;
    float counter = pow(max(-facing, 0.0), counterPow) * bevelBand * counterLight;
    float edge = smoothstep(2.0, 0.0, depth);
    float edgeLine = edge * 0.5 * (max(facing, 0.0) + counterLight * max(-facing, 0.0));

    // The measured rim line trails a faint glow inward, decaying over about a bevel width: on
    // the pill +10 at 4 px falling to +3 at 8 (rim fit, 2026-09-12); on the held tab-bar lens
    // 16 -> 1 over 15 px (FINDINGS 19). Top and bottom alike, nothing at the sides.
    float glowAmt = ((uProfile >= 0.5 && uProfile < 2.5) ? mix(0.05, 0.063, heldAmt) : 0.0)
        * mix(1.0, clamp(uHeldGlow, 0.0, 2.0), heldAmt);
    float glowReach = (uHeldGlowReach > 0.0) ? mix(max(uBevel, 1.0), uHeldGlowReach, heldAmt) : max(uBevel, 1.0);
    float heldGlow = glowAmt * exp(-max(depth - 0.67 * uBevel, 0.0) / glowReach)
        * (max(facing, 0.0) + counterLight * max(-facing, 0.0));
    float glowFloor = clamp(uHeldGlowFloor, 0.0, 1.0);
    float highlight = ((key + counter) * uSpecular
        + edgeLine * uSpecular * uEdgeLight
        + fresnel * uFresnel * bevelBand
        + heldGlow * (1.0 - glowFloor)) * mat;
    col = applyHighlight(col, highlight, uHiChroma);
    // The floor share of the glow lifts only glass darker than it (GlassStyle.heldGlowFloor).
    if (glowFloor > 0.0) col = max(col, half3(half(heldGlow * glowFloor * mat)));

    // The dark contour that separates glass from its backdrop. Apple's 2026 revision pairs it
    // with a brighter specular; the 2025 material has none, so this is 0 on every preset here.
    // It occupies the outermost pixel only, inside of which the lit edge line begins, so
    // raising it darkens the boundary without eating the highlight.
    // Centred 1.5px inside the edge, not on it: coverage only reaches 1 at 0.75px, so a contour
    // drawn on the outermost pixel is multiplied by a partial alpha and composited against
    // whatever is outside — invisible when that is dark. The reference's step is one solid
    // pixel just inside the boundary.
    float rimDark = clamp(1.0 - abs(depth - 1.5) / 1.5, 0.0, 1.0);
    if (heldAmt > 0.0 && uHeldEdgeRecovery > 0.0 && depth > 1.5) {
        // Original IMG_6756 settled side profiles recover over several pixels after their
        // dark minimum. The former triangular contour ended in two. Preserve its outer
        // edge/peak and add an authored short shoulder plus exponential recovery inward.
        // Explicit opt-in leaves historical presets unchanged; never blur the source ink.
        float q = (depth - 1.5) / max(uHeldEdgeRecovery, 0.001);
        float recovery = (q < 8.0)
            ? 0.75 * exp(-0.5 * q * q / (0.45 * 0.45)) + 0.25 * exp(-q)
            : 0.0;
        rimDark = mix(rimDark, recovery, heldAmt);
    }
    // On the held lens the step belongs to the sides only; the lit line owns the top and bottom.
    rimDark *= mix(1.0, 1.0 - abs(facing), heldAmt);
    col -= half3(half(rimDark * uEdgeShadow * (1.0 + uCapEdgeShadow * n.x * n.x) * mat));
    // The held lens's outline as a line of a fixed grey (GlassStyle.heldEdgeTone): it reads dark
    // over the bar and light over a black page, as the reference's does, never a white ring.
    if (uHeldEdgeTone > 0.0 && heldAmt > 0.0) {
        // Two pixels wide, as the reference's: the outermost one is partly covered.
        float line = smoothstep(3.0, 1.5, depth) * heldAmt * mat;
        col = mix(col, half3(half(uHeldEdgeTone)), half(0.9 * line));
    }

    // Illumination from within, under the fingertip. A sixth of a stop at the peak: measured
    // against a device, where anything near 0.2 reads as a camera flash rather than as glass
    // responding to a touch.
    col += half3(half(touchFall * 0.06 * mat));

    // Increase Contrast: Apple's guidance is that the material becomes predominantly black or
    // white with a contrasting border, rather than losing the effect entirely.
    float contrastBoost = clamp(uContrast, 0.0, 1.0);
    half3 solid = (bgLuma > 0.5) ? half3(0.02) : half3(0.97);
    col = mix(col, solid, half(contrastBoost * 0.88));
    col += half3(half(contrastBoost * edge * ((bgLuma > 0.5) ? 0.85 : -0.85)));

    // Endpoint mode emits the opaque material B1 so semantic ink can be composited over it once
    // and the complete endpoint then replaced under one aperture coverage
    // (V3-MODEL section 8). Production mode is unchanged: B1 premultiplied by coverage.
    float outAlpha = (uEndpointAlpha > 0.5) ? 1.0 : coverage;
    half4 result = half4(clamp(col, half3(0.0), half3(1.0)), 1.0) * half(outAlpha);
    // Where the outline is partly covered, the contour fills the uncovered share (black, so only
    // the alpha grows).
    if (outerBand > 0.0 && uEndpointAlpha <= 0.5) {
        result.a += half(outerContourAlpha(n, outerBand) * (1.0 - coverage));
    }
    return result;
}
`,content:`
uniform shader content;        // the element's content, transparent, recorded with uPad around it
uniform shader field;          // sampled distance field, used only when uShapeKind is 1

uniform float2  uSize;
uniform float   uPad;
uniform float4  uRadii;
uniform float4  uFuse;
uniform float2  uFuseShape;
uniform float   uCornerPower;
uniform float   uShapeKind;
uniform float   uFieldRange;
uniform float   uFieldScale;

uniform float   uRefractBand;
uniform float   uRefractDepth;
uniform float   uIor;
uniform float   uBevelPower;
uniform float   uAberration;
uniform float   uScale;
uniform float   uMaterialize;
uniform float   uProfile;
uniform float   uFormation;
uniform float   uFoldCorners;
uniform float   uRimMirror;
uniform float   uRimMirrorGain;
uniform float   uHeldLens;     // GlassProfile.Held: how far the tab-bar lens has formed, 0 to 1
uniform float   uHeldMagnification; // interior zoom of the held lens at full formation (GlassStyle.heldMagnification)
uniform float   uRestMap;      // resting-corner source map: 0 legacy, 1 the measured table (GlassRestMap)

uniform float2  uTouch;
uniform float   uTouchAmt;

uniform float4  uBody;         // V3 body: left centre x, right centre x, left radius, right radius, centred frame
uniform float   uBodyY;
uniform float   uBodyKind;     // 1 = V3 two-disk body, 2 = the pose body, 0 = uRadii
uniform float4  uPoseA;        // the 2x2 pose matrix A, row major
uniform float4  uPoseAInv;     // its inverse
uniform float4  uPoseC;        // (cx, cy) reference centre, (bx, by) = k / R
uniform float4  uPoseD;        // (spine, radius, scaleX, band)
uniform float   uEndpointAlpha;// 1 emits the ink premultiplied and unmasked, for endpoint composition
uniform float   uEdgeFold;     // straight-run fold strength, shared with the panel pass
uniform float   uInkSplit;     // per-channel split for semantic ink; 0 means one sharp sample
uniform float   uHeldInk;      // 1 uses the continuous held ink map instead of the seamed one


// The Ln norm. At n = 2 this is \`length\`, so the rounded rect below is bit-identical to a
// circular-cornered one; at n = 4 the corner becomes the superellipse Apple actually uses.
float lnNorm(float2 v, float n) {
    if (n <= 2.001 && n >= 1.999) {
        return length(v);
    }
    return pow(pow(v.x, n) + pow(v.y, n), 1.0 / n);
}

// The outward unit normal of sdRoundRect, in closed form.
//
// Only valid away from the medial axis, where the true gradient is discontinuous; the caller
// checks that before using it. \`gradRadius\` is deliberately larger than the outline's radius,
// which rotates the normal through the corner over a wider arc than the outline turns and
// removes the direction kink where the corner meets the flat run. It does not move the outline.
//
// The closed-form gradient and the wider-radius trick are Kyant0/AndroidLiquidGlass's; the Ln
// corner, the degenerate guards and the caller's medial-axis handling are ours. See NOTICE.
float2 gradRoundRect(float2 p, float2 halfSize, float4 r, float power, float widen) {
    float2 rr = (p.x > 0.0) ? r.yz : r.xw;
    float radius = (p.y > 0.0) ? rr.y : rr.x;
    radius = min(radius, min(halfSize.x, halfSize.y));
    float gradRadius = min(radius * widen, min(halfSize.x, halfSize.y));
    float2 q = abs(p) - halfSize + gradRadius;
    float2 s = float2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
    if (q.x > 0.0 && q.y > 0.0) {
        float L = lnNorm(q, power);
        if (L <= 1e-5) {
            return s * float2(0.70710678, 0.70710678);
        }
        float2 w = float2(
            pow(q.x / L, power - 1.0),
            pow(q.y / L, power - 1.0));
        float wl = length(w);
        return (wl <= 1e-5) ? s * float2(0.70710678, 0.70710678) : s * (w / wl);
    }
    // Flat run: the nearest edge is whichever of the two is closer.
    float ax = step(q.y, q.x);
    return s * float2(ax, 1.0 - ax);
}

// Whether the closed-form normal applies: an analytic shape (no sampled field), a band that stops short
// of the inradius (three quarters of it) so the medial axis is never reached, and no fusion. The same
// decision in every shader; a shader that cannot describe its geometry this way must not call it.
float analyticNormalEligible(float shapeKind, float band, float2 halfSize, float fuseWidth) {
    float inradius = min(halfSize.x, halfSize.y);
    return (shapeKind < 0.5 && band < inradius * 0.75 && fuseWidth <= 0.0) ? 1.0 : 0.0;
}

// The measured lens maps a corner's rim onto the ring inside it, so its normal has to be the true one
// (radial from the corner's centre); the wider arc that smooths the legacy profile's direction kink would
// bend the ring. Axis fade is 1 wherever this applies.
float2 analyticNormal(float2 p, float2 halfSize, float4 r, float power, float profile) {
    return gradRoundRect(p, halfSize, r, power, mix(1.5, 1.0, step(0.5, profile)));
}



float4 bodyQuery(float2 p, float4 uBody, float uBodyY) {
    float clx = uBody.x;
    float crx = uBody.y;
    float rl  = uBody.z;
    float rr  = uBody.w;
    float h   = max(crx - clx, 1e-4);
    float b   = clamp((rl - rr) / h, -0.999999, 0.999999);
    float a   = sqrt(max(1.0 - b * b, 0.0));

    float along = p.x - clx;
    float signY = (p.y >= uBodyY) ? 1.0 : -1.0;
    float perp  = abs(p.y - uBodyY);

    float k = a * along - b * perp;
    if (k < 0.0) {
        float2 w = float2(along, perp);
        float len = length(w);
        float2 n = (len > 1e-5) ? (w / len) : float2(-1.0, 0.0);
        return float4(len - rl, n.x, n.y * signY, 1.0 / max(rl, 1e-4));
    }
    if (k > a * h) {
        float2 w = float2(along - h, perp);
        float len = length(w);
        float2 n = (len > 1e-5) ? (w / len) : float2(1.0, 0.0);
        return float4(len - rr, n.x, n.y * signY, 1.0 / max(rr, 1e-4));
    }
    // The straight tangent run: its outward normal is (b, ±a), which is exactly the direction
    // that makes one line touch both circles.
    return float4(b * along + a * perp - rl, b, a * signY, 0.0);
}

/** The optical band of a body: 0.6 of its smaller end radius, the same ratio a bar uses. */
float bodyBand(float4 uBody) {
    return 0.6 * min(uBody.z, uBody.w);
}

/**
 * How far the nearest boundary feature is an end arc rather than a straight tangent run, 1 to 0,
 * blended over a short geometric distance so the transport profile does not step where the
 * nearest feature changes identity. The blend coordinate is the same \`k\` the query branches on,
 * so it is geometry rather than a screen-space heuristic.
 */
float bodyCorner(float2 p, float4 uBody, float uBodyY) {
    float clx = uBody.x;
    float h   = max(uBody.y - clx, 1e-4);
    float b   = clamp((uBody.z - uBody.w) / h, -0.999999, 0.999999);
    float a   = sqrt(max(1.0 - b * b, 0.0));
    float k   = a * (p.x - clx) - b * abs(p.y - uBodyY);
    float soft = max(0.25 * min(uBody.z, uBody.w), 1.0);
    float left  = 1.0 - smoothstep(0.0, soft, k);
    float right = smoothstep(a * h - soft, a * h, k);
    return clamp(max(left, right), 0.0, 1.0);
}



// The stable inverse of section 6.2. Returns z; \`valid\` is 0 when the discriminant is negative,
// which cannot happen on or inside the body and means "outside coverage", not NaN.
float3 poseInverse(float2 x, float4 uPoseAInv, float4 uPoseC) {
    float2 d = x - uPoseC.xy;
    float2 y = float2(uPoseAInv.x * d.x + uPoseAInv.y * d.y,
                      uPoseAInv.z * d.x + uPoseAInv.w * d.y);
    float2 b = uPoseC.zw;
    float h = dot(b, y);
    float disc = 1.0 + 4.0 * h;
    if (disc < 0.0) return float3(y, 0.0);
    // 2 / (1 + sqrt(1 + 4h)): the root that stays continuous at h = 0 instead of cancelling.
    float lambda = 2.0 / (1.0 + sqrt(disc));
    return float3(lambda * y, 1.0);
}

/**
 * \`(coverageDistance, normalX, normalY, curvature)\` for the pose body, matching the four-vector
 * the old two-disk \`bodyQuery\` returned so the optical passes downstream are unchanged.
 *
 * coverageDistance is the first-order normal-corrected distance \`d/|grad|\`. It is NOT an exact
 * deep Euclidean SDF and is deliberately named for what it is used for.
 */
float4 poseQuery(float2 x, float4 uPoseA, float4 uPoseAInv, float4 uPoseC, float4 uPoseD) {
    float spine  = uPoseD.x;
    float radius = uPoseD.y;
    float scaleX = uPoseD.z;

    float3 zi = poseInverse(x, uPoseAInv, uPoseC);
    float2 z = zi.xy;
    if (zi.z < 0.5) {
        float len = max(length(z), 1e-4);
        return float4(len, z.x / len, z.y / len, 0.0);
    }

    // The canonical capsule. Candidate B evaluates it directly in z, which keeps the piecewise
    // material stretch out of boundary lighting; candidate A evaluates it in q and carries C in
    // the Jacobian below. Both describe the same contour.
    float2 e;
    float halfSpine;
    if (scaleX == 1.0) {
        halfSpine = spine;
        e = float2(z.x - clamp(z.x, -halfSpine, halfSpine), z.y);
    } else {
        float2 q = float2(z.x / max(scaleX, 1e-6), z.y);
        halfSpine = spine / max(scaleX, 1e-6);
        e = float2(q.x - clamp(q.x, -halfSpine, halfSpine), q.y);
    }
    float len = length(e);
    float d = len - radius;
    float2 n0 = (len > 1e-5) ? (e / len) : float2(0.0, 1.0);

    // J = A * DF_k(z) * (C for candidate A);  DF_k(z) = s I + z b^T
    float2 b = uPoseC.zw;
    float s = 1.0 + dot(b, z);
    float j0 = s + z.x * b.x;
    float j1 = z.x * b.y;
    float j2 = z.y * b.x;
    float j3 = s + z.y * b.y;
    if (scaleX != 1.0) { j0 *= scaleX; j2 *= scaleX; }
    float m0 = uPoseA.x * j0 + uPoseA.y * j2;
    float m1 = uPoseA.x * j1 + uPoseA.y * j3;
    float m2 = uPoseA.z * j0 + uPoseA.w * j2;
    float m3 = uPoseA.z * j1 + uPoseA.w * j3;
    float det = m0 * m3 - m1 * m2;
    float invDet = (abs(det) > 1e-9) ? (1.0 / det) : 0.0;
    // grad = J^-T n0, written out rather than left to the reader's transpose.
    float2 g = float2(invDet * (m3 * n0.x - m2 * n0.y),
                      invDet * (-m1 * n0.x + m0 * n0.y));
    float gl = length(g);
    if (gl <= 1e-7) return float4(d, n0.x, n0.y, 0.0);

    // Curvature, transported to first order by the tangential stretch: exact for an affine map,
    // an approximation once the taper is on, which is why it is named transported.
    float kappa = 0.0;
    if (len > 1e-5 && radius > 1e-5) {
        float2 t = float2(-n0.y, n0.x);
        float2 st = float2(m0 * t.x + m1 * t.y, m2 * t.x + m3 * t.y);
        kappa = (1.0 / radius) / max(length(st), 1e-5);
    }
    return float4(d / gl, g.x / gl, g.y / gl, kappa);
}

/** The optical band, precomputed on the CPU as the canonical band under the smallest stretch. */
float poseBand(float4 uPoseD) { return uPoseD.w; }

/**
 * How far the nearest feature is an end cap rather than the straight run, 1 to 0, blended over a
 * short geometric distance so the transport profile does not step where the nearest feature
 * changes identity. Evaluated in z, where the joins are at +-spine whatever the pose is.
 */
float poseCorner(float2 x, float4 uPoseAInv, float4 uPoseC, float4 uPoseD) {
    float3 zi = poseInverse(x, uPoseAInv, uPoseC);
    float spine = uPoseD.x;
    float scaleX = uPoseD.z;
    float zx = (scaleX == 1.0) ? zi.x : (zi.x / max(scaleX, 1e-6));
    float halfSpine = (scaleX == 1.0) ? spine : (spine / max(scaleX, 1e-6));
    float soft = max(0.25 * uPoseD.y, 1.0);
    // Full from where the cap begins, ramping in along the run, as cornerWeight and bodyCorner do;
    // straddling the cap start left the cap's shoulders and a circular body's middle at half.
    return clamp(smoothstep(halfSpine - soft, halfSpine, abs(zx)), 0.0, 1.0);
}


float sdRoundRect(float2 p, float2 halfSize, float4 r) {
    float2 rr = (p.x > 0.0) ? r.yz : r.xw;
    float radius = (p.y > 0.0) ? rr.y : rr.x;
    radius = min(radius, min(halfSize.x, halfSize.y));
    float2 q = abs(p) - halfSize + radius;
    return min(max(q.x, q.y), 0.0) + lnNorm(max(q, float2(0.0)), uCornerPower) - radius;
}

float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
}

float sdShape(float2 p, float2 halfSize) {
    if (uBodyKind > 0.5) {
        float b = (uBodyKind > 1.5) ? poseQuery(p, uPoseA, uPoseAInv, uPoseC, uPoseD).x : bodyQuery(p, uBody, uBodyY).x;
        if (uFuseShape.y > 0.0) {
            b = smin(b, sdRoundRect(p - uFuse.xy, uFuse.zw, float4(uFuseShape.x)), uFuseShape.y);
        }
        return b;
    }
    if (uShapeKind < 0.5) {
        float d = sdRoundRect(p, halfSize, uRadii);
        if (uFuseShape.y > 0.0) {
            d = smin(d, sdRoundRect(p - uFuse.xy, uFuse.zw, float4(uFuseShape.x)), uFuseShape.y);
        }
        return d;
    }
    float2 layerCoord = (p + halfSize + float2(uPad)) * uFieldScale;
    float stored = float(field.eval(layerCoord).r);
    return (stored - 0.5) * 2.0 * uFieldRange;
}

float bevelSlope(float e, float p) {
    float u = 1.0 - clamp(e, 0.002, 0.998);
    float up = pow(u, p);
    return pow(u, p - 1.0) / pow(max(1.0 - up, 1e-4), 1.0 - 1.0 / p);
}

float snellShift(float slope, float ior) {
    float inv = inversesqrt(1.0 + slope * slope);
    float si = slope * inv;
    float ci = inv;
    float st = si / max(ior, 1.0001);
    float ct = sqrt(max(1.0 - st * st, 0.0));
    return (si * ct - ci * st) / max(ci * ct + si * st, 1e-4);
}


// One radial source field for a standalone lens, shared verbatim by material and ink.
// f(r) = r [1 - m (1-r^2)^2], 0<=r<=1. f(1)=1 and f'(1)=1;
// f'(r)>=1-m>0 for m<=0.6, so it cannot fold or hide an internal annulus.
float2 clearLensDelta(float2 p, float2 halfSize, float magnification) {
    float2 q = p / max(halfSize, float2(0.001));
    float r2 = clamp(dot(q, q), 0.0, 1.0);
    float shoulder = 1.0 - r2;
    return -p * (clamp(magnification, 0.0, 0.6) * shoulder * shoulder);
}

// The lens under a finger on a tab bar (FINDINGS 19; measured model, section 2c). Over the outer
// half of the band a pixel at depth u shows the exterior from 1.3u - 0.29 W: the content just
// outside the rim is pulled in and compressed 1.3x (the bar's own edge line lands 10 px inside
// the lens's rim, the header text above an App Store bar becomes a thin stripe along it). From
// half the band inward the content is shown where it is. The source content between 0.36 W and
// 0.5 W is never displayed: the seam hides the bar's end and the gap beside it when the lens
// hangs over the end of a bar. Blended from identity, so a resting indicator in the same family
// has no optics at all.
float heldSource(float u) {
    return (u < 0.5) ? (1.3 * u - 0.29) : u;
}

// The same outward correspondence, connected to the interior instead of cut at half the band.
//
// The captures never established that the 0.14 W step at u = 0.5 was a true discontinuity, and a
// smooth ray path meeting one source plane has a continuous source coordinate, so the sharp ink
// map does not carry that jump (V3-MODEL section 10.3). w(u) fades the outward term out across
// 0.45..0.55; below 0.45 this is exactly 1.3u - 0.29 and above 0.55 it is identity. The 1.3 and
// 0.29 are inherited effective-map values, not a recovered index or thickness, and the
// connection band is authored regularization.
float heldSourceContinuous(float u) {
    float w = 1.0 - smoothstep(0.45, 0.55, u);
    return u + w * (0.3 * u - 0.29);
}


// The lens of chrome at rest, at the curved parts of an outline only (FINDINGS 18): the shipping map. A
// pixel at depth u = d/W inside a rounded end shows the ring 0.55 W (0.33 R) inside, the same ring for the
// whole of 0.14-0.38 W, then eases to identity by 0.76 W; the outer 0.14 W shows slightly deeper content
// again. A straight run shows none of it (the dock's top edge leaves a boundary 30 px inside in place).
float restSourceLegacy(float u) {
    if (u >= 0.76) {
        return u;
    } else if (u >= 0.62) {
        return 0.64 + 0.857 * (u - 0.62);
    } else if (u >= 0.38) {
        return 0.55 + 0.375 * (u - 0.38);
    } else if (u >= 0.14) {
        return 0.55;
    }
    return 0.55 + 0.93 * (0.14 - u);
}

// The measured resting-corner map (GlassRestMap.Measured; GlassRestMapTable is the authority and this text
// is generated from it). Fitted on the Photos toolbar's 72 px ends over 190 measured landmark pairs: the
// source depth falls from 0.876 W at the rim band's inner edge to a minimum of 0.643 W at 0.44 W, rises
// again and meets identity at 0.833 W with slope 1. Below 0.139 W (d < 6 px at R = 72) it is a constant,
// unmeasured extension. At radii other than 72 reference px this is a scale extrapolation.
float restSourceMeasured(float u) {
    if (u >= 0.833333) {
        return u;
    }
    if (u >= 0.729167) {
        float h = 0.104166;
        float t = (u - 0.729167) / h;
        float t2 = t * t;
        float t3 = t2 * t;
        return (2.0 * t3 - 3.0 * t2 + 1.0) * 0.745278 + (t3 - 2.0 * t2 + t) * h * 0.608446
            + (-2.0 * t3 + 3.0 * t2) * 0.833333 + (t3 - t2) * h * 1.000000;
    }
    if (u >= 0.625000) {
        return 0.681898 + 0.608446 * (u - 0.625000);
    }
    if (u >= 0.532407) {
        return 0.649884 + 0.345750 * (u - 0.532407);
    }
    if (u >= 0.439815) {
        return 0.642755 + 0.076994 * (u - 0.439815);
    }
    if (u >= 0.347222) {
        return 0.661713 + -0.204746 * (u - 0.347222);
    }
    if (u >= 0.300926) {
        return 0.681921 + -0.436496 * (u - 0.300926);
    }
    if (u >= 0.254630) {
        return 0.711296 + -0.634504 * (u - 0.254630);
    }
    if (u >= 0.219907) {
        return 0.741898 + -0.881317 * (u - 0.219907);
    }
    if (u >= 0.185185) {
        return 0.784259 + -1.220005 * (u - 0.185185);
    }
    if (u >= 0.162037) {
        return 0.823079 + -1.677033 * (u - 0.162037);
    }
    if (u >= 0.138889) {
        return 0.875903 + -2.282012 * (u - 0.138889);
    }
    return 0.875903;
}

float restSource(float u) {
    return (uRestMap > 0.5) ? restSourceMeasured(u) : restSourceLegacy(u);
}


// Whether a point's nearest bit of outline is a corner arc (1) or a straight run (0), with a
// short blend along the run so the rest lens does not begin at a seam. Inside a corner's own
// quadrant both q components are positive; along a run one is negative by the distance to the
// arc. A circle is all arc. Radii are clamped as sdRoundRect clamps them.
float cornerWeight(float2 p, float2 halfSize, float4 r) {
    float2 rr = (p.x > 0.0) ? r.yz : r.xw;
    float radius = (p.y > 0.0) ? rr.y : rr.x;
    radius = min(radius, min(halfSize.x, halfSize.y));
    float2 q = abs(p) - halfSize + radius;
    float soft = max(radius * 0.2, 1.0);
    return smoothstep(-soft, 0.0, min(q.x, q.y));
}

// The measured cover-sheet lens, as a lookup: a pixel at depth u = d/W inside the edge shows
// backdrop content from depth s = foldSource(u) * W. Fitted on 13k frames of a real finger pull
// and reproduced at Tint 0, 50 and 100 (MODEL.md section 5): identity from 0.9 W inward; a 2x
// stretch over 0.52-0.9 W showing 0.71-0.9 W; a stationary seam at 0.70 W over 0.28-0.52 W;
// and the outer 0.28 W showing 0.71-1.07 W upside down. Content 0-0.69 W inside the edge is never
// displayed and nothing outside the edge is sampled. Static chrome and a committed (fast) pull
// show none of it, only a slight inward offset, so \`formation\` blends between the two.
float foldSource(float u, float formation, float corner) {
    float full;
    if (u >= 0.9) {
        full = u;
    } else if (u >= 0.52) {
        full = 0.71 + 0.5 * (u - 0.52);
    } else if (u >= 0.28) {
        full = 0.70;
    } else {
        full = 0.71 + 1.2857 * (0.28 - u);
    }
    // At rest a straight run shows almost nothing: a fast sheet pull shows only a 2-7 px inward
    // offset across its 90 px band (FINDINGS 1b-iii), and the dock's top edge leaves what is
    // under it in place. A corner arc at rest shows the measured rest lens (restSource). Both
    // give way to the full fold as the lens forms under a tracked drag.
    // The straight-run candidate of V3-MODEL section 10.2: f(u) = u + a (1-u)^3, which joins
    // identity in value, first and second derivative and, for a > 1/3, folds once at
    // uFold = 1 - 1/sqrt(3a) with minimum source depth 1 - 2/(3 sqrt(3a)). Page structure
    // therefore appears twice near a straight edge, with opposite orientation, which is the
    // mechanism the reference shows. \`a\` is authored, not measured. At 0 this degenerates to the
    // shallow inward offset the measured sheet pull showed, which every existing consumer keeps.
    float v = 1.0 - u;
    float straight = (uEdgeFold > 0.0)
        ? (u + uEdgeFold * v * v * v)
        : (u + 0.06 * v * v);
    float rest = mix(straight, restSource(u), clamp(corner, 0.0, 1.0));
    return mix(rest, full, clamp(formation, 0.0, 1.0));
}


// GlassStyle.rimMirrorGain: how much deeper content the mirrored rim reaches per unit of band.
// 1 (or unset) is the plain mirror; below 1 the cap content is drawn out radially toward the rim.
float rimGain() { return (uRimMirrorGain > 0.0) ? clamp(uRimMirrorGain, 0.05, 1.0) : 1.0; }

// The measured family's source map, or the reflective rim (GlassStyle.rimMirror): within b of
// the band a pixel at depth u shows depth 2b - u, mirrored about b; inside it, identity.
// A moving held lens (GlassStyle.rimMirror with the held family): blend the held map toward the
// reflective rim at its caps by uFormation, here the lens's travel. Still lenses keep the map.
float heldMirror(float u, float map, float corner) {
    if (uRimMirror <= 0.0) return map;
    float b = clamp(uRimMirror, 0.0, 1.0);
    float mirrored = (u < b) ? (b + (b - u) * rimGain()) : u;
    float k = clamp(uFormation, 0.0, 1.0) * mix(1.0, corner, clamp(uFoldCorners, 0.0, 1.0));
    return mix(map, mirrored, k);
}

// The colour-split zone of the measured family: the fold's measured outer 0.28, or the
// reflective rim's own mirrored band when GlassStyle.rimMirror is set.
float rimZone(float u) {
    if (uRimMirror <= 0.0) return 1.0 - smoothstep(0.24, 0.32, u);
    float b = clamp(uRimMirror, 0.0, 1.0);
    return 1.0 - smoothstep(b * 0.8, b * 1.1, u);
}

float measuredSource(float u, float formation, float corner) {
    if (uRimMirror <= 0.0) return foldSource(u, formation, corner);
    float b = clamp(uRimMirror, 0.0, 1.0);
    float mirrored = (u < b) ? (b + (b - u) * rimGain()) : u;
    return mix(u, mirrored, clamp(formation, 0.0, 1.0));
}

half4 main(float2 coord) {
    float2 local = coord - float2(uPad);
    float2 halfSize = uSize * 0.5;
    float2 p = local - halfSize;

    float d = sdShape(p, halfSize);
    float coverage = 1.0 - smoothstep(-0.75, 0.75, d);
    if (coverage <= 0.0) {
        return half4(0.0);
    }

    float scale = clamp(uScale, 0.0, 1.0);

    // The measured fold profile takes the panel's closed-form normal under the panel's own decision, so
    // the content bends exactly as the material it sits in (closeout Phase 3). The held lens and the
    // legacy profile keep the differenced field they shipped with; their output is unchanged.
    float2 n;
    float axisFade;
    if (uBodyKind > 1.5) {
        // The pose body's own transformed normal, from the same shared query as its distance.
        float4 pq = poseQuery(p, uPoseA, uPoseAInv, uPoseC, uPoseD);
        n = float2(pq.y, pq.z);
        axisFade = 1.0;
    } else if (uBodyKind > 0.5) {
        // The body's own exact normal, from the same shared query as its distance.
        float4 bq = bodyQuery(p, uBody, uBodyY);
        n = float2(bq.y, bq.z);
        axisFade = 1.0;
    } else if (abs(uProfile - 1.0) < 0.5 && analyticNormalEligible(uShapeKind, uRefractBand, halfSize, uFuseShape.y) > 0.5) {
        n = analyticNormal(p, halfSize, uRadii, uCornerPower, uProfile);
        axisFade = 1.0;
    } else {
        float eps = clamp(uRefractBand * 0.3, 1.0, 16.0);
        float2 ex = float2(eps, 0.0);
        float2 ey = float2(0.0, eps);
        float2 g = float2(
            sdShape(p + ex, halfSize) - sdShape(p - ex, halfSize),
            sdShape(p + ey, halfSize) - sdShape(p - ey, halfSize));
        float gLen = length(g);
        n = g / max(gLen, 1e-5);
        axisFade = smoothstep(0.15, 0.80, gLen / (2.0 * eps));
    }

    float depth = max(-d, 0.0);
    float e = clamp(depth / max(uRefractBand, 0.001), 0.0, 1.0);
    float pw = max(uBevelPower, 1.5);
    float slope = bevelSlope(e, pw);

    float bend = snellShift(slope, uIor) / max(snellShift(bevelSlope(0.0, pw), uIor), 1e-4);
    bend *= smoothstep(1.0, 0.75, e) * axisFade * smoothstep(0.0, 1.5, depth);
    bend = clamp(bend, 0.0, 1.0);

    float mat = clamp(uMaterialize, 0.0, 1.0);
    float lens = uRefractDepth * mix(0.85, 1.25, scale) * mat;

    float2 touchDelta = local - uTouch;
    float touchSigma = max(min(uSize.x, uSize.y), 1.0);
    float touchFall = exp(-dot(touchDelta, touchDelta) / (touchSigma * touchSigma))
        * clamp(uTouchAmt, 0.0, 1.0);
    float2 base = coord - touchDelta * (touchFall * 0.17);
    // Interior magnification of the held lens ([GlassStyle.heldMagnification]): the aperture
    // zooms about the body's centre, so the held item reads larger and the bar's own edge is
    // carried outward inside the lens, which is what the calm held references show. Zero for
    // every other profile, and it rises and falls with the lens itself.
    if (uHeldMagnification > 0.0 && uProfile >= 1.5 && uProfile < 2.5) {
        float2 magCentre = (uBodyKind > 1.5) ? uPoseC.xy
            : ((uBodyKind > 0.5) ? float2((uBody.x + uBody.y) * 0.5, uBodyY) : float2(0.0));
        base -= (p - magCentre) * (uHeldMagnification * clamp(uHeldLens, 0.0, 1.0) * mat);
    }

    float2 push = n * bend * lens;
    float split = uInkSplit * bend;
    float2 pushR = push * (1.0 - split);
    float2 pushB = push * (1.0 + split);
    if (uProfile >= 0.5 && uProfile < 2.5) {
        // The same inward fold the backdrop goes through; see the panel shader.
        float W = max(uRefractBand, 0.001);
        float u = clamp(depth / W, 0.0, 1.0);
        float corner = (uBodyKind > 1.5)
            ? poseCorner(p, uPoseAInv, uPoseC, uPoseD)
            : ((uBodyKind > 0.5)
                ? bodyCorner(p, uBody, uBodyY)
                : ((uShapeKind < 0.5) ? cornerWeight(p, halfSize, uRadii) : 1.0));
        float heldFamily = step(1.5, uProfile);
        float held = heldFamily * clamp(uHeldLens, 0.0, 1.0);
        float heldMap = (uHeldInk > 0.5) ? heldSourceContinuous(u) : heldSource(u);
        float src = mix(measuredSource(u, uFormation * mix(1.0, corner, clamp(uFoldCorners, 0.0, 1.0)), corner), mix(u, heldMirror(u, heldMap, corner), held), heldFamily);
        float capLens = clamp(uFoldCorners - 1.0, 0.0, 1.0) * corner * (1.0 - heldFamily);
        src = mix(src, heldMap, capLens);
        float shift = (depth < W) ? (src * W - depth) : 0.0;
        shift = mix(max(shift, 0.0), shift, max(heldFamily, capLens)) * mat * axisFade * smoothstep(0.0, 1.5, depth);
        // The colour split lives where the fold does: at the caps when uFoldCorners confines it.
        float foldMask = mix(1.0, corner, clamp(uFoldCorners, 0.0, 1.0));
        float mirrorZone = mix(rimZone(u) * clamp(uFormation, 0.0, 1.0) * foldMask,
            (1.0 - smoothstep(0.45, 0.55, u)) * held, heldFamily);
        float delta = uInkSplit * W * 0.5 * mirrorZone * mat;
        push = -n * shift;
        // The fold shows red the deeper content; the held lens shows blue the deeper content,
        // so blue's copy of the pulled-in edge lands outermost (FINDINGS 19).
        float heldOrder = heldFamily * (1.0 - ((uRimMirror > 0.0) ? clamp(uFormation, 0.0, 1.0) * foldMask : 0.0));
        float dR = mix(delta, -delta, heldOrder);
        pushR = -n * (shift + dR);
        pushB = -n * mix(max(shift - delta, 0.0), shift + delta, heldOrder);
    }

    if (uProfile >= 2.5) {
        // Do not layer a tab fold or fingertip-centred warp over a free magnifier.
        base = coord + clearLensDelta(p, halfSize, uHeldMagnification * mat);
        push = float2(0.0);
        pushR = float2(0.0);
        pushB = float2(0.0);
        bend = 0.0;
    }
    // One sharp sample is the default for semantic ink: a maximum-of-three-alpha union is not
    // correct per-channel transmission over an arbitrary background, so bulk ink dispersion is
    // off unless a consumer asks for it (V3-MODEL section 8.3). uAberration still drives the
    // page material's split in the panel pass; uInkSplit is this pass's own, and 0 there means
    // the alpha below is exactly the glyph's own.
    half4 col;
    if (uInkSplit > 0.0001) {
        half4 r = content.eval(base + pushR);
        half4 gg = content.eval(base + push);
        half4 b = content.eval(base + pushB);
        half a = max(max(r.a, gg.a), b.a);
        col = half4(min(half3(r.r, gg.g, b.b), half3(a)), a);
    } else {
        col = content.eval(base + push);
    }
    // Endpoint mode returns the ink premultiplied and unmasked, to be composited once over the
    // opaque endpoint material before one aperture coverage is applied to the whole endpoint.
    float outAlpha = (uEndpointAlpha > 0.5) ? 1.0 : coverage;
    return col * half(outAlpha);
}
`,endpoint:`
uniform shader endpoint;       // composed C1, or opaque B1
uniform shader ink;            // separate premultiplied ink at matching coordinates when uInkStrip > 0
uniform shader field;          // sampled distance field, used only when uShapeKind is 1

uniform float2  uSize;
uniform float   uPad;
uniform float   uInkStrip;     // 0 = composed C1; positive = B1 above a separate premultiplied ink strip
uniform float4  uRadii;
uniform float4  uFuse;
uniform float2  uFuseShape;
uniform float   uCornerPower;
uniform float   uShapeKind;
uniform float   uFieldRange;
uniform float   uFieldScale;
uniform float4  uBody;
uniform float   uBodyY;
uniform float   uBodyKind;     // 1 = V3 two-disk body, 2 = the pose body, 0 = uRadii
uniform float4  uPoseA;        // the 2x2 pose matrix A, row major
uniform float4  uPoseAInv;     // its inverse
uniform float4  uPoseC;        // (cx, cy) reference centre, (bx, by) = k / R
uniform float4  uPoseD;        // (spine, radius, scaleX, band)


// The Ln norm. At n = 2 this is \`length\`, so the rounded rect below is bit-identical to a
// circular-cornered one; at n = 4 the corner becomes the superellipse Apple actually uses.
float lnNorm(float2 v, float n) {
    if (n <= 2.001 && n >= 1.999) {
        return length(v);
    }
    return pow(pow(v.x, n) + pow(v.y, n), 1.0 / n);
}

// The outward unit normal of sdRoundRect, in closed form.
//
// Only valid away from the medial axis, where the true gradient is discontinuous; the caller
// checks that before using it. \`gradRadius\` is deliberately larger than the outline's radius,
// which rotates the normal through the corner over a wider arc than the outline turns and
// removes the direction kink where the corner meets the flat run. It does not move the outline.
//
// The closed-form gradient and the wider-radius trick are Kyant0/AndroidLiquidGlass's; the Ln
// corner, the degenerate guards and the caller's medial-axis handling are ours. See NOTICE.
float2 gradRoundRect(float2 p, float2 halfSize, float4 r, float power, float widen) {
    float2 rr = (p.x > 0.0) ? r.yz : r.xw;
    float radius = (p.y > 0.0) ? rr.y : rr.x;
    radius = min(radius, min(halfSize.x, halfSize.y));
    float gradRadius = min(radius * widen, min(halfSize.x, halfSize.y));
    float2 q = abs(p) - halfSize + gradRadius;
    float2 s = float2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
    if (q.x > 0.0 && q.y > 0.0) {
        float L = lnNorm(q, power);
        if (L <= 1e-5) {
            return s * float2(0.70710678, 0.70710678);
        }
        float2 w = float2(
            pow(q.x / L, power - 1.0),
            pow(q.y / L, power - 1.0));
        float wl = length(w);
        return (wl <= 1e-5) ? s * float2(0.70710678, 0.70710678) : s * (w / wl);
    }
    // Flat run: the nearest edge is whichever of the two is closer.
    float ax = step(q.y, q.x);
    return s * float2(ax, 1.0 - ax);
}

// Whether the closed-form normal applies: an analytic shape (no sampled field), a band that stops short
// of the inradius (three quarters of it) so the medial axis is never reached, and no fusion. The same
// decision in every shader; a shader that cannot describe its geometry this way must not call it.
float analyticNormalEligible(float shapeKind, float band, float2 halfSize, float fuseWidth) {
    float inradius = min(halfSize.x, halfSize.y);
    return (shapeKind < 0.5 && band < inradius * 0.75 && fuseWidth <= 0.0) ? 1.0 : 0.0;
}

// The measured lens maps a corner's rim onto the ring inside it, so its normal has to be the true one
// (radial from the corner's centre); the wider arc that smooths the legacy profile's direction kink would
// bend the ring. Axis fade is 1 wherever this applies.
float2 analyticNormal(float2 p, float2 halfSize, float4 r, float power, float profile) {
    return gradRoundRect(p, halfSize, r, power, mix(1.5, 1.0, step(0.5, profile)));
}



float4 bodyQuery(float2 p, float4 uBody, float uBodyY) {
    float clx = uBody.x;
    float crx = uBody.y;
    float rl  = uBody.z;
    float rr  = uBody.w;
    float h   = max(crx - clx, 1e-4);
    float b   = clamp((rl - rr) / h, -0.999999, 0.999999);
    float a   = sqrt(max(1.0 - b * b, 0.0));

    float along = p.x - clx;
    float signY = (p.y >= uBodyY) ? 1.0 : -1.0;
    float perp  = abs(p.y - uBodyY);

    float k = a * along - b * perp;
    if (k < 0.0) {
        float2 w = float2(along, perp);
        float len = length(w);
        float2 n = (len > 1e-5) ? (w / len) : float2(-1.0, 0.0);
        return float4(len - rl, n.x, n.y * signY, 1.0 / max(rl, 1e-4));
    }
    if (k > a * h) {
        float2 w = float2(along - h, perp);
        float len = length(w);
        float2 n = (len > 1e-5) ? (w / len) : float2(1.0, 0.0);
        return float4(len - rr, n.x, n.y * signY, 1.0 / max(rr, 1e-4));
    }
    // The straight tangent run: its outward normal is (b, ±a), which is exactly the direction
    // that makes one line touch both circles.
    return float4(b * along + a * perp - rl, b, a * signY, 0.0);
}

/** The optical band of a body: 0.6 of its smaller end radius, the same ratio a bar uses. */
float bodyBand(float4 uBody) {
    return 0.6 * min(uBody.z, uBody.w);
}

/**
 * How far the nearest boundary feature is an end arc rather than a straight tangent run, 1 to 0,
 * blended over a short geometric distance so the transport profile does not step where the
 * nearest feature changes identity. The blend coordinate is the same \`k\` the query branches on,
 * so it is geometry rather than a screen-space heuristic.
 */
float bodyCorner(float2 p, float4 uBody, float uBodyY) {
    float clx = uBody.x;
    float h   = max(uBody.y - clx, 1e-4);
    float b   = clamp((uBody.z - uBody.w) / h, -0.999999, 0.999999);
    float a   = sqrt(max(1.0 - b * b, 0.0));
    float k   = a * (p.x - clx) - b * abs(p.y - uBodyY);
    float soft = max(0.25 * min(uBody.z, uBody.w), 1.0);
    float left  = 1.0 - smoothstep(0.0, soft, k);
    float right = smoothstep(a * h - soft, a * h, k);
    return clamp(max(left, right), 0.0, 1.0);
}



// The stable inverse of section 6.2. Returns z; \`valid\` is 0 when the discriminant is negative,
// which cannot happen on or inside the body and means "outside coverage", not NaN.
float3 poseInverse(float2 x, float4 uPoseAInv, float4 uPoseC) {
    float2 d = x - uPoseC.xy;
    float2 y = float2(uPoseAInv.x * d.x + uPoseAInv.y * d.y,
                      uPoseAInv.z * d.x + uPoseAInv.w * d.y);
    float2 b = uPoseC.zw;
    float h = dot(b, y);
    float disc = 1.0 + 4.0 * h;
    if (disc < 0.0) return float3(y, 0.0);
    // 2 / (1 + sqrt(1 + 4h)): the root that stays continuous at h = 0 instead of cancelling.
    float lambda = 2.0 / (1.0 + sqrt(disc));
    return float3(lambda * y, 1.0);
}

/**
 * \`(coverageDistance, normalX, normalY, curvature)\` for the pose body, matching the four-vector
 * the old two-disk \`bodyQuery\` returned so the optical passes downstream are unchanged.
 *
 * coverageDistance is the first-order normal-corrected distance \`d/|grad|\`. It is NOT an exact
 * deep Euclidean SDF and is deliberately named for what it is used for.
 */
float4 poseQuery(float2 x, float4 uPoseA, float4 uPoseAInv, float4 uPoseC, float4 uPoseD) {
    float spine  = uPoseD.x;
    float radius = uPoseD.y;
    float scaleX = uPoseD.z;

    float3 zi = poseInverse(x, uPoseAInv, uPoseC);
    float2 z = zi.xy;
    if (zi.z < 0.5) {
        float len = max(length(z), 1e-4);
        return float4(len, z.x / len, z.y / len, 0.0);
    }

    // The canonical capsule. Candidate B evaluates it directly in z, which keeps the piecewise
    // material stretch out of boundary lighting; candidate A evaluates it in q and carries C in
    // the Jacobian below. Both describe the same contour.
    float2 e;
    float halfSpine;
    if (scaleX == 1.0) {
        halfSpine = spine;
        e = float2(z.x - clamp(z.x, -halfSpine, halfSpine), z.y);
    } else {
        float2 q = float2(z.x / max(scaleX, 1e-6), z.y);
        halfSpine = spine / max(scaleX, 1e-6);
        e = float2(q.x - clamp(q.x, -halfSpine, halfSpine), q.y);
    }
    float len = length(e);
    float d = len - radius;
    float2 n0 = (len > 1e-5) ? (e / len) : float2(0.0, 1.0);

    // J = A * DF_k(z) * (C for candidate A);  DF_k(z) = s I + z b^T
    float2 b = uPoseC.zw;
    float s = 1.0 + dot(b, z);
    float j0 = s + z.x * b.x;
    float j1 = z.x * b.y;
    float j2 = z.y * b.x;
    float j3 = s + z.y * b.y;
    if (scaleX != 1.0) { j0 *= scaleX; j2 *= scaleX; }
    float m0 = uPoseA.x * j0 + uPoseA.y * j2;
    float m1 = uPoseA.x * j1 + uPoseA.y * j3;
    float m2 = uPoseA.z * j0 + uPoseA.w * j2;
    float m3 = uPoseA.z * j1 + uPoseA.w * j3;
    float det = m0 * m3 - m1 * m2;
    float invDet = (abs(det) > 1e-9) ? (1.0 / det) : 0.0;
    // grad = J^-T n0, written out rather than left to the reader's transpose.
    float2 g = float2(invDet * (m3 * n0.x - m2 * n0.y),
                      invDet * (-m1 * n0.x + m0 * n0.y));
    float gl = length(g);
    if (gl <= 1e-7) return float4(d, n0.x, n0.y, 0.0);

    // Curvature, transported to first order by the tangential stretch: exact for an affine map,
    // an approximation once the taper is on, which is why it is named transported.
    float kappa = 0.0;
    if (len > 1e-5 && radius > 1e-5) {
        float2 t = float2(-n0.y, n0.x);
        float2 st = float2(m0 * t.x + m1 * t.y, m2 * t.x + m3 * t.y);
        kappa = (1.0 / radius) / max(length(st), 1e-5);
    }
    return float4(d / gl, g.x / gl, g.y / gl, kappa);
}

/** The optical band, precomputed on the CPU as the canonical band under the smallest stretch. */
float poseBand(float4 uPoseD) { return uPoseD.w; }

/**
 * How far the nearest feature is an end cap rather than the straight run, 1 to 0, blended over a
 * short geometric distance so the transport profile does not step where the nearest feature
 * changes identity. Evaluated in z, where the joins are at +-spine whatever the pose is.
 */
float poseCorner(float2 x, float4 uPoseAInv, float4 uPoseC, float4 uPoseD) {
    float3 zi = poseInverse(x, uPoseAInv, uPoseC);
    float spine = uPoseD.x;
    float scaleX = uPoseD.z;
    float zx = (scaleX == 1.0) ? zi.x : (zi.x / max(scaleX, 1e-6));
    float halfSpine = (scaleX == 1.0) ? spine : (spine / max(scaleX, 1e-6));
    float soft = max(0.25 * uPoseD.y, 1.0);
    // Full from where the cap begins, ramping in along the run, as cornerWeight and bodyCorner do;
    // straddling the cap start left the cap's shoulders and a circular body's middle at half.
    return clamp(smoothstep(halfSpine - soft, halfSpine, abs(zx)), 0.0, 1.0);
}


float sdRoundRect(float2 p, float2 halfSize, float4 r) {
    float2 rr = (p.x > 0.0) ? r.yz : r.xw;
    float radius = (p.y > 0.0) ? rr.y : rr.x;
    radius = min(radius, min(halfSize.x, halfSize.y));
    float2 q = abs(p) - halfSize + radius;
    return min(max(q.x, q.y), 0.0) + lnNorm(max(q, float2(0.0)), uCornerPower) - radius;
}

float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
}

float sdShape(float2 p, float2 halfSize) {
    if (uBodyKind > 0.5) {
        float b = (uBodyKind > 1.5) ? poseQuery(p, uPoseA, uPoseAInv, uPoseC, uPoseD).x : bodyQuery(p, uBody, uBodyY).x;
        if (uFuseShape.y > 0.0) {
            b = smin(b, sdRoundRect(p - uFuse.xy, uFuse.zw, float4(uFuseShape.x)), uFuseShape.y);
        }
        return b;
    }
    if (uShapeKind < 0.5) {
        float d = sdRoundRect(p, halfSize, uRadii);
        if (uFuseShape.y > 0.0) {
            d = smin(d, sdRoundRect(p - uFuse.xy, uFuse.zw, float4(uFuseShape.x)), uFuseShape.y);
        }
        return d;
    }
    float2 layerCoord = (p + halfSize + float2(uPad)) * uFieldScale;
    float stored = float(field.eval(layerCoord).r);
    return (stored - 0.5) * 2.0 * uFieldRange;
}

half4 main(float2 coord) {
    // A packed input stores ink below the visible material. Storage is never visible output.
    if (uInkStrip > 0.0 && coord.y >= uInkStrip) return half4(0.0);
    float2 local = coord - float2(uPad);
    float2 halfSize = uSize * 0.5;
    float2 p = local - halfSize;
    float d = sdShape(p, halfSize);
    float coverage = 1.0 - smoothstep(-0.75, 0.75, d);
    if (coverage <= 0.0) {
        return half4(0.0);
    }
    // The endpoint layer is opaque wherever coverage is non-zero, so this is (m * C1, m): a
    // premultiplied colour whose ordinary source-over completes the coverage equation.
    if (uInkStrip > 0.0) {
        float4 material = float4(endpoint.eval(coord));
        float4 selected = float4(ink.eval(coord));
        // Compose and mask before the single output write, avoiding a rounded C1 intermediate.
        return half4((selected + (1.0 - selected.a) * material) * coverage);
    }
    half4 c = endpoint.eval(coord);
    return c * half(coverage);
}
`}),q=Object.freeze({dpFields:["uRefractDepth","uHeldGlowReach","uHeldEdgeRecovery","uWideKernel","uBevel","uBlur","uRimSoft"],fold:{measuredProfile:1,foldCorners:1,transitFoldCorners:.75,rimMirror:1,rimMirrorGain:.4,dispersion:.05},styles:{dark:{pill:{uRefractDepth:14,uAberration:0,uProfile:2,uHeldLens:0,uHeldMagnification:0,uHeldGlow:1,uHeldGlowReach:0,uFoldCorners:0,uRimMirror:0,uRimMirrorGain:1,uHeldEdgeRecovery:0,uHeldEdgeTone:0,uHeldGlowFloor:0,uSoftDetail:0,uRestMap:0,uEdgeFold:.8,uInkSplit:0,uHeldInk:0,uWideKernel:0,uFineShare:1,uLift:-.08627451,uLiftAdapt:0,uIor:1.5,uBevelPower:2,uCornerPower:2,uMirror:0,uFresnel:0,uHiChroma:.7,uLegibility:0,uBevel:0,uSpecular:0,uSpecularPow:6,uTint:[0,0,0,0],uInnerShadow:0,uAdaptive:0,uBlur:0,uCounterLight:.35,uEdgeShadow:0,uCapEdgeShadow:0,uRimSoft:0,uTintAbsorb:0,uEdgeLight:0,uBevelPeak:0,rawShare:0,rawBlur:0,bodyBandScale:1,contactShadow:0,contactShadowInside:1,contactShadowBlur:-1,contactShadowOffset:-1},lens:{uRefractDepth:14,uAberration:.05,uProfile:2,uHeldLens:1,uHeldMagnification:.12,uHeldGlow:1.5,uHeldGlowReach:5,uFoldCorners:0,uRimMirror:0,uRimMirrorGain:1,uHeldEdgeRecovery:1,uHeldEdgeTone:.25490198,uHeldGlowFloor:1,uSoftDetail:1,uRestMap:0,uEdgeFold:.8,uInkSplit:.03,uHeldInk:0,uWideKernel:0,uFineShare:1,uLift:-.011764706,uLiftAdapt:0,uIor:1.5,uBevelPower:2,uCornerPower:2,uMirror:0,uFresnel:0,uHiChroma:.7,uLegibility:0,uBevel:2,uSpecular:.08,uSpecularPow:1,uTint:[0,0,0,0],uInnerShadow:0,uAdaptive:0,uBlur:.5,uCounterLight:1,uEdgeShadow:.12,uCapEdgeShadow:0,uRimSoft:0,uTintAbsorb:0,uEdgeLight:0,uBevelPeak:0,rawShare:.5,rawBlur:50,bodyBandScale:.3,contactShadow:0,contactShadowInside:1,contactShadowBlur:-1,contactShadowOffset:-1},bar:{uRefractDepth:14,uAberration:.07,uProfile:1,uHeldLens:0,uHeldMagnification:0,uHeldGlow:1,uHeldGlowReach:0,uFoldCorners:2,uRimMirror:0,uRimMirrorGain:1,uHeldEdgeRecovery:0,uHeldEdgeTone:0,uHeldGlowFloor:0,uSoftDetail:1,uRestMap:0,uEdgeFold:0,uInkSplit:.07,uHeldInk:0,uWideKernel:10,uFineShare:.33587572,uLift:.1254902,uLiftAdapt:0,uIor:1.5,uBevelPower:2,uCornerPower:2,uMirror:0,uFresnel:0,uHiChroma:0,uLegibility:.6,uBevel:1.33,uSpecular:.125,uSpecularPow:6,uTint:[0,0,0,.40784314],uInnerShadow:0,uAdaptive:0,uBlur:1.4583333,uCounterLight:1,uEdgeShadow:0,uCapEdgeShadow:0,uRimSoft:0,uTintAbsorb:0,uEdgeLight:0,uBevelPeak:.125,rawShare:0,rawBlur:0,bodyBandScale:1,contactShadow:0,contactShadowInside:1,contactShadowBlur:-1,contactShadowOffset:-1},clearBar:{uRefractDepth:14,uAberration:.07,uProfile:1,uHeldLens:0,uHeldMagnification:0,uHeldGlow:1,uHeldGlowReach:0,uFoldCorners:2,uRimMirror:0,uRimMirrorGain:1,uHeldEdgeRecovery:0,uHeldEdgeTone:0,uHeldGlowFloor:0,uSoftDetail:1,uRestMap:0,uEdgeFold:0,uInkSplit:.07,uHeldInk:0,uWideKernel:10,uFineShare:.33587572,uLift:.1254902,uLiftAdapt:0,uIor:1.5,uBevelPower:2,uCornerPower:2,uMirror:0,uFresnel:0,uHiChroma:0,uLegibility:2,uBevel:1.33,uSpecular:.125,uSpecularPow:6,uTint:[0,0,0,.101960786],uInnerShadow:0,uAdaptive:0,uBlur:7,uCounterLight:1,uEdgeShadow:0,uCapEdgeShadow:0,uRimSoft:0,uTintAbsorb:0,uEdgeLight:0,uBevelPeak:.125,rawShare:0,rawBlur:0,bodyBandScale:1,contactShadow:0,contactShadowInside:1,contactShadowBlur:-1,contactShadowOffset:-1},heldLift:.050980393,touchLift:!0,pillInkFollows:!1,lensInkFollows:!1,tapOptics:1,tapOpticsFold:1,tapTransitFold:0,tapTintFade:1},light:{pill:{uRefractDepth:14,uAberration:0,uProfile:2,uHeldLens:0,uHeldMagnification:0,uHeldGlow:1,uHeldGlowReach:0,uFoldCorners:0,uRimMirror:0,uRimMirrorGain:1,uHeldEdgeRecovery:0,uHeldEdgeTone:0,uHeldGlowFloor:0,uSoftDetail:0,uRestMap:0,uEdgeFold:.8,uInkSplit:0,uHeldInk:0,uWideKernel:0,uFineShare:1,uLift:-.039215688,uLiftAdapt:0,uIor:1.5,uBevelPower:2,uCornerPower:2,uMirror:0,uFresnel:0,uHiChroma:.7,uLegibility:0,uBevel:0,uSpecular:0,uSpecularPow:6,uTint:[0,0,0,0],uInnerShadow:0,uAdaptive:0,uBlur:0,uCounterLight:.35,uEdgeShadow:0,uCapEdgeShadow:0,uRimSoft:0,uTintAbsorb:0,uEdgeLight:0,uBevelPeak:0,rawShare:0,rawBlur:0,bodyBandScale:1,contactShadow:0,contactShadowInside:1,contactShadowBlur:-1,contactShadowOffset:-1},lens:{uRefractDepth:14,uAberration:.05,uProfile:2,uHeldLens:1,uHeldMagnification:.12,uHeldGlow:1.5,uHeldGlowReach:5,uFoldCorners:0,uRimMirror:0,uRimMirrorGain:1,uHeldEdgeRecovery:1,uHeldEdgeTone:.9529412,uHeldGlowFloor:1,uSoftDetail:1,uRestMap:0,uEdgeFold:.8,uInkSplit:.03,uHeldInk:0,uWideKernel:0,uFineShare:1,uLift:0,uLiftAdapt:0,uIor:1.5,uBevelPower:2,uCornerPower:2,uMirror:0,uFresnel:0,uHiChroma:.7,uLegibility:0,uBevel:2,uSpecular:.08,uSpecularPow:1,uTint:[0,0,0,0],uInnerShadow:.08,uAdaptive:0,uBlur:.5,uCounterLight:1,uEdgeShadow:.12,uCapEdgeShadow:0,uRimSoft:0,uTintAbsorb:0,uEdgeLight:0,uBevelPeak:0,rawShare:0,rawBlur:0,bodyBandScale:.3,contactShadow:.45,contactShadowInside:.5,contactShadowBlur:6,contactShadowOffset:5},bar:{uRefractDepth:14,uAberration:.07,uProfile:1,uHeldLens:0,uHeldMagnification:0,uHeldGlow:1,uHeldGlowReach:0,uFoldCorners:2,uRimMirror:0,uRimMirrorGain:1,uHeldEdgeRecovery:0,uHeldEdgeTone:0,uHeldGlowFloor:0,uSoftDetail:1,uRestMap:0,uEdgeFold:0,uInkSplit:.07,uHeldInk:0,uWideKernel:10,uFineShare:.33587572,uLift:.039215688,uLiftAdapt:0,uIor:1.5,uBevelPower:2,uCornerPower:2,uMirror:0,uFresnel:0,uHiChroma:0,uLegibility:.6,uBevel:1.33,uSpecular:0,uSpecularPow:6,uTint:[1,1,1,.4117647],uInnerShadow:0,uAdaptive:0,uBlur:1.4583333,uCounterLight:1,uEdgeShadow:.12,uCapEdgeShadow:2,uRimSoft:0,uTintAbsorb:0,uEdgeLight:0,uBevelPeak:0,rawShare:0,rawBlur:0,bodyBandScale:1,contactShadow:.2,contactShadowInside:1,contactShadowBlur:-1,contactShadowOffset:-1},clearBar:{uRefractDepth:14,uAberration:.07,uProfile:1,uHeldLens:0,uHeldMagnification:0,uHeldGlow:1,uHeldGlowReach:0,uFoldCorners:2,uRimMirror:0,uRimMirrorGain:1,uHeldEdgeRecovery:0,uHeldEdgeTone:0,uHeldGlowFloor:0,uSoftDetail:1,uRestMap:0,uEdgeFold:0,uInkSplit:.07,uHeldInk:0,uWideKernel:10,uFineShare:.33587572,uLift:.039215688,uLiftAdapt:0,uIor:1.5,uBevelPower:2,uCornerPower:2,uMirror:0,uFresnel:0,uHiChroma:0,uLegibility:.6,uBevel:1.33,uSpecular:0,uSpecularPow:6,uTint:[1,1,1,.4117647],uInnerShadow:0,uAdaptive:0,uBlur:1.4583333,uCounterLight:1,uEdgeShadow:.12,uCapEdgeShadow:2,uRimSoft:0,uTintAbsorb:0,uEdgeLight:0,uBevelPeak:0,rawShare:0,rawBlur:0,bodyBandScale:1,contactShadow:.2,contactShadowInside:1,contactShadowBlur:-1,contactShadowOffset:-1},heldLift:.0627451,touchLift:!0,pillInkFollows:!1,lensInkFollows:!1,tapOptics:1,tapOpticsFold:1,tapTransitFold:0,tapTintFade:1}}}),Me=new Set(["uProfile","uRestMap","uHeldInk"]),Re=new Set(["contactShadowBlur","contactShadowOffset"]),Te=new Set(["rawShare","rawBlur","bodyBandScale","contactShadow","contactShadowInside","contactShadowBlur","contactShadowOffset"]),E=(e,n,t)=>Math.min(Math.max(e,n),t),Q=e=>Math.floor(E(e,0,1)*255+.5)/255;function Ce(e,n,t){if(t<=0)return e.slice();if(t>=1)return n.slice();const i=e[3]+(n[3]-e[3])*t;if(i<=1e-5)return[n[0],n[1],n[2],Q(i)];const a=(r,o)=>E((r*e[3]+(o*n[3]-r*e[3])*t)/i,0,1);return[Q(a(e[0],n[0])),Q(a(e[1],n[1])),Q(a(e[2],n[2])),Q(i)]}function fe(e,n){n=E(n,0,1);const t=e.pill,i=e.lens,a={};for(const o of Object.keys(t))o==="uTint"?a.uTint=Ce(t.uTint,i.uTint,n):Me.has(o)||Re.has(o)&&(t[o]<0||i[o]<0)?a[o]=n<.5?t[o]:i[o]:a[o]=n<=0?t[o]:n>=1?i[o]:t[o]+(i[o]-t[o])*n;const r=n<.5?e.pillInkFollows:e.lensInkFollows;return(e.pillInkFollows||e.lensInkFollows)&&(a.uInkSplit=r?a.uAberration:(n<.5?t:i).uInkSplit),a}function ce({dark:e=!0,formation:n=0,transit:t=0,heldTravel:i=0}={}){if(![n,t,i].every(Number.isFinite))throw new RangeError("Finite formation, transit and heldTravel required");const a=q.styles[e?"dark":"light"],r=fe(a,n),o=E(t*a.tapTintFade,0,.95);o>0&&(r.uTint=[r.uTint[0],r.uTint[1],r.uTint[2],Q(r.uTint[3]*(1-o))],r.uLift=r.uLift*(1-o));let c=r,w=0;if(a.tapOptics>0){const y=E(Math.max(n,t*a.tapOptics),0,1);c={...fe(a,y),uTint:r.uTint,uLift:r.uLift};const v=a.tapTransitFold??a.tapOpticsFold;if(v>0&&n<.5){const z=E(t*a.tapOptics,0,1);w=z>n?z*E(v,0,1):0}const p={uFoldCorners:q.fold.foldCorners,uRimMirror:q.fold.rimMirror,uRimMirrorGain:q.fold.rimMirrorGain,uAberration:q.fold.dispersion,uInkSplit:q.fold.dispersion};w>0?c={...c,...p,uFoldCorners:q.fold.transitFoldCorners,uProfile:q.fold.measuredProfile}:a.tapOpticsFold>0&&n>=.5&&(c={...c,...p})}const S=a.tapOpticsFold>0&&n>=.5?E(i*a.tapOpticsFold,0,1):w;return{values:c,uFormation:E(S,0,1)}}function Ie({dark:e=!0,formation:n=0,touch:t=0,clear:i=!1}={}){const a=q.styles[e?"dark":"light"],r=a.touchLift?Math.max(n,t):n,o=i?a.clearBar:a.bar;return{...o,uLift:o.uLift+a.heldLift*E(r,0,1)}}function ie(e,n=1){const t={};for(const[i,a]of Object.entries(e))Te.has(i)||(t[i]=q.dpFields.includes(i)?a*n:a);return t}function Le(e,n=Be){const t=ve(e,n);let i;try{i=new e.Paint}catch(l){throw t.dispose(),l}let a=null,r=!1,o=null;function c(){if(r)throw new Error("Glass painter disposed")}const w=(l,u)=>{for(const[f,h]of Object.entries(u))f in l&&(l[f]=h);return l},S=(l,u,f)=>Math.max(0,Math.min(1,(Math.min(l,u)/f-56)/264)),y=l=>l>0?.57735*l+.5:0;function v(l,u,f,h=null){if(!(f>0))return;const s=new e.Paint;try{s.setColor(e.Color4f(0,0,0,f)),s.setAntiAlias(!0),u.blur>.01&&s.setImageFilter(e.ImageFilter.MakeBlur(y(u.blur),y(u.blur),e.TileMode.Decal,null)),l.save(),h&&l.clipRRect(e.RRectXY(e.XYWHRect(h.x,h.y,h.width,h.height),h.radius,h.radius),e.ClipOp.Difference,!0),l.drawRRect(e.RRectXY(e.XYWHRect(u.x,u.y+u.offset,u.width,u.height),u.radius,u.radius),s),l.restore()}finally{s.delete()}}function p(l,u,f,h=0,s=null){const d=l.makeSurface({width:a.width(),height:a.height(),colorType:e.ColorType.RGBA_8888,alphaType:e.AlphaType.Premul,colorSpace:e.ColorSpace.SRGB});if(!d)throw new Error("Could not allocate the selector backdrop");const g=new e.Paint;try{const m=d.getCanvas();return m.clear(e.BLACK),m.drawImage(u??a,0,0),s&&v(m,s,s.alpha*s.inside,s.bar),u&&f>.001&&(g.setBlendMode(e.BlendMode.Plus),g.setAlphaf(f),h>.01&&g.setImageFilter(e.ImageFilter.MakeBlur(y(h),y(h),e.TileMode.Clamp,null)),m.drawImage(a,0,0,g)),d.flush(),d.makeImageSnapshot()}finally{g.delete(),d.delete()}}function z(l,u,f,h,s){let d;try{u.uBackdrop=[-h,-s,a.width()-h,a.height()-s],d=t.shader("material",u,{content:f,field:f}),i.setShader(d),l.save();try{l.translate(h,s),l.drawRect(e.XYWHRect(0,0,u.uSize[0]+2*u.uPad,u.uSize[1]+2*u.uPad),i)}finally{l.restore()}}finally{i.setShader(null),d==null||d.delete(),f.delete()}}return{setSource(l){if(c(),!l||typeof l.makeShaderOptions!="function"||typeof l.width!="function"||typeof l.height!="function"||!(l.width()>0)||!(l.height()>0))throw new TypeError("Source must be a live, nonempty CanvasKit Image");o==null||o.reset(),a=l},drawSurface(l,{x:u,y:f,width:h,height:s,radius:d=20},g={}){if(c(),!a)throw new Error("Call setSource before drawing glass");if(![u,f,h,s].every(Number.isFinite)||h<=0||s<=0)throw new RangeError("Surface requires finite position and positive dimensions");const m=2,F=u-m,M=f-m,R=Fe(t,{...g,width:h,height:s,radius:d,pad:m});o??(o=le(e));const A=o.shader(l,a,F,M,R.uWideKernel);R.uWideStrip=A.strip,z(l,R,A.shader,F,M)},drawLens(l,{x:u,y:f,width:h,height:s=h,magnification:d=1.25}){if(c(),!a)throw new Error("Call setSource before drawing glass");if(![u,f,h,s,d].every(Number.isFinite)||h<=0||s<=0||d<1||d>2.5)throw new RangeError("Lens requires finite geometry, positive dimensions and 1–2.5 magnification");const g=2,m=u-g,F=f-g,M=V(t,{width:h,height:s,pad:g,magnification:d}),R=a.makeShaderOptions(e.TileMode.Clamp,e.TileMode.Clamp,e.FilterMode.Linear,e.MipmapMode.None,e.Matrix.translated(-m,-F));z(l,M,R,m,F)},drawCalmBar(l,{x:u,y:f,width:h,height:s},{dark:d=!0,density:g=1,formation:m=0,touch:F=0,materialize:M=1,reducedTransparency:R=0,increasedContrast:A=0,clear:I=!1,fuse:x=null}={}){if(c(),!a)throw new Error("Call setSource before drawing glass");if(![u,f,h,s,g,m].every(Number.isFinite)||h<=0||s<=0||g<=0)throw new RangeError("Calm bar requires finite geometry, positive dimensions and density");if(x&&(x.length!==6||!x.every(Number.isFinite)))throw new RangeError("fuse must be six finite numbers (accessoryFuse)");const P=x&&x[5]>0,B=P?Math.ceil(Math.max(2,Math.abs(x[0])+x[2]-h/2,Math.abs(x[1])+x[3]-s/2)+x[5]/4+2):2,b=u-B,T=f-B,k=V(t,{width:h,height:s,pad:B,magnification:1});w(k,ie(Ie({dark:d,formation:m,touch:F,clear:I}),g)),Object.assign(k,{uRadii:Array(4).fill(s/2),uRefractBand:.6*s/2,uFormation:0,uScale:S(h,s,g),uMaterialize:M,uFrost:R,uContrast:A}),P&&Object.assign(k,{uFuse:x.slice(0,4),uFuseShape:[x[4],x[5]]}),o??(o=le(e));const K=o.shader(l,a,b,T,k.uWideKernel);k.uWideStrip=k.uWideKernel>=1?K.strip:0,z(l,k,K.shader,b,T)},drawSelector(l,{x:u,y:f,width:h,height:s},{pose:d,formation:g=0,transit:m=0,heldTravel:F=0},M={}){if(c(),!a)throw new Error("Call setSource before drawing glass");if(![u,f,h,s,g,m,F].every(Number.isFinite)||h<=0||s<=0)throw new RangeError("Selector requires a finite bar rect, formation, transit and held travel");if(!d||![d.a,d.aInv,d.c,d.d].every(G=>Array.isArray(G)&&G.length===4&&G.every(Number.isFinite)))throw new TypeError("Selector requires a pose from CalmSelectorController.render()");const{dark:R=!0,density:A=1,materialize:I=1,reducedTransparency:x=0,increasedContrast:P=0,through:B=null,fuse:b=null,shadow:T=!0}=M;if(!Number.isFinite(A)||A<=0)throw new RangeError("Selector density must be positive");if(b&&(b.length!==6||!b.every(Number.isFinite)))throw new RangeError("fuse must be six finite numbers (lensFuse)");const k=s*.6,K=s*.4,X=h+2*k,H=s+2*K,Z=b&&b[5]>0,Y=Z?Math.ceil(Math.max(2,Math.abs(b[0])+b[2]-X/2,Math.abs(b[1])+b[3]-H/2)+b[5]/4+2):2,_=u-k-Y,$=f-K-Y,{values:L,uFormation:te}=ce({dark:R,formation:g,transit:m,heldTravel:F}),D=V(t,{width:X,height:H,pad:Y,magnification:1}),[W,O,N,C]=d.c;w(D,ie(L,A)),Object.assign(D,{uFormation:te,uBodyKind:2,uPoseA:d.a,uPoseAInv:d.aInv,uPoseD:d.d,uPoseC:[W-h/2,O-s/2,N,C],uRefractBand:d.d[3]*Math.min(Math.max(L.bodyBandScale??1,.25),4),uRadii:Array(4).fill(Math.min(X,H)/2),uScale:S(X,H,A),uMaterialize:I,uFrost:x,uContrast:P}),Z&&Object.assign(D,{uFuse:b.slice(0,4),uFuseShape:[b[4],b[5]]});const ae=T?.14*Math.min(Math.max(L.contactShadow??0,0),1):0;let J=null;if(ae>0){const G=S(X,H,A),[ne,we,be,ye]=d.a,[xe,de,Se]=d.d,ue=xe+de*Se,he=de,oe=Math.abs(ne)*ue+Math.abs(we)*he,re=Math.abs(be)*ue+Math.abs(ye)*he;J={x:u+W-oe,y:f+O-re,width:2*oe,height:2*re,radius:Math.min(oe,re),alpha:ae,inside:Math.min(Math.max(L.contactShadowInside??1,0),1),blur:((L.contactShadowBlur??-1)>=0?L.contactShadowBlur:18*(.6+.6*G))*A,offset:((L.contactShadowOffset??-1)>=0?L.contactShadowOffset:4*(.5+.9*G))*A,bar:{x:u,y:f,width:h,height:s,radius:s/2}},v(l,J,ae)}o??(o=le(e));let ee=null;try{let G=a;if(B&&(typeof B.width!="function"||B.width()!==a.width()||B.height()!==a.height()))throw new TypeError("through must be a live image the size of the source");(B||J)&&(ee=p(l,B,L.rawShare,(L.rawBlur??0)*A,J),G=ee);const ne=o.shader(l,G,_,$,D.uWideKernel);D.uWideStrip=D.uWideKernel>=1?ne.strip:0,z(l,D,ne.shader,_,$)}finally{ee&&(o.reset(),ee.delete())}},drawSelectorInk(l,{x:u,y:f,width:h,height:s},{pose:d,formation:g=0,transit:m=0,heldTravel:F=0},M,R={}){if(c(),![u,f,h,s,g,m,F].every(Number.isFinite)||h<=0||s<=0)throw new RangeError("Selector ink requires a finite bar rect, formation, transit and held travel");if(!d||![d.a,d.aInv,d.c,d.d].every(C=>Array.isArray(C)&&C.length===4&&C.every(Number.isFinite)))throw new TypeError("Selector ink requires a pose from CalmSelectorController.render()");if(!M||typeof M.makeShaderOptions!="function")throw new TypeError("Selector ink requires a live CanvasKit Image");const{dark:A=!0,density:I=1,materialize:x=1}=R;if(!Number.isFinite(I)||I<=0)throw new RangeError("Selector density must be positive");const P=s*.6,B=s*.4,b=h+2*P,T=s+2*B,k=2,K=u-P-k,X=f-B-k,{values:H,uFormation:Z}=ce({dark:A,formation:g,transit:m,heldTravel:F}),Y=ie(H,I),_=V(t,{width:b,height:T,pad:k,magnification:1}),[$,L,te,D]=d.c;Object.assign(_,Y,{uFormation:Z,uBodyKind:2,uPoseA:d.a,uPoseAInv:d.aInv,uPoseD:d.d,uPoseC:[$-h/2,L-s/2,te,D],uRefractBand:d.d[3]*Math.min(Math.max(H.bodyBandScale??1,.25),4),uRadii:Array(4).fill(Math.min(b,T)/2),uScale:S(b,T,I),uMaterialize:x});const W={};for(const C of t.layout("content"))W[C.name]=C.name in _?_[C.name]:C.columns*C.rows===1?0:Array(C.columns*C.rows).fill(0);W.uEndpointAlpha=0,W.uInkSplit=Y.uInkSplit,W.uHeldInk=Y.uHeldInk;let O,N;try{N=M.makeShaderOptions(e.TileMode.Decal,e.TileMode.Decal,e.FilterMode.Linear,e.MipmapMode.None,e.Matrix.translated(P+k,B+k)),O=t.shader("content",W,{content:N,field:N}),i.setShader(O),l.save();try{l.translate(K,X),l.drawRect(e.XYWHRect(0,0,b+2*k,T+2*k),i)}finally{l.restore()}}finally{i.setShader(null),O==null||O.delete(),N==null||N.delete()}},dispose(){r||(r=!0,a=null,i.delete(),o==null||o.dispose(),o=null,t.dispose())}}}const me=32;function qe({hostRect:e,sourceRect:n,sourceWidth:t,sourceHeight:i,pad:a=me}){if(n&&n.width>0&&n.height>0)return{x:n.left-e.left+a,y:n.top-e.top+a,width:n.width,height:n.height};const r=Math.max(e.width/t,e.height/i),o=t*r,c=i*r;return{x:a+(e.width-o)/2,y:a+(e.height-c)/2,width:o,height:c}}const ge=e=>e instanceof(globalThis.HTMLVideoElement??class{})?[e.videoWidth,e.videoHeight]:e instanceof(globalThis.HTMLImageElement??class{})?[e.naturalWidth,e.naturalHeight]:[e.width,e.height];function He(e){if(!e)return!1;if(globalThis.HTMLImageElement&&e instanceof HTMLImageElement)return e.complete&&e.naturalWidth>0;if(globalThis.HTMLVideoElement&&e instanceof HTMLVideoElement)return e.readyState>=2;const[n,t]=ge(e);return n>0&&t>0}let U=null;function pe(e){(U==null?void 0:U.kit)!==e&&(U={kit:e,canvas:document.createElement("canvas"),lost:!1,listeners:new Set});const n=U;return n.wired||(n.wired=!0,n.canvas.addEventListener("webglcontextlost",t=>{var i,a;t.preventDefault(),n.lost=!0;try{(i=n.painter)==null||i.dispose()}catch{}try{(a=n.surface)==null||a.delete()}catch{}n.painter=n.surface=n.context=null,n.width=n.height=0}),n.canvas.addEventListener("webglcontextrestored",()=>{n.lost=!1;for(const t of n.listeners)t()})),n.lost||(!n.context&&!n.raster&&(n.handle??(n.handle=e.GetWebGLContext(n.canvas,{preserveDrawingBuffer:1})),n.context=n.handle?e.MakeWebGLContext(n.handle):null,n.context||(n.raster=!0)),n.painter??(n.painter=Le(e))),n}function Ee(e,n,t){var a;const i=e.kit;if(e.surface&&e.width>=n&&e.height>=t)return e.surface;if((a=e.surface)==null||a.delete(),e.width=Math.max(n,e.width??0),e.height=Math.max(t,e.height??0),e.raster?e.surface=i.MakeSurface(e.width,e.height):(e.canvas.width=e.width,e.canvas.height=e.height,e.surface=i.MakeOnScreenGLSurface(e.context,e.width,e.height,i.ColorSpace.SRGB)),!e.surface)throw new Error("Could not create the CanvasKit surface");return e.surface}function We(e,n,t){const i=pe(e);t&&i.listeners.add(t);const a=document.createElement("canvas");let r=!1;return{get backend(){return i.raster?"raster":"webgl"},draw({source:o,hostRect:c,sourceRect:w,width:S,height:y,radius:v,dpr:p,dark:z,tint:l=null,reducedTransparency:u=0,increasedContrast:f=0,ground:h="#000"}){if(r)throw new Error("Renderer disposed");const s=pe(e);if(s.lost)return!1;const d=me,g=Math.max(1,Math.round((S+2*d)*p)),m=Math.max(1,Math.round((y+2*d)*p));a.width=g,a.height=m;const F=a.getContext("2d");F.setTransform(1,0,0,1,0,0),F.fillStyle=h,F.fillRect(0,0,g,m);const[M,R]=ge(o),A=qe({hostRect:c,sourceRect:w,sourceWidth:M,sourceHeight:R,pad:d});F.setTransform(p,0,0,p,0,0),F.drawImage(o,A.x,A.y,A.width,A.height);const I=e.MakeImageFromCanvasImageSource(a);if(!I)throw new Error("CanvasKit could not read the source");const x=Math.max(1,Math.round(S*p)),P=Math.max(1,Math.round(y*p));try{const B=Ee(s,x,P),b=B.getCanvas();b.clear(e.TRANSPARENT),s.painter.setSource(I),b.save();try{b.translate(-d*p,-d*p),s.painter.drawSurface(b,{x:d*p,y:d*p,width:S*p,height:y*p,radius:v*p},{dark:z,density:p,tintAmount:50,tint:l,reducedTransparency:u,increasedContrast:f})}finally{b.restore()}B.flush(),n.width!==x&&(n.width=x),n.height!==P&&(n.height=P);const T=n.getContext("2d");if(T.clearRect(0,0,x,P),s.raster){const k=b.readPixels(0,0,{width:x,height:P,colorType:e.ColorType.RGBA_8888,alphaType:e.AlphaType.Unpremul,colorSpace:e.ColorSpace.SRGB});T.putImageData(new ImageData(new Uint8ClampedArray(k.buffer,k.byteOffset,x*P*4),x,P),0,0)}else T.drawImage(s.canvas,0,0,x,P,0,0,x,P)}finally{I.delete()}return!0},dispose(){r||(r=!0,t&&i.listeners.delete(t),a.width=a.height=0)}}}export{me as SOURCE_PAD,De as configureCanvasKit,We as createCanvasRenderer,Ge as loadCanvasKit,qe as sourcePlacement,He as sourceReady};
