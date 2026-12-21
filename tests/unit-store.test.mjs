import { beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { useUiStore } from "../lib/store.ts";

const INITIAL = {
  theme: "light",
  hydrated: false,
  musicPlaying: true,
  musicVolume: 0.4,
  paletteOpen: false,
};

/** 用最小内存实现顶替浏览器全局，测完恢复。 */
function mockBrowser(t) {
  const storage = new Map();
  const attrs = new Map();
  const documentElement = {
    getAttribute: (key) => attrs.get(key) ?? null,
    setAttribute: (key, value) => attrs.set(key, value),
    removeAttribute: (key) => attrs.delete(key),
    style: {},
  };
  const saved = {
    document: globalThis.document,
    localStorage: globalThis.localStorage,
  };
  globalThis.document = { documentElement };
  globalThis.localStorage = {
    getItem: (key) => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key),
  };
  t.after(() => {
    if (saved.document === undefined) delete globalThis.document;
    else globalThis.document = saved.document;
    if (saved.localStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = saved.localStorage;
  });
  return { storage, attrs, documentElement };
}

beforeEach(() => useUiStore.setState(INITIAL));

describe("lib/store · 初始状态", () => {
  test("默认主题为 light、音乐开启、音量 0.4", () => {
    const s = useUiStore.getState();
    assert.deepEqual(
      {
        theme: s.theme,
        hydrated: s.hydrated,
        musicPlaying: s.musicPlaying,
        musicVolume: s.musicVolume,
        paletteOpen: s.paletteOpen,
      },
      INITIAL,
    );
  });
});

describe("lib/store · 主题", () => {
  test("setTheme 同步 DOM 属性、colorScheme 与 localStorage", (t) => {
    const { attrs, storage, documentElement } = mockBrowser(t);

    useUiStore.getState().setTheme("dark");
    assert.equal(useUiStore.getState().theme, "dark");
    assert.equal(attrs.get("data-theme"), "dark");
    assert.equal(documentElement.style.colorScheme, "dark");
    assert.equal(storage.get("theme"), "dark");

    useUiStore.getState().setTheme("light");
    assert.equal(useUiStore.getState().theme, "light");
    assert.equal(attrs.has("data-theme"), false);
    assert.equal(documentElement.style.colorScheme, "light");
    assert.equal(storage.get("theme"), "light");
  });

  test("toggleTheme 在 light / dark 间往返", (t) => {
    mockBrowser(t);
    const { toggleTheme } = useUiStore.getState();
    toggleTheme();
    assert.equal(useUiStore.getState().theme, "dark");
    toggleTheme();
    assert.equal(useUiStore.getState().theme, "light");
  });
});

describe("lib/store · 音乐与终端", () => {
  test("setMusicVolume 限幅到 0..1 并保留两位小数", (t) => {
    const { storage } = mockBrowser(t);
    for (const [input, expected] of [
      [2, 1],
      [-1, 0],
      [0.1234, 0.12],
      [0.5, 0.5],
    ]) {
      useUiStore.getState().setMusicVolume(input);
      assert.equal(useUiStore.getState().musicVolume, expected);
      assert.equal(storage.get("site-music-volume"), String(expected));
    }
  });

  test("setMusicPlaying 写入本地标记（1 开启 / 0 暂停）", (t) => {
    const { storage } = mockBrowser(t);
    useUiStore.getState().setMusicPlaying(true);
    assert.equal(storage.get("site-music-enabled"), "1");
    assert.equal(useUiStore.getState().musicPlaying, true);
    useUiStore.getState().setMusicPlaying(false);
    assert.equal(storage.get("site-music-enabled"), "0");
    assert.equal(useUiStore.getState().musicPlaying, false);
  });

  test("setPaletteOpen 控制命令终端开关", () => {
    useUiStore.getState().setPaletteOpen(true);
    assert.equal(useUiStore.getState().paletteOpen, true);
    useUiStore.getState().setPaletteOpen(false);
    assert.equal(useUiStore.getState().paletteOpen, false);
  });
});

describe("lib/store · hydrate", () => {
  test("从 DOM / localStorage 恢复主题、音乐开关与音量", (t) => {
    const { storage, documentElement } = mockBrowser(t);
    documentElement.setAttribute("data-theme", "dark");
    storage.set("site-music-enabled", "1");
    storage.set("site-music-volume", "0.35");

    useUiStore.getState().hydrate();
    const s = useUiStore.getState();
    assert.equal(s.hydrated, true);
    assert.equal(s.theme, "dark");
    assert.equal(s.musicPlaying, true);
    assert.equal(s.musicVolume, 0.35);
  });

  test("无本地标记时默认开启音乐；显式暂停标记才保持关闭", (t) => {
    const { storage } = mockBrowser(t);
    useUiStore.getState().hydrate();
    assert.equal(useUiStore.getState().musicPlaying, true);
    assert.equal(useUiStore.getState().musicVolume, 0.4);

    storage.set("site-music-enabled", "0");
    useUiStore.getState().hydrate();
    assert.equal(useUiStore.getState().musicPlaying, false);
  });

  test("非法音量回退默认 0.4", (t) => {
    const { storage } = mockBrowser(t);
    for (const invalid of ["abc", "-1", "2", "Infinity", "NaN"]) {
      storage.set("site-music-volume", invalid);
      useUiStore.getState().hydrate();
      assert.equal(useUiStore.getState().musicVolume, 0.4, `非法值 ${invalid} 未回退`);
    }
  });
});
