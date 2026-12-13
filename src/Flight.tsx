import { useEffect, useRef, useState } from 'react';
import { Play, Pause } from 'lucide-react';
import { t } from './ui';

const { sin, cos } = Math;
const tau = Math.PI * 2;
// Two drawing planes let the flight pass behind the city on the far arc.
function orbit(angle: number) {
  const z = sin(angle);
  const scale = 1 / (1 - z * 0.135);
  return {
    x: 380 + 330 * cos(angle) * scale,
    y: 235 + (204 * z + 46 * cos(angle)) * scale,
    z,
    scale,
  };
}
function draw(ctx: CanvasRenderingContext2D, angle: number, front: boolean) {
  ctx.clearRect(0, 0, 760, 550);
  ctx.save();
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  // A short fading contrail leaves the primary search area clear.
  for (let i = 1; i <= 39; i++) {
    const a = angle - i * 0.055;
    const p = orbit(a),
      q = orbit(a + 0.024);
    if (p.z > 0 !== front) continue;
    ctx.globalAlpha = (1 - i / 40) * 0.91;
    ctx.strokeStyle = front && p.y < 420 ? '#fff' : '#4782eb';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(q.x, q.y);
    ctx.stroke();
  }
  ctx.restore();
  const p = orbit(angle);
  if (p.z > 0 !== front) return;
  const next = orbit(angle + 0.005);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(Math.atan2(next.y - p.y, next.x - p.x));
  ctx.scale(p.scale, p.scale);
  // Folded wings, keel and nose projected with the plane's yaw and bank.
  const bank = 0.85 + 0.28 * sin(2 * angle),
    yaw = 0.62 * cos(angle);
  function vertex(x: number, y: number, z: number) {
    const w = y * cos(bank) - z * sin(bank),
      d = y * sin(bank) + z * cos(bank);
    return [x * cos(yaw) - d * sin(yaw), w, x * sin(yaw) + d * cos(yaw)];
  }
  const nose = vertex(50, 0, 0);
  const keel = vertex(-27, 0, 22);
  const faces = [-1, 1].flatMap((side) => {
    const fold = vertex(-22, side * 6, 0),
      tip = vertex(-42, side * 39, -4);
    return [
      {
        points: [nose, fold, keel],
        color: side === 1 ? '#1635a9' : '#092a92',
        light: '#2979fc',
      },
      {
        points: [nose, fold, tip],
        color: side === 1 ? '#0856e8' : '#65c3ff',
        light: side === 1 ? '#55abff' : '#effdff',
      },
    ];
  });
  faces.sort(
    (a, b) => a.points[2][2] + a.points[1][2] - b.points[2][2] - b.points[1][2],
  );
  for (const f of faces) {
    const g = ctx.createLinearGradient(-30, 30, 35, -22);
    g.addColorStop(0, f.color);
    g.addColorStop(1, f.light);
    ctx.fillStyle = g;
    ctx.strokeStyle = '#095acc';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (const [x, y] of f.points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
  }
  ctx.restore();
}

export function Flight() {
  const root = useRef<HTMLDivElement>(null),
    angle = useRef(3.83);
  const [playing, play] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const el = root.current!;
    const contexts = Array.from(el.querySelectorAll('canvas')).map((c) =>
      c.getContext('2d'),
    );
    if (!contexts[0] || !contexts[1]) return;
    let frame = 0,
      last = 0,
      visible = false,
      dragging = false,
      x = 0;
    function paint() {
      contexts.forEach((ctx, i) => draw(ctx!, angle.current, i === 1));
    }
    function tick(now: number) {
      if (last)
        angle.current =
          (angle.current + (Math.min(now - last, 55) * tau) / 21500) % tau;
      last = now;
      paint();
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (playing && visible && !dragging && !document.hidden)
        frame = requestAnimationFrame(tick);
    }
    function down(e: PointerEvent) {
      if ((e.target as Element).closest('button')) return;
      dragging = true;
      x = e.clientX;
      el.setPointerCapture(e.pointerId);
      sync();
    }
    function move(e: PointerEvent) {
      if (!dragging) return;
      angle.current += ((e.clientX - x) * tau) / el.clientWidth;
      x = e.clientX;
      paint();
    }
    function release() {
      dragging = false;
      sync();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('lostpointercapture', release);
    document.addEventListener('visibilitychange', sync);
    paint();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', sync);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('lostpointercapture', release);
    };
  }, [playing]);
  const label = playing
    ? t('Pause flight|Pausar vuelo')
    : t('Play flight|Iniciar vuelo');
  return (
    <div className="island" ref={root}>
      <canvas
        aria-hidden="true"
        width="1520"
        height="1100"
        ref={(el) => {
          el?.getContext('2d')?.setTransform(2, 0, 0, 2, 0, 0);
        }}
      />
      <img
        draggable={false}
        src="santiago.webp"
        alt=""
        width="1536"
        height="1024"
        fetchPriority="high"
      />
      <canvas
        aria-hidden="true"
        width="1520"
        height="1100"
        ref={(el) => {
          el?.getContext('2d')?.setTransform(2, 0, 0, 2, 0, 0);
        }}
      />
      <button
        className="flightControl"
        aria-label={label}
        title={label}
        onClick={() => play(!playing)}
      >
        {playing ? <Pause /> : <Play />}
      </button>
    </div>
  );
}
