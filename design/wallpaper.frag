// Gold Ribbons: original wallpaper shader for 3vhy.live (WebGL1 / GLSL ES 1.0)
// Five layered silk ribbons over a dusk (or sunlit) sky. One drift cycle = 60 s.
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2  uRes;      // drawing-buffer size in px
uniform float uTime;     // seconds
uniform float uMode;     // 0 = Dusk, 1 = Sunlit (cross-fades)
uniform vec3  uAccent;   // accent colour, linear-ish sRGB 0..1
uniform float uTint;     // 0 for gold accent, ~1 for others
uniform vec2  uShift;    // parallax offset (in uv units)
uniform float uBoost;    // 1.0 SDR, ~1.12 on HDR displays

vec3 hex(float r, float g, float b){ return vec3(r,g,b)/255.0; }

// Ribbon colour ramp: shadow → bronze → amber → gold → light gold → champagne
vec3 ramp(float t){
  vec3 d0=hex(27.,22.,46.),  d1=hex(122.,79.,30.), d2=hex(185.,130.,46.),
       d3=hex(212.,165.,72.), d4=hex(233.,199.,123.), d5=hex(246.,231.,193.);
  vec3 s0=hex(168.,112.,44.), s1=hex(201.,146.,58.), s2=hex(226.,179.,92.),
       s3=hex(239.,208.,143.), s4=hex(248.,233.,198.), s5=hex(255.,251.,241.);
  vec3 a0=mix(d0,s0,uMode), a1=mix(d1,s1,uMode), a2=mix(d2,s2,uMode),
       a3=mix(d3,s3,uMode), a4=mix(d4,s4,uMode), a5=mix(d5,s5,uMode);
  vec3 c=mix(a0,a1,smoothstep(0.00,0.22,t));
  c=mix(c,a2,smoothstep(0.22,0.45,t));
  c=mix(c,a3,smoothstep(0.45,0.66,t));
  c=mix(c,a4,smoothstep(0.66,0.85,t));
  c=mix(c,a5,smoothstep(0.85,1.00,t));
  return c;
}

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }

// One ribbon: a silk strip whose tilt angle θ(x) drifts, so its apparent width and
// shading change smoothly along its length (|θ| < 90°, so it never flips → no seams).
void ribbon(inout vec3 c, vec3 sky, vec2 p, float asp, float t,
            float base, float tilt, float amp, float fr, float ph,
            float w, float tw, float lum, float fog){
  float x = p.x;
  float y0 = base + tilt*(x - 0.5*asp)
           + amp*sin(fr*x + ph + 0.30*sin(t + ph))
           + amp*0.22*sin(fr*2.3*x - ph*1.7 + t);
  float th = 1.25*sin(tw*x + ph*0.7 + 0.3*sin(t*0.8 + ph));   // strip tilt, radians
  float ww = w*(0.12 + 0.88*cos(th));
  float d  = (p.y - y0)/ww;

  // soft contact shadow on whatever lies underneath
  float sd = (p.y - y0 + 0.02)/(ww*1.7 + 0.012);
  c *= 1.0 - mix(0.40, 0.14, uMode)*exp(-sd*sd)*(1.0 - fog)*smoothstep(0.02, 0.09, w);

  float aa = 2.0/(uRes.y*ww);
  float a  = 1.0 - smoothstep(1.0 - aa, 1.0, abs(d));
  if (a <= 0.0) return;

  float v   = clamp(d, -1.0, 1.0);
  float phi = th + 0.62*v;                       // gently curved cross-section
  vec2  n   = vec2(sin(phi), cos(phi));
  vec2  L   = normalize(vec2(0.62, 0.78));
  float diff = max(dot(n, L), 0.0);
  float spec = pow(max(dot(n, normalize(L + vec2(0.0, 1.0))), 0.0), 60.0);
  float sx    = 0.5*asp + 0.65*asp*sin(t);     // light that slides along the ribbons
  float sheen = exp(-pow((x - sx)*1.6, 2.0));

  float l = lum*(0.18 + 0.82*diff*diff) + spec*(0.22 + 0.48*sheen) + 0.08*sheen*diff;
  vec3 col = ramp(clamp(l, 0.0, 1.0));
  col += smoothstep(0.80, 1.0, abs(v))*0.06*diff;            // silk edge catching light
  col  = mix(col, col*(0.55 + 0.9*uAccent), 0.18*uTint*l);    // whisper of accent in the light
  // atmospheric depth: dusk recedes into shadowed bronze, sunlit into haze
  col  = mix(col*(1.0 - 0.55*fog) + sky*0.25*fog, mix(col, sky, fog), uMode);
  c = mix(c, col, a);
}

void main(){
  vec2 uv  = gl_FragCoord.xy/uRes;
  float asp = uRes.x/uRes.y;
  vec2 p   = vec2(uv.x*asp, uv.y) + uShift;
  float t  = uTime*6.2831853/60.0;

  // sky
  vec3 duskTop = hex(36.,31.,66.), duskBot = hex(20.,18.,40.);
  vec3 sunTop  = hex(252.,243.,222.), sunBot = hex(240.,222.,178.);
  vec3 c = mix(mix(duskBot, duskTop, uv.y), mix(sunBot, sunTop, uv.y), uMode);
  // low warm sun, upper right
  float g = exp(-2.2*length(vec2((uv.x - 0.86)*asp, uv.y - 0.92)));
  c += g*mix(hex(170.,104.,42.)*0.75, hex(255.,246.,226.)*0.35, uMode);
  c  = mix(c, c*(0.7 + 0.6*uAccent), 0.10*uTint);

  vec3 sky = c;
  //                     base  tilt  amp   freq  phase w      twist lum   fog
  ribbon(c,sky,p,asp,t,  0.86, 0.22, 0.07, 1.7, 0.4,  0.15,  1.1,  0.70, 0.55);
  ribbon(c,sky,p,asp,t,  0.66, 0.34, 0.08, 2.3, 2.1,  0.10,  1.7,  0.80, 0.32);
  ribbon(c,sky,p,asp,t,  0.50, 0.44, 0.10, 1.8, 4.0,  0.075, 1.3,  1.00, 0.00);
  ribbon(c,sky,p,asp,t,  0.36, 0.36, 0.06, 2.8, 5.3,  0.035, 2.2,  0.95, 0.08);
  ribbon(c,sky,p,asp,t,  0.06, 0.22, 0.05, 1.4, 1.2,  0.15,  0.9,  0.55, 0.00);

  c *= uBoost;
  // vignette
  float vig = smoothstep(1.15, 0.30, length((uv - vec2(0.5, 0.55))*vec2(1.0, 1.1)));
  c *= mix(0.62, 0.90, uMode) + (1.0 - mix(0.62, 0.90, uMode))*vig;
  // film grain against banding
  c += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5)*(3.0/255.0);
  gl_FragColor = vec4(c, 1.0);
}
