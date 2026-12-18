import path from "path";
import workerThreads from "worker_threads";
import electron from "electron";
const { net } = electron;
import * as turf from "@turf/turf";
import { JSDOM } from "jsdom";
const DomPsr = new (new JSDOM()).window.DOMParser();

import zlib from "zlib";
import { EventSource } from 'eventsource';

import { throttle, NormalizeDate, KmoniColorTable, Boolean2, FERegion, ConvertUTC, newDate2, ParseJSON } from "./constants.js";
import { messageToMainWindow, messageToWorkerWindow, PlayAudio, CreateMainWindow } from "./windows.js";
import { EarlyEst_Marge, EEW_Active } from "./PROC_EEW.js";

export var worker = null;


import {
  config,
  Replay,
  state,
  UpdateStatus,
  GeneralError_handler,
  IntervalRun,
} from "./state.js";

export var KmoniOffset = 2500;
export var kmoniPointsDataTmp, SnetPointsDataTmp, TremRtsData_Marged;

const TREMRTS_SSE_HOSTS = [
  "https://api.lb.exptech.dev",
  "https://api.lb-tpe1.exptech.dev",
  "https://api.lb-khh1.exptech.dev",
];
const TREMRTS_CORE_HOSTS = [
  "https://api.core.exptech.dev",
  "https://api.core-tnn1.exptech.dev",
  "https://api.core-tyo1.exptech.dev",
];
const TREMRTS_STATIC_HOSTS = [
  "https://static.core.exptech.dev",
  "https://static.core-tnn1.exptech.dev",
  "https://static.core-tyo1.exptech.dev",
];

// Kmoni_URLIndex / Kmoni_ErrorCount と同じローリング方式のホスト切り替え
function createHostRotator(hosts) {
  let index = 0;
  let errorCount = 0;
  return {
    current: () => hosts[index],
    reset: () => {
      errorCount = 0;
    },
    fail: () => {
      errorCount++;
      if (errorCount > 3) {//エラー回数が溜まったらURLを替える
        errorCount = 0;
        index = (index + 1) % hosts.length;
        return true;
      }
      return false;
    },
  };
}

const tremRtsSseHost = createHostRotator(TREMRTS_SSE_HOSTS);
const tremRtsCoreHost = createHostRotator(TREMRTS_CORE_HOSTS);
const tremRtsStaticHost = createHostRotator(TREMRTS_STATIC_HOSTS);

var TremRts_es;
let TremRts_ReconnectTimer;
let TremRts_StaleTimer;
let tremRtsRetryMs = 3000;
const TREMRTS_STALE_MS = 90000;
const TREMRTS_MAX_RETRY_MS = 60000;

function closeTremRtsSSE() {
  if (TremRts_ReconnectTimer) {
    clearTimeout(TremRts_ReconnectTimer);
    TremRts_ReconnectTimer = null;
  }
  if (TremRts_StaleTimer) {
    clearTimeout(TremRts_StaleTimer);
    TremRts_StaleTimer = null;
  }
  if (TremRts_es) {
    TremRts_es.close();
    TremRts_es = null;
  }
}

function resetTremRtsStaleTimer() {
  if (TremRts_StaleTimer) clearTimeout(TremRts_StaleTimer);
  TremRts_StaleTimer = setTimeout(() => {
    if (!config.Source.TREMRTS.GetData) return;
    tremRtsSseHost.fail();
    closeTremRtsSSE();
    UpdateStatus("TREM-RTS", "Error", new Date());
    scheduleTremRtsReconnect();
  }, TREMRTS_STALE_MS);
}

function scheduleTremRtsReconnect() {
  if (!config.Source.TREMRTS.GetData) return;
  if (TremRts_ReconnectTimer) clearTimeout(TremRts_ReconnectTimer);
  const wait = tremRtsRetryMs + Math.random() * 1000;
  tremRtsRetryMs = Math.min(tremRtsRetryMs * 2, TREMRTS_MAX_RETRY_MS);
  TremRts_ReconnectTimer = setTimeout(() => {
    TremRts_ReconnectTimer = null;
    TREMRTS_SSE();
  }, wait);
}

function applyTremRtsSnapshot(json) {
  TremRtsData_Marged = {
    action: "TREM-RTSUpdate",
    LocalTime: new Date((new Date() - Replay)),
    data: formatTremData(json),
  };
  messageToMainWindow(TremRtsData_Marged);
  UpdateStatus("TREM-RTS", "success", new Date(json.ts));
}

export function TREMRTS_SSE() {
  closeTremRtsSSE();//既存やタイマーを破棄（無効化時も含む）
  if (!config.Source.TREMRTS.GetData) return;

  function unzip(value) {
    //base64デコード→gzip解凍
    const buffer = Buffer.from(value, 'base64');
    const result = zlib.unzipSync(buffer);
    const str = result.toString('utf-8');
    return str;
  }

  const sseUrl = `${tremRtsSseHost.current()}/api/v1/trem/sse?topics=trem.rts.v1&mode=live`;
  TremRts_es = new EventSource(sseUrl);
  resetTremRtsStaleTimer();

  const onConnected = () => {
    tremRtsRetryMs = 3000;
    tremRtsSseHost.reset();
    resetTremRtsStaleTimer();
    UpdateStatus("TREM-RTS", "success", new Date());
  };
  TremRts_es.addEventListener('open', onConnected);
  TremRts_es.addEventListener('info', onConnected);

  TremRts_es.addEventListener('trem.rts.v1', (e) => {
    resetTremRtsStaleTimer();
    tremRtsRetryMs = 3000;
    tremRtsSseHost.reset();
    if (Replay !== 0) return;
    try {
      applyTremRtsSnapshot(JSON.parse(unzip(e.data)));
    } catch (err) {
      GeneralError_handler(err);
      UpdateStatus("TREM-RTS", "Error", new Date());
    }
  });
  TremRts_es.addEventListener('close', (e) => {
    tremRtsSseHost.fail();
    closeTremRtsSSE();
    UpdateStatus("TREM-RTS", "Error", new Date());
    if (e.data !== "token revoked") {
      scheduleTremRtsReconnect();
    }
  });
  TremRts_es.addEventListener('error', (err) => {
    GeneralError_handler(err);
    UpdateStatus("TREM-RTS", "Error", new Date());
    tremRtsSseHost.fail();
    if (!TremRts_es || TremRts_es.readyState === EventSource.CLOSED) {
      closeTremRtsSSE();
      scheduleTremRtsReconnect();
    }
  });
}

let TremRts_ReplayTimer;
export function TREMRTS_Replay() {
  if (TremRts_ReplayTimer) clearTimeout(TremRts_ReplayTimer);
  TremRts_ReplayTimer = setTimeout(TREMRTS_Replay, 1000);

  if (!config.Source.TREMRTS.GetData) return;
  if (Replay == 0) return;

  var Time10Dig = Math.floor((new Date() - Replay) / 1000);
  fetch(
    `${tremRtsCoreHost.current()}/api/v3/trem/rts/${Time10Dig}`,
    { signal: AbortSignal.timeout(4000) }
  ).then((r) => {
    if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
    return r.json();
  }).then((json) => {
    tremRtsCoreHost.reset();
    applyTremRtsSnapshot(json);
  }).catch((err) => {
    GeneralError_handler(err);
    tremRtsCoreHost.fail();
    UpdateStatus("TREM-RTS", "Error", new Date());
  });
}

export function formatTremData(json) {
  var TremRtsData = {};
  if (!json?.stations) return TremRtsData;
  Object.keys(json.stations).forEach(function (StID) {
    var st = json.stations[StID];
    var StMeta = TremRts_sta?.[StID];
    if (StMeta) {
      var shindoVal = (st.i != null && !isNaN(st.i)) ? st.i : null;
      var rgb = (shindoVal != null) ? KmoniColorTable[Math.min(7, Math.max(-3, Math.floor(shindoVal * 10) / 10))] : null;
      TremRtsData[StID] = {
        Type: "TREM-RTS",
        shindo: st.i,
        PGA: st.pga,
        alert: st.alert === 1,
        Code: StID,
        rgb: rgb ? [rgb.r, rgb.g, rgb.b] : [0, 0, 0],
      };
    } else {
      Req_TremRts_sta();
    }
  });
  return TremRtsData;
}

export var TremRts_sta = {};
export var Req_TremRts_sta = throttle(function () {
  fetch(
    `${tremRtsStaticHost.current()}/resource/station?_=${Date.now()}`,
    { signal: AbortSignal.timeout(4000) }
  ).then((r) => {
    if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
    return r.text();
  }).then((text) => {
    tremRtsStaticHost.reset();
    text.split(/\r?\n/).forEach(function (line) {
      var frame = line.split(",");
      TremRts_sta[frame[1]] = {
        loc_code: frame[0],
        id: frame[1],
        lat: Number(frame[2]),
        lon: Number(frame[3]),
        floor: Number(frame[4]),
        code: frame[5],
        net: frame[6],
        time: new Date(frame[7]),
        work: frame[8]
      };
    })

    messageToMainWindow({
      action: "TremRts_sta",
      data: TremRts_sta,
    });

  }).catch((err) => {
    GeneralError_handler(err)
    tremRtsStaticHost.fail();
    UpdateStatus("TREM-RTS", "Error");
  });
}, 5000);

function sort_by_dist_TIDE(data) {
  return data.sort((a, b) => {
    var a_dist = turf.distance([a.lon, a.lat], [config.home.longitude, config.home.latitude]);
    var b_dist = turf.distance([b.lon, b.lat], [config.home.longitude, config.home.latitude]);
    return a_dist - b_dist
  })
}

export var JMATide_sta;
export function Req_JMATide_sta() {
  fetch(
    `https://www.jma.go.jp/bosai/tidelevel/const/tide_area.json?_=${Date.now()}`,
    { signal: AbortSignal.timeout(4000) }
  ).then((r) => {
    if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
    return r.json();
  }).then((json) => {
    var stations = []
    Object.keys(json).forEach(function (key) {
      var el = json[key];
      (el?.class30s || []).forEach(function (cl) {
        if (Array.isArray(cl.stations)) {
          cl.stations.forEach(function (st) {
            if (st.code && st.lat && st.lon && st.name) {//データ有効性チェック
              st.threshold_warn = cl.standard.level5
              st.threshold_advisory = cl.standard.level4
              stations.push(st);
            }
          });
        }
      });
    });

    //↓近い順10件
    stations = sort_by_dist_TIDE(stations);
    JMATide_sta = stations.slice(0, 10)
    //↑近い順10件
  }).catch((err) => {
    GeneralError_handler(err)
    messageToMainWindow({ action: "Return_tide", data: [] });
  });
}

var JMATide_astro = {};
var JMATide_obs = {};
export function Req_JMATide() {
  if (!JMATide_sta) return Req_JMATide_sta();
  JMATide_sta.forEach(function (st) {
    var year = NormalizeDate("YYYY", new Date() - Replay);
    const filename = `tide_astro_${year}_${st.code}.json`;

    if (!JMATide_astro[filename]) {
      fetch(`https://www.jma.go.jp/bosai/tidelevel/const/tide_astro/${filename}`)
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
          return r.json();
        }).then((json) => {
          var tide = json.tide;
          if (tide && st.code) {
            JMATide_astro[filename] = tide

            if (JMATide_obs[st.code]) {//★1と同じ
              JMATide_obs[st.code].astro = tide[NormalizeDate("MMDD", new Date() - Replay)]?.[NormalizeDate("h", new Date() - Replay)]
              messageToMainWindow({ action: "Return_tide", data: sort_by_dist_TIDE(Object.values(JMATide_obs)) });
            }
          }
        }).catch((err) => {
          GeneralError_handler(err)
          if (Object.keys(JMATide_obs).length === 0) {
            messageToMainWindow({ action: "Return_tide", data: [] });
          }
        });
    }

    fetch(`https://www.jma.go.jp/bosai/tidelevel/data/tide/tide_obs_${NormalizeDate(2, new Date() - Replay)}_${st.code}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
        return r.json();
      }).then((json) => {
        if (json.tide && json.tide.length >= 4) {
          var obsdata = {
            code: st.code,
            name: st.name,
            lat: st.lat,
            lon: st.lon,
            by: st.typeName ? String(st.typeName).replaceAll("（地図では自治体等）", "") : "-",
            time: new Date(Number(new Date(json.time)) + (json.interval * json.tide.length * 1000)),
            threshold_warn: st.threshold_warn,
            threshold_advisory: st.threshold_advisory
          };

          var part = json.tide.slice(-4);
          var height;
          switch (config.Info.TideHeight.processing) {
            case "median":
              var sorted = part.sort((a, b) => a - b);
              height = (sorted[1] + sorted[2]) / 2
              break;
            default:
            case "latest":
              height = json.tide.at(-1);
              break;
          }
          obsdata.height = height;

          if (JMATide_astro[filename]) {//★1と同じ処理
            obsdata.astro = JMATide_astro[filename]?.[NormalizeDate("MMDD", new Date() - Replay)]?.[NormalizeDate("h", new Date() - Replay)];
          }

          JMATide_obs[st.code] = obsdata
          messageToMainWindow({ action: "Return_tide", data: sort_by_dist_TIDE(Object.values(JMATide_obs)) });
        }
      }).catch((err) => {
        GeneralError_handler(err)
        if (Object.keys(JMATide_obs).length === 0) {
          messageToMainWindow({ action: "Return_tide", data: [] });
        }
      });
  })
}


var EarlyEst_Timer;
export function Req_EarlyEst() {
  if (EarlyEst_Timer) clearTimeout(EarlyEst_Timer);
  EarlyEst_Timer = setTimeout(Req_EarlyEst, config.Source.EarlyEst.Interval);

  if (!config.Source.EarlyEst.GetData) return;

  fetch(
    "http://early-est.rm.ingv.it/monitor.xml",
    { signal: AbortSignal.timeout(4000) }
  ).then((r) => {
    if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
    return r.text();
  }).then((text) => {
    UpdateStatus("Early-est", "success");
    let doc = DomPsr.parseFromString(text, "text/xml");
    Array.prototype.forEach.call(
      doc.getElementsByTagName("eventParameters"),
      function (parent) {
        var elm = parent.getElementsByTagName("event")[0];
        if (!elm) return;
        var latitude = Number(elm?.querySelector("origin latitude value")?.textContent) || null;
        var longitude = Number(elm?.querySelector("origin longitude value")?.textContent) || null;
        if (!Boolean2(latitude) || !Boolean2(longitude)) return;

        var FECode = FERegion.features.find(function (elm2) {
          return turf.booleanPointInPolygon([longitude, latitude], elm2);
        });
        if (!FECode) return;

        var data = {
          alertflg: "EarlyEst",
          EventID: Number(String(elm.getAttribute("publicID")).slice(-12)) || 1,
          serial: Number((elm.querySelector("origin quality")?.getElementsByTagName("ee:report_count")?.[0]?.textContent) || 0) + 1,
          report_time: newDate2(elm.querySelector("creationInfo creationTime")?.textContent + "Z") || null,//末尾にZを付けてUTCとして扱う
          magnitude: Number(elm.querySelector("magnitude mag value")?.textContent) || null,
          depth: (Number(elm.querySelector("origin depth value")?.textContent) / 1000) || null,
          latitude: latitude,
          longitude: longitude,
          region_name: FECode.properties.nameJA,
          origin_time: newDate2(elm.querySelector("origin time value")?.textContent + "Z") || null,
          source: "EarlyEst",
        };
        EarlyEst_Marge(data);
      }
    );
  }).catch((err) => {
    GeneralError_handler(err)
    UpdateStatus("Early-est", "Error");
  });
}

export function createWorker() {
  worker = new workerThreads.Worker(path.join(import.meta.dirname, "../js/EQDetectWorker.js"));
  worker.on("message", (message) => {
    switch (message.action) {
      case "EQDetectUpdate":
        var event = message.data;

        if (config.Info.RealTimeShake.noticeLv <= event.Lv) {
          if (event.serial > 1) {//続報時
            if (event.Lv == 2 && event.Prev_Lv == 1) {
              //既存イベントのレベルが上がったときの通知音
              PlayAudio("EQDetectLv2");
            }
          } else if (event.Lv == 2) {//初報時・Lv2
            PlayAudio("EQDetectLv2");
            CreateMainWindow();
          } else if (event.Lv == 1) {//初報時・Lv1
            PlayAudio("EQDetectLv1");
            CreateMainWindow();
          }
        }
        messageToMainWindow({ action: "EQDetectUpdate", data: message.data });
        break;
      case "EQDetectFinish":
        messageToMainWindow({ action: "EQDetectFinish", id: message.id });
        break;
      case "sendDataToMainWindow":
        messageToMainWindow(message.data);
        break;
      case "sendDataToWorkerWindow":
        messageToWorkerWindow(message.data);
        break;
      case "PointsData_Update":
        kmoniPointsDataTmp = {
          action: "kmoniUpdate",
          timestamp: new Date(message.date),
          LocalTime: new Date(),
          data: message.data,
        };
        messageToMainWindow(kmoniPointsDataTmp);
        break;
    }
  });
  worker.on("error", (error) => {
    throw new Error("地震検知処理でエラーが発生しました。", { cause: error });
  });
}

//強震モニタリアルタイム揺れ情報処理（地震検知など）
export function ConvertKmoni(data, date) {
  worker.postMessage({
    action: "EQDetect",
    data: data,
    date: date,
    enabled: config.Info.RealTimeShake.DetectEarthquake,
    EEW_Active: EEW_Active.length > 0
  });
}

//海しるリアルタイム揺れ情報処理
var msil_latest = { 11: null, 12: null };
export function ConvertSnet(data, date, y, uid) {
  msil_latest[y] = [uid, data]
  var another = ((y == 11) ? 12 : 11)
  if (msil_latest[another] && msil_latest[another][0] == uid) {
    SnetPointsDataTmp = {
      action: "SnetUpdate",
      timestamp: new Date(date),
      LocalTime: new Date(),
      data: [...data, ...msil_latest[another][1]],
    };
    messageToMainWindow(SnetPointsDataTmp);
  }
}

var Kmoni_Timer;
const Kmoni_URLs = [
  `http://www.kmoni.bosai.go.jp/data/map_img/RealTimeImg/jma_s/[YYYYMMDD]/[YYYYMMDDhhmmss].jma_s.gif`,
  `https://www.lmoni.bosai.go.jp/img_svr/data/map_img/RealTimeImg/jma_s/[YYYYMMDD]/[YYYYMMDDhhmmss].jma_s.gif`,
];
const kmoniHost = createHostRotator(Kmoni_URLs);

//強震モニタへのHTTPリクエスト
export function Req_kmoni() {//済
  //タイマー処理
  if (Kmoni_Timer) clearTimeout(Kmoni_Timer);
  Kmoni_Timer = setTimeout(Req_kmoni, config.Source.kmoni.kmoni.Interval);

  if (!config.Source.kmoni.kmoni.GetData) return;

  var ReqTime = new Date() - KmoniOffset - Replay;
  var url = kmoniHost.current()
    .replace("[YYYYMMDD]", NormalizeDate(2, ReqTime))
    .replace("[YYYYMMDDhhmmss]", NormalizeDate(1, ReqTime));
  fetch(
    url,
    { signal: AbortSignal.timeout(5000) }
  ).then((r) => {
    if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
    return r.arrayBuffer();
  }).then((buffer) => {
    kmoniHost.reset();
    messageToWorkerWindow({
      action: "KmoniImgUpdate",
      data: Buffer.from(buffer),
      date: ReqTime,
    });
  }).catch((err) => {
    GeneralError_handler(err)
    if (kmoniHost.fail()) {
      SetKmoniOffset(Req_kmoni);
    }
    UpdateStatus("kmoniImg", "Error");
  });
}

var Msil_Timer;
var Msil_LastRecv = 0;
export function resetMsilLastRecv() {
  Msil_LastRecv = 0;
}

//海しるへのHTTPリクエスト処理
export function Req_SNet() {
  if (Msil_Timer) clearTimeout(Msil_Timer);
  Msil_Timer = setTimeout(Req_SNet, config.Source.msil.Interval);

  if (!config.Source.msil.GetData) return;
  if (!net.online) return UpdateStatus("msilImg", "Error");

  fetch(
    `https://www.msil.go.jp/data/tiles/smoni/targetTimes.json?${Date.now()}`
    , { signal: AbortSignal.timeout(4000) }
  ).then((r) => {
    if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
    return r.text();
  }).then((text) => {
    var json = JSON.parse(text.replace(/\s+/g, ''));

    if (!Array.isArray(json)) throw new Error("msil.go.jpが不正なフォーマットのJSONを返しました。");
    var basetime = 0;
    var NowUTC = Number(NormalizeDate(1, ConvertUTC(new Date(new Date() - Replay))));
    json.forEach(function (elm) {
      if (basetime < elm.basetime && NowUTC >= elm.basetime)
        basetime = Number(elm.basetime);
    });
    if (Msil_LastRecv < basetime) {

      function Req_SNet_core(y, unique_id) {
        fetch(
          `https://www.msil.go.jp/data/tiles/smoni/tileimage/${basetime}/${basetime}/5/28/${y}.png`
          , { signal: AbortSignal.timeout(4000) }
        ).then((r) => {
          if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
          return r.arrayBuffer();
        }).then((buffer) => {
          messageToWorkerWindow({
            action: "SnetImgUpdate",
            y: y,
            unique_id: unique_id,
            data: Buffer.from(buffer),
            date: new Date(),
          });
          UpdateStatus("msilImg", "success");

        }).catch((err) => {
          GeneralError_handler(err)
          UpdateStatus("msilImg", "Error");
        });
      }
      var unique_id = crypto.randomUUID();
      Req_SNet_core(11, unique_id);
      Req_SNet_core(12, unique_id);
      Msil_LastRecv = basetime;
    }

  }).catch((err) => {
    GeneralError_handler(err)
    UpdateStatus("msilImg", "Error");
  });
}

export var Seisjs_sta = {};
export function Req_Seisjs_sta() {
  fetch(
    `https://api.wolfx.jp/seis_list.json?_=${Date.now()}`
    , { signal: AbortSignal.timeout(4000) }
  ).then((r) => {
    if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
    return r.json();
  }).then((json) => {
    Seisjs_sta = json;
    messageToMainWindow({
      action: "Seisjs_sta",
      data: Seisjs_sta,
    });
  }).catch((err) => {
    GeneralError_handler(err);
    UpdateStatus("wolfx", "Error");
  });
}

var SeisjsWS_Client;
var SeisjsWS_timer;
var Seisjs_ReconnectTimer;
var Seisjs_ConnectedDate = new Date();
export function SeisjsWS() {
  if (!config.Source.wolfx.GetDataFromSeisJS) return;
  Connect_SeisjsWS();
}
function TryConnect_SeisjsWS() {
  var timeoutTmp = Math.max(30000 - (new Date() - Seisjs_ConnectedDate), 100);
  if (Seisjs_ReconnectTimer) clearTimeout(Seisjs_ReconnectTimer);
  Seisjs_ReconnectTimer = setTimeout(Connect_SeisjsWS, timeoutTmp);
}
function Connect_SeisjsWS() {
  if (!config.Source.wolfx.GetDataFromSeisJS) return;
  try {
    if (SeisjsWS_timer) {
      clearInterval(SeisjsWS_timer);
      SeisjsWS_timer = null;
    }
    if (SeisjsWS_Client) {
      SeisjsWS_Client.onclose = null;
      SeisjsWS_Client.close();
    }
    const ws = new WebSocket("wss://seisjs.wolfx.jp/all_seis");
    SeisjsWS_Client = ws;
    Seisjs_ConnectedDate = new Date();

    ws.onopen = function () {
      UpdateStatus("wolfx", "success");
    };
    ws.onerror = function () {
      UpdateStatus("wolfx", "Error");
    };
    ws.onclose = function () {
      UpdateStatus("wolfx", "Disconnect");
      TryConnect_SeisjsWS();
      if (SeisjsWS_timer) {
        clearInterval(SeisjsWS_timer);
        SeisjsWS_timer = null;
      }
    };
    ws.onmessage = function (event) {
      if (Replay !== 0) return;
      UpdateStatus("wolfx", "success");
      try {
        var json = ParseJSON(event.data);
        if (!json || json.type == "pong" || json.type == "heartbeat") return;
        MargeSeisJS(json);
      } catch {
        UpdateStatus("wolfx", "Error");
      }
      if (SeisjsWS_timer) {
        clearInterval(SeisjsWS_timer);
        SeisjsWS_timer = null;
      }
      SeisjsWS_timer = setInterval(function () {
        if (ws.readyState === WebSocket.OPEN) ws.send("ping");
      }, 60000);
    };
  } catch {
    UpdateStatus("wolfx", "Error");
    TryConnect_SeisjsWS();
  }
}

export var SeisJSData = {};
function MargeSeisJS(json) {
  var shindoVal = (json.CalcShindo != null && !isNaN(json.CalcShindo)) ? json.CalcShindo : null;
  var rgb = (shindoVal != null) ? KmoniColorTable[Math.min(7, Math.max(-3, Math.floor(shindoVal * 10) / 10))] : null;
  SeisJSData[json.type] = {
    Type: "SeisJS",
    shindo: json.CalcShindo,
    PGA: json.PGA,
    Code: json.type,
    Name: json.region,
    rgb: rgb ? [rgb.r, rgb.g, rgb.b] : [0, 0, 0],
    update_at: json.update_at,
  };

  if (!Seisjs_sta[json.type]) {
    Seisjs_sta[json.type] = {
      "enable": true,
      "name": json.type,
      "location": json.region,
      "latitude": json.latitude,
      "longitude": json.longitude,
    };
    messageToMainWindow({
      action: "Seisjs_sta",
      data: Seisjs_sta,
    });
  }


  Object.keys(SeisJSData).forEach(function (elm) {
    var dif = Number(new Date() - new Date(Number(new Date(SeisJSData[elm].update_at))));
    if (dif > (15000 + 3600000)) delete SeisJSData[elm];//中国標準時のことがあるので1h分余裕とる
  });

  IntervalRun(500, function () {
    messageToMainWindow({
      action: "SeisJSUpdate",
      LocalTime: new Date(),
      data: SeisJSData,
    });
  });
}


export async function SetKmoniOffset(func) {
  let calculatedOffset = null;
  try {
    if (!net.online) throw new Error();

    var index = 0;
    var resTimeTmp;
    while (!calculatedOffset && index < 10) {
      await new Promise((resolve) => {
        var reqTime = new Date();

        fetch(
          `http://www.kmoni.bosai.go.jp/webservice/server/pros/latest.json?_=${Date.now()}`
          , { signal: AbortSignal.timeout(4000) }
        ).then((r) => {
          if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
          return r.json();
        }).then((json) => {
          var resTime = new Date(json.latest_time);
          if (resTimeTmp !== undefined && Number(resTimeTmp) !== Number(resTime)) calculatedOffset = new Date() - resTime - (new Date() - reqTime) / 2;
          resTimeTmp = resTime;
        }).catch((err) => {
          GeneralError_handler(err)
          UpdateStatus("kmoniImg", "Error");
        });

        setTimeout(resolve, 100);
      });

      index++;
    }

    if (!calculatedOffset) throw new Error();
    calculatedOffset += 200;
  } catch (err) {
    calculatedOffset = 2500;
    GeneralError_handler(err)
  }
  KmoniOffset = calculatedOffset;
  state.kmoniOffset = calculatedOffset;
  if (func) setTimeout(func, 200);
}

//情報最終更新時刻を更新
