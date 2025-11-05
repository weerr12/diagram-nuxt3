<script setup lang="ts">
import { v4 as uuidv4 } from "uuid";
import { cva } from "class-variance-authority";
import mermaid from "mermaid";

const mermaidVariants = cva("mx-auto w-full flex items-center justify-center", {
  variants: {
    size: {
      sm: "max-w-sm",
      md: "max-w-md",
      lg: "max-w-lg",
      xl: "max-w-xl",
      full: "max-w-full",
      none: "",
    },
  },
  defaultVariants: {
    size: "full",
  },
});
const props = withDefaults(
  defineProps<{
    chart: string;
    id?: string;
    size?: NonNullable<Parameters<typeof mermaidVariants>[0]>["size"];
  }>(),
  {
    id: () => `mermaid-${uuidv4()}`,
    size: "full",
  }
);
const colorMode = useColorMode();

const mermaidContainer = ref<HTMLElement>();
const currentSvg = ref<string>("");

const zoomLevel = ref<number>(1);
const panX = ref<number>(0);
const panY = ref<number>(0);
const isDragging = ref<boolean>(false);
const dragStart = ref<{ x: number; y: number }>({ x: 0, y: 0 });
const minZoom = 0.5;
const maxZoom = 5;
const zoomStep = 0.1;

const downloadFile = (data: string, filename: string, type: string) => {
  const blob = new Blob([data], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const updateTransform = () => {
  if (!mermaidContainer.value) return;
  const svgElement = mermaidContainer.value.querySelector("svg");
  if (!svgElement) return;

  svgElement.style.transform = `translate(${panX.value}px, ${panY.value}px) scale(${zoomLevel.value})`;
  svgElement.style.transformOrigin = "center center";
  svgElement.style.transition = "transform 0.2s ease";
};

const zoomIn = () => {
  if (zoomLevel.value < maxZoom) {
    zoomLevel.value = Math.min(maxZoom, zoomLevel.value + zoomStep);
    updateTransform();
  }
};

const zoomOut = () => {
  if (zoomLevel.value > minZoom) {
    zoomLevel.value = Math.max(minZoom, zoomLevel.value - zoomStep);
    updateTransform();
  }
};

const fitToScreen = () => {
  if (!mermaidContainer.value) return;
  const svgElement = mermaidContainer.value.querySelector("svg");
  if (!svgElement) return;

  const containerRect = mermaidContainer.value.getBoundingClientRect();
  const svgRect = svgElement.getBoundingClientRect();

  const scaleX =
    (containerRect.width * 0.9) / (svgRect.width / zoomLevel.value);
  const scaleY =
    (containerRect.height * 0.9) / (svgRect.height / zoomLevel.value);
  const newScale = Math.min(scaleX, scaleY, 1);

  zoomLevel.value = Math.max(minZoom, Math.min(maxZoom, newScale));
  panX.value = 0;
  panY.value = 0;
  updateTransform();
};

const resetView = () => {
  zoomLevel.value = 1;
  panX.value = 0;
  panY.value = 0;
  updateTransform();
};

const handleWheel = (event: WheelEvent) => {
  event.preventDefault();
  const delta = event.deltaY > 0 ? -zoomStep : zoomStep;
  const newZoom = Math.max(minZoom, Math.min(maxZoom, zoomLevel.value + delta));
  zoomLevel.value = newZoom;
  updateTransform();
};

const handleMouseDown = (event: MouseEvent) => {
  if (event.button === 0) {
    isDragging.value = true;
    dragStart.value = {
      x: event.clientX - panX.value,
      y: event.clientY - panY.value,
    };
    event.preventDefault();
  }
};

const handleMouseMove = (event: MouseEvent) => {
  if (isDragging.value) {
    panX.value = event.clientX - dragStart.value.x;
    panY.value = event.clientY - dragStart.value.y;
    updateTransform();
  }
};

const handleMouseUp = () => {
  isDragging.value = false;
};

const exportAsSVG = async () => {
  if (!currentSvg.value || !mermaidContainer.value) return;

  const svgElement = mermaidContainer.value.querySelector("svg");
  if (!svgElement) return;

  const svgRect = svgElement.getBoundingClientRect();

  const parser = new DOMParser();
  const svgDoc = parser.parseFromString(currentSvg.value, "image/svg+xml");
  const svgEl = svgDoc.documentElement;

  svgEl.setAttribute("width", svgRect.width.toString());
  svgEl.setAttribute("height", svgRect.height.toString());

  if (!svgEl.getAttribute("viewBox")) {
    svgEl.setAttribute("viewBox", `0 0 ${svgRect.width} ${svgRect.height}`);
  }

  const serializer = new XMLSerializer();
  const correctedSvg = serializer.serializeToString(svgEl);

  downloadFile(correctedSvg, `${props.id}.svg`, "image/svg+xml");
};

const exportAsPNG = async () => {
  if (!currentSvg.value || !mermaidContainer.value) return;

  const svgElement = mermaidContainer.value.querySelector("svg");
  if (!svgElement) return;

  const svgRect = svgElement.getBoundingClientRect();

  const scaleFactor = window.devicePixelRatio || 1;
  const exportWidth = Math.round(svgRect.width * scaleFactor);
  const exportHeight = Math.round(svgRect.height * scaleFactor);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = exportWidth;
  canvas.height = exportHeight;

  canvas.style.width = svgRect.width + "px";
  canvas.style.height = svgRect.height + "px";

  const img = new Image();

  return new Promise<void>((resolve) => {
    img.onload = () => {
      ctx?.scale(scaleFactor, scaleFactor);
      ctx?.drawImage(img, 0, 0, svgRect.width, svgRect.height);

      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `${props.id}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }
        resolve();
      }, "image/png");
    };

    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(currentSvg.value, "image/svg+xml");
    const svgEl = svgDoc.documentElement;

    svgEl.setAttribute("width", svgRect.width.toString());
    svgEl.setAttribute("height", svgRect.height.toString());

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgString], {
      type: "image/svg+xml;charset=utf-8",
    });

    img.src = URL.createObjectURL(svgBlob);
  });
};

const exportAsPDF = async () => {
  if (!currentSvg.value || !mermaidContainer.value) return;

  const svgElement = mermaidContainer.value.querySelector("svg");
  if (!svgElement) return;

  const svgRect = svgElement.getBoundingClientRect();

  const parser = new DOMParser();
  const svgDoc = parser.parseFromString(currentSvg.value, "image/svg+xml");
  const svgEl = svgDoc.documentElement;

  svgEl.setAttribute("width", svgRect.width.toString());
  svgEl.setAttribute("height", svgRect.height.toString());

  if (!svgEl.getAttribute("viewBox")) {
    svgEl.setAttribute("viewBox", `0 0 ${svgRect.width} ${svgRect.height}`);
  }

  const serializer = new XMLSerializer();
  const correctedSvg = serializer.serializeToString(svgEl);

  if (typeof window !== "undefined") {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Mermaid Diagram</title>
            <style>
              @page {
                size: ${Math.ceil(svgRect.width)}px ${Math.ceil(
        svgRect.height
      )}px;
                margin: 0;
              }
              body { 
                margin: 0; 
                padding: 0;
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
              }
              svg { 
                width: ${svgRect.width}px !important;
                height: ${svgRect.height}px !important;
                max-width: none !important;
              }
            </style>
          </head>
          <body>
            ${correctedSvg}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  }
};

defineExpose({
  exportAsSVG,
  exportAsPNG,
  exportAsPDF,
  zoomIn,
  zoomOut,
  fitToScreen,
  resetView,
  zoomLevel: readonly(zoomLevel),
});

const renderMermaid = async (chart: string) => {
  if (!mermaidContainer.value) return;

  mermaid.initialize({
    startOnLoad: false,
    theme: colorMode.preference === "dark" ? "dark" : "base",
    securityLevel: "loose",
  });

  try {
    mermaidContainer.value.innerHTML = "";
    const { svg } = await mermaid.render(props.id!, chart);
    if (mermaidContainer.value) {
      mermaidContainer.value.innerHTML = svg;
      currentSvg.value = svg;

      nextTick(() => {
        updateTransform();
        setupEventListeners();
      });
    }
  } catch (error) {
    if (mermaidContainer.value) {
      mermaidContainer.value.innerHTML = `<pre style="color: red;">Error rendering diagram: ${error}</pre>`;
    }
  }
};

const setupEventListeners = () => {
  if (!mermaidContainer.value) return;

  const container = mermaidContainer.value;

  container.addEventListener("wheel", handleWheel, { passive: false });
  container.addEventListener("mousedown", handleMouseDown);

  window.addEventListener("mousemove", handleMouseMove);
  window.addEventListener("mouseup", handleMouseUp);
};
onMounted(() => {
  renderMermaid(props.chart);
});

onUnmounted(() => {
  if (mermaidContainer.value) {
    const container = mermaidContainer.value;
    container.removeEventListener("wheel", handleWheel);
    container.removeEventListener("mousedown", handleMouseDown);
  }
  window.removeEventListener("mousemove", handleMouseMove);
  window.removeEventListener("mouseup", handleMouseUp);
});

watch(
  () => props.chart,
  (newChart) => {
    if (newChart) renderMermaid(newChart);
  }
);

watch(
  () => colorMode.preference,
  (newMode) => {
    renderMermaid(props.chart);
  }
);
</script>

<template>
  <div
    ref="mermaidContainer"
    :class="[
      mermaidVariants({ size }),
      'overflow-hidden  h-[calc(100vh-80px)]',
      isDragging ? 'cursor-grabbing' : 'cursor-grab',
    ]"
    style="user-select: none"
  ></div>
</template>
