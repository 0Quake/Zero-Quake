import { DetectEEW } from "./PROC_EEW.js";
import { ParseJSON, newDate2, NormalizeShindo, nullHandler } from "./constants.js";
import { UpdateEQInfo_Tmp } from "./RX_JMAXML.js";
import { Req_NaknQAPI_Rep, Process_Wolfx_Tsunami, Process_Wolfx_SpecialEQ, Req_Wolfx_EQDetail } from "./RX_OtherAPIs.js";
import { ConvertTsunamiInfo } from "./PROC_Tsunami.js";
import { MargeEQInfo } from "./PROC_EQInfo.js";

import { config, Replay, UpdateStatus, GeneralError_handler } from "./state.js";

var P2P_WS;
var P2PReconnectTimeout = 500;
var P2P_Timer;
var P2P_EQInfoTimer;
export function P2P() {
  Connect_P2P();
}
function TryConnect_P2P() {
  P2PReconnectTimeout = Math.min(30000, P2PReconnectTimeout * 2);
  if (P2P_Timer) clearTimeout(P2P_Timer);
  P2P_Timer = setTimeout(Connect_P2P, P2PReconnectTimeout);
}
function Connect_P2P() {
  try {
    if (P2P_WS) {
      P2P_WS.onclose = null;
      P2P_WS.close();
    }
    P2P_WS = new WebSocket("wss://api.p2pquake.net/v2/ws");

    P2P_WS.onopen = function () {
      UpdateStatus("P2P_EEW", "success");
      P2PReconnectTimeout = 500;
    };
    P2P_WS.onerror = function () {
      UpdateStatus("P2P_EEW", "Error");
    };
    P2P_WS.onclose = function () {
      UpdateStatus("P2P_EEW", "Disconnect");
      TryConnect_P2P();
    };
    P2P_WS.onmessage = function (event) {
      try {
        if (Replay == 0 && typeof event.data === "string") {
          var data = JSON.parse(event.data);
          if (data.time) UpdateStatus("P2P_EEW", "success", new Date(data.time));
          else UpdateStatus("P2P_EEW", "success");

          switch (data.code) {
            case 551:
              if (P2P_EQInfoTimer) clearTimeout(P2P_EQInfoTimer);
              P2P_EQInfoTimer = setTimeout(UpdateEQInfo_Tmp, 10000);
              break;
            case 552:
              //津波情報
              if (data.issue) data.issue.time = new Date(data.issue?.time);
              data.cancelled = false;
              data.revocation = false;
              data.source = "P2P";

              (data.areas || []).forEach((elm) => {
                elm.firstHeightCondition = elm.firstHeight?.condition;
                elm.firstHeight = newDate2(elm.firstHeight?.arrivalTime) || null;
                elm.maxHeight = elm.maxHeight?.description;
              });
              ConvertTsunamiInfo(data);
              break;
            case 556:
              //緊急地震速報（警報）
              DetectEEW(4, data);
              break;
          }
        }
      } catch {
        UpdateStatus("P2P_EEW", "Error");
      }
    };
  } catch {
    UpdateStatus("P2P_EEW", "Error");
    TryConnect_P2P();
  }
}

//AXIS WebSocket接続・受信処理
var AXIS_WS;
var AXIS_ConnectedDate = new Date();
export function AXIS() {
  if (!config.Source.axis.GetData) return;
  Connect_AXIS();
}
var Axis_timer;
function TryConnect_AXIS() {
  var timeoutTmp = Math.max(30000 - (new Date() - AXIS_ConnectedDate), 100);
  if (Axis_timer) clearTimeout(Axis_timer);
  Axis_timer = setTimeout(Connect_AXIS, timeoutTmp);
}
function Connect_AXIS() {
  if (!config.Source.axis.GetData) return;
  try {
    if (AXIS_WS) {
      AXIS_WS.onclose = null;
      AXIS_WS.close();
    }
    AXIS_WS = new WebSocket("wss://ws.axis.prioris.jp/socket", {
      headers: {
        Authorization: `Bearer ${config.Source.axis.AccessToken}`,
      },
    });
    AXIS_ConnectedDate = new Date();

    AXIS_WS.onopen = function () {
      UpdateStatus("axis", "success");
    };
    AXIS_WS.onerror = function () {
      UpdateStatus("axis", "Error");
    };
    AXIS_WS.onclose = function () {
      UpdateStatus("axis", "Disconnect");
      TryConnect_AXIS();
    };
    AXIS_WS.onmessage = function (event) {
      if (Replay !== 0) return;
      UpdateStatus("axis", "success");
      try {
        var dataStr = event.data;
        if (dataStr == "hello") return;
        var data = ParseJSON(dataStr);
        if (data && data.channel) {
          switch (data.channel) {
            case "eew":
              DetectEEW(3, data.message);
              break;
            case "jmx-seismology":
              //地震情報
              var EarthquakeElm = {
                Hypocenter: { Area: { Name: null } },
                Magnitude: [{ valueOf_: null }],
              };
              var IntensityElm = { Observation: { MaxInt: null } };
              var OriginTimeTmp;

              EarthquakeElm = data.message?.Body?.Earthquake?.[0];

              OriginTimeTmp = newDate2(EarthquakeElm?.OriginTime);
              if (!OriginTimeTmp) OriginTimeTmp = new Date(data.message?.Head?.TargetDateTime);

              IntensityElm = data.message?.Body?.Intensity;

              MargeEQInfo([{
                status: data.message?.Control?.Status,
                eventId: data.message?.Head?.EventID,
                category: data.message?.Head?.Title,
                reportDateTime: newDate2(data.message?.Head?.ReportDateTime),
                OriginTime: OriginTimeTmp,
                epiCenter: EarthquakeElm?.Hypocenter?.Area?.Name,
                M: (EarthquakeElm?.Magnitude?.[0]?.valueOf_ != null && EarthquakeElm?.Magnitude?.[0]?.valueOf_ !== "")
                  ? Number(EarthquakeElm.Magnitude[0].valueOf_)
                  : undefined,
                maxI: IntensityElm?.Observation?.MaxInt != null ? NormalizeShindo(IntensityElm.Observation.MaxInt) : undefined,
                cancel: data.message?.Head?.InfoType == "取消",
                DetailURL: [],
                headline: data.message?.Head?.Headline?.Text,
                axisData: data,
              }]);
              break;
          }
        }
      } catch {
        UpdateStatus("axis", "Error");
      }
    };
  } catch {
    UpdateStatus("axis", "Error");
    TryConnect_AXIS();
  }
}

//ProjectBS WebSocket接続・受信処理
export var ProjectBS_Connection = null;
var ProjectBS_Ping_Timer;
var ProjectBS_ConnectedDate = new Date();
export function ProjectBS() {
  if (!config.Source.ProjectBS.GetData) return;
  Connect_ProjectBS();
}
var ProjectBS_Timer;
function TryConnect_ProjectBS() {
  var timeout = Math.max(30000 - (new Date() - ProjectBS_ConnectedDate), 100);
  if (ProjectBS_Timer) clearTimeout(ProjectBS_Timer);
  ProjectBS_Timer = setTimeout(Connect_ProjectBS, timeout);
}
function Connect_ProjectBS() {
  if (!config.Source.ProjectBS.GetData) return;
  try {
    if (ProjectBS_Ping_Timer) {
      clearInterval(ProjectBS_Ping_Timer);
      ProjectBS_Ping_Timer = null;
    }
    if (ProjectBS_Connection) {
      ProjectBS_Connection.onclose = null;
      ProjectBS_Connection.close();
    }
    const ws = new WebSocket("wss://telegram-cf.projectbs.cn/jmaeewws/");
    //ws.sendUTF = ws.send.bind(ws);
    ProjectBS_Connection = ws;
    ProjectBS_ConnectedDate = new Date();

    ws.onopen = function () {
      ws.send("queryjson");
      UpdateStatus("ProjectBS", "success");
      if (ProjectBS_Ping_Timer) {
        clearInterval(ProjectBS_Ping_Timer);
        ProjectBS_Ping_Timer = null;
      }
      ProjectBS_Ping_Timer = setInterval(function () {
        if (ws.readyState === WebSocket.OPEN) ws.send("ping");
      }, 1200000);
    };
    ws.onerror = function () {
      UpdateStatus("ProjectBS", "Error");
    };
    ws.onclose = function () {
      UpdateStatus("ProjectBS", "Disconnect");
      TryConnect_ProjectBS();
      clearInterval(ProjectBS_Ping_Timer);
    };
    ws.onmessage = function (event) {
      if (Replay !== 0) return;
      UpdateStatus("ProjectBS", "success");
      try {
        var dataStr = event.data;
        if (dataStr !== "pong") DetectEEW(1, ParseJSON(dataStr));
      } catch {
        UpdateStatus("ProjectBS", "Error");
      }
    };
  } catch {
    UpdateStatus("ProjectBS", "Error");
    TryConnect_ProjectBS();
  }
}

//Wolfx WebSocket接続・受信処理
export var WolfxConnection = null;
export var WolfxSpecialEQConnection = null;
var Wolfx_EQInfoTimer;
export function WolfxWS() {
  if (!config.Source.wolfx.GetData) return;
  Connect_WolfxWS();
  Connect_WolfxSpecialEQWS();
}
function Trigger_WolfxEQInfo() {
  UpdateEQInfo_Tmp();
  if (Wolfx_EQInfoTimer) clearTimeout(Wolfx_EQInfoTimer);
  Wolfx_EQInfoTimer = setTimeout(UpdateEQInfo_Tmp, 10000);
}
function createWolfxSocket(url, state, onOpen, onMessage, updateStatus) {
  if (!config.Source.wolfx.GetData) return;
  var scheduleReconnect = function () {
    var timeoutTmp = Math.max(30000 - (new Date() - state.connectedDate), 100);
    if (state.reconnectTimer) clearTimeout(state.reconnectTimer);
    state.reconnectTimer = setTimeout(function () {
      createWolfxSocket(url, state, onOpen, onMessage, updateStatus);
    }, timeoutTmp);
  };
  try {
    if (state.pingTimer) {
      clearInterval(state.pingTimer);
      state.pingTimer = null;
    }
    if (state.ws) {
      state.ws.onclose = null;
      state.ws.close();
    }
    const ws = new WebSocket(url);
    state.ws = ws;
    state.setConn(ws);
    state.connectedDate = new Date();

    ws.onopen = function () {
      onOpen(ws);
      if (updateStatus) UpdateStatus("wolfx", "success");
      if (state.pingTimer) clearInterval(state.pingTimer);
      state.pingTimer = setInterval(function () {
        if (ws.readyState === WebSocket.OPEN) ws.send("ping");
      }, 60000);
    };
    ws.onerror = function () {
      UpdateStatus("wolfx", "Error");
    };
    ws.onclose = function () {
      if (updateStatus) UpdateStatus("wolfx", "Disconnect");
      scheduleReconnect();
      clearInterval(state.pingTimer);
    };
    ws.onmessage = function (event) {
      if (Replay !== 0) return;
      if (updateStatus) UpdateStatus("wolfx", "success");
      try {
        var json = ParseJSON(event.data);
        if (!json) return;
        if (json.type == "heartbeat") {
          ws.send("ping");
        } else {
          onMessage(json);
        }
      } catch {
        if (updateStatus) UpdateStatus("wolfx", "Error");
      }
    };
  } catch {
    if (updateStatus) UpdateStatus("wolfx", "Error");
    scheduleReconnect();
  }
}

var Wolfx_State = { ws: null, pingTimer: null, reconnectTimer: null, connectedDate: new Date(), setConn: (ws) => { WolfxConnection = ws; } };
function Connect_WolfxWS() {
  createWolfxSocket(
    "wss://ws-api.wolfx.jp/all_eew",
    Wolfx_State,
    function (ws) {
      ws.sendUTF = ws.send.bind(ws);
      ws.send("query_jmaeew");
      ws.send("query_jmatsunami");
    },
    function (json) {
      if (json.type == "jma_eew") {
        DetectEEW(2, json);
      } else if (json.type == "jma_eqlist") {
        Trigger_WolfxEQInfo();
        Req_Wolfx_EQDetail();
      } else if (json.type == "jma_tsunami") {
        Process_Wolfx_Tsunami(json);
        Trigger_WolfxEQInfo();
      }
    },
    true
  );
}

var WolfxSpecialEQ_State = { ws: null, pingTimer: null, reconnectTimer: null, connectedDate: new Date(), setConn: (ws) => { WolfxSpecialEQConnection = ws; } };
function Connect_WolfxSpecialEQWS() {
  createWolfxSocket(
    "wss://ws-api.wolfx.jp/jma_special_eq",
    WolfxSpecialEQ_State,
    function (ws) {
      ws.send("query_jmaspecialeq");
    },
    function (json) {
      if (json.type == "jma_special_eq") {
        Process_Wolfx_SpecialEQ(json);
        Trigger_WolfxEQInfo();
      }
    },
    false
  );
}

//Seisjs WebSocket接続・受信処理



//nakn quake api
export var NaknQAPIConnection = null;
//var NaknQAPI_Timer;
var NaknQAPI_ReconnectTimer;
var NaknQAPI_ConnectedDate = new Date();
var NaknQAPI_Sequence = null;
export function NaknQAPIWS() {
  if (!config.Source.NaknQAPI.GetData) return;
  Connect_NaknQAPIWS();
}
function TryConnect_NaknQAPIWS() {
  var timeoutTmp = Math.max(30000 - (new Date() - NaknQAPI_ConnectedDate), 100);
  if (NaknQAPI_ReconnectTimer) clearTimeout(NaknQAPI_ReconnectTimer);
  NaknQAPI_ReconnectTimer = setTimeout(Connect_NaknQAPIWS, timeoutTmp);
}
function Connect_NaknQAPIWS() {
  if (!config.Source.NaknQAPI.GetData) return;
  try {
    if (NaknQAPIConnection) {
      NaknQAPIConnection.onclose = null;
      NaknQAPIConnection.close();
    }

    var since_str = (NaknQAPI_Sequence !== null) ? `&since=${NaknQAPI_Sequence}` : "";
    const ws = new WebSocket(`wss://quake-api.nakn.jp/v2/ws?topics=earthquake,tsunami,eew${since_str}`);
    NaknQAPIConnection = ws;
    NaknQAPI_ConnectedDate = new Date();

    ws.onopen = function () {
      UpdateStatus("NaknQAPI", "success");
    };
    ws.onerror = function () {
      UpdateStatus("NaknQAPI", "Error");
    };
    ws.onclose = function () {
      UpdateStatus("NaknQAPI", "Disconnect");
      TryConnect_NaknQAPIWS();
    };


    ws.onmessage = function (event) {
      if (Replay !== 0) return;
      UpdateStatus("NaknQAPI", "success");
      try {
        var json = ParseJSON(event.data);
        if (json?.seq != null) NaknQAPI_Sequence = json.seq;
        if (json?.type === "resync") NaknQAPI_Sequence = null;
        if (!json?.data) return;
        var data = json.data;

        if (json.type == "eew") {
          DetectEEW(5, data);

        } else if (json.type == "earthquake" || json.type == "tsunami") {
          //地震・津波は上流でマージされてから届くが、本ソフトのマージロジックと競合するため内容を破棄しHTTPで報ごとに取得する。
          data?.reports?.forEach(function (report) {
            if (report?.reportId) {
              Req_NaknQAPI_Rep(report.reportId);
            }
          });
        }

      } catch {
        UpdateStatus("NaknQAPI", "Error");
      }
    };
  } catch {
    UpdateStatus("NaknQAPI", "Error");
    TryConnect_NaknQAPIWS();
  }
}