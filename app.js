const canvas = document.querySelector("#canvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
const dropzone = document.querySelector("#dropzone");
const imageInput = document.querySelector("#imageInput");
const fileButton = document.querySelector("#fileButton");
const screenPicker = document.querySelector("#screenPicker");
const screenCapture = document.querySelector("#screenCapture");
const urlForm = document.querySelector("#urlForm");
const imageUrl = document.querySelector("#imageUrl");
const swatch = document.querySelector("#swatch");
const hexValue = document.querySelector("#hexValue");
const hexOutput = document.querySelector("#hexOutput");
const rgbValue = document.querySelector("#rgbValue");
const cmykValue = document.querySelector("#cmykValue");
const history = document.querySelector("#history");
const clearHistory = document.querySelector("#clearHistory");
const status = document.querySelector("#status");

const colors = [];
let displayScale = 1;

function componentToHex(value) {
  return value.toString(16).padStart(2, "0").toUpperCase();
}

function rgbToHex({ r, g, b }) {
  return `#${componentToHex(r)}${componentToHex(g)}${componentToHex(b)}`;
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToCmyk({ r, g, b }) {
  if (r === 0 && g === 0 && b === 0) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }

  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const k = 1 - Math.max(red, green, blue);
  const c = (1 - red - k) / (1 - k);
  const m = (1 - green - k) / (1 - k);
  const y = (1 - blue - k) / (1 - k);

  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };
}

function setStatus(message) {
  status.textContent = message;
}

function renderHistory() {
  history.replaceChildren(
    ...colors.map((color) => {
      const button = document.createElement("button");
      button.type = "button";
      button.title = color.hex;
      button.style.background = color.hex;
      button.addEventListener("click", () => setColor(color.rgb, false));
      return button;
    }),
  );
}

function setColor(rgb, addToHistory = true) {
  const hex = rgbToHex(rgb);
  const cmyk = rgbToCmyk(rgb);
  const rgbText = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const cmykText = `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`;

  swatch.style.background = hex;
  hexValue.textContent = hex;
  hexOutput.textContent = hex;
  rgbValue.textContent = rgbText;
  cmykValue.textContent = cmykText;

  if (addToHistory && colors[0]?.hex !== hex) {
    colors.unshift({ hex, rgb });
    colors.splice(18);
    renderHistory();
  }
}

function fitCanvasToDropzone(image) {
  const availableWidth = dropzone.clientWidth - 32;
  const availableHeight = dropzone.clientHeight - 32;
  const widthScale = availableWidth / image.naturalWidth;
  const heightScale = availableHeight / image.naturalHeight;
  displayScale = Math.min(1, widthScale, heightScale);

  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  canvas.style.width = `${Math.round(image.naturalWidth * displayScale)}px`;
  canvas.style.height = `${Math.round(image.naturalHeight * displayScale)}px`;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0);
}

function loadImageFromSource(src, sourceLabel) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.onload = () => {
    fitCanvasToDropzone(image);
    dropzone.classList.add("has-image");
    setStatus(`${sourceLabel}已載入。點擊圖片任一位置即可取得色碼。`);
  };
  image.onerror = () => {
    setStatus("圖片無法載入。若是網頁圖片擋住跨來源讀取，請改用螢幕取色或貼上截圖。");
  };
  image.src = src;
}

function loadImageFromElement(image, sourceLabel) {
  fitCanvasToDropzone(image);
  dropzone.classList.add("has-image");
  setStatus(`${sourceLabel}已載入。點擊畫面任一位置即可取得色碼。`);
}

function loadFile(file) {
  if (!file?.type.startsWith("image/")) {
    setStatus("請選擇圖片檔。");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => loadImageFromSource(reader.result, "圖片");
  reader.readAsDataURL(file);
}

function pickCanvasColor(event) {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((event.clientX - rect.left) / displayScale);
  const y = Math.floor((event.clientY - rect.top) / displayScale);

  if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return;

  try {
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    setColor({ r, g, b });
    setStatus(`已從圖片座標 ${x}, ${y} 取得顏色。`);
  } catch {
    setStatus("這張圖片受瀏覽器跨來源限制，請改用螢幕取色。");
  }
}

async function pickScreenColor() {
  if (!("EyeDropper" in window)) {
    setStatus("目前瀏覽器不支援原生螢幕取色。請改用「擷取畫面」。");
    return;
  }

  try {
    const eyeDropper = new EyeDropper();
    setStatus("取色器已啟動，請點擊螢幕上的任一可見顏色。");
    const result = await eyeDropper.open();
    setColor(hexToRgb(result.sRGBHex));
    setStatus("已取得螢幕顏色。你可以切到其他網頁或視窗後再按一次螢幕取色。");
  } catch {
    setStatus("已取消螢幕取色。");
  }
}

async function captureScreenFrame() {
  if (!navigator.mediaDevices?.getDisplayMedia) {
    setStatus("目前瀏覽器不支援畫面擷取。請改用 Chrome 或 Edge 開啟 localhost。");
    return;
  }

  let stream;
  try {
    setStatus("請在瀏覽器提示中選擇要擷取的分頁、視窗或螢幕。");
    stream = await navigator.mediaDevices.getDisplayMedia({
      video: { cursor: "always" },
      audio: false,
    });

    const video = document.createElement("video");
    video.srcObject = stream;
    video.muted = true;
    await video.play();

    await new Promise((resolve) => {
      if (video.videoWidth) resolve();
      else video.addEventListener("loadedmetadata", resolve, { once: true });
    });

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const image = new Image();
    image.onload = () => loadImageFromElement(image, "擷取畫面");
    image.src = canvas.toDataURL("image/png");
  } catch (error) {
    setStatus(error?.name === "NotAllowedError" ? "已取消畫面擷取。" : "畫面擷取失敗，請再試一次。");
  } finally {
    stream?.getTracks().forEach((track) => track.stop());
  }
}

fileButton.addEventListener("click", () => imageInput.click());
imageInput.addEventListener("change", () => loadFile(imageInput.files[0]));
canvas.addEventListener("click", pickCanvasColor);
screenPicker.addEventListener("click", pickScreenColor);
screenCapture.addEventListener("click", captureScreenFrame);

urlForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const url = imageUrl.value.trim();
  if (!url) return;
  loadImageFromSource(url, "網址圖片");
});

dropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropzone.classList.add("dragover");
});

dropzone.addEventListener("dragleave", () => {
  dropzone.classList.remove("dragover");
});

dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.classList.remove("dragover");
  loadFile(event.dataTransfer.files[0]);
});

document.addEventListener("paste", (event) => {
  const imageItem = [...event.clipboardData.items].find((item) =>
    item.type.startsWith("image/"),
  );
  if (imageItem) loadFile(imageItem.getAsFile());
});

document.querySelectorAll(".copy-button").forEach((button) => {
  button.addEventListener("click", async () => {
    const target = document.querySelector(`#${button.dataset.copy}`);
    await navigator.clipboard.writeText(target.textContent);
    setStatus(`已複製 ${target.textContent}`);
  });
});

clearHistory.addEventListener("click", () => {
  colors.length = 0;
  renderHistory();
  setStatus("取色紀錄已清除。");
});

setColor({ r: 255, g: 255, b: 255 }, false);
