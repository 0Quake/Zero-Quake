import electron from "electron";
const { dialog } = electron;
import * as turf from "@turf/turf";
import { throttle, NormalizeShindo, newDate2, FERegion, nullHandler } from "./constants.js";
import { MainWindow, SettingWindow, Create_SettingWindow, messageToMainWindow } from "./windows.js";
import { MargeEQInfo, AlertEQInfo, eqInfo } from "./PROC_EQInfo.js";
import { ConvertTsunamiInfo, TsunamiValidate_bypass } from "./PROC_Tsunami.js";
import { Process_NankaiTrough, Process_Hokkaidosanriku } from "./RX_JMAXML.js";

import {
  package_ver,
  packageJson,
  JMA_CurrentInfoNumber,
  USGS_CurrentInfoNumber,
  Replay,
  UpdateStatus,
  GeneralError_handler,
} from "./state.js";

export var update_data = null;
export var downloadURL;

//アップデートの確認
export var checkUpdate = throttle(async function (userAction) {

  try {
    var UpdateError = function () {
      var current_verTmp = package_ver;

      update_data = {
        check_error: true,
        check_date: new Date(),
        latest_version: null,
        current_version: current_verTmp,
        update_available: null,
        dl_page: null,
      };
      if (SettingWindow) {
        SettingWindow.webContents.send("message2", {
          action: "Update_Data",
          data: update_data,
        });
      }
    };

    fetch(`https://api.github.com/repos/0quake/Zero-Quake/releases?_=${Date.now()}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
        return r.json();
      }).then((json) => {
        if (!Array.isArray(json) || !json[0]) throw new Error("GitHub Releases APIが空または不正なデータを返しました。");
        var latest_ver = String(json[0].tag_name).replace("v", "");
        var current_ver = packageJson.version;

        var dl_page = json[0].html_url;
        var update_detail = json[0].body;
        downloadURL = json[0].assets[0];
        if (downloadURL && downloadURL.browser_download_url)
          downloadURL = downloadURL.browser_download_url;
        else {
          update_data = { check_error: true, check_date: new Date() };
          if (SettingWindow) {
            SettingWindow.webContents.send("message2", {
              action: "Update_Data",
              data: update_data,
            });
          }
        }


        const collator = new Intl.Collator(undefined, { numeric: true });
        var update_available = collator.compare(current_ver, latest_ver) < 0;

        if (update_available && !userAction) {
          var options4 = {
            type: "question",
            title: "アプリケーションの更新",
            message: "Zero Quake で更新が利用可能です。",
            detail: `v.${current_ver} > v.${latest_ver}\n操作を選択してください。`,
            buttons: ["後で確認", "詳細を確認"],
            noLink: true,
          };

          dialog.showMessageBox(MainWindow, options4).then(function (result) {
            if (result.response == 1) {
              Create_SettingWindow(true);
            }
          });
        }

        update_data = {
          check_error: false,
          check_date: new Date(),
          latest_version: latest_ver,
          current_version: current_ver,
          update_available: update_available,
          dl_page: dl_page,
          update_detail: update_detail,
        };
        if (SettingWindow) {
          SettingWindow.webContents.send("message2", {
            action: "Update_Data",
            data: update_data,
          });
        }

      }).catch((err) => {
        GeneralError_handler(err)
        UpdateError(err);
      });

  } catch (err) {
    throw new Error("アップデートの確認で深刻なエラーが発生しました。", { cause: err });
  }
}, 2000);

//定期実行

var usgsLastGenerated = 0;
export var Req_USGS = throttle(function () {
  fetch(`https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&limit=${USGS_CurrentInfoNumber}`)
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
      return r.json();
    }).then((json) => {
      var LastGenTmp = Number(json?.metadata?.generated);
      if (!LastGenTmp) throw new Error("usgs.govが不正なデータを返しました。");
      if (usgsLastGenerated > LastGenTmp) throw new Error("usgs.govが古いデータを返しました。");

      usgsLastGenerated = LastGenTmp;

      var dataTmp2 = [];
      (json.features || []).forEach(function (elm) {
        var FECode = null;
        if (elm.geometry?.coordinates) {
          FECode = FERegion.features.find(function (elm2) {
            return turf.booleanPointInPolygon(elm.geometry.coordinates, elm2);
          });
        }

        var maxi;
        if (elm.properties?.mmi != null) maxi = elm.properties.mmi;

        var magTmp = elm?.properties?.mag;
        dataTmp2.push({
          eventId: elm.id,
          category: null,
          OriginTime: newDate2(elm?.properties?.time),
          epiCenter: FECode?.properties?.nameJA || "",
          M: magTmp ? (Math.round(magTmp * 10) / 10) : null,
          maxI: maxi,
          DetailURL: elm.properties?.url ? [elm.properties.url] : [],
        });
      });
      dataTmp2 = dataTmp2.sort((a, b) => a.OriginTime > b.OriginTime ? -1 : 1);
      AlertEQInfo(dataTmp2, "usgs");
      if (dataTmp2.length < USGS_CurrentInfoNumber) {
        messageToMainWindow({ action: "Deny_additionalEQInfo_USGS" });
      }
    }).catch((err) => {
      GeneralError_handler(err);
      messageToMainWindow({ action: "Deny_additionalEQInfo_USGS" });
    });
}, 2000);

//narikakun地震情報API リスト取得→Req_Narikakun
export function Req_NarikakunList(count) {
  fetch(`https://earthquake-api-v2.nakn.jp/api/v2/list?limit=${JMA_CurrentInfoNumber}`)
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
      return r.json();
    }).then((json) => {
      if (!json || json.status != "ok" || !json.items) throw new Error("ntools APIが不正なデータかstatus≠okを返した。");

      var data_array = [];
      for (let item of json.items) {
        //if (!originTimeTmp) originTimeTmp = new Date(json.Head.TargetDateTime); 保留

        for (let elm of (item.lists || [])) {
          var originTime = elm.data?.originTimeNew ? newDate2(elm.data.originTimeNew) : undefined;
          var reportDateTime = newDate2(elm.datetime);
          var epiCenter = elm.data?.hypoName;
          var Magnitude = (elm.data?.magnitude != null && elm.data?.magnitude !== "") ? Number(elm.data.magnitude) : undefined;
          var MaxI = elm.data?.int ? NormalizeShindo(elm.data.int) : undefined;
          var cancel = (elm.type == "取消");
          var url_list = elm.url ? [elm.url] : [];

          data_array.push({
            status: elm.status,
            eventId: item.eventId,
            category: elm.title,
            OriginTime: originTime,
            epiCenter: epiCenter,
            M: Magnitude,
            maxI: MaxI,
            cancel: cancel,
            reportDateTime: reportDateTime,
            DetailURL: url_list,
            headline: "",//保留
            axisData: null,
          });
          UpdateStatus("ntool", "success");
        }
      }

      var prevCount = eqInfo.jma.length;
      MargeEQInfo(data_array, count);

      // 新規データが追加されなかった場合、最新のスライスを送信
      if (eqInfo.jma.length === prevCount) {
        messageToMainWindow({
          action: "EQInfo",
          source: "jma",
          data: eqInfo.jma.slice(0, JMA_CurrentInfoNumber),
        });
        if (eqInfo.jma.length < JMA_CurrentInfoNumber) {
          messageToMainWindow({ action: "Deny_additionalEQInfo_JMA" });
        }
      }

      UpdateStatus("ntool", "success");
    }).catch((err) => {
      GeneralError_handler(err);
      UpdateStatus("ntool", "Error");
      messageToMainWindow({ action: "Deny_additionalEQInfo_JMA" });
    });
}

var NaknQAPI_Fetched = [];
export function Req_NaknQAPI_Rep(reportId) {
  var url = `https://quake-api.nakn.jp/v2/reports/${reportId}`;
  if (NaknQAPI_Fetched.includes(url)) return;

  return fetch(
    url,
    { signal: AbortSignal.timeout(5000) }
  ).then((r) => {
    if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
    return r.text();
  }).then((text) => {
    var json = JSON.parse(text);
    if (!json) throw new Error("nakn quake apiでjsonパースエラー");

    if (json?.kind == "earthquake") {
      var eqBody = json.body?.earthquake;
      var intBody = json.body?.intensity;
      MargeEQInfo([{
        status: "通常",
        eventId: nullHandler(json.eventId),
        category: nullHandler(json.title),
        reportDateTime: nullHandler(json.reportedAt, (v) => new Date(v)),
        OriginTime: eqBody ? nullHandler(eqBody.originTime, (v) => new Date(v)) : undefined,
        epiCenter: eqBody ? nullHandler(eqBody.hypocenter?.name) : undefined,
        M: eqBody ? nullHandler(eqBody.magnitude?.value, Number) : undefined,
        maxI: intBody ? NormalizeShindo(intBody.maxIntensity) : undefined,
        cancel: json.infoType === "canceled",
        DetailURL: [url],
        headline: nullHandler(json.headline),
        axisData: null,
      }]);
    } else if (json?.kind == "tsunami") {
      var rdt = nullHandler(json.reportedAt ?? json.targetAt, (v) => new Date(v));
      var validDateTimeTmp = nullHandler(rdt, (d) => {
        var dt = new Date(d);
        dt.setHours(dt.getHours() + 12);
        return dt;
      });
      var isCanceled = json.infoType === "canceled";
      var eventIdsTmp = Array.isArray(json.eventIds)
        ? json.eventIds.map(Number).filter((n) => !Number.isNaN(n) && n > 0)
        : (json.eventId != null && !Number.isNaN(Number(json.eventId)) && Number(json.eventId) > 0 ? [Number(json.eventId)] : []);

      var tsunamiDataTmp = {
        title: nullHandler(json.title),
        status: "通常",
        issue: {
          time: rdt,
          EventID: eventIdsTmp,
          EarthQuake: [],
        },
        areas: [],
        Torikeshi: isCanceled,
        cancelled: isCanceled,
        revocation: false,
        headline: nullHandler(json.headline),
        comment: null,
        source: "NaknQAPI",
        ValidDateTime: isCanceled ? null : validDateTimeTmp,
      };

      //付加文取得の不具合による処理停止を回避
      try {
        var WarningComment = json.body?.comments?.warning?.text || "";
        var FreeFormComment = json.body?.comments?.free || "";

        tsunamiDataTmp.comment = [WarningComment, FreeFormComment].filter(Boolean).join("\n\n");
      } catch { }


      var EQData = [];
      json.body?.earthquakes?.forEach(function (eq, index) {
        var eventId = eventIdsTmp[index];
        if (!eventId) return;
        EQData.push({
          status: "通常",
          eventId: eventId,
          category: "Tsunami",
          OriginTime: nullHandler(eq.originTime, (v) => new Date(v)),
          epiCenter: nullHandler(eq.hypocenter?.name),
          M: nullHandler(eq.magnitude?.value, Number),
          maxI: undefined,
          cancel: isCanceled,
          reportDateTime: rdt,
          DetailURL: [url],
          headline: "",
          axisData: null,
        });
      });
      if (isCanceled && EQData.length === 0 && eventIdsTmp.length > 0) {
        eventIdsTmp.forEach(function (eid) {
          EQData.push({
            status: "通常",
            eventId: eid,
            category: "Tsunami",
            OriginTime: null,
            epiCenter: null,
            M: null,
            maxI: undefined,
            cancel: true,
            reportDateTime: rdt,
            DetailURL: [url],
            headline: "",
            axisData: null,
          });
        });
      }
      if (EQData.length > 0) MargeEQInfo(EQData);
      tsunamiDataTmp.issue.EarthQuake = EQData;

      if (!isCanceled && validDateTimeTmp && Number(validDateTimeTmp) < (Date.now() - Replay) && !TsunamiValidate_bypass) {
        UpdateStatus("NaknQAPI", "success");
        NaknQAPI_Fetched.push(url);
        return;
      }

      var forecastItems = (Array.isArray(json.body?.forecasts) && json.body.forecasts.length > 0)
        ? json.body.forecasts
        : (Array.isArray(json.body?.estimations) ? json.body.estimations : []);

      for (const item of forecastItems) {
        var gradeTmp = null;
        var cancelledTmp = false;

        switch (item.category) {
          case "majorWarning":
            gradeTmp = "MajorWarning";
            break;
          case "warning":
            gradeTmp = "Warning";
            break;
          case "advisory":
            gradeTmp = "Watch";
            break;
          case "forecast":
            gradeTmp = "Yoho";
            break;
          case "none":
            cancelledTmp = true;
            break;
        }

        var firstHeightTmp = nullHandler(item.firstArrival?.time, (v) => new Date(v));
        var firstHeightConditionTmp = nullHandler(item.firstArrival?.conditionLabel);
        var maxHeightTmp = nullHandler(item.maxHeight?.label, (v) => String(v).normalize("NFKC"));
        var codeTmp = nullHandler(item.area?.code, Number);
        var name = nullHandler(item.area?.name);

        tsunamiDataTmp.areas.push({
          code: codeTmp,
          grade: gradeTmp,
          name: name,
          cancelled: cancelledTmp,
          firstHeight: firstHeightTmp,
          firstHeightCondition: firstHeightConditionTmp,
          stations: [],
          maxHeight: maxHeightTmp,
        });
      }

      if (Array.isArray(json.body?.observations)) {
        const initialMap = { push: "押し", pull: "引き" };
        for (const obs of json.body.observations) {
          var ArrivalTimeTmp = nullHandler(obs.firstArrival?.time, (v) => new Date(v));
          var firstHeightConditionTmp = nullHandler(obs.firstArrival?.conditionLabel);
          var firstHeightInitialTmp = initialMap[obs.firstArrival?.initial] ?? nullHandler(obs.firstArrival?.initial);
          var maxHeightTime = nullHandler(obs.maxHeight?.time, (v) => new Date(v));
          var maxHeightCondition = obs.maxHeight?.condition ? nullHandler(obs.maxHeight?.label) : null;
          var oMaxHeightTmp = (obs.maxHeight?.heightM != null || !obs.maxHeight?.condition)
            ? nullHandler(obs.maxHeight?.label, (v) => String(v).normalize("NFKC"))
            : null;
          var maxHeightRising = Boolean(obs.maxHeight?.rising);
          var nameTmp = nullHandler(obs.station?.name);
          var codeTmp = nullHandler(obs.station?.code);

          var stationData = {
            name: nameTmp,
            code: codeTmp,
            ArrivedTime: ArrivalTimeTmp,
            firstHeightCondition: firstHeightConditionTmp,
            firstHeightInitial: firstHeightInitialTmp,
            omaxHeight: oMaxHeightTmp,
            maxHeightRising: maxHeightRising,
            maxHeightTime: maxHeightTime,
            maxHeightCondition: maxHeightCondition,
          };
          if (obs.firstArrival) {
            stationData.firstHeight_obs = {
              arrivedTime: ArrivalTimeTmp,
              condition: firstHeightConditionTmp,
              initial: firstHeightInitialTmp,
            };
          }
          if (obs.maxHeight) {
            stationData.maxHeight_obs = {
              height: oMaxHeightTmp,
              time: maxHeightTime,
              condition: maxHeightCondition,
              rising: maxHeightRising,
            };
          }

          var areaName = (json.type == "VTSE52" || !obs.area?.name) ? "（海上）" : obs.area.name;
          var tsunamiItem = tsunamiDataTmp.areas.find(function (elm2) {
            return elm2.name == areaName;
          });
          if (tsunamiItem) {
            if (!Array.isArray(tsunamiItem.stations)) tsunamiItem.stations = [];
            var stationElm = tsunamiItem.stations.findIndex(function (elm3) {
              return elm3.name == stationData.name;
            });
            if (stationElm > -1) tsunamiItem.stations[stationElm] = Object.assign(tsunamiItem.stations[stationElm], stationData);
            else tsunamiItem.stations.push(stationData);
          } else {
            tsunamiDataTmp.areas.push({
              name: areaName,
              stations: [stationData],
            });
          }
        }
      }

      ConvertTsunamiInfo(tsunamiDataTmp);
    }
    UpdateStatus("NaknQAPI", "success");



    NaknQAPI_Fetched.push(url);
  }).catch((err) => {
    GeneralError_handler(err)
    UpdateStatus("NaknQAPI", "Error");
  });
}

function mapWolfxTsunamiTitle(product, fallback) {
  if (product === "VTSE40" || product === "VTSE41") return "津波警報・注意報・予報a";
  if (product === "VTSE50" || product === "VTSE51") return "津波情報a";
  if (product === "VTSE52") return "沖合の津波観測に関する情報";
  return nullHandler(fallback) || "津波情報";
}

function formatWolfxWaveText(wave, includeCondition = false) {
  if (!wave) return null;
  if (wave.text) return String(wave.text).normalize("NFKC");
  if (wave.height != null) return `${wave.height}m`;
  if (includeCondition && wave.condition) return String(wave.condition);
  return null;
}

function parseWolfxEventIds(eventIds) {
  return Array.isArray(eventIds)
    ? eventIds.map(Number).filter((n) => !Number.isNaN(n) && n > 0)
    : [];
}

function parseWolfxForecastArea(area) {
  var gradeTmp = null;
  var cancelledTmp = area.level === "cleared" || area.level === "none";
  var kindNum = Number(area.kind || 0);
  if (kindNum === 52 || kindNum === 53 || area.level === "major_warning") {
    gradeTmp = "MajorWarning";
  } else if (kindNum === 51 || area.level === "warning") {
    gradeTmp = "Warning";
  } else if (kindNum === 62 || area.level === "advisory") {
    gradeTmp = "Watch";
  } else if (kindNum === 71 || kindNum === 72 || kindNum === 73 || area.level === "forecast") {
    gradeTmp = "Yoho";
  } else if (kindNum === 50 || kindNum === 60) {
    cancelledTmp = true;
  }

  var stationsTmp = [];
  if (Array.isArray(area.stations)) {
    area.stations.forEach(function (st) {
      if (!st) return;
      var fwTime = st.firstWave?.time ? newDate2(st.firstWave.time) : null;
      var fwCond = st.firstWave?.condition || null;
      var stData = {
        name: st.name || null,
        code: st.code != null ? String(st.code) : null,
        HighTideDateTime: st.highTide ? newDate2(st.highTide) : null,
        ArrivalTime: fwTime,
        Condition: fwCond,
      };
      if (st.firstWave) {
        stData.firstHeight_est = { arrivalTime: fwTime, condition: fwCond };
      }
      stationsTmp.push(stData);
    });
  }

  return {
    code: area.code != null ? Number(area.code) : null,
    grade: gradeTmp,
    name: area.name || null,
    cancelled: cancelledTmp,
    firstHeight: area.firstWave?.time ? newDate2(area.firstWave.time) : null,
    firstHeightCondition: area.firstWave?.condition || null,
    maxHeight: formatWolfxWaveText(area.maxWave),
    stations: stationsTmp,
  };
}

//Wolfx 津波情報処理
export function Process_Wolfx_Tsunami(json) {
  try {
    if (!json || !json.report) return;
    var rpt = json.report;
    var isCanceled = rpt.status === "cancelled";
    if (
      (json.status === "uninitialized" ||
        json.status === "expired" ||
        ((json.status === "unknown" || json.trusted === false) && !isCanceled)) &&
      !TsunamiValidate_bypass
    ) {
      return;
    }

    // ルートのvalidUntilはWolfx側の配信信頼期限のため、有効期限内かも検証する
    if (!isCanceled && !TsunamiValidate_bypass && json.validUntil !== undefined) {
      var wolfxValid = newDate2(json.validUntil);
      if (!wolfxValid || Number(wolfxValid) < (Date.now() - Replay)) {
        return;
      }
    }

    // JMAXML(Control/DateTime)・P2Pとの一致のため、秒値まで有効なissuedAtを優先
    var rdt = newDate2(rpt.issuedAt || rpt.time);
    if (!rdt) return;

    // 気象庁ValidDateTime相当はrpt.validUntilを使用
    var validDateTimeTmp = newDate2(rpt.validUntil);
    if (!validDateTimeTmp && !isCanceled) {
      validDateTimeTmp = new Date(rdt);
      validDateTimeTmp.setHours(validDateTimeTmp.getHours() + 12);
    }
    if (!isCanceled && validDateTimeTmp && Number(validDateTimeTmp) < (Date.now() - Replay) && !TsunamiValidate_bypass) {
      return;
    }

    var tsunamiDataTmp = {
      title: mapWolfxTsunamiTitle(rpt.product, rpt.title),
      status: "通常",
      issue: {
        time: rdt,
        EventID: parseWolfxEventIds(rpt.eventIds),
        EarthQuake: null,
      },
      areas: [],
      Torikeshi: isCanceled,
      cancelled: isCanceled,
      revocation: false,
      headline: nullHandler(json.headline) || "",
      comment: [
        json.text || json.lastKnown?.text,
        json.comments?.forecast,
        json.comments?.warning,
        json.comments?.note,
        json.comments?.text,
      ]
        .filter(Boolean)
        .join("\n\n"),
      source: "wolfx",
      ValidDateTime: isCanceled ? null : validDateTimeTmp,
    };

    if (Array.isArray(json.areas)) {
      json.areas.forEach(function (area) {
        if (!area) return;
        tsunamiDataTmp.areas.push(parseWolfxForecastArea(area));
      });
    }

    ConvertTsunamiInfo(tsunamiDataTmp);

    if (Array.isArray(json.observations)) {
      json.observations.forEach(function (obsRpt) {
        if (!obsRpt) return;
        var obsRdt = newDate2(obsRpt.issuedAt || obsRpt.time);
        if (!obsRdt) return;
        var obsCanceled = obsRpt.status === "cancelled";
        var obsValid = new Date(obsRdt);
        obsValid.setHours(obsValid.getHours() + 12);
        if (!obsCanceled && Number(obsValid) < (Date.now() - Replay) && !TsunamiValidate_bypass) return;

        var obsAreas = [];
        var findObsArea = function (code, name) {
          return obsAreas.find(function (a) {
            return (code != null && a.code === code) || (name != null && a.name === name);
          });
        };

        // VTSE51のForecast部（津波予報区予測・満潮時刻・観測点到達予想時刻）
        if (Array.isArray(obsRpt.areas)) {
          obsRpt.areas.forEach(function (area) {
            if (!area) return;
            obsAreas.push(parseWolfxForecastArea(area));
          });
        }

        // VTSE52のEstimation部（沖合観測に基づく沿岸推定値）
        if (Array.isArray(obsRpt.estimated)) {
          obsRpt.estimated.forEach(function (estArea) {
            if (!estArea) return;
            var estCode = estArea.code ? Number(estArea.code) : null;
            var estName = estArea.name || null;
            var estObj = {
              code: estCode,
              name: estName,
              firstHeight: estArea.firstWave?.time ? newDate2(estArea.firstWave.time) : null,
              firstHeightCondition: estArea.firstWave?.condition || null,
              maxHeight: formatWolfxWaveText(estArea.maxWave, true),
              stations: [],
            };
            var existingArea = findObsArea(estCode, estName);
            if (existingArea) {
              if (estObj.firstHeight !== null) existingArea.firstHeight = estObj.firstHeight;
              if (estObj.firstHeightCondition !== null) existingArea.firstHeightCondition = estObj.firstHeightCondition;
              if (estObj.maxHeight !== null) existingArea.maxHeight = estObj.maxHeight;
            } else {
              obsAreas.push(estObj);
            }
          });
        }

        // VTSE51/VTSE52のObservation部（観測点の観測値）
        if (Array.isArray(obsRpt.observed)) {
          obsRpt.observed.forEach(function (obsArea) {
            if (!obsArea || !Array.isArray(obsArea.stations)) return;
            var areaName = (obsRpt.product === "VTSE52" || !obsArea.name) ? "（海上）" : obsArea.name;
            var areaCode = obsArea.code ? Number(obsArea.code) : null;
            var areaObj = findObsArea(areaCode, areaName);
            if (!areaObj) {
              areaObj = {
                code: areaCode,
                name: areaName,
                stations: [],
              };
              obsAreas.push(areaObj);
            }
            if (!Array.isArray(areaObj.stations)) areaObj.stations = [];

            obsArea.stations.forEach(function (st) {
              if (!st) return;
              var arrivedTime = st.firstWave?.time ? newDate2(st.firstWave.time) : null;
              var firstCond = st.firstWave?.condition || null;
              var firstInitial = st.firstWave?.initial || null;
              var maxHeightText = formatWolfxWaveText(st.maxWave);
              var maxTime = st.maxWave?.time ? newDate2(st.maxWave.time) : null;
              var maxCond = st.maxWave?.condition || null;
              var maxRising = st.maxWave?.heightCondition === "上昇中";

              var stData = {
                name: st.name || null,
                code: st.code != null ? String(st.code) : null,
                ArrivedTime: arrivedTime,
                firstHeightCondition: firstCond,
                firstHeightInitial: firstInitial,
                omaxHeight: maxHeightText,
                maxHeightRising: maxRising,
                maxHeightTime: maxTime,
                maxHeightCondition: maxCond,
              };
              if (st.firstWave) {
                stData.firstHeight_obs = {
                  arrivedTime: arrivedTime,
                  initial: firstInitial,
                  condition: firstCond,
                };
              }
              if (st.maxWave) {
                stData.maxHeight_obs = {
                  height: maxHeightText,
                  time: maxTime,
                  condition: maxCond,
                  rising: maxRising,
                };
              }

              var stIdx = areaObj.stations.findIndex(function (s) {
                return s && ((stData.code != null && s.code === stData.code) || (stData.name != null && s.name === stData.name));
              });
              if (stIdx > -1) {
                Object.assign(areaObj.stations[stIdx], stData);
              } else {
                areaObj.stations.push(stData);
              }
            });
          });
        }

        ConvertTsunamiInfo({
          title: mapWolfxTsunamiTitle(obsRpt.product, obsRpt.title),
          status: "通常",
          issue: {
            time: obsRdt,
            EventID: parseWolfxEventIds(obsRpt.eventIds),
            EarthQuake: null,
          },
          areas: obsAreas,
          Torikeshi: obsCanceled,
          cancelled: obsCanceled,
          revocation: false,
          comment: [
            obsRpt.text,
            obsRpt.comments?.forecast,
            obsRpt.comments?.warning,
            obsRpt.comments?.note,
            obsRpt.comments?.text,
          ]
            .filter(Boolean)
            .join("\n\n"),
          source: "wolfx",
          ValidDateTime: obsCanceled ? null : obsValid,
        });
      });
    }
  } catch { }
}

//Wolfx 特別地震情報（南海トラフ・北海道/三陸沖）処理
export function Process_Wolfx_SpecialEQ(json) {
  try {
    if (!json || !Array.isArray(json.reports)) return;
    var appendices = Array.isArray(json.appendices) ? json.appendices : [];

    json.reports.forEach(function (r) {
      if (!r || !r.title) return;
      var rdt = newDate2(r.time || r.issuedAt);
      if (!rdt) return;
      var cdt = newDate2(r.issuedAt || r.time);
      var isCancel = r.status === "cancelled";
      var appendixText = (r.appendix != null && appendices[r.appendix]) ? appendices[r.appendix] : "";

      if (r.title === "北海道・三陸沖後発地震注意情報" || r.product === "VYSE60") {
        Process_Hokkaidosanriku({
          title: r.title,
          kind: isCancel ? "取消" : "発表",
          reportDate: rdt,
          ControlDateTime: cdt,
          HeadLine: r.headline || "",
          Text: r.text || "",
          Appendix: appendixText,
          Text2: "",
        });
      } else if (r.title.startsWith("南海トラフ") || r.product === "VYSE50" || r.product === "VYSE51" || r.product === "VYSE52") {
        Process_NankaiTrough({
          title: r.title,
          ControlDateTime: cdt,
          eventId: Array.isArray(r.eventIds) ? r.eventIds[0] : null,
          status: "通常",
          kind: isCancel ? "取消" : (r.label || (r.title.startsWith("南海トラフ地震臨時情報") ? "臨時" : r.kind) || null),
          reportKind: isCancel ? "取消" : "発表",
          reportDate: rdt,
          Serial: r.serial != null ? Number(r.serial) : null,
          HeadLine: r.headline || "",
          Text: r.text || "",
          Appendix: appendixText,
          NextAdvisory: r.nextAdvisory || "",
          Text2: "",
          is_cancel: isCancel,
        });
      }
    });
  } catch { }
}

function buildWolfxAxisData(ev, r, statusStr, categoryStr, isCancel, hypo) {
  var coordStr = null;
  if (hypo && hypo.latitude != null && hypo.longitude != null) {
    var latVal = Number(hypo.latitude);
    var lngVal = Number(hypo.longitude);
    if (!Number.isNaN(latVal) && !Number.isNaN(lngVal)) {
      var latSign = latVal >= 0 ? "+" : "";
      var lngSign = lngVal >= 0 ? "+" : "";
      var depthPart = hypo.depth != null && !Number.isNaN(Number(hypo.depth))
        ? `-${Math.abs(Number(hypo.depth)) * 1000}`
        : "";
      coordStr = `${latSign}${latVal}${lngSign}${lngVal}${depthPart}/`;
    }
  }

  var prefList = [];
  if (r.observation && Array.isArray(r.observation.prefs)) {
    var areasArr = Array.isArray(r.observation.areas) ? r.observation.areas : [];
    var citiesArr = Array.isArray(r.observation.cities) ? r.observation.cities : [];

    prefList = r.observation.prefs.map(function (pref, prefIdx) {
      var matchedAreas = areasArr
        .map(function (area, areaIdx) { return { area: area, areaIdx: areaIdx }; })
        .filter(function (entry) { return entry.area && entry.area.pref === prefIdx; })
        .map(function (entry) {
          var matchedCities = citiesArr
            .filter(function (city) { return city && city.area === entry.areaIdx; })
            .map(function (city) {
              var stList = Array.isArray(city.stations) ? city.stations.map(function (st) {
                return { Code: st.code, Name: st.name, Int: st.int };
              }) : [];
              return { Name: city.name, MaxInt: city.int, IntensityStation: stList };
            });
          return { Name: entry.area.name, MaxInt: entry.area.int, City: matchedCities };
        });
      return { Name: pref.name, MaxInt: pref.int, Area: matchedAreas };
    });
  }

  return {
    message: {
      uuid_: r.id || `wolfx_${ev.eventId}_${r.product || ""}_${r.time || ""}`,
      Control: {
        Status: statusStr,
        DateTime: r.issuedAt || r.time,
      },
      Head: {
        Title: categoryStr,
        ReportDateTime: r.time || r.issuedAt,
        InfoType: isCancel ? "取消" : "発表",
      },
      Body: {
        Earthquake: (hypo || r.originTime || r.magnitude != null) ? [{
          OriginTime: r.originTime || null,
          Magnitude: r.magnitude != null ? String(r.magnitude) : null,
          Hypocenter: {
            Area: {
              Name: hypo?.name || null,
              Coordinate: coordStr ? [{ valueOf_: coordStr }] : [],
            },
          },
        }] : [],
        Intensity: r.observation ? {
          Observation: {
            MaxInt: r.observation.maxIntensity || null,
            Pref: prefList,
          },
        } : null,
        Comments: r.comments ? {
          ForecastComment: r.comments.forecast ? { Text: r.comments.forecast } : null,
          VarComment: r.comments.var ? { Text: r.comments.var } : null,
          FreeFormComment: r.comments.text || "",
        } : null,
      },
    },
  };
}

//Wolfx 地震詳細情報（jma_earthquake_detail.json）取得・反映
export const Req_Wolfx_EQDetail = throttle(function () {
  fetch(`https://api.wolfx.jp/jma_earthquake_detail.json?_=${Date.now()}`, {
    signal: AbortSignal.timeout(5000),
  })
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
      return r.json();
    })
    .then((json) => {
      if (!json || !Array.isArray(json.events)) return;
      var eqData = [];

      json.events.slice(0, JMA_CurrentInfoNumber).forEach(function (ev) {
        if (!ev || !ev.eventId || !Array.isArray(ev.reports)) return;
        var evCancelled = ev.status === "cancelled";

        ev.reports.forEach(function (r) {
          if (!r) return;
          var rdt = newDate2(r.time || r.issuedAt);
          if (!rdt) return;
          var cdt = newDate2(r.issuedAt || r.time);
          var isCancel = evCancelled || r.status === "cancelled";
          var statusStr = r.status === "test" ? "試験" : (r.status === "training" ? "訓練" : "通常");
          var categoryStr = r.title === "震源・震度情報" ? "震源・震度に関する情報" : (r.title || "");
          var hypo = (r.hypocenter != null && Array.isArray(ev.hypocenters))
            ? ev.hypocenters[r.hypocenter]
            : ev.hypocenters?.[0];

          eqData.push({
            status: statusStr,
            eventId: ev.eventId,
            category: categoryStr,
            ControlDateTime: cdt,
            OriginTime: r.originTime ? newDate2(r.originTime) : undefined,
            epiCenter: hypo?.name,
            M: r.magnitude != null ? Number(r.magnitude) : undefined,
            maxI: r.observation?.maxIntensity ? NormalizeShindo(r.observation.maxIntensity) : undefined,
            maxLgInt: r.observation?.maxLgIntensity != null ? String(r.observation.maxLgIntensity) : undefined,
            cancel: Boolean(isCancel),
            reportDateTime: rdt,
            DetailURL: [],
            headline: r.comments?.forecast || r.comments?.text || "",
            axisData: buildWolfxAxisData(ev, r, statusStr, categoryStr, isCancel, hypo),
          });
        });
      });

      if (eqData.length > 0) MargeEQInfo(eqData);
    })
    .catch(() => { });
}, 2000);