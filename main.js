const { app, BrowserWindow, screen } = require("electron");
const path = require("path");

const CUSTOM_TITLE = ""; // <-- chữ muốn hiện trên title bar

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize; // kích thước màn hình usable

  const winWidth = 300;
  const winHeight = 600;

  const win = new BrowserWindow({
    width: winWidth,
    height: winHeight,
    x: width - winWidth, // mép phải
    y: height - winHeight, // mép dưới,
        icon: path.join(__dirname, 'icon.icns'), // lấy từ root
    titleBarStyle: "default", // ẩn title bar nhưng vẫn draghttps://www.coinglass.com/pro/futures/FuturesVolume
    title: CUSTOM_TITLE,
    trafficLightPosition: { x: 10, y: 10 }, // chỉnh nút đỏ vàng xanh
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Khóa title: ngăn web page đổi tiêu đề
  win.on("page-title-updated", (event) => {
    event.preventDefault(); // chặn cập nhật từ trang
    win.setTitle(CUSTOM_TITLE); // giữ lại chữ của bạn (phòng khi đã bị đổi)
  });
  // Pin luôn trên cùng
  // macOS: dùng 'floating' để đè mạnh hơn, và hiện trên mọi workspace
  win.setAlwaysOnTop(
    true,
    process.platform === "darwin" ? "floating" : "screen-saver"
  );
  if (process.platform === "darwin") {
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    win.setFullScreenable(false);
  }

  // Chỉ chọn 1: load file local hoặc load web ngoài
  // win.loadFile('index.html');
  win.loadURL(
    "https://www.coinglass.com/pro/futures/LiquidationHeatMap?coin=ETH&type=symbol"
  );
  win.webContents.on("did-finish-load", () => {
    // Ví dụ mở DevTools
    // win.webContents.openDevTools();

    // Inject script trực tiếp
    win.webContents.executeJavaScript(`
    console.log("Trang đã load xong, chích script thành công!");
    // Ví dụ: thay đổi background
    // document.body.style.backgroundColor = "black";

    setInterval(() => {
  
  let svgReload = document.querySelector('svg[font-size="16px"][height="1em"][width="1em"]')

  const rlElement = svgReload.parentElement;

  rlElement && rlElement.click();
}, 8_000);
    
  `);
  });
}

app.whenReady().then(() => {
    //  app.dock.setIcon(path.join(__dirname, 'icon.icns')); // đổi icon Dock macOS
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
