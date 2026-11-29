"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { MEDIA, useMediaQuery } from "@/lib/motion";

const CurtainStage = dynamic(() => import("@/components/three/CurtainStage"), { ssr: false });

/**
 * Fills its parent with the velvet curtain (WebGL), loaded only when
 * motion is allowed and drawn only while the parent is near the viewport.
 * Without it, the parent's own red background shows.
 */
export function CurtainLayer() {
  const ref = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0.5, y: 0.5, over: false });
  const motion = useMediaQuery(MEDIA.motionOk);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host || !motion) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: "25% 0px",
    });
    observer.observe(host);
    const onMove = (event: PointerEvent) => {
      const box = host.getBoundingClientRect();
      pointer.current.x = (event.clientX - box.left) / box.width;
      pointer.current.y = (event.clientY - box.top) / box.height;
      pointer.current.over = true;
    };
    const onLeave = () => {
      pointer.current.over = false;
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      observer.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [motion]);

  return (
    <div ref={ref} className="curtain-layer" aria-hidden="true">
      {motion ? <CurtainStage pointer={pointer} active={near} /> : null}
    </div>
  );
}
