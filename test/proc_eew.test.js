import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  GenerateEEWText,
  EEW_Clear,
  EEW_Storage,
  EEW_Active,
} from "../src/main/PROC_EEW.js";
import { setConfig, setReplay } from "../src/main/state.js";

describe("PROC_EEW.js - Unit Tests", () => {
  beforeEach(() => {
    setConfig({
      home: {
        name: "東京",
        Section: "東京都２３区",
      },
      Info: {
        EEW: {
          showtraining: false,
          IntType: "max",
        },
      },
      notice: {
        voice: {
          EEW: "緊急地震速報。{region_name}で地震。最大震度{maxInt}。",
          EEWUpdate: "緊急地震速報更新。{region_name}で地震。最大震度{maxInt}。",
          EEWCancel: "先ほどの緊急地震速報は取り消されました。",
        },
      },
    });
    setReplay(0);
  });

  describe("GenerateEEWText", () => {
    it("should generate cancel announcement text when is_cancel is true", () => {
      const text = GenerateEEWText({ is_cancel: true }, false);
      assert.equal(text, "先ほどの緊急地震速報は取り消されました。");
    });

    it("should generate initial EEW text with placeholders replaced", () => {
      const eewData = {
        is_cancel: false,
        region_name: "茨城県南部",
        maxInt: "5-",
      };
      const text = GenerateEEWText(eewData, false);
      assert.equal(text, "緊急地震速報。茨城県南部で地震。最大震度5弱。");
    });

    it("should generate update EEW text when update is true", () => {
      const eewData = {
        is_cancel: false,
        region_name: "茨城県南部",
        maxInt: "5+",
      };
      const text = GenerateEEWText(eewData, true);
      assert.equal(text, "緊急地震速報更新。茨城県南部で地震。最大震度5強。");
    });
  });

  describe("EEW_Clear", () => {
    it("should remove target event from EEW_Active while preserving EEW_Storage", () => {
      EEW_Active.push({ EventID: "20260923001" });
      EEW_Storage.push({ EventID: "20260923001" });

      EEW_Clear("20260923001");

      assert.equal(EEW_Active.some((e) => e.EventID === "20260923001"), false);
      assert.equal(EEW_Storage.some((e) => e.EventID === "20260923001"), true);
    });
  });

  describe("EEW_Marge - Cancellation", () => {
    it("should remove cancelled event from EEW_Active and propagate is_cancel to all previous reports", async () => {
      const { EEW_Marge, resetEEWStorage, clearEEWActive } = await import("../src/main/PROC_EEW.js");
      resetEEWStorage();
      clearEEWActive();

      const eventId = 20261018999988;

      // 第1報
      EEW_Marge({
        alertflg: "警報",
        EventID: eventId,
        serial: 1,
        report_time: new Date(),
        origin_time: new Date(),
        magnitude: 5.0,
        maxInt: "4",
        depth: 10,
        latitude: 35.0,
        longitude: 139.0,
        region_name: "伊豆半島",
        is_cancel: false,
        is_final: false,
        is_training: false,
        warnZones: [],
        source: "test",
      });

      assert.equal(EEW_Active.some((e) => e.EventID === eventId), true);
      assert.equal(EEW_Storage.find((e) => e.EventID === eventId)?.cancelled, false);

      // 取消報（座標・発生時刻なし）
      EEW_Marge({
        alertflg: "予報",
        EventID: eventId,
        serial: 2,
        report_time: new Date(),
        origin_time: null,
        latitude: null,
        longitude: null,
        magnitude: null,
        maxInt: null,
        depth: null,
        region_name: null,
        is_cancel: true,
        is_final: true,
        is_training: false,
        warnZones: [],
        source: "test",
      });

      // EEW_Active から即時消去されていること
      assert.equal(EEW_Active.some((e) => e.EventID === eventId), false);

      // EEW_Storage の cancelled が true かつ過去報の is_cancel も true であること
      const stored = EEW_Storage.find((e) => e.EventID === eventId);
      assert.ok(stored);
      assert.equal(stored.cancelled, true);
      assert.equal(stored.data.every((d) => d.is_cancel === true), true);
    });
  });

  describe("DetectEEW - EBI parsing (ProjectBS / Wolfx)", () => {
    it("should parse warnZones and valid ArrivalTime even when ECI/EII follows EBI", async () => {
      const procEew = await import("../src/main/PROC_EEW.js");
      procEew.resetEEWStorage();
      procEew.clearEEWActive();
      setConfig({
        home: { name: "東京", Section: "東京都２３区", latitude: 35.68, longitude: 139.76 },
        Info: { EEW: { showtraining: false, IntType: "max", kodoriyou: true } },
        notice: { voice: { EEW: "", EEWUpdate: "", EEWCancel: "" } },
      });

      const now = new Date();
      const arrivalTarget = new Date(now.getTime() + 30000);
      const hh = String(arrivalTarget.getHours()).padStart(2, "0");
      const mm = String(arrivalTarget.getMinutes()).padStart(2, "0");
      const ss = String(arrivalTarget.getSeconds()).padStart(2, "0");
      const ebiTime = `${hh}${mm}${ss}`;

      const eventId = 202612190001;
      procEew.DetectEEW(1, {
        eventID: String(eventId),
        serial: 1,
        isWarn: true,
        isCancel: false,
        isFinal: false,
        issue: { time: now.toISOString() },
        originTime: new Date(now.getTime() - 10000).toISOString(),
        maxIntensity: "5+",
        hypocenter: {
          name: "千葉県北西部",
          magnitude: 5.5,
          isEstimate: false,
          location: { lat: 35.6, lng: 140.1, depth: 70 },
        },
        originalTelegram: `37 00 261219000000 ... EBI 350 S5550 ${ebiTime} 10 341 S5045 ////// 11 ECI 350 L0403 ////// 00 9999=`,
      });

      const stored = procEew.EEW_Storage.find((e) => e.EventID === eventId);
      assert.ok(stored, "ProjectBS EEW should be stored");
      const latest = stored.data[0];
      assert.equal(latest.warnZones.length, 2, "Both EBI zones before ECI should be parsed");
      assert.equal(latest.warnZones[0].Name, "東京都２３区");
      assert.ok(latest.warnZones[0].ArrivalTime instanceof Date);
      assert.equal(Number.isNaN(latest.warnZones[0].ArrivalTime.getTime()), false);
      assert.equal(latest.warnZones[0].ArrivalTime.getHours(), Number(hh));
      assert.equal(latest.warnZones[0].ArrivalTime.getMinutes(), Number(mm));
      assert.equal(latest.warnZones[0].ArrivalTime.getSeconds(), Number(ss));
      assert.equal(latest.warnZones[1].ArrivalTime, null, "////// arrival time should be null instead of Invalid Date");

      // Wolfx 側でも EII 後続が正しくパースされること
      const eventId2 = 202612190002;
      procEew.DetectEEW(2, {
        EventID: String(eventId2),
        Serial: 1,
        isWarn: true,
        isCancel: false,
        isFinal: false,
        isTraining: false,
        isAssumption: false,
        AnnouncedTime: now.toISOString(),
        OriginTime: new Date(now.getTime() - 10000).toISOString(),
        MaxIntensity: "5強",
        Magnitude: 5.5,
        Depth: 70,
        Latitude: 35.6,
        Longitude: 140.1,
        Hypocenter: "千葉県北西部",
        OriginalText: `37 00 ... EBI 350 S5550 ${ebiTime} 10 EII 350 ... 9999=`,
      });
      const stored2 = procEew.EEW_Storage.find((e) => e.EventID === eventId2);
      assert.ok(stored2, "Wolfx EEW should be stored");
      assert.equal(stored2.data[0].warnZones.length, 1);
      assert.equal(Number.isNaN(stored2.data[0].warnZones[0].ArrivalTime.getTime()), false);
    });

    it("should map 99 (程度以上) to minInt/scaleFrom in ProjectBS and P2P, and P2P -1 to '?'", async () => {
      const procEew = await import("../src/main/PROC_EEW.js");
      procEew.resetEEWStorage();
      procEew.clearEEWActive();
      setConfig({
        home: { name: "東京", Section: "東京都２３区", latitude: 35.68, longitude: 139.76 },
        Info: { EEW: { showtraining: false, IntType: "max", kodoriyou: true } },
        notice: { voice: { EEW: "", EEWUpdate: "", EEWCancel: "" } },
      });

      const now = new Date();
      // ProjectBS: S9904 -> IntTo: "4", IntFrom: "4"
      procEew.DetectEEW(1, {
        eventID: "202612190003",
        serial: 1,
        isWarn: true,
        isCancel: false,
        isFinal: false,
        issue: { time: now.toISOString() },
        originTime: new Date(now.getTime() - 10000).toISOString(),
        maxIntensity: "4",
        hypocenter: { name: "駿河湾", magnitude: 5.0, isEstimate: true, location: { lat: 34.8, lng: 138.5, depth: 10 } },
        originalTelegram: "37 00 261219000000 ... EBI 350 S9904 ////// 10 9999=",
      });
      const storedPbs = procEew.EEW_Storage.find((e) => e.EventID === 202612190003);
      assert.ok(storedPbs);
      assert.equal(storedPbs.data[0].warnZones[0].IntTo, "4");
      assert.equal(storedPbs.data[0].warnZones[0].IntFrom, "4");

      // P2P: scaleTo=99 -> scaleFrom(40)="4", scaleTo=-1 -> "?"
      procEew.DetectEEW(4, {
        cancelled: false,
        test: false,
        issue: { eventId: "202612190004", serial: "1", time: now.toISOString() },
        earthquake: {
          originTime: new Date(now.getTime() - 10000).toISOString(),
          hypocenter: { name: "駿河湾", latitude: 34.8, longitude: 138.5, depth: 10, magnitude: 5.0 },
        },
        areas: [
          { name: "東京都２３区", kindCode: 10, scaleFrom: 40, scaleTo: 99, arrivalTime: now.toISOString() },
          { name: "神奈川県東部", kindCode: 10, scaleFrom: -1, scaleTo: -1, arrivalTime: now.toISOString() },
        ],
      });
      const storedP2p = procEew.EEW_Storage.find((e) => e.EventID === 202612190004);
      assert.ok(storedP2p);
      assert.equal(storedP2p.data[0].maxInt, "4");
      assert.equal(storedP2p.data[0].warnZones[0].IntTo, "4");
      assert.equal(storedP2p.data[0].warnZones[1].IntTo, "?");
      assert.equal(storedP2p.data[0].warnZones[1].IntFrom, "?");
    });

    it("should map Hokkaido EEWSect codes to modern 地方 names matching config.home.Section", async () => {
      const procEew = await import("../src/main/PROC_EEW.js");
      procEew.resetEEWStorage();
      procEew.clearEEWActive();
      setConfig({
        home: { name: "札幌", Section: "石狩地方中部", latitude: 43.06, longitude: 141.35 },
        Info: { EEW: { showtraining: false, IntType: "max", kodoriyou: true } },
        notice: { voice: { EEW: "", EEWUpdate: "", EEWCancel: "" } },
      });
      const now = new Date();
      procEew.DetectEEW(1, {
        eventID: "202612190005",
        serial: 1,
        isWarn: true,
        isCancel: false,
        isFinal: false,
        issue: { time: now.toISOString() },
        originTime: new Date(now.getTime() - 10000).toISOString(),
        maxIntensity: "4",
        hypocenter: { name: "石狩地方中部", magnitude: 4.8, isEstimate: false, location: { lat: 43.0, lng: 141.3, depth: 10 } },
        originalTelegram: "37 00 261219000000 ... EBI 101 S0403 ////// 10 140 S0302 ////// 00 9999=",
      });
      const stored = procEew.EEW_Storage.find((e) => e.EventID === 202612190005);
      assert.ok(stored);
      assert.equal(stored.data[0].warnZones[0].Name, "石狩地方中部");
      assert.equal(stored.data[0].warnZones[1].Name, "網走地方");
      assert.equal(stored.data[0].userIntensity, "4");
    });

    it("should not play cancel audio multiple times when same cancel serial arrives from multiple sources", async () => {
      const procEew = await import("../src/main/PROC_EEW.js");
      const { setWorkerWindow } = await import("../src/main/windows.js");
      procEew.resetEEWStorage();
      procEew.clearEEWActive();
      setConfig({
        home: { name: "東京", Section: "東京都２３区", latitude: 35.68, longitude: 139.76 },
        Info: { EEW: { showtraining: false, IntType: "max", kodoriyou: true, NotificationSound: true, Global_threshold: 1, Local_threshold: 1 } },
        notice: { voice: { EEW: "", EEWUpdate: "", EEWCancel: "取消" } },
      });

      const audioPlays = [];
      setWorkerWindow({
        isDestroyed: () => false,
        webContents: { send: (ch, msg) => { if (msg?.action === "PlayAudio") audioPlays.push(msg.data); } },
      });

      const now = new Date();
      const baseCancel = {
        alertflg: "予報",
        EventID: 202612190006,
        serial: 2,
        report_time: now,
        origin_time: null,
        latitude: null,
        longitude: null,
        magnitude: null,
        maxInt: null,
        depth: null,
        region_name: null,
        is_cancel: true,
        is_final: true,
        is_training: false,
        warnZones: [],
      };
      procEew.EEW_Marge({ ...baseCancel, source: "ProjectBS" });
      procEew.EEW_Marge({ ...baseCancel, source: "Wolfx" });

      assert.equal(audioPlays.length, 1);
      setWorkerWindow(null);
    });

    it("should allow same-serial merge after P2P EEW arrives first to populate userIntensity and arrivalTime", async () => {
      const procEew = await import("../src/main/PROC_EEW.js");
      procEew.resetEEWStorage();
      procEew.clearEEWActive();
      setConfig({
        home: { name: "横浜", Section: "神奈川県東部", latitude: 35.44, longitude: 139.64 },
        Info: { EEW: { showtraining: false, IntType: "max", kodoriyou: true } },
        notice: { voice: { EEW: "", EEWUpdate: "", EEWCancel: "" } },
      });

      const now = new Date();
      const arrival = new Date(now.getTime() + 20000);
      // P2P 先着（神奈川県東部は含まれない）
      procEew.DetectEEW(4, {
        cancelled: false,
        test: false,
        issue: { eventId: "202612190007", serial: "1", time: now.toISOString() },
        earthquake: {
          originTime: new Date(now.getTime() - 5000).toISOString(),
          hypocenter: { name: "千葉県北西部", latitude: 35.6, longitude: 140.1, depth: 70, magnitude: 5.5 },
        },
        areas: [
          { name: "東京都２３区", kindCode: 10, scaleFrom: 45, scaleTo: 50, arrivalTime: now.toISOString() },
        ],
      });

      // NaknQAPI 後着（同一 serial で神奈川県東部の userIntensity / arrivalTime を含む）
      procEew.DetectEEW(5, {
        eventId: "202612190007",
        serial: 1,
        reportedAt: now.toISOString(),
        originTime: new Date(now.getTime() - 5000).toISOString(),
        isWarning: true,
        isFinal: false,
        isAssumption: false,
        magnitude: 5.5,
        maxIntensity: "5+",
        hypocenter: { name: "千葉県北西部", latitude: 35.6, longitude: 140.1, depthKm: 70 },
        areas: [
          { name: "神奈川県東部", intensityTo: "4", intensityFrom: "4", arrivalTime: arrival.toISOString(), arrived: false },
        ],
      });

      const stored = procEew.EEW_Storage.find((e) => e.EventID === 202612190007);
      assert.ok(stored);
      assert.equal(stored.data[0].userIntensity, "4");
      assert.equal(stored.data[0].arrivalTime.getTime(), arrival.getTime());
    });
  });
});
