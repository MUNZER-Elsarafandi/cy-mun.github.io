/*
 * Local two-hand tracker for PRISM. Camera access belongs to the caller.
 * An embedded build is fully offline. A served build prefers ./models/.
 * An unbundled page can fall back to the versioned upstream dependencies.
 */
(() => {
  "use strict";
  const CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/";
  const MODEL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
  const moduleName = "vision_bundle.mjs";
  const modelName = "hand_landmarker.task";

  function embeddedBytes(assets, key) {
    const data = assets[key];
    if (data instanceof Uint8Array) return data;
    if (!data) throw new Error("Missing embedded file " + key);
    if (typeof Uint8Array.fromBase64 === "function") return Uint8Array.fromBase64(data);
    const raw = atob(data);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; ++i) bytes[i] = raw.charCodeAt(i);
    return bytes;
  }

  async function fetchModel(url, signal) {
    const response = await fetch(url, { signal, credentials: "omit", referrerPolicy: "no-referrer" });
    if (!response.ok) throw new Error("Hand model HTTP " + response.status);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length !== 7819105) throw new Error("Invalid hand model size");
    return bytes;
  }

  async function initialize(source, report, signal) {
    const objectURLs = [];
    function blobURL(assets, key, type) {
      const url = URL.createObjectURL(new Blob([embeddedBytes(assets, key)], { type }));
      objectURLs.push(url);
      return url;
    }
    const check = () => { if (signal.aborted) throw new Error("Loading cancelled"); };
    let api, files, model;
    try {
      if (source === "embed") {
        report("جاري فتح نموذج اليدين من الملف…");
        const assets = window.PRISM_EMBED;
        api = await import(blobURL(assets, moduleName, "text/javascript"));
        check();
        const simd = await api.FilesetResolver.isSimdSupported();
        let base = simd ? "wasm/vision_wasm_internal" : "wasm/vision_wasm_nosimd_internal";
        if (!assets[base + ".wasm"] && simd) base = "wasm/vision_wasm_nosimd_internal";
        files = {
          wasmLoaderPath: blobURL(assets, base + ".js", "text/javascript"),
          wasmBinaryPath: blobURL(assets, base + ".wasm", "application/wasm")
        };
        model = embeddedBytes(assets, modelName);
      } else {
        const local = source === "local";
        const base = local ? new URL("./models/", document.baseURI).href : CDN;
        report(local ? "جاري تحميل نموذج اليدين المحلي…" : "جاري تنزيل ملفات تتبّع اليدين…");
        [api, model] = await Promise.all([
          import(base + moduleName),
          fetchModel(local ? base + modelName : MODEL, signal)
        ]);
        check();
        files = await api.FilesetResolver.forVisionTasks(base + "wasm");
      }
      check();
      report("جاري تشغيل تتبّع اليدين…");
      const detector = await api.HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetBuffer: model, delegate: "CPU" },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.48,
        minHandPresenceConfidence: 0.47,
        minTrackingConfidence: 0.47
      });
      if (signal.aborted) {
        detector.close();
        check();
      }
      let lastTime = -1;
      let closed = false;
      return {
        detect(frame, timeMs) {
          if (closed || !frame || (frame.readyState !== undefined && frame.readyState < 2)) return [];
          if (!(frame.videoWidth ?? frame.width) || !(frame.videoHeight ?? frame.height)) return [];
          const inputTime = Number.isFinite(timeMs) ? timeMs : performance.now();
          lastTime = Math.max(lastTime + 1, Math.round(inputTime), 0);
          const result = detector.detectForVideo(frame, lastTime);
          return (result.landmarks || []).filter(hand => hand.length === 21);
        },
        close() {
          if (closed) return;
          closed = true;
          detector.close();
        }
      };
    } finally {
      for (const url of objectURLs) URL.revokeObjectURL(url);
    }
  }

  async function attempt(source, report) {
    const controller = new AbortController();
    const timeoutMs = source === "cdn" ? 60000 : 25000;
    let timer;
    try {
      return await Promise.race([
        initialize(source, report, controller.signal),
        new Promise((_, reject) => {
          timer = setTimeout(() => {
            controller.abort();
            reject(new Error("Hand model loading timed out"));
          }, timeoutMs);
        })
      ]);
    } finally {
      clearTimeout(timer);
      controller.abort();
    }
  }

  const integrity = {"hand_landmarker.task": "sha256-+8KjAIDDxVcJO13fwzRpgTLrNBBEzO4yLM+LzzYHzeE=", "vision_bundle.mjs": "sha256-538oH5YZFQ2TcCPDVbrhcOkSDjueQ/HiOip77gcZdmk=", "wasm/vision_wasm_internal.js": "sha256-lEDPDMDOohgA4xWB7DKu7cxfv530UJeWu8fT+Z5Sq5w=", "wasm/vision_wasm_internal.wasm": "sha256-+CqObAXgikTMn55+xfhFk1vLsbFQDr6ML0gS+04pF9w=", "wasm/vision_wasm_nosimd_internal.js": "sha256-q+m2++r4b8tTpe3OOSbILMsGGeGP7U2dnOVh7n9V4FQ=", "wasm/vision_wasm_nosimd_internal.wasm": "sha256-OLYf6rL9eTTgXL6faLqjCJeKXjt/hcGRO7iuibjvi5c="};
  window.prepareTracker = async function(){
    if(window.PRISM_EMBED)return;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),90000);
    const assets={};
    async function get(key){
      const response=await fetch(key===modelName?MODEL:CDN+key,{
        credentials:'omit',referrerPolicy:'no-referrer',integrity:integrity[key],signal:controller.signal
      });
      if(!response.ok)throw Error('Missing tracker asset '+key);
      assets[key]=new Uint8Array(await response.arrayBuffer());
    }
    try{
      await Promise.all([get(modelName),(async()=>{
        await get(moduleName);
        const url=URL.createObjectURL(new Blob([assets[moduleName]],{type:'text/javascript'}));
        try{
          const api=await import(url);
          const base=await api.FilesetResolver.isSimdSupported()?'wasm/vision_wasm_internal':'wasm/vision_wasm_nosimd_internal';
          await Promise.all([get(base+'.js'),get(base+'.wasm')]);
        }finally{URL.revokeObjectURL(url)}
      })()]);
      window.PRISM_EMBED=assets;
    }finally{clearTimeout(timer);controller.abort()}
  };
  window.loadHandModel = async function loadHandModel(progress) {
    const report = typeof progress === "function" ? progress : () => {};
    if (typeof WebAssembly === "undefined") {
      throw new Error("متصفحك لا يدعم WebAssembly. جرّب إصدارًا حديثًا من Chrome أو Edge.");
    }
    const bundled = !!window.PRISM_EMBED;
    const served = location.protocol === "http:" || location.protocol === "https:";
    const sources = bundled ? ["embed"] : served ? ["local", "cdn"] : ["cdn"];
    let reason;
    for (const source of sources) {
      try {
        return await attempt(source, report);
      } catch (error) {
        reason = error;
      }
    }
    const message = bundled
      ? "تعذّر تشغيل تتبّع اليدين. افتح الملف الكامل في Chrome أو Edge مع تفعيل تسريع الرسومات."
      : "تعذّر تحميل تتبّع اليدين. تأكد من ملفات النموذج أو اتصال الإنترنت، ثم أعد المحاولة.";
    throw new Error(message, { cause: reason });
  };
})();
