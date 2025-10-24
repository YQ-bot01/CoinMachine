if (typeof Promise !== "undefined" && !Promise.prototype.finally) {
  Promise.prototype.finally = function(callback) {
    const promise = this.constructor;
    return this.then(
      (value) => promise.resolve(callback()).then(() => value),
      (reason) => promise.resolve(callback()).then(() => {
        throw reason;
      })
    );
  };
}
;
if (typeof uni !== "undefined" && uni && uni.requireGlobal) {
  const global = uni.requireGlobal();
  ArrayBuffer = global.ArrayBuffer;
  Int8Array = global.Int8Array;
  Uint8Array = global.Uint8Array;
  Uint8ClampedArray = global.Uint8ClampedArray;
  Int16Array = global.Int16Array;
  Uint16Array = global.Uint16Array;
  Int32Array = global.Int32Array;
  Uint32Array = global.Uint32Array;
  Float32Array = global.Float32Array;
  Float64Array = global.Float64Array;
  BigInt64Array = global.BigInt64Array;
  BigUint64Array = global.BigUint64Array;
}
;
if (uni.restoreGlobal) {
  uni.restoreGlobal(Vue, weex, plus, setTimeout, clearTimeout, setInterval, clearInterval);
}
(function(vue) {
  "use strict";
  function formatAppLog(type, filename, ...args) {
    if (uni.__log__) {
      uni.__log__(type, filename, ...args);
    } else {
      console[type].apply(console, [...args, filename]);
    }
  }
  const _export_sfc = (sfc, props) => {
    const target = sfc.__vccOpts || sfc;
    for (const [key, val] of props) {
      target[key] = val;
    }
    return target;
  };
  const _sfc_main$1 = {
    data() {
      return {
        //接入数据
        //玩家信息
        userName: "1号玩家",
        coin: 7349,
        metal: 1500,
        ticket: 8429,
        // 字节设备号（这里写死，真实场景可换成 this.deviceId）
        devId: new Uint8Array([0, 0, 0, 0, 0, 1]),
        //投币
        sheBei: ["疯狂魔鬼城", "摇钱树", "游戏3", "游戏4"],
        //投币方式
        usetype: "icon",
        // card 刷卡,icon 投币
        //变量
        willInputIcon: 0,
        //要投出去的币的数量
        alreadyInputIcon: 0,
        //已投币
        sheBeiIndex: 0,
        showDrop: false,
        // 下拉列表开关
        selectedPs: [],
        // 选中的口 例:[1,3,7]
        counting: false,
        // 是否正在数币
        tmpCount: 0
        // 倒计时剩余币数
      };
    },
    mounted() {
      uni.$on("click", () => this.showDrop = false);
    },
    beforeDestroy() {
      uni.$off("click");
    },
    methods: {
      toggleP(i) {
        const idx = this.selectedPs.indexOf(i);
        if (idx > -1)
          this.selectedPs.splice(idx, 1);
        else
          this.selectedPs.push(i);
        this.selectedPs.sort((a, b) => a - b);
      },
      startUseIcon() {
        if (this.selectedPs.length === 0) {
          uni.showToast({
            title: "请先选择上币口！",
            icon: "none"
          });
          return;
        }
        if (this.counting)
          return;
        this.startCountDown();
      },
      /* 数币 */
      startCountDown() {
        this.willInputIcon = Math.floor(Math.random() * 900) + 100;
        this.alreadyInputIcon = 0;
        this.Distribute();
      },
      /* 分币 */
      Distribute() {
        let timer1 = setInterval(() => {
          let total = this.willInputIcon;
          let sel = this.selectedPs;
          let avg = Math.floor(total / sel.length);
          let left = total % sel.length;
          let result = {};
          sel.forEach((p, idx) => result[p] = avg + (left > idx ? 1 : 0));
          const pArr = Array.from({
            length: 10
          }, (_, i) => result[i + 1] || 0);
          const frame = this.buildCoinDownFrame(total, pArr);
          const hex = Array.from(frame, (b) => b.toString(16).padStart(2, "0").toUpperCase()).join(" ");
          formatAppLog("log", "at pages/index/index.vue:186", "下发投币报文：", hex);
          this.alreadyInputIcon = this.willInputIcon;
          this.willInputIcon = 0;
          this.selectedPs = [];
          clearInterval(timer1);
        }, 50);
      },
      // --------- 单独封装：组装 10.5.1 投币下行报文 ---------
      buildCoinDownFrame(total, pArr) {
        const seq = Date.now() % 4294967296;
        if (pArr.length !== 10)
          throw new Error("pArr 长度必须是 10");
        const data = new Uint8Array(28);
        let o = 0;
        data[o++] = seq >>> 24 & 255;
        data[o++] = seq >>> 16 & 255;
        data[o++] = seq >>> 8 & 255;
        data[o++] = seq & 255;
        data[o++] = total >>> 24 & 255;
        data[o++] = total >>> 16 & 255;
        data[o++] = total >>> 8 & 255;
        data[o++] = total & 255;
        pArr.forEach((n) => {
          data[o++] = n >>> 8 & 255;
          data[o++] = n & 255;
        });
        const frame = new Uint8Array(1 + 1 + 6 + 1 + 2 + 28 + 1);
        let i = 0;
        frame[i++] = 250;
        frame[i++] = 35;
        this.devId.forEach((b) => frame[i++] = b);
        frame[i++] = 49;
        frame[i++] = 0;
        frame[i++] = 28;
        data.forEach((b) => frame[i++] = b);
        frame[i++] = 255;
        return frame;
      }
    }
  };
  function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "panel" }, [
      vue.createElementVNode("view", { class: "header" }),
      vue.createElementVNode("view", { class: "body" }, [
        vue.createElementVNode("view", { class: "main" }, [
          vue.createCommentVNode(" 左侧信息区 "),
          vue.withDirectives(vue.createElementVNode(
            "view",
            { class: "left" },
            [
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("text", { class: "info-title" }, "会员信息")
              ]),
              vue.createCommentVNode(" 第一行 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("view", { class: "key" }, "姓名："),
                vue.createElementVNode(
                  "view",
                  { class: "value-static" },
                  vue.toDisplayString($data.userName),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("view", { class: "key" }, "代币："),
                vue.createElementVNode(
                  "view",
                  { class: "value-static" },
                  vue.toDisplayString($data.coin),
                  1
                  /* TEXT */
                )
              ]),
              vue.createCommentVNode(" 第二行 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("view", { class: "key" }, "硬币："),
                vue.createElementVNode(
                  "view",
                  { class: "value-static" },
                  vue.toDisplayString($data.metal),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("view", { class: "key" }, "彩票："),
                vue.createElementVNode(
                  "view",
                  { class: "value-static" },
                  vue.toDisplayString($data.ticket),
                  1
                  /* TEXT */
                )
              ]),
              vue.createCommentVNode(" 设备下拉 "),
              vue.createElementVNode("view", {
                class: "info-line",
                onClick: _cache[1] || (_cache[1] = vue.withModifiers(() => {
                }, ["stop"]))
              }, [
                vue.createElementVNode("view", { class: "key" }, "设备："),
                vue.createElementVNode(
                  "view",
                  {
                    class: "select-box",
                    onClick: _cache[0] || (_cache[0] = ($event) => $data.showDrop = !$data.showDrop)
                  },
                  vue.toDisplayString($data.sheBei[$data.sheBeiIndex]),
                  1
                  /* TEXT */
                ),
                $data.showDrop ? (vue.openBlock(), vue.createElementBlock("view", {
                  key: 0,
                  class: "drop-list"
                }, [
                  (vue.openBlock(true), vue.createElementBlock(
                    vue.Fragment,
                    null,
                    vue.renderList($data.sheBei, (s, i) => {
                      return vue.openBlock(), vue.createElementBlock("view", {
                        key: i,
                        class: "drop-item",
                        onClick: ($event) => {
                          $data.sheBeiIndex = i;
                          $data.showDrop = false;
                        }
                      }, vue.toDisplayString(s), 9, ["onClick"]);
                    }),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : vue.createCommentVNode("v-if", true)
              ]),
              vue.createCommentVNode(" 投币数 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("view", { class: "key" }, "投币数："),
                vue.createElementVNode(
                  "view",
                  { class: "willInputIconNum" },
                  vue.toDisplayString($data.willInputIcon),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("button", { class: "start-input-coin-but" }, "开始")
              ]),
              vue.createCommentVNode(" 已投币 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("view", { class: "key" }, "已投币："),
                vue.createElementVNode(
                  "view",
                  { class: "value-static" },
                  vue.toDisplayString($data.alreadyInputIcon),
                  1
                  /* TEXT */
                )
              ]),
              vue.createCommentVNode(" 快捷按钮 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("button", { class: "input-coin-but" }, "10"),
                vue.createElementVNode("button", { class: "input-coin-but" }, "50"),
                vue.createElementVNode("button", { class: "input-coin-but" }, "100")
              ])
            ],
            512
            /* NEED_PATCH */
          ), [
            [vue.vShow, $data.usetype === "card"]
          ]),
          vue.withDirectives(vue.createElementVNode(
            "view",
            { class: "left" },
            [
              vue.createCommentVNode(" 设备下拉 "),
              vue.createElementVNode("view", {
                class: "info-line",
                onClick: _cache[3] || (_cache[3] = vue.withModifiers(() => {
                }, ["stop"]))
              }, [
                vue.createElementVNode("view", { class: "key" }, "设备："),
                vue.createElementVNode(
                  "view",
                  {
                    class: "select-box",
                    onClick: _cache[2] || (_cache[2] = ($event) => $data.showDrop = !$data.showDrop)
                  },
                  vue.toDisplayString($data.sheBei[$data.sheBeiIndex]),
                  1
                  /* TEXT */
                ),
                $data.showDrop ? (vue.openBlock(), vue.createElementBlock("view", {
                  key: 0,
                  class: "drop-list"
                }, [
                  (vue.openBlock(true), vue.createElementBlock(
                    vue.Fragment,
                    null,
                    vue.renderList($data.sheBei, (s, i) => {
                      return vue.openBlock(), vue.createElementBlock("view", {
                        key: i,
                        class: "drop-item",
                        onClick: ($event) => {
                          $data.sheBeiIndex = i;
                          $data.showDrop = false;
                        }
                      }, vue.toDisplayString(s), 9, ["onClick"]);
                    }),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : vue.createCommentVNode("v-if", true)
              ]),
              vue.createCommentVNode(" 投币数 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("view", { class: "key" }, "投币数："),
                vue.createElementVNode(
                  "view",
                  { class: "willInputIconNum" },
                  vue.toDisplayString($data.willInputIcon),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("button", {
                  class: "start-input-coin-but",
                  onClick: _cache[4] || (_cache[4] = (...args) => $options.startUseIcon && $options.startUseIcon(...args))
                }, "开始")
              ]),
              vue.createCommentVNode(" 已投币 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("view", { class: "key" }, "已投币："),
                vue.createElementVNode(
                  "view",
                  { class: "value-static" },
                  vue.toDisplayString($data.alreadyInputIcon),
                  1
                  /* TEXT */
                )
              ])
            ],
            512
            /* NEED_PATCH */
          ), [
            [vue.vShow, $data.usetype === "icon"]
          ]),
          vue.createElementVNode("view", { class: "right" }, [
            (vue.openBlock(), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList(10, (i) => {
                return vue.createElementVNode("button", {
                  key: i,
                  class: vue.normalizeClass(["my-btn", { active: $data.selectedPs.includes(i) }]),
                  onClick: ($event) => $options.toggleP(i)
                }, "P" + vue.toDisplayString(i), 11, ["onClick"]);
              }),
              64
              /* STABLE_FRAGMENT */
            ))
          ])
        ])
      ])
    ]);
  }
  const PagesIndexIndex = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render], ["__scopeId", "data-v-1cf27b2a"], ["__file", "E:/project/CoinMachine/pages/index/index.vue"]]);
  __definePage("pages/index/index", PagesIndexIndex);
  const _sfc_main = {
    onLaunch: function() {
      plus.screen.lockOrientation("landscape-primary");
      plus.navigator.setFullscreen(true);
    },
    onShow: function() {
      formatAppLog("log", "at App.vue:8", "App Show");
    },
    onHide: function() {
      formatAppLog("log", "at App.vue:11", "App Hide");
    }
  };
  const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__file", "E:/project/CoinMachine/App.vue"]]);
  function createApp() {
    const app = vue.createVueApp(App);
    return {
      app
    };
  }
  const { app: __app__, Vuex: __Vuex__, Pinia: __Pinia__ } = createApp();
  uni.Vuex = __Vuex__;
  uni.Pinia = __Pinia__;
  __app__.provide("__globalStyles", __uniConfig.styles);
  __app__._component.mpType = "app";
  __app__._component.render = () => {
  };
  __app__.mount("#app");
})(Vue);
