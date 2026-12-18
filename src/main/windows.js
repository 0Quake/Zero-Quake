import electron from "electron";
const { app, BrowserWindow, dialog, shell, Notification } = electron;
import path from "path";
import fs from "fs";
import { throttle } from "./constants.js";


export var MainWindow = null;
export var SettingWindow = null;
export var TsunamiWindow = null;
export var WorkerWindow = null;
export function setWorkerWindow(win) {
  WorkerWindow = win;
}

export function messageToSettingWindow(message) {
  if (SettingWindow && !SettingWindow.isDestroyed()) {
    SettingWindow.webContents.send("message2", message);
  }
}

export function messageToTsunamiWindow(message) {
  if (TsunamiWindow && !TsunamiWindow.isDestroyed()) {
    TsunamiWindow.webContents.send("message2", message);
  }
}

export function messageToWorkerWindow(message) {
  if (WorkerWindow && !WorkerWindow.isDestroyed()) {
    try {
      WorkerWindow.webContents.send("message2", message);
    } catch { }
  }
}

export const playAudio = PlayAudio;

const unresponsiveMsg = {
  type: "question",
  title: "ウィンドウが応答しません。",
  message: "動作を選択してください。",
  buttons: ["画面を再表示", "アプリを再起動", "待機"],
  noLink: true,
};

import {
  config,
  defaultConfigVal,
  store,
  Replay,
  package_ver,
  kmoniTimeTmp,
  JMA_CurrentInfoNumber,
  USGS_CurrentInfoNumber,
} from "./state.js";
import { EEW_Active, EEW_Storage } from "./PROC_EEW.js";
import { eqInfo, EQCount_process } from "./PROC_EQInfo.js";
import { Tsunami_data_Marged } from "./PROC_Tsunami.js";
import {
  TremRts_sta,
  Seisjs_sta,
  kmoniPointsDataTmp,
  SnetPointsDataTmp,
} from "./RX_RTSeis.js";
import {
  NankaiTroughInfo,
  HokkaidoSanrikuInfoAll,
  KatsudoJokyoInfoAll,
} from "./RX_JMAXML.js";
import { update_data } from "./RX_OtherAPIs.js";

export function CreateMainWindow() {
  try {
    if (MainWindow && !MainWindow.isDestroyed()) {
      if (MainWindow.isMinimized()) MainWindow.restore();
      if (!MainWindow.isFocused()) MainWindow.focus();
      if (!MainWindow.isVisible()) MainWindow.show();
    } else {
      MainWindow = new BrowserWindow({
        x: store.get("x", null),
        y: store.get("y", null),
        width: store.get("width", 800),
        height: store.get("height", 640),

        title: "Zero Quake",
        minWidth: 650,
        minHeight: 400,
        icon: path.join(import.meta.dirname, "../img/icon.ico"),
        webPreferences: {
          preload: path.join(import.meta.dirname, "../js/preload.js"),
          backgroundThrottling: false,
        },
        backgroundColor: "#222225",
        alwaysOnTop: config.system.alwaysOnTop,
      });
      if (store.get("Maximized", null)) MainWindow.maximize()
      else MainWindow.unmaximize()

      MainWindow.webContents.on("did-finish-load", () => {
        MainWindow.webContents.setZoomFactor(config.system.zoom);

        if (notifyData) messageToMainWindow(notifyData);

        if (Replay !== 0) {
          messageToMainWindow({ action: "Replay", data: Replay });
        }

        if (kmoniTimeTmp) {
          Object.keys(kmoniTimeTmp).forEach(function (key) {
            var elm = kmoniTimeTmp[key];
            messageToMainWindow({
              action: "UpdateStatus",
              timestamp: elm.timestamp,
              LocalTime: elm.LocalTime,
              type: elm.type,
              condition: elm.condition,
            });
          });
        }

        messageToMainWindow({ action: "setting", data: config });

        if (TremRts_sta) {
          messageToMainWindow({
            action: "TremRts_sta",
            data: TremRts_sta,
          });
        }
        if (Seisjs_sta && Object.keys(Seisjs_sta).length > 0) {
          messageToMainWindow({
            action: "Seisjs_sta",
            data: Seisjs_sta,
          });
        }

        if (EEW_Active && EEW_Active.length > 0) {
          messageToMainWindow({ action: "EEW_AlertUpdate", data: EEW_Active });
        }

        if (eqInfo?.jma?.length > 0) {
          messageToMainWindow({
            action: "EQInfo",
            source: "jma",
            data: eqInfo.jma.slice(0, JMA_CurrentInfoNumber),
          });
        }
        if (eqInfo?.usgs?.length > 0) {
          messageToMainWindow({
            action: "EQInfo",
            source: "usgs",
            data: eqInfo.usgs.slice(0, USGS_CurrentInfoNumber),
          });
        }
        if (typeof EQCount_process === "function") {
          EQCount_process(null);
        }

        if (kmoniPointsDataTmp) messageToMainWindow(kmoniPointsDataTmp);
        if (SnetPointsDataTmp) messageToMainWindow(SnetPointsDataTmp);
        if (NankaiTroughInfo) {
          messageToMainWindow({
            action: "NankaiTroughInfo",
            data: NankaiTroughInfo,
          });
        }
        if (HokkaidoSanrikuInfoAll?.[0]) {
          messageToMainWindow({
            action: "HokkaidoSanrikuInfo",
            data: HokkaidoSanrikuInfoAll[0],
          });
        }
        if (KatsudoJokyoInfoAll?.[0]) {
          messageToMainWindow({
            action: "KatsudoJokyoInfo",
            data: KatsudoJokyoInfoAll[0],
          });
        }

        messageToMainWindow({ action: "init" });
      });

      MainWindow.loadFile("src/index.html");

      var savePosition = throttle(function () {
        if (!MainWindow || MainWindow.isDestroyed()) return;
        const { x, y, width, height } = MainWindow.getBounds();
        store.set({ x, y, width, height });
        store.set("Maximized", MainWindow.isMaximized());
      }, 300);
      MainWindow.on('maximize', savePosition)
        .on('unmaximize', savePosition)
        .on('resize', savePosition)
        .on('move', savePosition);

      let mainUnresponsiveTimer = null;
      MainWindow.on("unresponsive", () => {
        MainWindow.responsive = true;
        if (mainUnresponsiveTimer) clearTimeout(mainUnresponsiveTimer);
        mainUnresponsiveTimer = setTimeout(function () {
          mainUnresponsiveTimer = null;
          if (MainWindow && !MainWindow.isDestroyed() && MainWindow.responsive) {
            dialog.showMessageBox(MainWindow, unresponsiveMsg).then(function (result) {
              switch (result.response) {
                case 0:
                  MainWindow.loadFile("src/index.html");
                  break;
                case 1:
                  app.relaunch();
                  app.exit(0);
                  break;
              }
            });
          }
        }, 5000);
      }).on("responsive", () => {
        MainWindow.responsive = false;
        if (mainUnresponsiveTimer) {
          clearTimeout(mainUnresponsiveTimer);
          mainUnresponsiveTimer = null;
        }
      });

      MainWindow.on("focus", () => {
        messageToMainWindow({ action: "activate" });
      }).on("show", () => {
        messageToMainWindow({ action: "activate" });
      }).on("hide", () => {
        messageToMainWindow({ action: "deactivate" });
      }).on("restore", () => {
        messageToMainWindow({ action: "activate" });
      }).on("minimize", () => {
        messageToMainWindow({ action: "deactivate" });
      });

      MainWindow.on("close", (event) => {
        if (!MainWindow.isDestroyed()) {
          event.preventDefault();
          MainWindow.hide();
        }
      }).on("closed", () => {
        MainWindow = null;
      });
    }
  } catch (err) {
    throw new Error("メインウィンドウの作成でエラーが発生しました。", { cause: err });
  }
}
//ワーカーウィンドウ表示処理
let workerRecreateTimer = null;
let workerUnresponsiveTimer = null;
export function Create_WorkerWindow() {
  if (workerRecreateTimer) {
    clearTimeout(workerRecreateTimer);
    workerRecreateTimer = null;
  }
  if (workerUnresponsiveTimer) {
    clearTimeout(workerUnresponsiveTimer);
    workerUnresponsiveTimer = null;
  }
  if (WorkerWindow) WorkerWindow.close();
  WorkerWindow = new BrowserWindow({
    webPreferences: {
      preload: path.join(import.meta.dirname, "../js/preload.js"),
      backgroundThrottling: false,
    },
    show: false,
  });
  WorkerWindow.on("close", () => {
    WorkerWindow = null;
    if (workerRecreateTimer) clearTimeout(workerRecreateTimer);
    workerRecreateTimer = setTimeout(Create_WorkerWindow, 2000);
  });
  WorkerWindow.webContents.on("did-finish-load", () => {
    WorkerWindow.webContents.send("message2", {
      action: "setting",
      data: config,
    });
  });
  WorkerWindow.loadFile("src/WorkerWindow.html");
  WorkerWindow.on("unresponsive", () => {
    WorkerWindow.responsive = true;
    if (workerUnresponsiveTimer) clearTimeout(workerUnresponsiveTimer);
    workerUnresponsiveTimer = setTimeout(function () {
      workerUnresponsiveTimer = null;
      if (WorkerWindow && !WorkerWindow.isDestroyed() && WorkerWindow.responsive) Create_WorkerWindow();
    }, 5000);
  });
  WorkerWindow.on("responsive", () => {
    WorkerWindow.responsive = false;
    if (workerUnresponsiveTimer) {
      clearTimeout(workerUnresponsiveTimer);
      workerUnresponsiveTimer = null;
    }
  });
}
//設定ウィンドウ表示処理
export function Create_SettingWindow(update) {
  try {
    if (SettingWindow && !SettingWindow.isDestroyed()) {
      if (SettingWindow.isMinimized()) SettingWindow.restore();
      if (!SettingWindow.isFocused()) SettingWindow.focus();
      return false;
    }

    SettingWindow = new BrowserWindow({
      title: "設定 - Zero Quake",
      parent: MainWindow && !MainWindow.isDestroyed() ? MainWindow : null,
      center: true,
      minWidth: 650,
      minHeight: 400,
      icon: path.join(import.meta.dirname, "../img/icon.ico"),
      webPreferences: {
        preload: path.join(import.meta.dirname, "../js/preload.js"),
      },
      backgroundColor: "#222225",
      alwaysOnTop: config.system.alwaysOnTop,
    });

    SettingWindow.webContents.on("did-finish-load", () => {
      SettingWindow.webContents.setZoomFactor(config.system.zoom);

      if (Replay !== 0) {
        SettingWindow.webContents.send("message2", {
          action: "Replay",
          data: Replay,
        });
      }

      const homePath = String(app.getPath("home")).replace(/\\/g, "/");
      SettingWindow.webContents.send("message2", {
        action: "initialData",
        config: config,
        defaultConfigVal: defaultConfigVal,
        softVersion: package_ver,
        openAtLogin: app.getLoginItemSettings().openAtLogin
          || fs.existsSync(`${homePath}/AppData/Roaming/Microsoft/Windows/Start Menu/Programs/Startup/ZeroQuake.lnk`),
        updatePanelMode: update,
      });
      if (update_data) {
        SettingWindow.webContents.send("message2", {
          action: "Update_Data",
          data: update_data,
        });
      }
    });
    SettingWindow.on("closed", () => {
      SettingWindow = null;
    });

    SettingWindow.loadFile("src/settings.html");
    SettingWindow.webContents.on("will-navigate", handleUrlOpen);
    attachExternalWindowOpenHandler(SettingWindow.webContents);
    SettingWindow.webContents.on("will-prevent-unload", (event) => {

      const choice = dialog.showMessageBoxSync(SettingWindow, {
        type: "question",
        title: "確認",
        message: "変更した設定を保存していません。\n設定を破棄して設定画面を閉じますか？",
        buttons: ["閉じる", "画面に戻る"],
        noLink: true,
        defaultId: 1,
        cancelId: 1,
      });
      if (choice == 0) event.preventDefault();
    });
  } catch (err) {
    throw new Error("設定ウィンドウの作成でエラーが発生しました。", { cause: err });
  }
}
//津波情報ウィンドウ表示処理
export function Create_TsunamiWindow() {
  try {
    if (TsunamiWindow && !TsunamiWindow.isDestroyed()) {
      if (TsunamiWindow.isMinimized()) TsunamiWindow.restore();
      if (!TsunamiWindow.isFocused()) TsunamiWindow.focus();
      return false;
    }
    TsunamiWindow = new BrowserWindow({
      title: "津波詳細情報 - Zero Quake",
      minWidth: 650,
      minHeight: 400,
      icon: path.join(import.meta.dirname, "../img/icon.ico"),
      webPreferences: {
        preload: path.join(import.meta.dirname, "../js/preload.js"),
      },
      backgroundColor: "#222225",
      alwaysOnTop: config.system.alwaysOnTop,
    });

    TsunamiWindow.webContents.on("did-finish-load", () => {
      TsunamiWindow.webContents.setZoomFactor(config.system.zoom);

      TsunamiWindow.webContents.send("message2", {
        action: "setting",
        data: config,
      });
      TsunamiWindow.webContents.send("message2", {
        action: "tsunamiUpdate",
        data: Tsunami_data_Marged,
      });
    });
    TsunamiWindow.loadFile("src/TsunamiDetail.html");

    TsunamiWindow.on("closed", () => {
      TsunamiWindow = null;
    });
  } catch (err) {
    throw new Error("津波情報ウィンドウの作成でエラーが発生しました。", { cause: err });
  }
}
//南海トラフ関連情報ウィンドウの作成
export var NankaiWindow = { type: null, window: null };
export function Create_NankaiWindow(type) {
  try {
    var win = NankaiWindow.window;
    if (win && !win.isDestroyed()) {
      if (win.isMinimized()) win.restore();
      if (!win.isFocused()) win.focus();
    }

    if (win && !win.isDestroyed()) {
      if (NankaiWindow.type == type) {
        //同じ情報について表示していたならおわる
        return false;
      } else NankaiWindow.type = type;
    } else {
      NankaiWindow.type = type;
      NankaiWindow.window = new BrowserWindow({
        title: "南海トラフ地震に関連する情報 - Zero Quake",
        minWidth: 650,
        minHeight: 400,
        icon: path.join(import.meta.dirname, "../img/icon.ico"),
        webPreferences: {
          preload: path.join(import.meta.dirname, "../js/preload.js"),
        },
        backgroundColor: "#222225",
        alwaysOnTop: config.system.alwaysOnTop,
      });

      NankaiWindow.window.webContents.on("did-finish-load", () => {
        NankaiWindow.window.webContents.setZoomFactor(config.system.zoom);

        var data =
          NankaiWindow.type == "rinji" ? NankaiTroughInfo.rinji : NankaiTroughInfo.teirei;
        if (data) {
          NankaiWindow.window.webContents.send("message2", {
            action: "NankaiTroughInfo",
            data: data,
          });
          NankaiWindow.window.webContents.send("message2", {
            action: "setting",
            data: config,
          });
        }
      });

      NankaiWindow.window.on("closed", () => {
        NankaiWindow.window = null;
      });
    }

    NankaiWindow.window.loadFile("src/NankaiTrough.html");
  } catch (err) {
    throw new Error("南海トラフ関連情報ウィンドウの作成でエラーが発生しました。", { cause: err });
  }
}

//WEPA40 国際津波関連情報ウィンドウ
export var WepaWindow = {};
export function Create_WepaWindow(fname) {
  try {
    if (WepaWindow[fname] && !WepaWindow[fname].isDestroyed()) {
      if (WepaWindow[fname].isMinimized()) WepaWindow[fname].restore();
      if (!WepaWindow[fname].isFocused()) WepaWindow[fname].focus();
      return false;
    }

    WepaWindow[fname] = new BrowserWindow({
      title: "国際津波関連情報 - Zero Quake",
      minWidth: 650,
      minHeight: 400,
      icon: path.join(import.meta.dirname, "../img/icon.ico"),
      webPreferences: {
        preload: path.join(import.meta.dirname, "../js/preload.js"),
      },
      backgroundColor: "#222225",
      alwaysOnTop: config.system.alwaysOnTop,
    });

    WepaWindow[fname].webContents.on("did-finish-load", () => {
      WepaWindow[fname].webContents.setZoomFactor(config.system.zoom);

      if (fname) {
        WepaWindow[fname].webContents.send("message2", {
          action: "metadata",
          fname: fname,
        });
        WepaWindow[fname].webContents.send("message2", {
          action: "setting",
          data: config,
        });
      }
    });

    WepaWindow[fname].on("closed", () => {
      delete WepaWindow[fname];
    });

    WepaWindow[fname].loadFile("src/WEPA.html");
  } catch (err) {
    throw new Error("国際津波関連情報ウィンドウの作成でエラーが発生しました。", { cause: err });
  }
}

//北海道・三陸沖後発地震注意情報ウィンドウ
export var HokkaidoSanrikuWindow;
export function Create_HokkaidoSanrikuWindow() {
  try {
    if (HokkaidoSanrikuWindow && !HokkaidoSanrikuWindow.isDestroyed()) {
      if (HokkaidoSanrikuWindow.isMinimized()) HokkaidoSanrikuWindow.restore();
      if (!HokkaidoSanrikuWindow.isFocused()) HokkaidoSanrikuWindow.focus();
      return false;
    }

    HokkaidoSanrikuWindow = new BrowserWindow({
      title: "北海道・三陸沖後発地震注意情報 - Zero Quake",
      minWidth: 650,
      minHeight: 400,
      icon: path.join(import.meta.dirname, "../img/icon.ico"),
      webPreferences: {
        preload: path.join(import.meta.dirname, "../js/preload.js"),
      },
      backgroundColor: "#222225",
      alwaysOnTop: config.system.alwaysOnTop,
    });

    HokkaidoSanrikuWindow.webContents.on("did-finish-load", () => {
      HokkaidoSanrikuWindow.webContents.setZoomFactor(config.system.zoom);

      if (HokkaidoSanrikuInfoAll[0]) {
        HokkaidoSanrikuWindow.webContents.send("message2", {
          action: "HokkaidoSanrikuInfo",
          data: HokkaidoSanrikuInfoAll[0],
        });
        HokkaidoSanrikuWindow.webContents.send("message2", {
          action: "setting",
          data: config,
        });
      }
    });

    HokkaidoSanrikuWindow.on("closed", () => {
      HokkaidoSanrikuWindow = null;
    });

    HokkaidoSanrikuWindow.loadFile("src/HokkaidoSanriku.html");
  } catch (err) {
    throw new Error("北海道・三陸沖後発地震注意情報ウィンドウの作成でエラーが発生しました。", { cause: err });
  }
}

//地震の活動状況等に関する情報ウィンドウ
export var KatsudoJokyoWindow;
export function Create_KatsudoJokyoWindow() {
  try {
    if (KatsudoJokyoWindow && !KatsudoJokyoWindow.isDestroyed()) {
      if (KatsudoJokyoWindow.isMinimized()) KatsudoJokyoWindow.restore();
      if (!KatsudoJokyoWindow.isFocused()) KatsudoJokyoWindow.focus();
      return false;
    }

    KatsudoJokyoWindow = new BrowserWindow({
      title: "地震の活動状況等に関する情報 - Zero Quake",
      minWidth: 650,
      minHeight: 400,
      icon: path.join(import.meta.dirname, "../img/icon.ico"),
      webPreferences: {
        preload: path.join(import.meta.dirname, "../js/preload.js"),
      },
      backgroundColor: "#222225",
      alwaysOnTop: config.system.alwaysOnTop,
    });

    KatsudoJokyoWindow.webContents.on("did-finish-load", () => {
      KatsudoJokyoWindow.webContents.setZoomFactor(config.system.zoom);

      if (KatsudoJokyoInfoAll[0]) {
        KatsudoJokyoWindow.webContents.send("message2", {
          action: "KatsudoJokyoInfo",
          data: KatsudoJokyoInfoAll[0],
        });
        KatsudoJokyoWindow.webContents.send("message2", {
          action: "setting",
          data: config,
        });
      }
    });

    KatsudoJokyoWindow.on("closed", () => {
      KatsudoJokyoWindow = null;
    });

    KatsudoJokyoWindow.loadFile("src/KatsudoJokyo.html");
  } catch (err) {
    throw new Error("地震の活動状況等に関する情報ウィンドウの作成でエラーが発生しました。", { cause: err });
  }
}

export function messageToMainWindow(message) {
  if (MainWindow && !MainWindow.isDestroyed()) MainWindow.webContents.send("message2", message);
}

//地震情報ウィンドウ表示処理
export var EQI_Window = {};
export function handleUrlOpen(e, url) {
  if (url.startsWith("http")) {
    e.preventDefault();
    shell.openExternal(url);
  }
}
function attachExternalWindowOpenHandler(webContents) {
  webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("http")) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });
}
export function EQInfo_createWindow(response, IS_WebURL) {
  try {
    var EQInfoWindowT = EQI_Window[response.eid];
    if (EQInfoWindowT && EQInfoWindowT.window && !EQInfoWindowT.window.isDestroyed()) {
      if (EQInfoWindowT.window.isMinimized()) EQInfoWindowT.window.restore();
      if (!EQInfoWindowT.window.isFocused()) EQInfoWindowT.window.focus();
      return;
    }

    var EQInfoWindow = new BrowserWindow({
      title: "地震詳細情報 - Zero Quake",
      minWidth: 650,
      minHeight: 400,
      icon: path.join(import.meta.dirname, "../img/icon.ico"),
      webPreferences: IS_WebURL
        ? { contextIsolation: true, sandbox: true }
        : { preload: path.join(import.meta.dirname, "../js/preload.js") },
      backgroundColor: IS_WebURL ? null : "#222225",
      alwaysOnTop: config.system.alwaysOnTop,
    });

    if (!IS_WebURL) {
      var EEWDataItem = EEW_Storage.find(function (elm) {
        return elm.EventID == response.eid;
      });
      var metadata = {
        action: "metaData",
        eid: response.eid,
        urls: response.urls,
        data: response.data,
        eew: EEWDataItem,
        axisData: response.axisData,
      };
      EQI_Window[response.eid] = { window: EQInfoWindow, metadata: metadata };

      EQInfoWindow.webContents.on("did-finish-load", () => {
        EQInfoWindow.webContents.setZoomFactor(config.system.zoom);

        EQInfoWindow.webContents.send("message2", {
          action: "setting",
          data: config,
        });

        EQInfoWindow.webContents.send("message2", metadata);
      });

      EQInfoWindow.on("closed", () => {
        EQI_Window[response.eid] = null;
      });
    }

    if (IS_WebURL) EQInfoWindow.loadURL(response.url);
    else EQInfoWindow.loadFile(response.url);
    EQInfoWindow.webContents.on("will-navigate", handleUrlOpen);
    attachExternalWindowOpenHandler(EQInfoWindow.webContents);
  } catch (err) {
    throw new Error("地震情報ウィンドウの作成でエラーが発生しました。", { cause: err });
  }
}


export function speak(str) {
  if (str && WorkerWindow && !WorkerWindow.isDestroyed()) {
    WorkerWindow.webContents.send("message2", { action: "speak", data: str });
  }
}

//EEW時読み上げ文章 生成

export function PlayAudio(name) {
  if (WorkerWindow && !WorkerWindow.isDestroyed()) {
    WorkerWindow.webContents.send("message2", {
      action: "PlayAudio",
      data: name,
    });
  }
}

//メインウィンドウ内通知
export var notifyData = null;
export function SystemNotification(message) {
  var Push = new Notification({
    title: "Zero Quake システム通知",
    body: message,
    icon: path.join(import.meta.dirname, "../img/icon.ico"),
  });

  Push.show();
}

//JSONパース（拡張）
