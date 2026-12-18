import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../src/js/tsunamiDetail.js", import.meta.url), "utf8");
const mainSource = readFileSync(new URL("../src/js/mainWindow.js", import.meta.url), "utf8");

describe("tsunamiDetail.js - Compound Condition formatting tests", () => {
  const omaxHeightSnippet = source.slice(
    source.indexOf("if (elm2.omaxHeight) {"),
    source.indexOf("if (elm2.maxHeightRising) {")
  );

  function formatMaxHeight(elm2) {
    const context = vm.createContext({ elm2, omaxHeight: "" });
    vm.runInContext(omaxHeightSnippet, context);
    return context.omaxHeight;
  }

  it("preserves '欠測' in compound condition '微弱　欠測'", () => {
    assert.equal(formatMaxHeight({ omaxHeight: null, maxHeightCondition: "微弱　欠測" }), "微弱　欠測");
  });

  it("preserves '欠測' in compound condition '観測中　欠測'", () => {
    assert.equal(formatMaxHeight({ omaxHeight: null, maxHeightCondition: "観測中　欠測" }), "観測中　欠測");
  });

  it("formats single conditions correctly", () => {
    assert.equal(formatMaxHeight({ omaxHeight: null, maxHeightCondition: "観測中" }), "観測中");
    assert.equal(formatMaxHeight({ omaxHeight: null, maxHeightCondition: "微弱" }), "微弱");
    assert.equal(formatMaxHeight({ omaxHeight: null, maxHeightCondition: "欠測" }), "欠測");
  });

  it("preserves numeric omaxHeight as-is without appending conditions", () => {
    assert.equal(formatMaxHeight({ omaxHeight: "0.5m", maxHeightCondition: null }), "0.5m");
    assert.equal(formatMaxHeight({ omaxHeight: "3.2m以上", maxHeightCondition: "重要　欠測" }), "3.2m以上");
    assert.equal(formatMaxHeight({ omaxHeight: "5.5m以上", maxHeightCondition: "重要" }), "5.5m以上");
  });

  it("applies identical logic in mainWindow.js", () => {
    const mainSnippet = mainSource.slice(
      mainSource.lastIndexOf("if (elm2.omaxHeight) {"),
      mainSource.indexOf("if (elm2.maxHeightTime) {")
    );

    function formatMainMaxHeight(elm2) {
      const context = vm.createContext({ elm2, omaxHeight: "" });
      vm.runInContext(mainSnippet, context);
      return context.omaxHeight;
    }

    assert.equal(formatMainMaxHeight({ omaxHeight: null, maxHeightCondition: "微弱　欠測" }), "微弱　欠測");
    assert.equal(formatMainMaxHeight({ omaxHeight: null, maxHeightCondition: "観測中　欠測" }), "観測中　欠測");
    assert.equal(formatMainMaxHeight({ omaxHeight: "3.2m以上", maxHeightCondition: "重要　欠測" }), "3.2m以上");
  });

  it("shows #revocation instead of #no-data when tsunami is cancelled or Torikeshi", () => {
    const bannerSnippet = source.slice(
      source.indexOf('var revElm = document.getElementById("revocation");'),
      source.indexOf('document.getElementById("dateTime")')
    );

    function runBanner(dataTmp) {
      const revElm = { textContent: "津波情報は解除されました。", style: { display: "none" } };
      const noDataElm = { style: { display: "none" } };
      const context = vm.createContext({
        dataTmp,
        document: {
          getElementById: (id) => (id === "revocation" ? revElm : noDataElm),
        },
      });
      vm.runInContext(bannerSnippet, context);
      return { revElm, noDataElm };
    }

    const cancelledRes = runBanner({ revocation: false, cancelled: true, Torikeshi: false, areas: [] });
    assert.equal(cancelledRes.revElm.style.display, "block");
    assert.equal(cancelledRes.revElm.textContent, "津波情報は解除されました。");
    assert.equal(cancelledRes.noDataElm.style.display, "none");

    const torikeshiRes = runBanner({ revocation: false, cancelled: false, Torikeshi: true, areas: [] });
    assert.equal(torikeshiRes.revElm.style.display, "block");
    assert.equal(torikeshiRes.revElm.textContent, "津波情報は取り消されました。");
    assert.equal(torikeshiRes.noDataElm.style.display, "none");
  });

  it("falls back to #no-data row when area grade has no matching table section (e.g. Unknown)", () => {
    const gradeSnippet = source.slice(
      source.indexOf("var gradeRow = elm.grade"),
      source.indexOf("if (config && config.home.TsunamiSect")
    );
    let inserted = null;
    const noDataElm = { before: (el) => { inserted = el; } };
    const newTr = { id: "row" };
    const context = vm.createContext({
      elm: { grade: "Unknown" },
      new_tr: newTr,
      document: {
        getElementById: (id) => (id === "no-data" ? noDataElm : null),
      },
    });
    vm.runInContext(gradeSnippet, context);
    assert.equal(inserted, newTr);
  });
});
