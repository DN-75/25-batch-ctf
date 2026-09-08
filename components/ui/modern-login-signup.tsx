"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2, AlertCircle, ArrowLeft } from 'lucide-react';

export interface ModernLoginSignupProps {
  companyName?: string;
  logoSrc?: string;
  logoText?: string;
  apiEndpoint?: string;
  redirectEndpoint?: string;
}

export default function Component({
  companyName = "SHIFT PVT LTD",
  logoSrc = "/logo.jpg",
  logoText = "SHIFT",
  apiEndpoint = "/api/login",
  redirectEndpoint = "/success",
}: ModernLoginSignupProps = {}) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let renderer: any;
    let geometry: any;
    let material: any;
    let scene: any;
    let camera: any;
    let animationId: number;

    const initThree = (THREE: any) => {
      if (!canvasRef.current || !active) return;
      const canvas = canvasRef.current;
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
      renderer.setPixelRatio(window.devicePixelRatio);
      renderer.setSize(window.innerWidth, window.innerHeight);

      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const uniforms = {
        u_time: { value: 0 },
        u_resolution: { value: new THREE.Vector2(window.innerWidth * 2, window.innerHeight * 2) },
        u_opacities: { value: [0.3, 0.3, 0.3, 0.5, 0.5, 0.5, 0.8, 0.8, 0.8, 1.0] },
        u_colors: { value: [
          new THREE.Vector3(1, 1, 1),
          new THREE.Vector3(1, 1, 1),
          new THREE.Vector3(1, 1, 1),
          new THREE.Vector3(1, 1, 1),
          new THREE.Vector3(1, 1, 1),
          new THREE.Vector3(1, 1, 1)
        ] },
        u_total_size: { value: 20.0 },
        u_dot_size: { value: 6.0 },
        u_reverse: { value: 0 }
      };

      material = new THREE.ShaderMaterial({
        vertexShader: `
          precision mediump float;
          uniform vec2 u_resolution;
          out vec2 fragCoord;
          void main() {
            gl_Position = vec4(position, 1.0);
            fragCoord = (position.xy + 1.0) * 0.5 * u_resolution;
            fragCoord.y = u_resolution.y - fragCoord.y;
          }
        `,
        fragmentShader: `
          precision mediump float;
          in vec2 fragCoord;

          uniform float u_time;
          uniform float u_opacities[10];
          uniform vec3 u_colors[6];
          uniform float u_total_size;
          uniform float u_dot_size;
          uniform vec2 u_resolution;
          uniform int u_reverse;

          out vec4 fragColor;

          float PHI = 1.61803398874989484820459;
          float random(vec2 xy) {
              return fract(tan(distance(xy * PHI, xy) * 0.5) * xy.x);
          }

          void main() {
              vec2 st = fragCoord.xy;
              st.x -= abs(floor((mod(u_resolution.x, u_total_size) - u_dot_size) * 0.5));
              st.y -= abs(floor((mod(u_resolution.y, u_total_size) - u_dot_size) * 0.5));

              float opacity = step(0.0, st.x) * step(0.0, st.y);

              vec2 st2 = vec2(int(st.x / u_total_size), int(st.y / u_total_size));

              float frequency = 5.0;
              float show_offset = random(st2);
              float rand = random(st2 * floor((u_time / frequency) + show_offset + frequency));
              opacity *= u_opacities[int(rand * 10.0)];
              opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.x / u_total_size));
              opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.y / u_total_size));

              vec3 color = u_colors[int(show_offset * 6.0)];

              float animation_speed_factor = 3.0;
              vec2 center_grid = u_resolution / 2.0 / u_total_size;
              float dist_from_center = distance(center_grid, st2);

              float timing_offset_intro = dist_from_center * 0.01 + (random(st2) * 0.15);

              float current_timing_offset = timing_offset_intro;
              opacity *= step(current_timing_offset, u_time * animation_speed_factor);
              opacity *= clamp((1.0 - step(current_timing_offset + 0.1, u_time * animation_speed_factor)) * 1.25, 1.0, 1.25);

              fragColor = vec4(color, opacity);
              fragColor.rgb *= fragColor.a;
          }
        `,
        uniforms: uniforms,
        glslVersion: THREE.GLSL3,
        blending: THREE.CustomBlending,
        blendSrc: THREE.SrcAlphaFactor,
        blendDst: THREE.OneFactor,
        transparent: true
      });

      geometry = new THREE.PlaneGeometry(2, 2);
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const startTime = performance.now();
      const animate = () => {
        if (!active) return;
        animationId = requestAnimationFrame(animate);
        uniforms.u_time.value = (performance.now() - startTime) / 1000.0;
        renderer.render(scene, camera);
      };
      animate();

      const handleResize = () => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        uniforms.u_resolution.value.set(window.innerWidth * 2, window.innerHeight * 2);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
      };
    };

    // Dynamically load Three.js via script tag to avoid bundler import errors
    if ((window as any).THREE) {
      const cleanUp = initThree((window as any).THREE);
      return () => {
        active = false;
        if (cleanUp) cleanUp();
        if (animationId) cancelAnimationFrame(animationId);
        if (renderer) renderer.dispose();
        if (geometry) geometry.dispose();
        if (material) material.dispose();
      };
    } else {
      const script = document.createElement('script');
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
      script.async = true;
      script.onload = () => {
        if ((window as any).THREE) {
          const cleanUp = initThree((window as any).THREE);
        }
      };
      document.head.appendChild(script);
    }

    return () => {
      active = false;
      if (animationId) cancelAnimationFrame(animationId);
      if (renderer) renderer.dispose();
      if (geometry) geometry.dispose();
      if (material) material.dispose();
    };
  }, []);

  /* ─── Form Submission Logic (Hydra & CTF Compatible) ─── */
  const handleAuthSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      // Sends application/x-www-form-urlencoded matching Hydra's http-post-form
      const formPayload = new URLSearchParams();
      formPayload.append('username', username);
      formPayload.append('password', password);

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formPayload.toString(),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Guarantee cookie persistence across client & server
        document.cookie = 'session=valid; path=/; SameSite=Lax';
        // Full browser navigation ensures Server Component on /success receives the session cookie
        window.location.href = redirectEndpoint;
      } else {
        setErrorMessage(data.message || 'Invalid credentials');
      }
    } catch {
      setErrorMessage('Communication breakdown with authentication gateway');
    } finally {
      setLoading(false);
    }
  };

  const input: React.CSSProperties = {
    width:"100%", padding:"0.65rem 0.85rem", borderRadius:6,
    border:"1px solid #333", background:"#000", color:"#fff",
    fontSize:"0.875rem", outline:"none",
  };

  const Logo = (
    <div style={{ marginBottom: "1rem", display: "flex", justifyContent: "center", width: "100%" }}>
      <img
        src={logoSrc}
        alt={companyName}
        style={{
          maxHeight: 52,
          maxWidth: "100%",
          height: "auto",
          borderRadius: 8,
          boxShadow: "0 0 25px rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.12)",
          objectFit: "contain",
        }}
      />
    </div>
  );

  const Footer = (
    <div style={{marginTop:"0.85rem",fontSize:"0.75rem",color:"#666",lineHeight:1.5,textAlign:"center"}}>
      By proceeding, you agree to creating an account with {companyName}<br/>subject to our{" "}
      <a href="#" style={{color:"#888"}}>Terms of Service</a> and <a href="#" style={{color:"#888"}}>Privacy Policy</a>.
    </div>
  );

  return (
    <div style={{position:"relative",width:"100%",minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",background:"#000",color:"#fff",fontFamily:"'Geist',-apple-system,BlinkMacSystemFont,sans-serif"}}>

      {/* Back to Challenge Briefing navigation */}
      <div style={{position:"absolute",top:"1.25rem",left:"1.25rem",zIndex:20}}>
        <Link
          href="/"
          style={{
            display:"inline-flex",
            alignItems:"center",
            gap:"0.5rem",
            fontSize:"0.825rem",
            fontWeight:500,
            color:"#a1a1aa",
            textDecoration:"none",
            padding:"0.45rem 0.85rem",
            borderRadius:"0.5rem",
            background:"rgba(18,18,18,0.8)",
            border:"1px solid #27272a",
            backdropFilter:"blur(12px)",
            transition:"all 0.2s ease",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.color = "#ffffff";
            e.currentTarget.style.borderColor = "#3f3f46";
            e.currentTarget.style.background = "rgba(24,24,27,0.95)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color = "#a1a1aa";
            e.currentTarget.style.borderColor = "#27272a";
            e.currentTarget.style.background = "rgba(18,18,18,0.8)";
          }}
        >
          <ArrowLeft size={15} />
          <span>Challenge Briefing</span>
        </Link>
      </div>

      {/* WebGL Dot canvas */}
      <canvas ref={canvasRef} style={{position:"absolute",inset:0,zIndex:0}}/>

      {/* Vignette */}
      <div style={{position:"absolute",inset:0,zIndex:1,background:"radial-gradient(circle at center,rgba(0,0,0,0.75) 0%,rgba(0,0,0,0) 100%)",pointerEvents:"none"}}/>

      {/* Modal card */}
      <div style={{position:"relative",zIndex:2,background:"#121212",borderRadius:12,padding:"2rem",width:"100%",maxWidth:400,boxShadow:"0 10px 40px rgba(0,0,0,0.8)",display:"flex",flexDirection:"column",alignItems:"center",border:"1px solid #222",margin:"1rem"}}>
        <div style={{width:"100%",maxWidth:360,display:"flex",flexDirection:"column",alignItems:"center",textAlign:"center"}}>
          {Logo}
          <h1 style={{fontSize:"1.35rem",fontWeight:600,marginBottom:"0.25rem",letterSpacing:"-0.025em"}}>
            Sign in to {companyName}
          </h1>
          <p style={{fontSize:"0.85rem",color:"#888",marginBottom:"0.85rem",lineHeight:1.5}}>
            Access your developer console and infrastructure node.
          </p>

          <form
            onSubmit={handleAuthSubmit}
            autoComplete="off"
            style={{width:"100%",display:"flex",flexDirection:"column",gap:"0.65rem"}}
          >
            <input
              style={input}
              name="staff_name"
              id="staff_name"
              type="text"
              placeholder="Staff name"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              required
            />
            <input
              style={input}
              name="passphrase"
              id="passphrase"
              type="password"
              placeholder="Passphrase"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />

            {errorMessage && (
              <div style={{
                display:"flex", alignItems:"center", gap:"0.4rem",
                background:"rgba(239, 68, 68, 0.15)", border:"1px solid rgba(239, 68, 68, 0.3)",
                color:"#fca5a5", fontSize:"0.75rem", padding:"0.5rem 0.75rem", borderRadius:6, textAlign:"left"
              }}>
                <AlertCircle size={14} style={{flexShrink:0}} />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width:"100%", padding:"0.65rem", borderRadius:6, border:"none",
                background:"#ededed", color:"#000", fontWeight:600, fontSize:"0.875rem",
                cursor: loading ? "not-allowed" : "pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem",
                opacity: loading ? 0.7 : 1, transition:"opacity 0.2s ease"
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Continue with Credentials</span>
              )}
            </button>

            <div style={{ marginTop: "0.75rem", fontSize: "0.75rem", color: "#666", textAlign: "center" }}>
              Staff Presets:{" "}
              <button
                type="button"
                onClick={() => { setUsername('duskquill_13'); setPassword('Pippey_1995'); }}
                style={{ background: "none", border: "none", color: "#34d399", textDecoration: "underline", cursor: "pointer", fontSize: "inherit", padding: 0 }}
              >
                duskquill_13 (Marisol)
              </button>
              {" · "}
              <button
                type="button"
                onClick={() => { setUsername('alex_wanders92'); setPassword('Bella2004'); }}
                style={{ background: "none", border: "none", color: "#aaa", textDecoration: "underline", cursor: "pointer", fontSize: "inherit", padding: 0 }}
              >
                alex_wanders92
              </button>
            </div>
          </form>

          {Footer}
        </div>
      </div>
    </div>
  );
}
