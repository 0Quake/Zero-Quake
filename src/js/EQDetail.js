/* global NormalizeDate NormalizeShindo LgIntConvert maplibregl pmtiles removeChild*/

var JMA_Int_Points = {};

var data_time = document.getElementById("data_time");
var data_maxI = document.getElementById("data_maxI");
var data_M = document.getElementById("data_M");
var data_depth = document.getElementById("data_depth");
var data_center = document.getElementById("data_center");
var data_comment = document.getElementById("data_comment");
var mapContainer = document.getElementById("mapcontainer");
// prettier-ignore
var EQIAreaLoc = { "石狩地方北部": [141.54675, 43.43578], "石狩地方中部": [141.23705, 42.98504], "石狩地方南部": [141.52402, 42.85309], "渡島地方北部": [140.18512, 42.32746], "渡島地方東部": [140.693, 41.94338], "渡島地方西部": [140.31204, 41.60581], "檜山地方": [139.9998, 42.3766], "後志地方北部": [140.81871, 43.16516], "後志地方東部": [140.85942, 42.83641], "後志地方西部": [140.53046, 42.91356], "北海道奥尻島": [139.46697, 42.15214], "空知地方北部": [142.01984, 43.84019], "空知地方中部": [142.04045, 43.47655], "空知地方南部": [141.94768, 43.14824], "上川地方北部": [142.42944, 44.40536], "上川地方中部": [142.67244, 43.7236], "上川地方南部": [142.50933, 43.21754], "留萌地方中北部": [141.90835, 44.54206], "留萌地方南部": [141.77079, 43.94982], "宗谷地方北部": [141.94211, 45.20023], "宗谷地方南部": [142.39298, 44.88518], "北海道利尻礼文": [141.23048, 45.17836], "網走地方": [144.48047, 43.90311], "北見地方": [143.79168, 43.84761], "紋別地方": [143.30967, 44.19196], "胆振地方西部": [140.82689, 42.60353], "胆振地方中東部": [141.39009, 42.64401], "日高地方西部": [142.37647, 42.7154], "日高地方中部": [142.59539, 42.47374], "日高地方東部": [142.93003, 42.19558], "十勝地方北部": [143.32314, 43.32573], "十勝地方中部": [143.28856, 42.87941], "十勝地方南部": [143.15465, 42.44626], "釧路地方北部": [144.39781, 43.54639], "釧路地方中南部": [144.51042, 43.20982], "根室地方北部": [145.00385, 43.90127], "根室地方中部": [144.95723, 43.41467], "根室地方南部": [145.34732, 43.27908], "青森県津軽北部": [140.4857, 40.93446], "青森県津軽南部": [140.36289, 40.59874], "青森県三八上北": [141.20052, 40.68776], "青森県下北": [141.11944, 41.32661], "岩手県沿岸北部": [141.75098, 39.92458], "岩手県沿岸南部": [141.71304, 39.23375], "岩手県内陸北部": [141.21093, 39.93023], "岩手県内陸南部": [141.09343, 39.1759], "宮城県北部": [141.08257, 38.72049], "宮城県南部": [140.60006, 38.02044], "宮城県中部": [140.90636, 38.40323], "秋田県沿岸北部": [140.11294, 40.1368], "秋田県沿岸南部": [140.15039, 39.43931], "秋田県内陸北部": [140.56991, 40.15347], "秋田県内陸南部": [140.47855, 39.43633], "山形県庄内": [139.87396, 38.72509], "山形県最上": [140.32742, 38.77739], "山形県村山": [140.24408, 38.38752], "山形県置賜": [139.97007, 38.0049], "福島県中通り": [140.37852, 37.38397], "福島県浜通り": [140.94343, 37.38026], "福島県会津": [139.63988, 37.38346], "茨城県北部": [140.44279, 36.53773], "茨城県南部": [140.21035, 36.07702], "栃木県北部": [139.8116, 36.87802], "栃木県南部": [139.84548, 36.52125], "群馬県北部": [139.01583, 36.72978], "群馬県南部": [139.03612, 36.30946], "埼玉県北部": [139.43115, 36.11991], "埼玉県南部": [139.49001, 35.93128], "埼玉県秩父": [138.94888, 35.99408], "千葉県北東部": [140.44757, 35.63605], "千葉県北西部": [140.16283, 35.66762], "千葉県南部": [140.10234, 35.19097], "東京都２３区": [139.73616, 35.67495], "東京都多摩東部": [139.38037, 35.65425], "東京都多摩西部": [139.1547, 35.7822], "神津島": [139.15228, 34.21408], "伊豆大島": [139.40239, 34.73847], "新島": [139.21407, 34.32634], "三宅島": [139.52125, 34.08539], "八丈島": [139.80768, 33.10241], "小笠原": [141.3198, 24.7791], "神奈川県東部": [139.49668, 35.38991], "神奈川県西部": [139.14266, 35.40645], "新潟県上越": [138.17565, 37.03639], "新潟県中越": [138.83942, 37.23676], "新潟県下越": [139.44225, 38.0003], "新潟県佐渡": [138.35139, 38.0673], "富山県東部": [137.42681, 36.67474], "富山県西部": [136.91921, 36.62078], "石川県能登": [136.79615, 37.14454], "石川県加賀": [136.59766, 36.4297], "福井県嶺北": [136.35588, 35.97698], "福井県嶺南": [135.96354, 35.55479], "山梨県中・西部": [138.5194, 35.57003], "山梨県東部・富士五湖": [138.95487, 35.60847], "長野県北部": [138.139, 36.68361], "長野県中部": [138.08506, 36.16776], "長野県南部": [137.87913, 35.6424], "岐阜県飛騨": [137.19971, 36.04247], "岐阜県美濃東部": [137.30969, 35.51208], "岐阜県美濃中西部": [136.68755, 35.60052], "静岡県伊豆": [138.95185, 34.89169], "静岡県東部": [138.75944, 35.19231], "静岡県中部": [138.30691, 35.13232], "静岡県西部": [137.84768, 34.94967], "愛知県東部": [137.52624, 34.90666], "愛知県西部": [137.16109, 35.05975], "三重県北部": [136.57907, 35.02821], "三重県中部": [136.29628, 34.60764], "三重県南部": [136.19401, 34.1446], "滋賀県北部": [136.15375, 35.41752], "滋賀県南部": [136.11841, 35.03771], "京都府北部": [135.17996, 35.46993], "京都府南部": [135.59642, 35.04177], "大阪府北部": [135.58859, 34.79913], "大阪府南部": [135.50817, 34.44004], "兵庫県北部": [134.70365, 35.40012], "兵庫県南東部": [135.07489, 34.96647], "兵庫県南西部": [134.56049, 35.03026], "兵庫県淡路島": [134.83253, 34.39891], "奈良県": [135.89674, 34.3202], "和歌山県北部": [135.33995, 34.0628], "和歌山県南部": [135.63744, 33.75076], "鳥取県東部": [134.2345, 35.3919], "鳥取県中部": [133.79765, 35.38716], "鳥取県西部": [133.43964, 35.30505], "島根県東部": [132.95331, 35.27622], "島根県西部": [132.08681, 34.78736], "島根県隠岐": [133.2763, 36.25405], "岡山県北部": [133.85634, 35.10442], "岡山県南部": [133.80639, 34.6947], "広島県北部": [132.84361, 34.80103], "広島県南東部": [133.14532, 34.59501], "広島県南西部": [132.49039, 34.40867], "徳島県北部": [134.15068, 34.01571], "徳島県南部": [134.31538, 33.76563], "香川県東部": [134.16606, 34.25569], "香川県西部": [133.82632, 34.20103], "愛媛県東予": [133.44723, 33.94659], "愛媛県中予": [132.91864, 33.74242], "愛媛県南予": [132.64041, 33.27646], "高知県東部": [134.09693, 33.4822], "高知県中部": [133.47726, 33.61205], "高知県西部": [132.90471, 33.10141], "山口県北部": [131.41539, 34.3815], "山口県西部": [130.99428, 34.14127], "山口県東部": [132.10386, 34.15051], "山口県中部": [131.6771, 34.23622], "福岡県福岡": [130.4963, 33.64257], "福岡県北九州": [130.94544, 33.72879], "福岡県筑豊": [130.74432, 33.63414], "福岡県筑後": [130.62192, 33.25556], "佐賀県北部": [129.9974, 33.35641], "佐賀県南部": [130.13544, 33.21836], "長崎県北部": [129.73617, 33.19129], "長崎県南西部": [130.00364, 32.83446], "長崎県島原半島": [130.29003, 32.73602], "長崎県対馬": [129.36201, 34.50103], "長崎県壱岐": [129.70993, 33.78369], "長崎県五島": [128.75554, 32.68612], "熊本県阿蘇": [131.10776, 32.9743], "熊本県熊本": [130.91671, 32.75494], "熊本県球磨": [130.84598, 32.29696], "熊本県天草・芦北": [130.1034, 32.36995], "大分県北部": [131.19514, 33.501], "大分県中部": [131.4288, 33.25512], "大分県南部": [131.70822, 32.92816], "大分県西部": [131.21244, 33.14283], "宮崎県北部平野部": [131.56893, 32.42842], "宮崎県北部山沿い": [131.26067, 32.48259], "宮崎県南部平野部": [131.3663, 31.74618], "宮崎県南部山沿い": [131.0424, 31.89712], "鹿児島県薩摩": [130.4553, 31.67134], "鹿児島県大隅": [130.89609, 31.40053], "鹿児島県十島村": [129.86608, 29.8501], "鹿児島県甑島": [129.88505, 31.84194], "鹿児島県種子島": [130.99595, 30.5918], "鹿児島県屋久島": [130.52448, 30.34791], "鹿児島県奄美北部": [129.39683, 28.31986], "鹿児島県奄美南部": [128.58819, 27.38427], "沖縄県本島北部": [128.16633, 26.64532], "沖縄県本島中南部": [127.74713, 26.26225], "沖縄県久米島": [126.78815, 26.34114], "沖縄県大東島": [131.2429, 25.84249], "沖縄県宮古島": [124.69963, 24.65816], "沖縄県石垣島": [124.23828, 24.47049], "沖縄県与那国島": [122.98771, 24.45599], "沖縄県西表島": [123.83915, 24.34639], "色丹島": [146.70781, 43.79579], "国後島": [145.81289, 44.08527], "択捉島": [147.83756, 44.99076], "鷹島(甑島南方)": [129.73294, 31.44904], "津倉瀬(宇治群島北東方）": [129.74011, 31.30856], "うるま市・金武町境界部地先の埋立地": [127.84314, 26.43409] }
var fetchedURL = [];

var eid;
var ESmarkerElm;
var newInfoDateTime = 0;
var map;
var mapReady = false;
var pendingEQInfo = [];
var config;
var EQInfo = {
  originTime: null,
  maxI: null,
  mag: null,
  lat: null,
  lng: null,
  depth: null,
  epiCenter: null,
  comment: null,
};
var hinanjoLayers = [];
var hinanjoCheck = document.getElementById("hinanjo");
var ZoomBounds;
var high_contrast = window.matchMedia("(forced-colors: active)").matches;
var movedByUser = false;

fetch("Resource/JMA_Int_Points.json")
  .then(function (res) {
    return res.json();
  })
  .then(function (data) {
    data.forEach(function (elm) {
      JMA_Int_Points[elm.c] = elm;
    })
  });

window.addEventListener("scroll", function () {
  document.getElementById("plzScroll").style.opacity = 0;
});

var EEWData;
var axisDatas;
window.electronAPI.messageSend((event, request) => {
  if (request.action == "metaData") {
    eid = request.eid;

    if (document.getElementById("EEWLink").style.display != "inline") {
      var EEWURL = `https://www.data.jma.go.jp/svd/eew/data/nc/fc_hist/${String(eid).slice(0, 4)}/${String(eid).slice(4, 6)}/${eid}/index.html`;
      fetch(EEWURL).then(function (res) {
        if (res.status == 200) {
          document.getElementById("EEWLink").style.display = "inline";
          document.getElementById("EEWLink")
            .addEventListener("click", function () {
              window.open(EEWURL);
            });
        }
      });
    }

    if (request.urls && Array.isArray(request.urls)) {

      var kindCode_history = {}
      request.urls.filter(function (e) {
        return e && e.includes("www.data.jma.go.jp")
      }).sort((a, b) => {
        var timeStampA = a.match(".+/(.+?).[a-z]+([?#;].*)?$")?.[1]?.split("_")?.[0];
        var timeStampB = b.match(".+/(.+?).[a-z]+([?#;].*)?$")?.[1]?.split("_")?.[0];
        if (!timeStampA || !timeStampB) return 0;
        return timeStampB - timeStampA;
      }).forEach(function (elm) {
        var kindCode = elm.match(".+/(.+?).[a-z]+([?#;].*)?$")?.[1]?.split("_")?.[2];
        if (kindCode && !kindCode_history[kindCode]) {
          //より新しい同一種別の情報がなければ受信
          kindCode_history[kindCode] = true;
          jmaXMLFetch(elm);
        }
      });

      var json_kindCode_history = {}
      request.urls.filter(function (e) {
        return e && e.includes("www.jma.go.jp")
      }).sort((a, b) => {
        var timeStampA = a.match(".+/(.+?).[a-z]+([?#;].*)?$")?.[1]?.split("_")?.[0];
        var timeStampB = b.match(".+/(.+?).[a-z]+([?#;].*)?$")?.[1]?.split("_")?.[0];
        if (!timeStampA || !timeStampB) return 0;
        return timeStampB - timeStampA;
      }).forEach(function (elm) {
        var kindCode = elm.match(".+/(.+?).[a-z]+([?#;].*)?$")?.[1]?.split("_")?.[2];
        if (kindCode && !json_kindCode_history[kindCode]) {
          //より新しい同一種別の情報がなければ受信
          json_kindCode_history[kindCode] = true;
          jma_Fetch(elm);
        }
      });


      request.urls.forEach(function (elm) {
        if (elm) {
          if (elm.includes("dev.narikakun.net")) narikakun_Fetch(elm);
        }
      });
    }
    if (request.axisData && Array.isArray(request.axisData))
      axisDatas = request.axisData;

    if (request.eew) {
      var eewItem = request.eew.data[request.eew.data.length - 1];

      EEWData = {
        category: "EEW",
        status: eewItem.is_training ? "訓練" : "通常",
        reportTime: eewItem.report_time,
        originTime: eewItem.origin_time,
        maxI: eewItem.maxInt,
        mag: eewItem.isPlum ? null : eewItem.magnitude,
        lat: eewItem.latitude,
        lng: eewItem.longitude,
        depth: eewItem.isPlum ? null : eewItem.depth,
        epiCenter: eewItem.region_name,
        comment: "",
        cancel: Boolean(request.eew.cancelled || eewItem.is_cancel),
        eew: true,
      };
    }

    if (!map) Mapinit();
    else if (mapReady) {
      document.getElementById("shindomap_radio").setAttribute("checked", true);
      estShindoMapDraw = false;
      ShindoMapDraw = true;
      LgIntMapDraw = false;

      drawData();//2回目以降なら地図初期化とばしてdraw
    }
  } else if (request.action == "setting") {
    config = request.data;
    document.getElementById("areaName").textContent = config.home.name || "現在地";
  }
});

//情報取得
function InfoFetch() {
  jma_ListReq();
  narikakun_ListReq();
  if (EEWData) ConvertEQInfo(EEWData);
  if (axisDatas) {
    axisDatas.forEach(function (elm) {
      axisInfoCtrl(elm.message);
    });
  }

  estimated_intensity_mapReq();//処理重いので最後にかく
}

///地図初期化
function Mapinit() {
  if (map) return;

  initPMTilesProtocol();

  const style = getCommonMapStyle(config, {
    includeLgInt: true,
    extraSources: {
      estimated_intensity_map: {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [],
        },
        tolerance: 0,
      },
    },
  });

  map = new maplibregl.Map({
    container: "mapcontainer",
    center: [138.46, 32.99125],
    zoom: 4,
    attributionControl: false,
    pitchWithRotate: false,
    dragRotate: false,
    style: style,
  });
  map.addControl(
    new maplibregl.AttributionControl({ compact: true, }),
    "bottom-right"
  );
  map.getCanvas().setAttribute("aria-label", "地図表現による地震情報");
  map.touchZoomRotate.disableRotation();
  ZoomBounds = new maplibregl.LngLatBounds();

  setupHinanjoLoader(map, config, hinanjoLayers, hinanjoPopup);

  hinanjoCheck.addEventListener("change", function () {
    if (!map) return;
    map.setLayoutProperty(
      "hinanjo",
      "visibility", hinanjoCheck.checked ? "visible" : "none"
    );
    hinanjoLayers.forEach(function (elm) {
      map.setLayoutProperty(
        elm,
        "visibility", hinanjoCheck.checked ? "visible" : "none"
      );
    });
  });

  map.addControl(new maplibregl.NavigationControl(), "top-right");

  var layerButton = document.createElement("button");
  layerButton.innerText = "layers";
  layerButton.setAttribute("title", "レイヤーの切り替え");
  layerButton.setAttribute("aria-label", "地図レイヤー切り替え画面を開く");
  layerButton.setAttribute("id", "layerSwitch_toggle");
  layerButton.addEventListener("click", function () {
    document.getElementById("menu_wrap").classList.add("menu_show");
    document.getElementById("menu").show();
  });

  var layerMenu = document.createElement("nav");
  layerMenu.setAttribute("id", "estimated_intensity_map_toggle");
  layerMenu.setAttribute("aria-label", "地図に表示する地震情報を選択");
  layerMenu.classList.add("menu");
  layerMenu.innerHTML = "<h3>地震情報選択</h3>";
  var radioWrap = document.createElement("div");
  radioWrap.classList.add("radio");
  radioWrap.innerHTML = '<label id="estshindomap_radioWrap"><input type="radio" name="mapFillSelect" value="fill1" id="estshindomap_radio">推計震度分布図</label>';
  radioWrap.innerHTML += '<label><input type="radio" name="mapFillSelect" value="fill2" checked  id="shindomap_radio">各地の震度</label>';
  radioWrap.innerHTML += '<label id="LgInt_radioWrap"><input type="radio" name="mapFillSelect" value="fill4">各地の長周期地震動階級</label>';

  var checkWrap = document.createElement("div");
  checkWrap.classList.add("check");
  checkWrap.innerHTML = '<label><input type="checkbox" id="mapFillToggle" value="fill3" checked>地図の塗りつぶし</label>';

  layerMenu.appendChild(radioWrap);
  layerMenu.appendChild(checkWrap);

  map.addControl({ onAdd: function () { return layerButton; }, }, "top-left");
  map.addControl({ onAdd: function () { return layerMenu; }, }, "top-left");
  document.getElementById("mapFillToggle")
    .addEventListener("change", function () {
      MapFill = this.checked;
      mapFillDraw();
    });

  document.getElementsByName("mapFillSelect").forEach(function (elm) {
    elm.addEventListener("change", function () {
      mapFillSwitch(elm.value);
    });
  });

  var continueButton = document.createElement("button");
  continueButton.innerText = "sync";
  continueButton.setAttribute("title", "情報を再取得");
  continueButton.setAttribute("aria-label", "情報を再取得");
  continueButton.className = "material-icons-round";
  continueButton.addEventListener("click", function () {
    location.reload();
  });

  var homeButton = document.createElement("button");
  homeButton.innerText = "home";
  homeButton.setAttribute("title", "初期位置に戻る");
  homeButton.setAttribute("aria-label", "地図を初期位置に戻す");

  homeButton.className = "material-icons-round";
  homeButton.addEventListener("click", function () {
    mapZoomReset(true)
  });

  var cbWrapper = document.createElement("div");
  cbWrapper.className = "maplibregl-ctrl maplibregl-ctrl-group";
  cbWrapper.appendChild(continueButton);
  cbWrapper.appendChild(homeButton);
  map.addControl({ onAdd: function () { return cbWrapper; }, });

  map.on("load", drawData)

  map.on('style.load', () => {
    ["0", "1", "2", "3", "4", "5-", "5+", "6-", "6+", "7", "未", "?"].forEach(function (int) {
      var icn = gen_int_icon(int, false)
      map.addImage(`img_int_${int}`, icn);
      var icn_s = gen_int_icon(int, true)
      map.addImage(`img_int_sta_${int}`, icn_s);
    });
    ["1", "2", "3", "4", "?"].forEach(function (int) {
      var icn = gen_lgint_icon(int, false)
      map.addImage(`img_lgint_${int}`, icn);
      var icn_s = gen_lgint_icon(int, true)
      map.addImage(`img_lgint_sta_${int}`, icn_s);
    });


    var blank_geojson = {
      type: "geojson",
      data: {
        "type": "FeatureCollection", "features": []
      },
    }
    map.addSource(`int_icon`, blank_geojson);
    map.addSource(`int_sta_icon`, blank_geojson);
    map.addSource(`lgint_icon`, blank_geojson);
    map.addSource(`lgint_sta_icon`, blank_geojson);

    map.addLayer({
      'id': `int_icon`,
      'type': 'symbol',
      'source': `int_icon`,
      'layout': {
        'icon-allow-overlap': true,
        'symbol-sort-key': ['get', 'zIndex'],
        'icon-image': [
          'match',
          ['get', 'int'],
          '0', 'img_int_0',
          '1', 'img_int_1',
          '2', 'img_int_2',
          '3', 'img_int_3',
          '4', 'img_int_4',
          '5-', 'img_int_5-',
          '5+', 'img_int_5+',
          '6-', 'img_int_6-',
          '6+', 'img_int_6+',
          '7', 'img_int_7',
          '未', 'img_int_未',
          'img_int_?',
        ],
        'icon-size': ["interpolate", ["linear"], ["zoom"], 2, 0.2, 5, 0.4, 8, 0.5, 13, 0.8]
      },
      'minzoom': 2.5,
      'maxzoom': 8,
    })
    map.addLayer({
      'id': `int_sta_icon`,
      'type': 'symbol',
      'source': `int_sta_icon`,
      'layout': {
        'icon-allow-overlap': true,
        'symbol-sort-key': ['get', 'zIndex'],
        'icon-image': [
          'match',
          ['get', 'int'],
          '0', 'img_int_sta_0',
          '1', 'img_int_sta_1',
          '2', 'img_int_sta_2',
          '3', 'img_int_sta_3',
          '4', 'img_int_sta_4',
          '5-', 'img_int_sta_5-',
          '5+', 'img_int_sta_5+',
          '6-', 'img_int_sta_6-',
          '6+', 'img_int_sta_6+',
          '7', 'img_int_sta_7',
          '未', 'img_int_sta_未',
          'img_int_sta_?',
        ],
        'icon-size': ["interpolate", ["linear"], ["zoom"], 2, 0.2, 5, 0.4, 8, 0.5, 13, 0.8]
      },
      'minzoom': 8,
    });
    map.addLayer({
      'id': `lgint_icon`,
      'type': 'symbol',
      'source': `lgint_icon`,
      'layout': {
        'visibility': "none",
        'icon-allow-overlap': true,
        'symbol-sort-key': ['get', 'zIndex'],
        'icon-image': [
          'match',
          ['get', 'lgint'],
          '1', 'img_lgint_1',
          '2', 'img_lgint_2',
          '3', 'img_lgint_3',
          '4', 'img_lgint_4',
          'img_lgint_?',
        ],
        'icon-size': ["interpolate", ["linear"], ["zoom"], 2, 0.2, 5, 0.4, 8, 0.5, 13, 0.8]
      },
      'minzoom': 2.5,
      'maxzoom': 8,
    })
    map.addLayer({
      'id': `lgint_sta_icon`,
      'type': 'symbol',
      'source': `lgint_sta_icon`,
      'layout': {
        'visibility': "none",
        'icon-allow-overlap': true,
        'symbol-sort-key': ['get', 'zIndex'],
        'icon-image': [
          'match',
          ['get', 'lgint'],
          '1', 'img_lgint_sta_1',
          '2', 'img_lgint_sta_2',
          '3', 'img_lgint_sta_3',
          '4', 'img_lgint_sta_4',
          'img_lgint_sta_?',
        ],
        'icon-size': ["interpolate", ["linear"], ["zoom"], 2, 0.2, 5, 0.4, 8, 0.5, 13, 0.8]
      },
      'minzoom': 8,
    })

    map.on("click", "int_icon", Int_Area_Popup);
    map.on("click", "int_sta_icon", Int_Sta_Popup);
    map.on("click", "lgint_icon", LgInt_Area_Popup);
    map.on("click", "lgint_sta_icon", LgInt_Sta_Popup);
  });

  map.on("zoom", function (e) {
    if (e.originalEvent) movedByUser = true;
  });
  map.on("move", function (e) {
    if (e.originalEvent) movedByUser = true;
  });


  if (config.home.ShowPin) {
    const img = document.createElement("img");
    img.src = "./img/homePin.svg";
    img.classList.add("homeIcon");

    var mkr = new maplibregl.Marker({ element: img })
      .setLngLat([config.home.longitude, config.home.latitude])
      .addTo(map);
    mkr.getElement().removeAttribute("tabindex");
    mkr.getElement().setAttribute("aria-hidden", true);
  }
}

function drawData() {
  mapReady = true;
  var pending = pendingEQInfo;
  pendingEQInfo = [];
  pending.forEach(ConvertEQInfo);
  mapFillSwitch();
  layerSelect(config.data.layer);
  radioSet("mapSelect", config.data.layer);
  document.getElementById("globeView").checked = config.data.globeView;

  InfoFetch();

  config.data.overlay.forEach(function (elm) {
    if (document.getElementById(elm)) document.getElementById(elm).checked = true;
    overlaySelect(elm, true);
  });
}

var current_Popup;
function Int_Area_Popup(e) {
  var elm = e.features[0].properties;

  if (current_Popup) {
    current_Popup.remove()
    current_Popup = null;
  }

  var color = NormalizeShindo(elm.int, 2);
  var content = `<div class='popupContent'><div class='shindoItem_S' style='background:${color[0]};color:${color[1]}'>震度 ${elm.intStr}</div><div class='pointName'>${elm.name}</div><div class='pointHead'>細分区域</div></div><div></div>`;

  current_Popup = new maplibregl.Popup({ offset: [0, -17] })
    .setHTML(content)
    .setLngLat(e.features[0].geometry.coordinates)
    .addTo(map);

  e.originalEvent?.stopPropagation();
}

function Int_Sta_Popup(e) {
  var elm = e.features[0].properties;

  if (current_Popup) {
    current_Popup.remove()
    current_Popup = null;
  }

  var color = NormalizeShindo(elm.int, 2);

  var mi_description = NormalizeShindo(elm.int) == "未" ? "<div class = 'description'>震度5弱以上と考えられるが<br>現在震度を入手していない。</div>" : "";

  var content = `<div class='popupContent'><div class='shindoItem' style='background:${color[0]};color:${color[1]}'>震度 ${elm.intStr}</div><div class='pointName'>${elm.name}</div>${mi_description}<div class='pointHead'>観測点</div></div><div></div>`;
  current_Popup = new maplibregl.Popup({ offset: [0, -17] })
    .setHTML(content)
    .setLngLat(e.features[0].geometry.coordinates)
    .addTo(map);

  if (e.originalEvent) e.originalEvent?.stopPropagation();
}
function LgInt_Area_Popup(e) {
  var elm = e.features[0].properties;

  if (current_Popup) {
    current_Popup.remove()
    current_Popup = null;
  }

  var color = LgIntConvert(elm.lgint);

  var content = `<div class='popupContent'><div class='shindoItem_S' style='background:${color[0]};color:${color[1]}'>長周期地震動階級 ${elm.lgintStr}</div><div class='pointName'>${elm.name}</div><div class='pointHead'>細分区域</div></div><div></div>`;

  current_Popup = new maplibregl.Popup({ offset: [0, -17] })
    .setHTML(content)
    .setLngLat(e.features[0].geometry.coordinates)
    .addTo(map);

  e.originalEvent?.stopPropagation();
}

function LgInt_Sta_Popup(e) {
  var elm = e.features[0].properties;

  if (current_Popup) {
    current_Popup.remove()
    current_Popup = null;
  }

  var color = LgIntConvert(elm.lgint);

  var content = `<div class='popupContent'><div class='shindoItem' style='background:${color[0]};color:${color[1]}'>長周期地震動階級 ${elm.lgintStr}</div><div class='pointName'>${elm.name}</div><div class='pointHead'>観測点</div></div><div></div>`;

  current_Popup = new maplibregl.Popup({ offset: [0, -17] })
    .setHTML(content)
    .setLngLat(e.features[0].geometry.coordinates)
    .addTo(map);

  if (e.originalEvent) e.originalEvent?.stopPropagation();
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.stroke();
}
function _ellipse(ctx, x, y, width, height) {
  ctx.beginPath();
  ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
  ctx.stroke();
}


function gen_int_icon(int, round) {
  var canvas = new OffscreenCanvas(52, 52)
  var ctx = canvas.getContext("2d");

  ctx.strokeStyle = '#FFF';
  ctx.lineWidth = 8;
  if (round) _ellipse(ctx, 4, 4, 44, 44)
  else roundedRect(ctx, 4, 4, 44, 44, 4)

  ctx.fillStyle = NormalizeShindo(int, 2)[0];
  ctx.fill()

  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  if (round) _ellipse(ctx, 4, 4, 44, 44)
  else roundedRect(ctx, 4, 4, 44, 44, 4)

  ctx.fillStyle = NormalizeShindo(int, 2)[1];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '32px "M PLUS 1p"';
  ctx.fillText(NormalizeShindo(int), 26, 26);
  return ctx.getImageData(0, 0, 52, 52)
}
function gen_lgint_icon(int, round) {
  var canvas = new OffscreenCanvas(78, 52)
  var ctx = canvas.getContext("2d");

  ctx.strokeStyle = '#FFF';
  ctx.lineWidth = 8;
  if (round) _ellipse(ctx, 4, 4, 70, 44)
  else roundedRect(ctx, 4, 4, 70, 44, 4)

  ctx.fillStyle = LgIntConvert(int)[0];
  ctx.fill()

  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  if (round) _ellipse(ctx, 4, 4, 70, 44)
  else roundedRect(ctx, 4, 4, 70, 44, 4)

  ctx.fillStyle = LgIntConvert(int)[1];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '21px "M PLUS 1p"';

  ctx.fillText("長", 25, 28);

  ctx.font = '32px "M PLUS 1p"';
  ctx.fillText(int, 51, 26);

  return ctx.getImageData(0, 0, 78, 52)
}
document.getElementById("layerSwitch_close")
  .addEventListener("click", function () {
    document.getElementById("menu_wrap").classList.remove("menu_show");
    document.getElementById("menu").close();
  });

var mapSelect = document.getElementsByName("mapSelect");
var tilemapActive = false;
function layerSelect(layerName) {
  if (!map) return;
  map.setLayoutProperty("tile0", "visibility", "none");
  map.setLayoutProperty("tile1", "visibility", "none");
  map.setLayoutProperty("tile2", "visibility", "none");
  map.setLayoutProperty("tile4", "visibility", "none");

  if (layerName) {
    tilemapActive = true;
    map.setLayoutProperty(layerName, "visibility", "visible");
  } else tilemapActive = false;
  if (!tilemapActive) {
    map.setLayoutProperty("prefmap_fill", "visibility", "visible");
    map.setLayoutProperty("worldmap_fill", "visibility", "visible");
  } else {
    map.setLayoutProperty("prefmap_fill", "visibility", "none");
    map.setLayoutProperty("worldmap_fill", "visibility", "none");
  }
  config.data.layer = layerName;
  window.electronAPI.messageReturn({
    action: "ChangeConfig",
    from: "Other",
    data: config,
  });
}

mapSelect.forEach(function (elm) {
  elm.addEventListener("change", function () {
    layerSelect(this.value);
  });
});
document.getElementById("globeView").addEventListener("change", function () {
  config.data.globeView = this.checked;
  map.setProjection({ type: config?.data?.globeView ? "globe" : "mercator" });
  window.electronAPI.messageReturn({
    action: "ChangeConfig",
    from: "Other",
    data: config,
  });
});

function overlaySelect(layerName, checked) {
  if (layerName == "kmoni_points") return;
  if (!map) return;
  var visibility = checked ? "visible" : "none";
  if (layerName == "gsi_vector") {
    [
      "河川中心線",
      "水涯線",
      "道路中心線ZL4-10国道・高速",
      "道路中心線色0",
      "鉄道中心線",
      "建築物0",
      "道路中心線色1",
      "道路中心線色橋1",
      "道路縁",
      "行政区画界線25000市区町村界",
      "注記シンボル付きソート順100以上",
      "注記シンボル付きソート順100未満",
    ].forEach(function (elm) {
      map.setLayoutProperty(elm, "visibility", visibility);
    });
  } else if (layerName == "hinanjo") {
    map.setLayoutProperty("hinanjo", "visibility", visibility);
    hinanjoLayers.forEach(function (elm) {
      map.setLayoutProperty(elm, "visibility", visibility);
    });
  } else {
    map.setLayoutProperty(layerName, "visibility", visibility);
  }

  if (layerName == "over2")
    document.getElementById("legend1").style.display = checked ? "inline-block" : "none";
  else if (layerName == "over3") {
    over3_visiblity = checked;
    document.getElementById("legend2").style.display = over3_visiblity || over4_visiblity ? "inline-block" : "none";
  } else if (layerName == "over4") {
    over4_visiblity = checked;
    document.getElementById("legend2").style.display = over3_visiblity || over4_visiblity ? "inline-block" : "none";
  }
  var selectedLayer = [];
  document.querySelectorAll('input[name="overlaySelect"]:checked').forEach(function (elm) {
    selectedLayer.push(elm.value);
  });

  config.data.overlay = selectedLayer;
  window.electronAPI.messageReturn({
    action: "ChangeConfig",
    from: "Other",
    data: config,
  });
}
document.getElementsByName("overlaySelect").forEach(function (elm) {
  elm.addEventListener("change", function () {
    overlaySelect(this.value, this.checked);
  });
});
var estShindoMapDraw = false;
var ShindoMapDraw = true;
var LgIntMapDraw = false;
var MapFill = true;
function mapFillSwitch(val) {
  if (val) {
    estShindoMapDraw = val == "fill1";
    ShindoMapDraw = val == "fill2";
    LgIntMapDraw = val == "fill4";
  }

  if (!map) return;
  if (LgIntMapDraw) {
    if (map.getLayer('int_icon')) map.setLayoutProperty('int_icon', 'visibility', 'none');
    if (map.getLayer('int_sta_icon')) map.setLayoutProperty('int_sta_icon', 'visibility', 'none');

    if (map.getLayer('lgint_icon')) map.setLayoutProperty('lgint_icon', 'visibility', 'visible');
    if (map.getLayer('lgint_sta_icon')) map.setLayoutProperty('lgint_sta_icon', 'visibility', 'visible');
  } else {
    if (map.getLayer('int_icon')) map.setLayoutProperty('int_icon', 'visibility', 'visible');
    if (map.getLayer('int_sta_icon')) map.setLayoutProperty('int_sta_icon', 'visibility', 'visible');

    if (map.getLayer('lgint_icon')) map.setLayoutProperty('lgint_icon', 'visibility', 'none');
    if (map.getLayer('lgint_sta_icon')) map.setLayoutProperty('lgint_sta_icon', 'visibility', 'none');
  }
  mapFillDraw();
}

document.getElementById("over2").addEventListener("change", function () {
  document.getElementById("legend1").style.display = this.checked ? "inline-block" : "none";
});
var over3_visiblity = false;
var over4_visiblity = false;
document.getElementById("over3").addEventListener("change", function () {
  over3_visiblity = this.checked;
  document.getElementById("legend2").style.display =
    over3_visiblity || over4_visiblity ? "inline-block" : "none";
});
document.getElementById("over4").addEventListener("change", function () {
  over4_visiblity = this.checked;
  document.getElementById("legend2").style.display =
    over3_visiblity || over4_visiblity ? "inline-block" : "none";
});

//推計震度分布リスト取得→描画
var estimated_intensity_map_layers = [];
var ESMap_Worker;
function estimated_intensity_mapReq() {
  ESMap_Worker = new Worker("js/ESMap_Worker.js");
  ESMap_Worker.addEventListener("message", (e) => {
    if (map.getSource(`estimated_intensity_map_${e.data.index}`)) {
      map.removeLayer(`estimated_intensity_map_layer_${e.data.index}`);
      map.removeSource(`estimated_intensity_map_${e.data.index}`);
    }
    map.addSource(`estimated_intensity_map_${e.data.index}`, {
      type: "image",
      url: e.data.data,
      coordinates: [
        [e.data.lng, e.data.lat2],
        [e.data.lng2, e.data.lat2],
        [e.data.lng2, e.data.lat],
        [e.data.lng, e.data.lat],
      ],
    });
    map.addLayer(
      {
        id: `estimated_intensity_map_layer_${e.data.index}`,
        type: "raster",
        source: `estimated_intensity_map_${e.data.index}`,
        paint: {
          "raster-fade-duration": 0,
          "raster-resampling": "nearest",
        },
      },
      "basemap_LINE"
    );
    estimated_intensity_map_layers.push(`estimated_intensity_map_layer_${e.data.index}`);
  });

  ESMap_Worker.postMessage({
    action: "config",
    config: config,
  });

  var ESMap_canvas = document.createElement("canvas");
  ESMap_canvas.width = ESMap_canvas.height = 800;
  var ESMap_offscreen = ESMap_canvas.transferControlToOffscreen();
  var ESMap_canvas_out = document.createElement("canvas");
  ESMap_canvas_out.width = ESMap_canvas_out.height = 320;
  var ESMapO_offscreen = ESMap_canvas_out.transferControlToOffscreen();
  ESMap_Worker.postMessage({
    action: "ESMap_canvas",
    canvas: ESMap_offscreen,
  }, [ESMap_offscreen]);
  ESMap_Worker.postMessage({
    action: "ESMapO_canvas",
    canvas: ESMapO_offscreen,
  }, [ESMapO_offscreen]);

  fetch("https://www.jma.go.jp/bosai/estimated_intensity_map/data/list.json")
    .then(function (res) { return res.json(); })
    .then(function (json) {
      var ItemTmp = json.find(function (elm) {
        return (elm?.url?.split("_")?.[0] || 1) == (String(eid)?.substring(0, 12) || 2);//||による代替値は左右辺で別の値
      });
      if (ItemTmp) {
        ConvertEQInfo({
          category: "推計震度分布",
          status: "通常",
          reportTime: ItemTmp.hypo?.it,
          originTime: ItemTmp.hypo?.at,
          maxI: ItemTmp.hypo?.maxi,
          mag: ItemTmp.hypo?.mag,
          lat: ItemTmp.hypo?.lat,
          lng: ItemTmp.hypo?.lon,
          depth: ItemTmp.hypo?.dep,
          epiCenter: ItemTmp.hypo?.epi,
          comment: ItemTmp.comment,
          cancel: null,
        });

        InfoType_add("type-6");
        var idTmp = ItemTmp.url;

        (ItemTmp.mesh_num || []).forEach(function (elm, index) {
          var lat = Number(elm.substring(0, 2)) / 1.5;
          var lng = Number(elm.substring(2, 4)) + 100;
          var lat2 = lat + 2 / 3;
          var lng2 = lng + 1;

          if (ZoomBounds) {
            ZoomBounds.extend([lng, lat2]);
            ZoomBounds.extend([lng2, lat]);
          }
          ESMap_Worker.postMessage({
            action: "URL",
            url: `https://www.jma.go.jp/bosai/estimated_intensity_map/data/${idTmp}/${elm}.png`,
            index: index,
            lat: lat,
            lng: lng,
            lat2: lat2,
            lng2: lng2,
          });
        });

        document.getElementById("estshindomap_radio").setAttribute("checked", true);
        estShindoMapDraw = true;
        ShindoMapDraw = false;
        LgIntMapDraw = false;
        mapFillDraw();
        document.getElementById("estshindomap_radioWrap").style.display = "block";
      }
    });
}

//気象庁リスト取得→jma_Fetch
function jma_ListReq() {
  fetch("https://www.jma.go.jp/bosai/quake/data/list.json")
    .then(function (res) { return res.json(); })
    .then(function (data) {
      var json_kindCode_history2 = {}
      data.filter(function (elm) {
        return elm.eid == eid
      }).map(function (elm) {
        return `https://www.jma.go.jp/bosai/quake/data/${elm.json}`;
      }).sort((a, b) => {
        var timeStampA = a.match(".+/(.+?).[a-z]+([?#;].*)?$")?.[1]?.split("_")?.[0];
        var timeStampB = b.match(".+/(.+?).[a-z]+([?#;].*)?$")?.[1]?.split("_")?.[0];
        if (!timeStampA || !timeStampB) return 0;
        return timeStampB - timeStampA;
      }).forEach(function (elm) {
        var kindCode = elm.match(".+/(.+?).[a-z]+([?#;].*)?$")?.[1]?.split("_")?.[2];
        if (kindCode && !json_kindCode_history2[kindCode]) {
          //より新しい同一種別の情報がなければ受信
          json_kindCode_history2[kindCode] = true;
          jma_Fetch(elm);
        }
      });
    })
    .catch(function () { });
  fetch("https://www.jma.go.jp/bosai/ltpgm/data/list.json")
    .then(function (res) { return res.json(); })
    .then(function (data) {
      data.forEach(function (elm) {
        var urlTmp = `https://www.jma.go.jp/bosai/ltpgm/data/${elm.json}`;
        if (elm.eid == eid) jmaL_Fetch(urlTmp);
      });
    })
    .catch(function () { });
}
//narikakun地震情報APIリスト取得→narikakun_Fetch
function narikakun_ListReq() {
  fetch(`https://earthquake-api-v2.nakn.jp/api/v2/list?eventId=${eid}`)
    .then(function (res) { return res.json(); })
    .then(function (data) {
      if (!data || !data.items || !data.items.length) return;
      var target = data.items.find(function (el) {
        return el.eventId == eid
      })
      if (!target || !target.lists) return;
      target.lists.forEach(function (el2) {
        if (el2.url) narikakun_Fetch(el2.url);
      });
    });
}

//気象庁 取得・フォーマット変更→ ConvertEQInfo
function jma_Fetch(url) {
  if (fetchedURL.includes(url)) return;
  fetch(url)
    .then(function (res) { return res.json(); })
    .then(function (json) {
      var LatLngDepth, originTimeTmp, epiCenterTmp, magnitudeTmp, maxIntTmp, LatTmp, LngTmp, depthTmp;

      if (json.Body?.Earthquake) {
        if (json.Body.Earthquake.Hypocenter?.Area?.Coordinate_WGS) {
          LatLngDepth = parse_LatLngDepth(json.Body.Earthquake.Hypocenter.Area.Coordinate_WGS);
          if (LatLngDepth && LatLngDepth[1] != null) LatLngDepth[1] /= 100;
          if (LatLngDepth && LatLngDepth[2] != null) LatLngDepth[2] /= 100;
        } else if (json.Body.Earthquake.Hypocenter?.Area?.Coordinate) {
          LatLngDepth = parse_LatLngDepth(json.Body.Earthquake.Hypocenter.Area.Coordinate);
        }
      }
      if (json.Body?.Earthquake) {
        if (json.Body.Earthquake.OriginTime) originTimeTmp = new Date(json.Body.Earthquake.OriginTime);
        if (json.Body.Earthquake.Hypocenter?.Area?.Name) epiCenterTmp = json.Body.Earthquake.Hypocenter.Area.Name;
        if (json.Body.Earthquake.Magnitude) magnitudeTmp = Number(json.Body.Earthquake.Magnitude);
      }
      if (json.Body?.Intensity?.Observation?.MaxInt) {
        maxIntTmp = json.Body.Intensity.Observation.MaxInt;
      }
      if (LatLngDepth) {
        if (!isNaN(LatLngDepth[1]) && LatLngDepth[1]) LatTmp = Number(LatLngDepth[1]);
        if (!isNaN(LatLngDepth[2]) && LatLngDepth[2]) LngTmp = Number(LatLngDepth[2]);
        if (!isNaN(LatLngDepth[3]) && LatLngDepth[3]) depthTmp = Math.abs(Number(LatLngDepth[3]) / 1000);
      }
      var cancelTmp = json.Head?.InfoType == "取消";

      var commentText = {
        ForecastComment: "",
        VarComment: "",
        FreeFormComment: "",
      };
      if (json.Body?.Comments) {
        if (json.Body.Comments.ForecastComment?.Text) {
          commentText.ForecastComment = json.Body.Comments.ForecastComment.Text;
        }
        if (json.Body.Comments.VarComment?.Text) {
          commentText.VarComment = json.Body.Comments.VarComment.Text;
        }
        if (json.Body.Comments.FreeFormComment) {
          commentText.FreeFormComment = json.Body.Comments.FreeFormComment;
        }
      }

      var IntData = [];
      if (json.Body?.Intensity?.Observation?.Pref) {
        json.Body.Intensity.Observation.Pref.forEach(function (elm) {
          var areaData = [];
          if (elm.Area) {
            elm.Area.forEach(function (elm2) {
              var cityData = [];
              if (elm2.City) {
                elm2.City.forEach(function (elm3) {
                  var stData = [];
                  if (elm3.IntensityStation) {
                    elm3.IntensityStation.forEach(function (elm4) {
                      stData.push({
                        lat: elm4.latlon?.lat,
                        lng: elm4.latlon?.lon,
                        name: elm4.Name,
                        int: elm4.Int,
                      });
                    });
                  }
                  cityData.push({
                    name: elm3.Name,
                    int: elm3.MaxInt,
                    station: stData,
                  });
                });
              }
              areaData.push({
                name: elm2.Name,
                int: elm2.MaxInt,
                city: cityData,
              });
            });
          }
          IntData.push({ name: elm.Name, int: elm.MaxInt, area: areaData });
        });
      }

      ConvertEQInfo({
        category: json.Head?.Title,
        status: json.Control?.Status,
        reportTime: json.Head?.ReportDateTime,
        originTime: originTimeTmp,
        maxI: maxIntTmp,
        mag: magnitudeTmp,
        lat: LatTmp,
        lng: LngTmp,
        depth: depthTmp,
        epiCenter: epiCenterTmp,
        comment: commentText,
        cancel: cancelTmp,
        IntData: IntData,
      });
      fetchedURL.push(url);
    });
}

var jmaL_json_fetched = false
function jmaL_Fetch(url) {
  if (fetchedURL.includes(url)) return;
  fetch(url)
    .then(function (res) {
      return res.json();
    })
    .then(function (json) {
      document.getElementById("LgInt_radioWrap").style.display = "block";
      if (json.Body?.Earthquake) {
        if (json.Body.Earthquake.Hypocenter?.Area?.Coordinate_WGS) {
          LatLngDepth = parse_LatLngDepth(json.Body.Earthquake.Hypocenter.Area.Coordinate_WGS);
          if (LatLngDepth && LatLngDepth[1] != null) LatLngDepth[1] /= 100;
          if (LatLngDepth && LatLngDepth[2] != null) LatLngDepth[2] /= 100;
        } else if (json.Body.Earthquake.Hypocenter?.Area?.Coordinate) {
          var LatLngDepth = parse_LatLngDepth(json.Body.Earthquake.Hypocenter.Area.Coordinate);
        }
      }
      if (json.Body?.Earthquake) {
        if (json.Body.Earthquake.OriginTime) var originTimeTmp = new Date(json.Body.Earthquake.OriginTime);
        if (json.Body.Earthquake.Hypocenter?.Area?.Name) var epiCenterTmp = json.Body.Earthquake.Hypocenter.Area.Name;
        if (json.Body.Earthquake.Magnitude) var magnitudeTmp = Number(json.Body.Earthquake.Magnitude);
      }
      if (json.Body?.Intensity?.Observation?.MaxInt) {
        var maxIntTmp = json.Body.Intensity.Observation.MaxInt;
      }
      if (LatLngDepth && !isNaN(LatLngDepth[1]) && LatLngDepth[1]) {
        var LatTmp = Number(LatLngDepth[1]);
      }
      if (LatLngDepth && !isNaN(LatLngDepth[2]) && LatLngDepth[2]) {
        var LngTmp = Number(LatLngDepth[2]);
      }
      if (LatLngDepth && !isNaN(LatLngDepth[3]) && LatLngDepth[3]) {
        var depthTmp = Math.abs(Number(LatLngDepth[3]) / 1000);
      }

      var cancelTmp = json.Head?.InfoType == "取消";

      if (json.Body?.Comments) {
        var commentText = {
          ForecastComment: "",
          VarComment: "",
          FreeFormComment: "",
        };
        if (json.Body.Comments.ForecastComment?.Text) {
          commentText.ForecastComment = json.Body.Comments.ForecastComment.Text;
        }
        if (json.Body.Comments.VarComment?.Text) {
          commentText.VarComment = json.Body.Comments.VarComment.Text;
        }
        if (json.Body.Comments.FreeFormComment) {
          commentText.FreeFormComment = json.Body.Comments.FreeFormComment;
        }
      }

      var LngIntData = [];
      var IntData = [];
      if (json.Body?.Intensity?.Observation?.Pref) {
        json.Body.Intensity.Observation.Pref.forEach(function (elm) {
          var areaDataL = [];
          var areaData = [];
          if (elm.Area) {
            elm.Area.forEach(function (elm2) {
              var stDataL = [];
              var stData = [];
              if (elm2.IntensityStation) {
                elm2.IntensityStation.forEach(function (elm4) {
                  stDataL.push({
                    lat: elm4.latlon?.lat,
                    lng: elm4.latlon?.lon,
                    name: elm4.Name,
                    lgint: elm4.LgInt,
                  });
                  stData.push({
                    lat: elm4.latlon?.lat,
                    lng: elm4.latlon?.lon,
                    name: elm4.Name,
                    int: elm4.Int,
                  });
                });
              }
              areaDataL.push({
                name: elm2.Name,
                lgint: elm2.MaxLgInt,
                station: stDataL,
              });
              areaData.push({
                name: elm2.Name,
                int: elm2.MaxInt,
                station: stData,
              });
            });
          }
          LngIntData.push({
            name: elm.Name,
            lgint: elm.MaxLgInt,
            area: areaDataL,
          });
          IntData.push({ name: elm.Name, int: elm.MaxInt, area: areaData });
        });
      }

      ConvertEQInfo({
        category: json.Head?.Title,
        status: json.Control?.Status,
        reportTime: json.Head?.ReportDateTime || json.Control?.DateTime || 0,
        originTime: originTimeTmp,
        maxI: maxIntTmp,
        mag: magnitudeTmp,
        lat: LatTmp,
        lng: LngTmp,
        depth: depthTmp,
        epiCenter: epiCenterTmp,
        comment: commentText,
        cancel: cancelTmp,
        LngIntData: LngIntData,
        IntData: IntData,
      });
      jmaL_json_fetched = true
      fetchedURL.push(url);
    });
}
//気象庁防災XML 取得・フォーマット変更→ ConvertEQInfo
function jmaXMLFetch(url) {
  if (fetchedURL.includes(url)) return;
  fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      return response.text();
    })
    .then((data) => {
      var parser = new DOMParser();
      var xml = parser.parseFromString(data, "application/xml");
      if (!xml || xml.querySelector("parsererror")) throw new Error("XMLのパースに失敗");
      var cancelTmp = (xml.querySelector("InfoType")?.textContent || "").trim() == "取消";
      var ReportTime = new Date(xml.querySelector("Head ReportDateTime")?.textContent);
      if (!newInfoDateTime || newInfoDateTime <= ReportTime) {
        newInfoDateTime = ReportTime;
      }
      var eventIds = (xml.querySelector("EventID")?.textContent || "").trim().split(/\s+/);
      var eqIndex = Math.max(0, eventIds.indexOf(String(eid)));
      var EarthquakeElm = xml.getElementsByTagName("Earthquake")?.[eqIndex];
      var originTimeTmp,
        epiCenterTmp,
        magnitudeTmp,
        LatLngDepth,
        magnitudeTypeTmp,
        LatTmp,
        LngTmp,
        DepthTmp,
        maxIntTmp;

      if (EarthquakeElm) {
        var originTimeStr = EarthquakeElm.querySelector("OriginTime")?.textContent;
        if (originTimeStr) originTimeTmp = new Date(originTimeStr);
        epiCenterTmp = EarthquakeElm.querySelector("Name")?.textContent;
        var magElm = EarthquakeElm.getElementsByTagName("jmx_eb:Magnitude")?.[0];
        magnitudeTmp = Number(magElm?.textContent);
        var magDesc = magElm?.getAttribute?.("description") || "";
        if (!Boolean2(magnitudeTmp)) {
          if (magDesc.includes("８を超える巨大地震") || magDesc.includes("8を超える巨大地震")) {
            magnitudeTmp = "M8超";
          } else {
            magnitudeTmp = null;
          }
        }
        magnitudeTypeTmp = magElm?.getAttribute?.("type");
        LatLngDepth = parse_LatLngDepth(EarthquakeElm.getElementsByTagName("jmx_eb:Coordinate")?.[0]?.textContent);
        if (LatLngDepth && LatLngDepth.length) {
          var parsedLat = Number(LatLngDepth[1]);
          var parsedLng = Number(LatLngDepth[2]);
          if (!isNaN(parsedLat) && parsedLat >= -90 && parsedLat <= 90 &&
            !isNaN(parsedLng) && parsedLng >= -180 && parsedLng <= 180) {
            LatTmp = parsedLat;
            LngTmp = parsedLng;
            DepthTmp = LatLngDepth[3] ? Number(LatLngDepth[3] / 1000) : null;
          }
        }
      } else {
        var tgDateStr = xml.querySelector("Head TargetDateTime")?.textContent;
        if (tgDateStr) originTimeTmp = new Date(tgDateStr);
      }

      var IntensityElm = xml.querySelector("Body Intensity");
      if (IntensityElm)
        maxIntTmp = NormalizeShindo(IntensityElm.querySelector("MaxInt")?.textContent, 4);

      var commentText = {
        ForecastComment: "",
        VarComment: "",
        FreeFormComment: "",
      };
      if (xml.querySelector("Body Comments")) {
        if (xml.querySelector("Body Comments ForecastComment"))
          commentText.ForecastComment = xml.querySelector("Body Comments ForecastComment Text")?.textContent || "";
        if (xml.querySelector("Body Comments VarComment"))
          commentText.VarComment = xml.querySelector("Body Comments VarComment Text")?.textContent || "";
        if (xml.querySelector("Body Comments FreeFormComment"))
          commentText.FreeFormComment = xml.querySelector("Body Comments FreeFormComment")?.textContent || "";
      }

      var infoType = xml.querySelector("Head Title")?.textContent || "";
      var controlTitle = xml.querySelector("Control Title")?.textContent;
      if (controlTitle == "津波情報a" || controlTitle == "津波警報・注意報・予報a")
        infoType = "津波";

      var LngIntData = [];
      var IntData = [];
      if (xml.querySelector("Body Intensity") && xml.querySelector("Body Intensity Observation Pref")) {
        xml.querySelectorAll("Body Intensity Observation Pref")
          .forEach(function (elm) {
            var areaData = [];
            var areaDataL = [];
            if (elm.querySelectorAll("Area")[0]) {
              elm.querySelectorAll("Area").forEach(function (elm2) {
                var cityData = [];
                if (elm2.querySelectorAll("City")[0]) {
                  elm2.querySelectorAll("City").forEach(function (elm3) {
                    var stData = [];
                    var stDataL = [];
                    if (elm3.querySelectorAll("IntensityStation")[0]) {
                      elm3.querySelectorAll("IntensityStation")
                        .forEach(function (elm4) {
                          var pointT = JMA_Int_Points[Number(elm4.querySelector("Code")?.textContent)];
                          if (elm4.querySelector("Int")) {
                            stData.push({
                              lat: pointT ? pointT.y : null,
                              lng: pointT ? pointT.x : null,
                              name: elm4.querySelector("Name")?.textContent || "",
                              int: elm4.querySelector("Int")?.textContent || "",
                            });
                          }
                          if (elm4.querySelector("LgInt")) {
                            stDataL.push({
                              lat: pointT ? pointT.y : null,
                              lng: pointT ? pointT.x : null,
                              name: elm4.querySelector("Name")?.textContent || "",
                              lgint: elm4.querySelector("LgInt")?.textContent || "",
                            });
                          }
                        });
                    }
                    //５弱以上未入電をConditionから拾う
                    var cityInt = elm3.querySelector(":scope > MaxInt")?.textContent || elm3.querySelector(":scope > Condition")?.textContent || null;
                    var cityName = elm3.querySelector(":scope > Name")?.textContent || elm3.querySelector("Name")?.textContent || "";
                    cityData.push({
                      name: cityName,
                      int: NormalizeShindo(cityInt),
                      condition: elm3.querySelector(":scope > Condition")?.textContent || null,
                      station: stData,
                    });
                  });
                } else if (elm2.querySelectorAll("IntensityStation")[0]) {
                  var stData = [];
                  var stDataL = [];
                  elm2.querySelectorAll("IntensityStation")
                    .forEach(function (elm4) {
                      var pointT = JMA_Int_Points[Number(elm4.querySelector("Code")?.textContent)];
                      if (elm4.querySelector("Int")) {
                        stData.push({
                          lat: pointT ? pointT.y : null,
                          lng: pointT ? pointT.x : null,
                          name: elm4.querySelector("Name")?.textContent || "",
                          int: elm4.querySelector("Int")?.textContent || "",
                        });
                      }
                      if (elm4.querySelector("LgInt")) {
                        stDataL.push({
                          lat: pointT ? pointT.y : null,
                          lng: pointT ? pointT.x : null,
                          name: elm4.querySelector("Name")?.textContent || "",
                          lgint: elm4.querySelector("LgInt")?.textContent || "",
                        });
                      }
                    });
                }
                var areaInt = elm2.querySelector(":scope > MaxInt")?.textContent || elm2.querySelector(":scope > Condition")?.textContent || null;
                var areaName = elm2.querySelector(":scope > Name")?.textContent || elm2.querySelector("Name")?.textContent || "";
                areaData.push({
                  name: areaName,
                  int: NormalizeShindo(areaInt),
                  condition: elm2.querySelector(":scope > Condition")?.textContent || null,
                  city: cityData,
                  station: stData,
                });
                if (elm2.querySelector(":scope > MaxLgInt")) {
                  areaDataL.push({
                    name: areaName,
                    lgint: elm2.querySelector(":scope > MaxLgInt")?.textContent || "",
                    station: stDataL,
                  });
                }
              });
            }
            if (elm.querySelector(":scope > MaxInt") || areaData.length > 0) {
              IntData.push({
                name: elm.querySelector(":scope > Name")?.textContent || elm.querySelector("Name")?.textContent || "",
                int: elm.querySelector(":scope > MaxInt")?.textContent || "",
                area: areaData,
              });
            }
            if (elm.querySelector(":scope > MaxLgInt")) {
              LngIntData.push({
                name: elm.querySelector(":scope > Name")?.textContent || elm.querySelector("Name")?.textContent || "",
                lgint: elm.querySelector(":scope > MaxLgInt")?.textContent || "",
                area: areaDataL,
              });
            }
          });
      }

      var cdtStr = xml.querySelector("Control DateTime")?.textContent;

      ConvertEQInfo({
        controlTitle: controlTitle || null,
        category: infoType,
        ControlDateTime: cdtStr ? new Date(cdtStr) : null,
        status: xml.querySelector("Control Status")?.textContent || "通常",
        reportTime: ReportTime || new Date(xml.querySelector("Head ReportDateTime")?.textContent || 0),
        originTime: originTimeTmp,
        maxI: IntensityElm ? maxIntTmp : undefined,
        mag: magnitudeTmp,
        magType: magnitudeTypeTmp,
        lat: LatTmp,
        lng: LngTmp,
        depth: DepthTmp,
        epiCenter: epiCenterTmp,
        comment: commentText,
        cancel: cancelTmp,
        LngIntData: (!jmaL_json_fetched && LngIntData.length > 0) ? LngIntData : undefined,//気象庁json apiとの衝突を回避（）
        IntData: xml.querySelector("Body Intensity Observation") ? IntData : undefined,
      });
      fetchedURL.push(url);
    }).catch((err) => {
      console.error("jmaXMLFetch error:", err);
    });
}
//narikakun地震情報API 取得・フォーマット変更→ ConvertEQInfo
function narikakun_Fetch(url) {
  if (fetchedURL.includes(url)) return;

  fetch(url)
    .then(function (res) { return res.json(); })
    .then(function (json) {
      if (json.Head?.EventID == eid) {
        var originTimeTmp, magnitudeTmp, depthTmp, epiCenterTmp, LatTmp, LngTmp, maxIntTmp, commentTmp;
        if (json.Body?.Earthquake) {
          if (json.Body.Earthquake.OriginTime) originTimeTmp = new Date(json.Body.Earthquake.OriginTime);
          if (json.Body.Earthquake.Magnitude) magnitudeTmp = Number(json.Body.Earthquake.Magnitude);
          if (json.Body.Earthquake.Hypocenter?.Depth) depthTmp = Number(json.Body.Earthquake.Hypocenter.Depth);
          if (json.Body.Earthquake.Hypocenter?.Name) epiCenterTmp = json.Body.Earthquake.Hypocenter.Name;
          if (json.Body.Earthquake.Hypocenter?.Latitude) LatTmp = json.Body.Earthquake.Hypocenter.Latitude;
          if (json.Body.Earthquake.Hypocenter?.Longitude) LngTmp = json.Body.Earthquake.Hypocenter.Longitude;
        }
        if (json.Body?.Intensity?.Observation?.MaxInt)
          maxIntTmp = json.Body.Intensity.Observation.MaxInt;
        if (json.Body?.Comments?.Observation)
          commentTmp = {
            ForecastComment: json.Body.Comments.Observation,
            VarComment: "",
            FreeFormComment: "",
          };

        var cancelTmp = json.Head?.InfoType == "取消";

        var IntData = [];
        if (
          json.Body?.Intensity?.Observation?.Pref &&
          json.Body.Intensity.Observation.Pref.length > 0
        ) {
          json.Body.Intensity.Observation.Pref.forEach(function (elm) {
            var areaData = [];
            if (elm.Area) {
              elm.Area.forEach(function (elm2) {
                var cityData = [];
                if (elm2.City) {
                  elm2.City.forEach(function (elm3) {
                    var stData = [];
                    if (elm3.IntensityStation) {
                      elm3.IntensityStation.forEach(function (elm4) {
                        var pointT = JMA_Int_Points[Number(elm4.Code)];
                        stData.push({
                          lat: pointT ? pointT.y : null,
                          lng: pointT ? pointT.x : null,
                          name: elm4.Name,
                          int: elm4.Int,
                        });
                      });
                    }
                    cityData.push({
                      name: elm3.Name,
                      int: elm3.MaxInt,
                      station: stData,
                    });
                  });
                }
                areaData.push({
                  name: elm2.Name,
                  int: elm2.MaxInt,
                  city: cityData,
                });
              });
            }
            IntData.push({ name: elm.Name, int: elm.MaxInt, area: areaData });
          });
        }

        ConvertEQInfo({
          category: json.Head?.Title,
          status: json.Control?.Status,
          reportTime: json.Head?.ReportDateTime,
          originTime: originTimeTmp,
          maxI: maxIntTmp,
          mag: magnitudeTmp,
          lat: LatTmp,
          lng: LngTmp,
          depth: depthTmp,
          epiCenter: epiCenterTmp,
          comment: commentTmp,
          cancel: cancelTmp,
          IntData: IntData,
        });
      }
      fetchedURL.push(url);
    });
}

function axisInfoCtrl(json) {
  var Earthquake = json.Body?.Earthquake?.[0];
  var coord = Earthquake?.Hypocenter?.Area?.Coordinate?.[0]?.valueOf_;
  var LatLngDepth = coord ? parse_LatLngDepth(coord) : null;

  var originTimeTmp, epiCenterTmp, magnitudeTmp, maxIntTmp, LatTmp, LngTmp, depthTmp;

  if (Earthquake?.OriginTime) {
    originTimeTmp = new Date(Earthquake.OriginTime);
  }
  if (Earthquake?.Hypocenter?.Area?.Name) {
    epiCenterTmp = Earthquake.Hypocenter.Area.Name;
  }
  if (Earthquake?.Magnitude) {
    var magVal = Array.isArray(Earthquake.Magnitude) ? Earthquake.Magnitude[0]?.valueOf_ : Earthquake.Magnitude;
    if (magVal != null && magVal !== "") magnitudeTmp = Number(magVal);
  }
  if (json.Body?.Intensity?.Observation?.MaxInt) {
    maxIntTmp = json.Body.Intensity.Observation.MaxInt;
  }

  if (LatLngDepth) {
    if (!isNaN(LatLngDepth[1]) && LatLngDepth[1]) LatTmp = Number(LatLngDepth[1]);
    if (!isNaN(LatLngDepth[2]) && LatLngDepth[2]) LngTmp = Number(LatLngDepth[2]);
    if (!isNaN(LatLngDepth[3]) && LatLngDepth[3]) depthTmp = Math.abs(Number(LatLngDepth[3]) / 1000);
  }

  var cancelTmp = json.Head?.InfoType == "取消";

  var commentText = {
    ForecastComment: "",
    VarComment: "",
    FreeFormComment: "",
  };
  if (json.Body?.Comments) {
    if (json.Body.Comments.ForecastComment?.Text) {
      commentText.ForecastComment = json.Body.Comments.ForecastComment.Text;
    }
    if (json.Body.Comments.VarComment?.Text) {
      commentText.VarComment = json.Body.Comments.VarComment.Text;
    }
    if (json.Body.Comments.FreeFormComment) {
      commentText.FreeFormComment = json.Body.Comments.FreeFormComment;
    }
  }

  var IntData = [];
  if (json.Body?.Intensity?.Observation?.Pref) {
    json.Body.Intensity.Observation.Pref.forEach(function (elm) {
      var areaData = [];
      if (elm.Area) {
        elm.Area.forEach(function (elm2) {
          var cityData = [];
          if (elm2.City) {
            elm2.City.forEach(function (elm3) {
              var stData = [];
              if (elm3.IntensityStation) {
                elm3.IntensityStation.forEach(function (elm4) {
                  var pointT = JMA_Int_Points[Number(elm4.Code)];
                  stData.push({
                    lat: pointT ? pointT.y : null,
                    lng: pointT ? pointT.x : null,
                    name: elm4.Name,
                    int: elm4.Int,
                  });
                });
              }
              cityData.push({
                name: elm3.Name,
                int: elm3.MaxInt,
                station: stData,
              });
            });
          }
          areaData.push({ name: elm2.Name, int: elm2.MaxInt, city: cityData });
        });
      }
      IntData.push({ name: elm.Name, int: elm.MaxInt, area: areaData });
    });
  }

  ConvertEQInfo({
    category: json.Head?.Title,
    status: json.Control?.Status,
    reportTime: json.Head?.ReportDateTime,
    originTime: originTimeTmp,
    maxI: maxIntTmp,
    mag: magnitudeTmp,
    lat: LatTmp,
    lng: LngTmp,
    depth: depthTmp,
    epiCenter: epiCenterTmp,
    comment: commentText,
    cancel: cancelTmp,
    IntData: IntData,
  });
}

var Int0T = ["any"];
var Int1T = ["any"];
var Int2T = ["any"];
var Int3T = ["any"];
var Int4T = ["any"];
var Int5mT = ["any"];
var Int5pT = ["any"];
var Int6mT = ["any"];
var Int6pT = ["any"];
var Int7T = ["any"];

var LgInt1T = ["any"];
var LgInt2T = ["any"];
var LgInt3T = ["any"];
var LgInt4T = ["any"];

function mapFillReset() {
  Int0T = ["any"];
  Int1T = ["any"];
  Int2T = ["any"];
  Int3T = ["any"];
  Int4T = ["any"];
  Int5mT = ["any"];
  Int5pT = ["any"];
  Int6mT = ["any"];
  Int6pT = ["any"];
  Int7T = ["any"];
  if (!map || !map.loaded()) return;
  map.setFilter("Int0", ["==", "name", ""]);
  map.setFilter("Int1", ["==", "name", ""]);
  map.setFilter("Int2", ["==", "name", ""]);
  map.setFilter("Int3", ["==", "name", ""]);
  map.setFilter("Int4", ["==", "name", ""]);
  map.setFilter("Int5-", ["==", "name", ""]);
  map.setFilter("Int5+", ["==", "name", ""]);
  map.setFilter("Int6-", ["==", "name", ""]);
  map.setFilter("Int6+", ["==", "name", ""]);
  map.setFilter("Int7", ["==", "name", ""]);
}
function mapFillResetL() {
  LgInt1T = ["any"];
  LgInt2T = ["any"];
  LgInt3T = ["any"];
  LgInt4T = ["any"];
  if (!map.loaded()) return;
  map.setFilter("LgInt1", ["==", "name", ""]);
  map.setFilter("LgInt2", ["==", "name", ""]);
  map.setFilter("LgInt3", ["==", "name", ""]);
  map.setFilter("LgInt4", ["==", "name", ""]);
}

function mapFillDraw() {
  if (!map) return;
  map.setFilter("Int0", Int0T);
  map.setFilter("Int1", Int1T);
  map.setFilter("Int2", Int2T);
  map.setFilter("Int3", Int3T);
  map.setFilter("Int4", Int4T);
  map.setFilter("Int5-", Int5mT);
  map.setFilter("Int5+", Int5pT);
  map.setFilter("Int6-", Int6mT);
  map.setFilter("Int6+", Int6pT);
  map.setFilter("Int7", Int7T);

  map.setFilter("LgInt1", LgInt1T);
  map.setFilter("LgInt2", LgInt2T);
  map.setFilter("LgInt3", LgInt3T);
  map.setFilter("LgInt4", LgInt4T);

  estimated_intensity_map_layers.forEach(function (elm2) {
    if (map.getLayer(elm2))
      map.setLayoutProperty(
        elm2,
        "visibility", estShindoMapDraw && MapFill ? "visible" : "none"
      );
  });

  ["Int0", "Int1", "Int2", "Int3", "Int4", "Int5-", "Int5+", "Int6-", "Int6+", "Int7",].forEach(function (elm2) {
    map.setLayoutProperty(
      elm2,
      "visibility", ShindoMapDraw && MapFill ? "visible" : "none"
    );
  });
  ["LgInt1", "LgInt2", "LgInt3", "LgInt4"].forEach(function (elm2) {
    map.setLayoutProperty(
      elm2,
      "visibility", LgIntMapDraw && MapFill ? "visible" : "none"
    );
  });
}

function mapZoomReset(forced) {
  try {
    if (!movedByUser || forced) {
      map.fitBounds(ZoomBounds,
        { padding: 60, maxZoom: 7, animate: false }
      );
    }
  } catch {
    return;
  }
}

var intensityIcons = [];
var intensityIcons_st = [];
//都道府県ごとの情報描画（リスト）
var ShindoFragment;
function add_Pref_info(name, maxInt) {
  var newDiv = document.createElement("div");
  var color1 = NormalizeShindo(maxInt, 2);
  newDiv.innerHTML = `<span aria-hidden='true'></span><div style='background:${color1[0]};color:${color1[1]};' aria-hidden='true'>${maxInt}</div>${name}`;
  newDiv.classList.add("ShindoItem", "ShindoItem1");
  newDiv.setAttribute("tabindex", 0);
  newDiv.setAttribute("aria-label", `${name}、震度${NormalizeShindo(maxInt, 1)}`);
  newDiv.setAttribute("aria-expanded", "false");
  newDiv.setAttribute("role", "treeitem");
  newDiv.addEventListener("click", function () {
    this.classList.toggle("has-open");
    this.nextElementSibling.classList.toggle("open");
    this.setAttribute("aria-expanded", String(this.nextElementSibling.classList.contains("open")));
  });

  var newDiv2 = document.createElement("div");
  newDiv2.innerHTML = "<div></div>";
  newDiv2.classList.add("WrapLevel1", "close");
  newDiv2.setAttribute("id", `WrapLevel1_${name}`);
  newDiv2.setAttribute("role", "group");
  newDiv.setAttribute("aria-controls", `WrapLevel1_${name}`);
  ShindoFragment.append(newDiv, newDiv2);

  document.getElementById("splash").style.display = "none";
}
//細分区域ごとの情報描画（リスト・地図塗りつぶし・地図プロット）
function add_Area_info(name, maxInt) {
  var wrap = ShindoFragment.querySelectorAll(".WrapLevel1");

  var newDiv = document.createElement("div");
  var color = NormalizeShindo(maxInt, 2);
  newDiv.innerHTML = `<span aria-hidden='true'></span><div style='background:${color[0]};color:${color[1]};' aria-hidden='true'>${maxInt}</div>${name}`;
  newDiv.classList.add("ShindoItem", "ShindoItem2");
  newDiv.setAttribute("tabindex", 0);
  newDiv.setAttribute("aria-label", `細分区域 ${name}、震度${NormalizeShindo(maxInt, 1)}`);
  newDiv.setAttribute("title", `細分区域：${name}`);
  newDiv.setAttribute("aria-expanded", "false");
  newDiv.setAttribute("role", "treeitem");
  newDiv.addEventListener("click", function () {
    this.classList.toggle("has-open");
    this.nextElementSibling.classList.toggle("open");
    this.setAttribute("aria-expanded", String(this.nextElementSibling.classList.contains("open")));
  });

  var newDiv2 = document.createElement("div");
  newDiv2.innerHTML = "<div></div>";
  newDiv2.classList.add("WrapLevel2", "close");
  newDiv2.setAttribute("id", `WrapLevel2_${name}`);
  newDiv2.setAttribute("role", "group");
  newDiv.setAttribute("aria-controls", `WrapLevel2_${name}`);

  wrap[wrap.length - 1].append(newDiv, newDiv2);

  if (name == config.home.Section) {
    var newDiv3 = document.createElement("div");
    newDiv3.innerHTML = `<span aria-hidden='true'></span><div style='background:${color[0]};color:${color[1]};' aria-hidden='true'>${maxInt}</div>${name}`;
    newDiv3.classList.add("ShindoItem", "ShindoItem2");
    newDiv3.setAttribute("tabindex", 0);

    var homeName = config.home.name ? config.home.name : "現在地";
    newDiv3.setAttribute("aria-label", `${homeName}エリアの ${name}、震度${NormalizeShindo(maxInt, 1)}`);
    newDiv3.setAttribute("title", `細分区域（${homeName}周辺）：${name}`);

    document.getElementById("homeShindo")?.replaceChildren();
    document.getElementById("homeShindoWrap").style.display = "block";
    document.getElementById("homeShindo").appendChild(newDiv3);
  }

  var pointLocation = EQIAreaLoc[name];
  if (pointLocation) {
    var maxIntStr = NormalizeShindo(maxInt, 1);

    var icon = {
      "type": "Feature",
      "properties": { int: NormalizeShindo(maxInt), intStr: maxIntStr, name: name, zIndex: NormalizeShindo(maxInt, 5) },
      "geometry": {
        "coordinates": pointLocation,
        "type": "Point"
      }
    }
    intensityIcons.push(icon);

    if (ZoomBounds) ZoomBounds.extend(pointLocation);
  }

  switch (maxInt) {
    case "0":
      Int0T.push(["==", "name", name]);
      break;
    case "1":
      Int1T.push(["==", "name", name]);
      break;
    case "2":
      Int2T.push(["==", "name", name]);
      break;
    case "3":
      Int3T.push(["==", "name", name]);
      break;
    case "4":
      Int4T.push(["==", "name", name]);
      break;
    case "5-":
      Int5mT.push(["==", "name", name]);
      break;
    case "5+":
      Int5pT.push(["==", "name", name]);
      break;
    case "6-":
      Int6mT.push(["==", "name", name]);
      break;
    case "6+":
      Int6pT.push(["==", "name", name]);
      break;
    case "7":
      Int7T.push(["==", "name", name]);
      break;
    default:
      break;
  }
}
//町ごとの情報描画（リスト）
function add_City_info(name, maxInt) {
  var wrap2 = ShindoFragment.querySelectorAll(".WrapLevel2");

  var newDiv = document.createElement("div");
  if (name) {
    var color3 = NormalizeShindo(maxInt, 2);
    newDiv.innerHTML = `<span aria-hidden='true'></span><div style='background:${color3[0]};color:${color3[1]};' aria-hidden='true'>${maxInt}</div>${name}`;
    newDiv.classList.add("ShindoItem", "ShindoItem3");
    newDiv.setAttribute("tabindex", 0);
    newDiv.setAttribute("aria-label", `市区町村 ${name}、震度${NormalizeShindo(maxInt, 1)}`);
    newDiv.setAttribute("title", `市区町村：${name}`);
    newDiv.setAttribute("aria-expanded", "false");
    newDiv.setAttribute("role", "treeitem");
    newDiv.addEventListener("click", function () {
      this.classList.toggle("has-open");
      this.nextElementSibling.classList.toggle("open");
      this.setAttribute("aria-expanded", String(this.nextElementSibling.classList.contains("open")));
    });
  }

  var newDiv2 = document.createElement("div");
  newDiv2.innerHTML = "<div></div>";
  newDiv2.classList.add("WrapLevel3");
  if (name) {
    newDiv2.classList.add("close");
    newDiv2.setAttribute("id", `WrapLevel2_${name}`);
    newDiv2.setAttribute("role", "group");
    newDiv.setAttribute("aria-controls", `WrapLevel2_${name}`);
  }
  wrap2[wrap2.length - 1].append(newDiv, newDiv2);
}
//観測点ごとの情報描画（リスト・地図プロット）
function add_IntensityStation_info(lat, lng, name, int) {
  var wrap3 = ShindoFragment.querySelectorAll(".WrapLevel3");

  var intStr = NormalizeShindo(int);
  var intStrLong = NormalizeShindo(int, 1);

  var newDiv = document.createElement("div");
  var color4 = NormalizeShindo(int, 2);
  newDiv.innerHTML = `<span aria-hidden='true'></span><div style='background:${color4[0]};color:${color4[1]};' aria-hidden='true'>${intStr}</div>${name}`;
  newDiv.classList.add("ShindoItem", "ShindoItem4");
  newDiv.setAttribute("tabindex", 0);
  newDiv.setAttribute("aria-label", `観測点 ${name}、震度${NormalizeShindo(int, 1)} `);
  newDiv.setAttribute("title", `観測点：${name} \nクリックで地図を観測点に移動`);
  newDiv.setAttribute("role", "treeitem");

  if (lat !== null && lng !== null) {
    var icon = {
      "type": "Feature",
      "properties": { int: NormalizeShindo(int), intStr: intStr, name: name, zIndex: NormalizeShindo(int, 5) },
      "geometry": {
        "coordinates": [lng, lat],
        "type": "Point"
      }
    }
    intensityIcons_st.push(icon);
    if (ZoomBounds) ZoomBounds.extend([lng, lat]);
  }

  newDiv.addEventListener("click", function () {
    if (!lat || !lng) return;
    map.flyTo({ center: [lng, lat], zoom: 11, duration: 800 });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

    if (icon) Int_Sta_Popup({ features: [icon] });
  });

  wrap3[wrap3.length - 1].append(newDiv);
}

var WaitingToDraw = null;
const DrawIntensity = throttle(function () {
  if (WaitingToDraw) var data = WaitingToDraw;
  else return;

  var has_StaShindo = false;
  intensityIcons = [];
  intensityIcons_st = [];
  document.getElementById("Shindo")?.replaceChildren();
  document.getElementById("ShindoWrap").style.display = "inline-block";
  document.getElementById("Shindo").style.display = "block";
  mapFillReset();

  ShindoFragment = document.createDocumentFragment();
  data.forEach(function (elm) {
    add_Pref_info(elm.name, elm.int);
    if (elm.area) {
      elm.area.forEach(function (elm2) {
        add_Area_info(elm2.name, elm2.int);
        if (elm2.city && elm2.city.length) {
          elm2.city.forEach(function (elm3) {
            add_City_info(elm3.name, elm3.int);
            if (elm3.station) {
              elm3.station.forEach(function (elm4) {
                has_StaShindo = true;
                add_IntensityStation_info(elm4.lat, elm4.lng, elm4.name, elm4.int);
              });
            }
          });
        } else if (elm2.station) {
          add_City_info("", "");
          elm2.station.forEach(function (elm4) {
            has_StaShindo = true;
            add_IntensityStation_info(elm4.lat, elm4.lng, elm4.name, elm4.int);
          });
        }
      });
    }
  });

  if (map && map.getSource("int_icon")) {
    map.getSource("int_icon").setData({
      "type": "FeatureCollection",
      "features": intensityIcons
    });
  }
  if (map && map.getSource("int_sta_icon")) map.getSource("int_sta_icon").setData({
    "type": "FeatureCollection",
    "features": intensityIcons_st
  });

  document.getElementById("Shindo").appendChild(ShindoFragment);

  if (has_StaShindo) mapContainer.classList.add("has_StaShindo");
  else mapContainer.classList.remove("has_StaShindo");

  mapFillDraw();
}, 500);

function DrawLgIntensity(data) {
  data = data || [];
  LgIntIcons = [];
  LgIntIcons_st = [];
  document.getElementById("LngInt")?.replaceChildren();
  if (data?.length) {
    document.getElementById("ShindoWrap").style.display = "inline-block";
    document.getElementById("lngintListWrap").style.display = "block";
  }
  mapFillResetL();

  LgIntFragment = document.createDocumentFragment();
  data.forEach(function (elm) {
    add_Pref_infoL(elm.name, elm.lgint);
    if (elm.area) {
      elm.area.forEach(function (elm2) {
        add_Area_infoL(elm2.name, elm2.lgint);
        if (elm2.station) {
          elm2.station.forEach(function (elm4) {
            add_IntensityStation_infoL(elm4.lat, elm4.lng, elm4.name, elm4.lgint);
          });
        }
      });
    }
  });
  if (map.getSource("lgint_icon")) {
    map.getSource("lgint_icon").setData({
      "type": "FeatureCollection",
      "features": LgIntIcons
    });
  }
  if (map.getSource("lgint_sta_icon")) {
    map.getSource("lgint_sta_icon").setData({
      "type": "FeatureCollection",
      "features": LgIntIcons_st
    });
  }

  document.getElementById("LngInt").appendChild(LgIntFragment);
  mapFillDraw();
}

var LgIntIcons = [];
var LgIntIcons_st = [];
//都道府県ごとの情報描画（リスト）
var LgIntFragment;
function add_Pref_infoL(name, lngInt) {
  var newDiv = document.createElement("div");
  var color1 = LgIntConvert(lngInt);

  newDiv.innerHTML = `<span aria-hidden='true'></span><div style='background:${color1[0]};color:${color1[1]};' aria-hidden='true'>${lngInt}</div>${name}`;
  newDiv.classList.add("ShindoItemL", "ShindoItem1L");
  newDiv.setAttribute("tabindex", 0);
  newDiv.setAttribute("aria-label", `${name}、長周期地震動階級${lngInt} `);
  newDiv.setAttribute("aria-expanded", "false");
  newDiv.setAttribute("role", "treeitem");
  newDiv.addEventListener("click", function () {
    this.classList.toggle("has-open");
    this.nextElementSibling.classList.toggle("open");
    this.setAttribute("aria-expanded", String(this.nextElementSibling.classList.contains("open")));
  });

  var newDiv2 = document.createElement("div");
  newDiv2.innerHTML = "<div></div>";
  newDiv2.classList.add("WrapLevel1L", "close");
  newDiv2.setAttribute("id", `WrapLevel1L_${name}`);
  newDiv2.setAttribute("role", "group");
  newDiv.setAttribute("aria-controls", `WrapLevel1L_${name}`);
  LgIntFragment.append(newDiv, newDiv2);

  document.getElementById("splash").style.display = "none";
}
//細分区域ごとの情報描画（リスト・地図塗りつぶし・地図プロット）
function add_Area_infoL(name, maxInt) {
  var wrap = LgIntFragment.querySelectorAll(".WrapLevel1L");
  var color = LgIntConvert(maxInt);

  var newDiv = document.createElement("div");
  newDiv.innerHTML = `<span aria-hidden='true'></span><div style='background:${color[0]};color:${color[1]};' aria-hidden='true'>${maxInt}</div>${name}`;
  newDiv.classList.add("ShindoItemL", "ShindoItem2L");
  newDiv.setAttribute("tabindex", 0);
  newDiv.setAttribute("aria-label", `細分区域 ${name}、長周期地震動階級${maxInt} `);
  newDiv.setAttribute("title", `細分区域：${name} `);
  newDiv.setAttribute("aria-expanded", "false");
  newDiv.setAttribute("role", "treeitem");
  newDiv.addEventListener("click", function () {
    this.classList.toggle("has-open");
    this.nextElementSibling.classList.toggle("open");
    this.setAttribute("aria-expanded", String(this.nextElementSibling.classList.contains("open")));
  });

  var newDiv2 = document.createElement("div");
  newDiv2.innerHTML = "<div></div>";
  newDiv2.classList.add("WrapLevel2L", "close");
  newDiv2.setAttribute("id", `WrapLevel2L_${name}`);
  newDiv2.setAttribute("role", "group");
  newDiv.setAttribute("aria-controls", `WrapLevel2L_${name}`);

  wrap[wrap.length - 1].append(newDiv, newDiv2);

  if (name == config.home.Section) {
    var newDiv3 = document.createElement("div");
    newDiv3.innerHTML = `<span aria-hidden='true'></span><div style='background:${color[0]};color:${color[1]};' aria-hidden='true'>${maxInt}</div>${name}`;
    newDiv3.classList.add("ShindoItemL", "ShindoItem2L");
    newDiv3.setAttribute("tabindex", 0);
    var homeName = config.home.name ? config.home.name : "現在地";
    newDiv3.setAttribute("aria-label", `${homeName}エリアの ${name}、長周期地震動階級${maxInt} `);
    newDiv3.setAttribute("title", `細分区域（${homeName} 周辺）：${name} `);

    document.getElementById("homeShindoL")?.replaceChildren();
    document.getElementById("homeShindoWrap").style.display = "block";
    document.getElementById("homeShindoL").appendChild(newDiv3);
  }

  var pointLocation = EQIAreaLoc[name];
  if (pointLocation) {
    var lgint_num = Number(maxInt) || 0;
    var icon = {
      "type": "Feature",
      "properties": { lgint: maxInt, lgintStr: maxInt, name: name, zIndex: lgint_num },
      "geometry": {
        "coordinates": pointLocation,
        "type": "Point"
      }
    }

    LgIntIcons.push(icon);
    if (ZoomBounds) ZoomBounds.extend(pointLocation);
  }

  switch (maxInt) {
    case "1":
      LgInt1T.push(["==", "name", name]);
      break;
    case "2":
      LgInt2T.push(["==", "name", name]);
      break;
    case "3":
      LgInt3T.push(["==", "name", name]);
      break;
    case "4":
      LgInt4T.push(["==", "name", name]);
      break;
    default:
      break;
  }
}
//観測点ごとの情報描画（リスト・地図プロット）
function add_IntensityStation_infoL(lat, lng, name, int) {
  var wrap3 = LgIntFragment.querySelectorAll(".WrapLevel2L");

  var color4 = LgIntConvert(int, 2);
  var intStr = int;

  var newDiv = document.createElement("div");
  newDiv.innerHTML = `<span aria-hidden='true'></span><div style='background:${color4[0]};color:${color4[1]};' aria-hidden='true'>${int}</div>${name}`;
  newDiv.classList.add("ShindoItemL", "ShindoItem4L");
  newDiv.setAttribute("tabindex", 0);
  newDiv.setAttribute("aria-label", `観測点 ${name}、長周期地震動階級${int} `);
  newDiv.setAttribute("title", `観測点：${name} \nクリックで地図を観測点に移動`);
  newDiv.setAttribute("aria-expanded", "false");
  newDiv.setAttribute("role", "treeitem");
  wrap3[wrap3.length - 1]?.append(newDiv);

  if (lat !== null && lng !== null) {
    var lgint_num = Number(int) || 0;
    var icon = {
      "type": "Feature",
      "properties": { lgint: int, lgintStr: int, name: name, zIndex: lgint_num },
      "geometry": {
        "coordinates": [lng, lat],
        "type": "Point"
      }
    }
    LgIntIcons_st.push(icon);

    if (ZoomBounds) ZoomBounds.extend([lng, lat]);
  }


  newDiv.addEventListener("click", function () {
    map.flyTo({ center: [lng, lat], zoom: 11, duration: 800 });

    if (icon) LgInt_Sta_Popup({ features: [icon] });
  });
}

var EQInfoMarged = {};
var EQInfoData = [];
//地震情報マージ
function ConvertEQInfo(data) {
  // 電文の取得が地図の初期化より先に完了する場合は、load後に反映する。
  if (!mapReady) {
    pendingEQInfo.push(data);
    return;
  }
  data.comment = normalizeComment(data.comment);
  var sameData = EQInfoData.find(function (elm) {
    if (elm.category !== data.category) return false;
    if (Number(new Date(elm.reportTime)) !== Number(new Date(data.reportTime))) return false;
    if (elm.ControlDateTime && data.ControlDateTime) {
      return Number(new Date(elm.ControlDateTime)) === Number(new Date(data.ControlDateTime));
    }
    return !elm.ControlDateTime && !data.ControlDateTime;
  });
  if (sameData) {
    // 同一報の別受信元からの情報を相互補完
    var syncKeys = ["status", "originTime", "maxI", "mag", "magType", "lat", "lng", "depth", "epiCenter"];
    syncKeys.forEach(function (key) {
      var val = data[key];
      if (!Boolean2(val)) return;
      if (key === "maxI" && val === "?") return;
      if (key === "mag" && (val === "Ｍ不明" || val === "NaN" || Number.isNaN(val))) return;
      sameData[key] = val;
    });
    if (data.comment) sameData.comment = data.comment;
    if (Boolean2(data.IntData)) sameData.IntData = data.IntData;
    if (Boolean2(data.LngIntData)) sameData.LngIntData = data.LngIntData;
    if (data.cancel !== undefined && data.cancel !== null) sameData.cancel = data.cancel;
  } else {
    EQInfoData.push(data);
  }

  var sortByReportDT = function (a, b) {
    var diff = new Date(a.reportTime) - new Date(b.reportTime);
    return diff !== 0 ? diff : (new Date(a.ControlDateTime || 0) - new Date(b.ControlDateTime || 0));
    //reportDateTime→ControlDateTimeでソート　ControlDT空、ReportDT重複（分単位のため）の回避
  };
  var EQI_EEW = EQInfoData.filter((e) => { return e.category == "EEW" }).sort(sortByReportDT);
  var EQI_NOT_EEW = EQInfoData.filter((e) => { return e.category != "EEW" }).sort(sortByReportDT);
  EQInfoData = [...EQI_EEW, ...EQI_NOT_EEW];

  EQInfoData.forEach(function (elm, index) {
    if (elm.cancel) {
      EQInfoData.slice(0, index).forEach(function (elm2, index2) {
        var sameType = (elm2.controlTitle && elm.controlTitle) ? (elm2.controlTitle == elm.controlTitle) : (elm2.category == elm.category);
        var sameStatus = !elm2.status || !elm.status || (elm2.status == elm.status);
        if (sameType && sameStatus) EQInfoData[index2].cancel = true;
      });
    }
  });

  var EQInfoTmp = {};
  EQInfoData.forEach(function (elm) {
    var infoTypeTmp;
    if (elm.category == "EEW") infoTypeTmp = "type-1";
    else if (elm.category == "震度速報") infoTypeTmp = "type-2";
    else if (elm.category == "震源に関する情報") infoTypeTmp = "type-3";
    else if (elm.category == "震源・震度情報") infoTypeTmp = "type-4-1";
    else if (elm.category == "遠地地震に関する情報") infoTypeTmp = "type-4-2";
    else if (elm.category == "顕著な地震の震源要素更新のお知らせ") infoTypeTmp = "type-5";
    else if (elm.category == "津波") infoTypeTmp = "type-8";

    if (elm.cancel) InfoType_remove(infoTypeTmp);
    else InfoType_add(infoTypeTmp);


    if (!config.Info.EQInfo.showtraining && elm.status == "訓練") return;
    if (!config.Info.EQInfo.showTest && elm.status == "試験") return;

    //EEW以外の情報が既に入っているとき、EEWによる情報を破棄
    if (elm.category == "EEW" && EQInfoTmp.EEW == false) return;
    else if (elm.category == "EEW") EQInfoTmp.EEW = true;
    else if (elm.category != "EEW" && EQInfoTmp.EEW == true) {
      //EEW以外の情報が入ってきたとき、EEWによる情報を破棄
      EQInfoTmp.EEW = false;
      EQInfoTmp = {};
    }

    if (!elm.cancel) {
      var keys = ["category", "status", "reportTime", "originTime", "maxI", "mag", "magType", "lat", "lng", "depth", "epiCenter"];
      keys.forEach((key) => {
        var val = elm[key];
        if (val === undefined) return;
        if (key === "maxI" && val === "?") val = null;
        if (key === "mag" && (val === "NaN" || Number.isNaN(val))) val = null;
        EQInfoTmp[key] = val;
      });

      if (elm.comment) EQInfoTmp.comment = elm.comment;

      if (Array.isArray(elm.LngIntData) && elm.LngIntData.length > 0) EQInfoTmp.LngIntData = elm.LngIntData;
    }
  });

  //長周期のデータを先に追加し、長周期以外を後から追加することで、長周期以外のものを優先
  EQInfoData.filter((elm) => !elm.cancel && elm.category == "長周期地震動に関する観測情報").forEach(function (elm) {
    if (elm.IntData?.length || elm.IntData === null) EQInfoTmp.IntData = elm.IntData;
  });

  EQInfoData.filter((elm) => !elm.cancel && elm.category !== "長周期地震動に関する観測情報").forEach(function (elm) {
    if (elm.IntData?.length || elm.IntData === null) EQInfoTmp.IntData = elm.IntData;
  });

  EQInfoTmp.cancel = !EQInfoData.find(function (elm) {
    return !elm.cancel;
  });

  EQInfoMarged = EQInfoTmp;

  WaitingToDraw = EQInfoMarged.IntData || [];
  DrawIntensity();

  if (Array.isArray(EQInfoMarged.LngIntData) && EQInfoMarged.LngIntData.length > 0) {
    document.getElementById("LgInt_radioWrap").style.display = "block";
    InfoType_add("type-7");
    DrawLgIntensity(EQInfoMarged.LngIntData);
  } else {
    DrawLgIntensity([]);
    document.getElementById("lngintListWrap").style.display = "none";
  }

  document.getElementById("cancelled").style.display = EQInfoMarged.cancel ? "flex" : "none";

  var keys = ["originTime", "maxI", "mag", "lat", "lng", "epiCenter", "depth"];
  keys.forEach((key) => {
    EQInfo[key] = EQInfoMarged[key];
  });

  if (EQInfo.originTime) data_time.innerText = NormalizeDate(4, EQInfo.originTime);
  else data_time.innerText = "不明";

  if (EQInfo.maxI) {
    data_maxI.innerText = NormalizeShindo(EQInfo.maxI, 1);
    data_maxI.style.borderBottom = `solid 2px ${NormalizeShindo(EQInfo.maxI, 2)[0]}`;
  } else {
    data_maxI.innerText = "不明";
    data_maxI.style.borderBottom = "";
  }

  if (EQInfoMarged.magType) EQInfo.magType = EQInfoMarged.magType;
  else if (!EQInfo.magType) EQInfo.magType = "M";

  if (EQInfo.mag) {
    if (EQInfo.mag === "M8超" || EQInfo.mag === "Ｍ８を超える巨大地震") {
      data_M.innerText = "Ｍ８を超える巨大地震";
    } else {
      data_M.innerText = `${EQInfo.magType} ${EQInfo.mag}`;
    }
  } else {
    data_M.innerText = "不明";
  }

  if (EQInfo.depth === 0) data_depth.innerText = "ごく浅い";
  else if (Math.abs(EQInfo.depth) >= 700) data_depth.innerText = "700km以上";
  else if (EQInfo.depth) data_depth.innerText = `${Math.abs(Math.round(EQInfo.depth))}km`;
  else data_depth.innerText = "不明";

  if (EQInfo.epiCenter) data_center.innerText = EQInfo.epiCenter;
  else data_center.innerText = "不明";

  if (EQInfoMarged.comment) {
    EQInfo.comment = EQInfoMarged.comment;

    var content = `${EQInfoMarged.comment.ForecastComment}\n${EQInfoMarged.comment.VarComment}\n${EQInfoMarged.comment.FreeFormComment}`;
    data_comment.innerHTML = content
      .replaceAll("\n", "<br>")
      .replace(/(\b(https?|ftp|file):\/\/[-A-Z0-9+&@#/%?=~_|!:,.;]*[-A-Z0-9+&@#/%=~_|])/gi, "<a href='$1'>$1</a>")
      .trim();

    var comments = [
      ...(EQInfoMarged?.comment?.ForecastComment?.split("\n") || []),
      ...(EQInfoMarged?.comment?.VarComment?.split("\n") || []),
      ...(EQInfoMarged?.comment?.FreeFormComment?.split("\n") || [])
    ];

    var TsunamiShortMsg;
    var TsunamiColor;

    for (let elm of comments) {
      switch (elm) {
        case "この地震による津波の心配はありません。":
        case "震源の近傍で小さな津波発生の可能性がありますが、被害をもたらす津波の心配はありません。":
        case "この地震により、日本の沿岸では若干の海面変動があるかもしれませんが、被害の心配はありません。":
          TsunamiShortMsg = "津波の心配 なし";
          TsunamiColor = "";
          break;
        case "この地震による日本への津波の影響はありません。":
          TsunamiShortMsg = "日本への津波 なし";
          TsunamiColor = "";
          break;
        case "津波警報等（大津波警報・津波警報あるいは津波注意報）を発表中です。":
          TsunamiShortMsg = "津波警報等 発表";
          TsunamiColor = config.color.Tsunami.TsunamiWarningColor;
          break;
        case "震源が海底の場合、津波が発生するおそれがあります。":
        case "一般的に、この規模の地震が海域の浅い領域で発生すると、津波が発生することがあります。":
          TsunamiShortMsg = "場合により津波の恐れ";
          TsunamiColor = config.color.Tsunami.TsunamiWatchColor;
          break;
        case "震源の近傍で津波発生の可能性があります。":
          TsunamiShortMsg = "震源付近で津波の恐れ";
          TsunamiColor = config.color.Tsunami.TsunamiWatchColor;
          break;
        case "今後の情報に注意してください。":
        case "日本への津波の有無については現在調査中です。":
          TsunamiShortMsg = "今後の情報に注意";
          TsunamiColor = config.color.Tsunami.TsunamiWatchColor;
          break;
        case "太平洋の広域に津波発生の可能性があります。":
        case "太平洋で津波発生の可能性があります。":
        case "北西太平洋で津波発生の可能性があります。":
          TsunamiShortMsg = "太平洋で津波の恐れ";
          TsunamiColor = config.color.Tsunami.TsunamiWatchColor;
          break;
        case "インド洋の広域に津波発生の可能性があります。":
        case "インド洋で津波発生の可能性があります。":
          TsunamiShortMsg = "インド洋で津波の恐れ";
          TsunamiColor = config.color.Tsunami.TsunamiWatchColor;
          break;
      }
    }
    if (TsunamiShortMsg) {
      document.getElementById("TsunamiShortMsg_Wrap").style.display = "block";
      document.getElementById("TsunamiShortMsg_Wrap").style.borderColor = TsunamiColor;
      document.getElementById("TsunamiShortMsg_Wrap").style.borderWidth = TsunamiColor ? "2px" : "";
      document.getElementById("TsunamiShortMsg_Wrap").style.color = TsunamiColor ? "#FFF" : "";
      document.getElementById("TsunamiShortMsg").innerText = TsunamiShortMsg;
    } else {
      document.getElementById("TsunamiShortMsg_Wrap").style.display = "none";
      document.getElementById("TsunamiShortMsg").innerText = "";
    }
  } else {
    data_comment.innerHTML = "";
    document.getElementById("TsunamiShortMsg_Wrap").style.display = "none";
    document.getElementById("TsunamiShortMsg").innerText = "";
  }

  if (Boolean2(EQInfoMarged.lat) && Boolean2(EQInfoMarged.lng)) {
    if (ZoomBounds) ZoomBounds.extend([EQInfoMarged.lng, EQInfoMarged.lat]);

    if (!ESmarkerElm) {
      const img = document.createElement("img");
      img.src = "./img/epicenter.svg";
      img.classList.add("epicenterIcon");

      var content = `<div class='popupContent'><div class='epicenterTitle'>震央</div><div class='pointName'>${EQInfo.epiCenter}</div></div>`;
      var ESPopup = new maplibregl.Popup({ offset: [0, -17] }).setHTML(content);
      ESmarkerElm = new maplibregl.Marker({ element: img })
        .setLngLat([EQInfoMarged.lng, EQInfoMarged.lat])
        .setPopup(ESPopup)
        .addTo(map);
      ESmarkerElm.getElement().removeAttribute("tabindex");
      ESmarkerElm.getElement().setAttribute("aria-hidden", true);
    } else ESmarkerElm.setLngLat([EQInfoMarged.lng, EQInfoMarged.lat]);
  } else if (ESmarkerElm) {
    ESmarkerElm.remove();
    ESmarkerElm = null;
  }

  mapZoomReset();

  document.getElementById("splash").style.display = "none";
}

function normalizeComment(comment) {
  if (!comment) return null;
  if (typeof comment === "string") {
    return comment.trim() ? { ForecastComment: comment, VarComment: "", FreeFormComment: "" } : null;
  }
  if (typeof comment !== "object") return null;
  var normalized = {
    ForecastComment: comment.ForecastComment ?? "",
    VarComment: comment.VarComment ?? "",
    FreeFormComment: comment.FreeFormComment ?? "",
  };
  return (Boolean2(normalized.ForecastComment) || Boolean2(normalized.VarComment) || Boolean2(normalized.FreeFormComment))
    ? normalized
    : null;
}

//↓震度情報タブUI↓
document.getElementById("AllOpen").addEventListener("click", function () {
  document.querySelectorAll(".ShindoItem1,.ShindoItem2,.ShindoItem3")
    .forEach(function (elm) {
      elm.classList.add("has-open");
    });
  document.querySelectorAll(".WrapLevel1,.WrapLevel2,.WrapLevel3")
    .forEach(function (elm) {
      elm.classList.add("open");
    });
});
document.getElementById("AllClose").addEventListener("click", function () {
  document.querySelectorAll(".ShindoItem1,.ShindoItem2,.ShindoItem3")
    .forEach(function (elm) {
      elm.classList.remove("has-open");
    });
  document.querySelectorAll(".WrapLevel1,.WrapLevel2,.WrapLevel3")
    .forEach(function (elm) {
      elm.classList.remove("open");
    });
});

document.getElementById("AllOpenL").addEventListener("click", function () {
  document.querySelectorAll(".ShindoItem1L,.ShindoItem2L,.ShindoItem3L")
    .forEach(function (elm) {
      elm.classList.add("has-open");
    });
  document.querySelectorAll(".WrapLevel1L,.WrapLevel2L,.WrapLevel3L")
    .forEach(function (elm) {
      elm.classList.add("open");
    });
});
document.getElementById("AllCloseL").addEventListener("click", function () {
  document.querySelectorAll(".ShindoItem1L,.ShindoItem2L,.ShindoItem3L")
    .forEach(function (elm) {
      elm.classList.remove("has-open");
    });
  document.querySelectorAll(".WrapLevel1L,.WrapLevel2L,.WrapLevel3L")
    .forEach(function (elm) {
      elm.classList.remove("open");
    });
});

function InfoType_add(type) {
  var card = document.getElementById(type);
  if (card) {
    card.style.display = "inline-block";
    card.classList.remove("disabled");
  }
  if (type == "type-1") document.getElementById("EEWCaption").style.display = "block";
  else document.getElementById("EEWCaption").style.display = "none";

  switch (type) {
    case "type-4-1":
      InfoType_remove("type-1");
      InfoType_remove("type-2");
      InfoType_remove("type-3");
      break;
    case "type-4-2":
      InfoType_remove("type-1");
      InfoType_remove("type-2");
      InfoType_remove("type-3");
      break;
    case "type-5":
      InfoType_remove("type-1");
      InfoType_remove("type-3");
      break;
    case "type-2":
    case "type-3":
      InfoType_remove("type-1");
      break;
    default:
      break;
  }
}

function InfoType_remove(type) {
  var card = document.getElementById(type)
  if (card) card.classList.add("disabled");
}

function hinanjoPopup(e) {
  var DataTmp = e.features[0].properties;
  var supportType = [];
  if (e.features[0].properties.disaster1 == 1) supportType.push("洪水");
  if (e.features[0].properties.disaster2 == 1) supportType.push("崖崩れ・土石流・地滑り");
  if (e.features[0].properties.disaster3 == 1) supportType.push("高潮");
  if (e.features[0].properties.disaster4 == 1) supportType.push("地震");
  if (e.features[0].properties.disaster5 == 1) supportType.push("津波");
  if (e.features[0].properties.disaster6 == 1) supportType.push("大規模な火事");
  if (e.features[0].properties.disaster7 == 1) supportType.push("内水氾濫");
  if (e.features[0].properties.disaster8 == 1) supportType.push("火山現象");
  supportType = supportType.join(", ");

  var content = `<div class='popupContent' ><div class='hinanjoTitle'>指定緊急避難場所</div><div class="pointName">${DataTmp.name}</div><div class='popupContent'>対応：${supportType}${DataTmp.remarks ? `<div>${DataTmp.remarks}</div>` : ""}</div></div> `
  new maplibregl.Popup({ offset: 20 })
    .setLngLat(e.lngLat)
    .setHTML(content)
    .addTo(map);
}

function radioSet(name, val) {
  document.getElementsByName(name).forEach(function (elm) {
    if (elm.value == val) elm.checked = true;
  });
}

function Boolean2(elm) {
  return Boolean(elm !== null && elm !== undefined && elm !== "" && !Number.isNaN(elm) && elm != "Invalid Date" && (!Array.isArray(elm) || elm.length > 0) && elm || elm === 0);
}

function parse_LatLngDepth(str) {
  try {
    const matches = String(str).match(/[+-]\d+(?:\.\d+)?/g);
    return matches ? ["", ...matches] : [];
  } catch {
    return [];
  }
}
function throttle(cb, delay = 1000) {
  let shouldWait = false
  let waitingArgs
  const timeoutFunc = () => {
    if (waitingArgs == null) {
      shouldWait = false
    } else {
      cb(...waitingArgs)
      waitingArgs = null
      setTimeout(timeoutFunc, delay)
    }
  }

  return (...args) => {
    if (shouldWait) {
      waitingArgs = args
      return
    }

    cb(...args)
    shouldWait = true
    setTimeout(timeoutFunc, delay)
  }
}
