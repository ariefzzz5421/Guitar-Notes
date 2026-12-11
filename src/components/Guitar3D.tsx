"use client";
import { useEffect, useRef } from "react";
import { chordShape } from "@/lib/music";

/**
 * Procedural 3D acoustic guitar (Three.js, dynamically imported).
 * Fretting dots follow the current chord shape; the picked string
 * vibrates + glows; a pick hops to the active string.
 * Synced by Trainer state (chord / activeString / tick).
 */
export default function Guitar3D({ chord, activeString, playing, tick }: {
  chord: string; activeString: number; playing: boolean; tick: number;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ chord, activeString, playing, tick, lastTick: -1, vib: [0,0,0,0,0,0] });
  stateRef.current.chord = chord;
  stateRef.current.activeString = activeString;
  stateRef.current.playing = playing;
  if (tick !== stateRef.current.lastTick) {
    stateRef.current.lastTick = tick;
    if (activeString >= 1 && activeString <= 6) stateRef.current.vib[6 - activeString] = 1;
  }

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const THREE = await import("three");
      const mount = mountRef.current;
      if (!mount || disposed) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      mount.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 2, 0.1, 50);
      camera.position.set(0.4, 1.6, 8.2);
      camera.lookAt(0.2, 0, 0);

      scene.add(new THREE.AmbientLight(0xfff2e0, 0.85));
      const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 6); scene.add(key);
      const rim = new THREE.PointLight(0xf59e0b, 18, 20); rim.position.set(-4, -2, 4); scene.add(rim);

      const guitar = new THREE.Group();
      guitar.rotation.set(0.32, -0.18, -0.42);
      scene.add(guitar);

      // ---- body (acoustic outline, extruded) ----
      const s = new THREE.Shape();
      s.moveTo(0, -1.55);
      s.bezierCurveTo(1.25, -1.55, 1.5, -0.75, 1.18, -0.18);
      s.bezierCurveTo(0.95, 0.22, 1.02, 0.42, 0.92, 0.78);
      s.bezierCurveTo(0.8, 1.22, 0.42, 1.42, 0, 1.42);
      s.bezierCurveTo(-0.42, 1.42, -0.8, 1.22, -0.92, 0.78);
      s.bezierCurveTo(-1.02, 0.42, -0.95, 0.22, -1.18, -0.18);
      s.bezierCurveTo(-1.5, -0.75, -1.25, -1.55, 0, -1.55);
      const bodyGeo = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 3, curveSegments: 36 });
      const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.42, metalness: 0.08 }));
      body.position.set(-1.55, 0, -0.2);
      body.rotation.z = Math.PI / 2; // long axis -> X
      guitar.add(body);
      // spruce top inlay
      const top = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 }));
      top.scale.set(0.94, 0.94, 0.25); top.position.set(-1.55, 0, 0.1); top.rotation.z = Math.PI / 2;
      guitar.add(top);

      // soundhole + rosette
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.34, 40), new THREE.MeshBasicMaterial({ color: 0x120a04 }));
      hole.position.set(-0.72, 0, 0.23); guitar.add(hole);
      const rosette = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.44, 40), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 }));
      rosette.position.set(-0.72, 0, 0.225); guitar.add(rosette);
      // bridge
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.09), new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.5 }));
      bridge.position.set(-1.62, 0, 0.24); guitar.add(bridge);

      // ---- neck + fretboard + headstock ----
      const NUT_X = 2.35, BRIDGE_X = -1.62, SCALE = NUT_X - BRIDGE_X;
      const neck = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.52, 0.16), new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.6 }));
      neck.position.set(1.05, 0, 0.02); guitar.add(neck);
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.46, 0.05), new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.45 }));
      board.position.set(1.05, 0, 0.13); guitar.add(board);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.56, 0.13), new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.5 }));
      head.position.set(2.85, 0, -0.02); head.rotation.y = -0.18; guitar.add(head);
      for (let i = 0; i < 6; i++) {
        const tuner = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 10),
          new THREE.MeshStandardMaterial({ color: 0xd6d3d1, metalness: 0.8, roughness: 0.3 }));
        tuner.rotation.x = Math.PI / 2;
        tuner.position.set(2.6 + (i % 3) * 0.26, i < 3 ? 0.34 : -0.34, 0.02);
        guitar.add(tuner);
      }
      const fretX = (n: number) => NUT_X - SCALE * (1 - Math.pow(2, -n / 12));
      const stringY = (i: number) => 0.185 - i * 0.074; // i=0 lowE (top) .. 5 highE
      // frets + inlays
      const fretMat = new THREE.MeshStandardMaterial({ color: 0xa8a29e, metalness: 0.85, roughness: 0.35 });
      for (let n = 1; n <= 14; n++) {
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.46, 0.02), fretMat);
        f.position.set(fretX(n), 0, 0.165); guitar.add(f);
        if ([3, 5, 7, 9].includes(n)) {
          const dot = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
          dot.position.set((fretX(n) + fretX(n - 1)) / 2, 0, 0.16); guitar.add(dot);
        }
      }
      const nut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.07), new THREE.MeshStandardMaterial({ color: 0xf5f5f4 }));
      nut.position.set(NUT_X, 0, 0.16); guitar.add(nut);

      // ---- strings ----
      const strings: import("three").Mesh[] = [];
      for (let i = 0; i < 6; i++) {
        const len = NUT_X + 0.55 - BRIDGE_X;
        const geo = new THREE.CylinderGeometry(0.008 + (5 - i) * 0.0022, 0.008 + (5 - i) * 0.0022, len, 6);
        const mat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, metalness: 0.9, roughness: 0.25, emissive: 0x000000 });
        const str = new THREE.Mesh(geo, mat);
        str.rotation.z = Math.PI / 2;
        str.position.set((BRIDGE_X + NUT_X + 0.55) / 2, stringY(i), 0.3);
        guitar.add(str); strings.push(str);
      }

      // ---- fretting finger dots + barre ----
      const dotGeo = new THREE.SphereGeometry(0.075, 20, 16);
      const dotMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.9, roughness: 0.3 });
      const fingers = Array.from({ length: 6 }, () => {
        const m = new THREE.Mesh(dotGeo, dotMat); m.position.set(0, 0, 0.42); guitar.add(m); return m;
      });
      const barre = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.4, 6, 12), dotMat);
      barre.position.z = 0.42; guitar.add(barre);
      // open / mute markers at nut
      const openMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
      const muteMat = new THREE.MeshBasicMaterial({ color: 0xf87171 });
      const markers = Array.from({ length: 6 }, (_, i) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), openMat);
        m.position.set(NUT_X + 0.22, stringY(i), 0.34); guitar.add(m); return m;
      });

      // ---- pick ----
      const pickShape = new THREE.Shape();
      pickShape.moveTo(0, -0.16); pickShape.quadraticCurveTo(0.16, 0.02, 0.1, 0.14);
      pickShape.quadraticCurveTo(0, 0.2, -0.1, 0.14); pickShape.quadraticCurveTo(-0.16, 0.02, 0, -0.16);
      const pick = new THREE.Mesh(new THREE.ExtrudeGeometry(pickShape, { depth: 0.03, bevelEnabled: false }),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0x92400e, emissiveIntensity: 0.7, roughness: 0.35 }));
      pick.position.set(-0.72, 0.3, 0.55); guitar.add(pick);

      const fingerTarget = fingers.map(() => new THREE.Vector3(0, 0, 0.42));
      let barreTarget = new THREE.Vector3(0, 0, 0.42); let barreOn = false;
      let currentChord = "";
      function applyChord(name: string) {
        const shape = chordShape(name);
        const fretted = shape.filter(f => f > 0);
        const minFret = fretted.length ? Math.min(...fretted) : 0;
        const atMin = shape.filter(f => f === minFret && minFret > 0).length;
        barreOn = atMin >= 3;
        if (barreOn) barreTarget.set((fretX(minFret) + fretX(minFret - 1)) / 2, 0, 0.42);
        shape.forEach((fret, i) => {
          markers[i].visible = fret <= 0;
          markers[i].material = fret === 0 ? openMat : muteMat;
          if (fret > 0 && !(barreOn && fret === minFret)) {
            fingers[i].visible = true;
            fingerTarget[i].set((fretX(fret) + fretX(fret - 1)) / 2, stringY(i), 0.42);
          } else fingers[i].visible = false;
        });
        barre.visible = barreOn;
      }
      applyChord(stateRef.current.chord); currentChord = stateRef.current.chord;
      fingers.forEach((f, i) => f.position.copy(fingerTarget[i]));
      barre.position.copy(barreTarget);

      const resize = () => {
        const w = mount.clientWidth || 320, h = mount.clientHeight || 260;
        renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize); ro.observe(mount);

      let raf = 0; const clock = new THREE.Clock();
      const animate = () => {
        raf = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const st = stateRef.current;
        if (st.chord !== currentChord) { currentChord = st.chord; applyChord(st.chord); }
        fingers.forEach((f, i) => f.position.lerp(fingerTarget[i], 0.18));
        barre.position.lerp(barreTarget, 0.18);
        const activeIdx = st.activeString >= 1 ? 6 - st.activeString : -1;
        strings.forEach((str, i) => {
          st.vib[i] *= 0.92;
          const amp = st.vib[i] * 0.045;
          str.position.y = stringY(i) + Math.sin(t * 90 + i) * amp;
          str.position.z = 0.3 + Math.cos(t * 75 + i * 2) * amp * 0.7;
          const mat = str.material as import("three").MeshStandardMaterial;
          const glow = st.playing && i === activeIdx ? 1 : st.vib[i];
          mat.emissive.setRGB(glow * 0.95, glow * 0.55, glow * 0.05);
        });
        // pick hops to active string, strums down-up
        const targetY = activeIdx >= 0 ? stringY(activeIdx) : 0.3;
        pick.position.y += (targetY - pick.position.y) * 0.35;
        pick.position.z = 0.55 + (st.playing ? Math.abs(Math.sin(t * 9)) * 0.1 : 0);
        pick.rotation.z = st.playing ? Math.sin(t * 9) * 0.5 : 0.15;
        if (!reduced) {
          guitar.rotation.z = -0.42 + Math.sin(t * 0.6) * 0.035;
          guitar.rotation.y = -0.18 + Math.sin(t * 0.45) * 0.07;
          guitar.position.y = Math.sin(t * 0.9) * 0.05;
        }
        renderer.render(scene, camera);
      };
      animate();
      cleanup = () => { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); mount.removeChild(renderer.domElement); };
    })();
    return () => { disposed = true; cleanup(); };
  }, []);

  return <div ref={mountRef} className="h-64 w-full sm:h-80" role="img"
    aria-label={`Animasi gitar 3D memainkan chord ${chord}`} />;
}
