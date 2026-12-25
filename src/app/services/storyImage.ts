import paper from "../../assets/noise-texture-2.png";
import { CARD_IMAGES } from "../data/cardImages";
import { storyContent, type StoryOptions, type StoryTheme } from "../data/story";

const width = 1080;
const height = 1920;
const center = width / 2;
const tau = 2 * Math.PI;
const display = 'Italiana, Baskerville, Georgia, serif';
const palettes = {
  Midnight: { sky: "#100f26", haze: "#463463", light: "#94658b", line: "#ffda9d", type: "#fff2dc" },
  Dawn: { sky: "#f5e8d2", haze: "#f6d5bd", light: "#ffefca", line: "#8c482a", type: "#422337" },
};

type Brush = CanvasRenderingContext2D;

function star(ctx: Brush, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 10, size / 10);
  ctx.fill(new Path2D("M0 -14Q1 -1 10 0Q1 1 0 14Q-1 1 -10 0Q-1 -1 0 -14Z"));
  ctx.restore();
}

function sky(ctx: Brush, theme: StoryTheme, texture: HTMLImageElement | null, horizon: number) {
  const colors = palettes[theme];
  const glow = ctx.createRadialGradient(center, horizon, 170, center, horizon, 960);
  glow.addColorStop(0, colors.light);
  glow.addColorStop(.47, colors.haze);
  glow.addColorStop(1, colors.sky);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  if (texture) {
    ctx.fillStyle = ctx.createPattern(texture, "repeat") ?? "transparent";
    ctx.globalAlpha = theme === "Dawn" ? .13 : .09;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.fillStyle = colors.line;
  for (let i = 1; i < 460; i++) {
    const x = (i * 197.3) % width;
    const y = (i * i * 19.17) % height;
    if (x > 105 && x < 975 && ((y > 218 && y < 446) || (y > 1360 && y < 1700))) continue;
    ctx.globalAlpha = .14 + (i % 7) * .095;
    ctx.beginPath();
    ctx.arc(x, y, i % 9 === 0 ? 2.8 : 1.5, 0, tau);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const [x, y, size] of [[145, 174, 13], [918, 127, 6], [885, 158, 18],
    [77, 1320, 12], [981, 532, 9], [166, 1720, 7], [810, 1790, 12], [844, 1762, 5]]) {
    star(ctx, x, y, size);
  }
}

// The same moon and sun flank the card as on the reading screen.
function halo(ctx: Brush, y: number, theme: StoryTheme) {
  ctx.save();
  ctx.translate(center, y);
  ctx.strokeStyle = ctx.fillStyle = palettes[theme].line;
  ctx.lineWidth = 2;
  const orbit = (rx: number, ry = rx, tilt = 0) => {
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, tilt, 0, tau);
    ctx.stroke();
  };
  ctx.globalAlpha = .48;
  orbit(428);
  ctx.setLineDash([2, 10]);
  orbit(442);
  ctx.setLineDash([]);
  if (theme === "Midnight") {
    orbit(575, 238, -.67);
    orbit(535, 288, .65);
  } else {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 144; i++) {
      ctx.rotate(tau / 144);
      if (Math.abs(Math.cos(i * tau / 144)) < .53) continue;
      ctx.moveTo(285, 0);
      ctx.lineTo(i % 4 === 0 ? 545 : i % 2 === 0 ? 490 : 397, 0);
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  for (const x of [-428, 428]) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.fillStyle = palettes[theme].haze;
    ctx.beginPath();
    ctx.arc(0, 0, 53, 0, tau);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palettes[theme].line;
    if (x < 0) {
      ctx.fill(new Path2D("M6 -30A31 31 0 1 0 27 16A30 30 0 0 1 6 -30Z"));
      star(ctx, 14, -10, 9);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, tau);
      ctx.fill();
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        ctx.rotate(tau / 16);
        ctx.moveTo(20, 0);
        ctx.lineTo(i % 2 === 0 ? 35 : 28, 0);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  for (const [x, dy, size] of [[-347, -251, 17], [-377, -284, 7], [350, -346, 21],
    [335, 266, 18], [369, 298, 8], [-366, 344, 20]]) star(ctx, x, dy, size);
  ctx.restore();
}

function illustration(ctx: Brush, image: HTMLImageElement, y: number, h: number) {
  const w = h * image.naturalWidth / image.naturalHeight;
  ctx.save();
  ctx.translate(center, y);
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 26);
  ctx.shadowColor = "#1f0f27a0";
  ctx.shadowBlur = 52;
  ctx.shadowOffsetY = 24;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.clip();
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, -w / 2, -h / 2, w, h);
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(center - w / 2 - 9, y - h / 2 - 9, w + 18, h + 18, 33);
  ctx.lineWidth = 2;
  ctx.strokeStyle = ctx.fillStyle;
  ctx.stroke();
}

function lettering(ctx: Brush, options: StoryOptions, copy: ReturnType<typeof storyContent>) {
  const colors = palettes[options.theme];
  ctx.fillStyle = colors.line;
  ctx.textAlign = "center";
  ctx.font = "600 29px Raleway, Arial, sans-serif";
  ctx.letterSpacing = "6px";
  const label = "CARD OF THE DAY";
  const date = copy.stamp.toUpperCase();
  const left = ctx.measureText(label).width;
  const right = date ? ctx.measureText(date).width + 81 : 0;
  ctx.fillText(label, center - right / 2, 267);
  if (date) {
    star(ctx, center + (left - right) / 2 + 38, 256, 11);
    ctx.fillText(date, center + (left + 81) / 2, 267);
  }
  ctx.letterSpacing = "0px";
  ctx.fillStyle = colors.type;
  ctx.font = "138px " + display;
  const size = Math.floor(138 * Math.min(1, 902 / ctx.measureText(copy.title).width));
  ctx.font = size + "px " + display;
  ctx.fillText(copy.title, center, 366 + size * .34, 904);

  if (copy.verse) {
    ctx.font = "italic 54px Baskerville, Georgia, serif";
    copy.verse.forEach((line, i) => ctx.fillText(line, center, 1438 + i * 64, 875));
  }
  ctx.fillStyle = colors.line;
  ctx.font = "52px " + display;
  ctx.fillText("Lumen Arcana", center + 35, 1640);
  ctx.save();
  ctx.translate(center - ctx.measureText("Lumen Arcana").width / 2 - 40, 1594);
  ctx.scale(1.6, 1.6);
  ctx.fill(new Path2D("M25 29A14 14 0 0 1 11 4a14.6 14.6 0 0 0 14 25Z"));
  star(ctx, 22, 16, 10);
  ctx.restore();
}

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

async function loadType() {
  // A slow font connection should never block saving the illustration.
  if (!document.fonts) return;
  const fonts = Promise.allSettled(["400 138px Italiana", "600 29px Raleway"].map(f => document.fonts.load(f)));
  await Promise.race([fonts, new Promise(resolve => setTimeout(resolve, 1200))]);
}

export async function renderStory(options: StoryOptions): Promise<File> {
  const copy = storyContent(options);
  const [image, texture] = await Promise.all([
    loadImage(CARD_IMAGES[options.cardId]), loadImage(paper).catch(() => null), loadType(),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Cannot draw story");

  const y = options.showVerse ? 914 : 987;
  sky(ctx, options.theme, texture, y);
  halo(ctx, y, options.theme);
  illustration(ctx, image, y, options.showVerse ? 856 : 1002);
  lettering(ctx, options, copy);
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (!blob) return reject(new Error("Cannot encode story"));
      resolve(new File([blob], copy.filename, { type: blob.type }));
    }, "image/jpeg", .95);
  });
}
