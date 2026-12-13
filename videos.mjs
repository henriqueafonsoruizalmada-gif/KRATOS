import { frame } from "./docs/illustrations.js";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { once } from "node:events";
const sharp = createRequire(import.meta.url)("sharp");
const descriptions = {
  10: ["Guarda confortável", "Alcance no ar", "Volte à guarda"],
  11: ["Equilibre-se", "Extensão curta", "Recolha a perna"],
  13: ["Base estável", "Deslocamento leve", "Retorne ao centro"],
  14: ["Pés apoiados", "Eleve sem arquear", "Desça com controle"],
  16: ["Pés no chão", "Eleve o joelho", "Pouse com controle"],
};
for (const [key, steps] of Object.entries(descriptions)) {
  const id = Number(key);
  const processVideo = spawn(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgb24",
      "-s",
      "640x480",
      "-r",
      "24",
      "-i",
      "pipe:0",
      "-an",
      "-c:v",
      "libx264",
      "-crf",
      "18",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "docs/media/" + key + ".mp4",
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const done = once(processVideo, "exit");
  for (let n = 0; n < 144; n++) {
    const phase = Math.max(0, Math.min(1, (n - 18) / 108));
    const k = phase < 0.25 ? 0 : phase < 0.75 ? 1 : 2;
    const body = frame(id, phase).replace(
      "<svg ",
      '<svg x="150" y="52" width="340" height="330" ',
    );
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="#111315"/>${body}<text x="320" y="39" text-anchor="middle" fill="#efca8c" font-family="DejaVu Sans" font-size="29">${k + 1} · ${steps[k]}</text><path d="M0 477H${(640 * n) / 143}" stroke="#bf4f38" stroke-width="6"/></svg>`;
    const buf = await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer();
    if (!processVideo.stdin.write(buf)) await once(processVideo.stdin, "drain");
  }
  processVideo.stdin.end();
  if ((await done)[0] !== 0) throw Error(key);
}
