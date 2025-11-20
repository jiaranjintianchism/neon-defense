export let canvas: HTMLCanvasElement | null = null;
export let ctx: CanvasRenderingContext2D | null = null;

export function setRenderContext(
  nextCanvas: HTMLCanvasElement,
  nextCtx: CanvasRenderingContext2D,
) {
  canvas = nextCanvas;
  ctx = nextCtx;
}
