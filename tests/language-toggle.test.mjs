import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("language toggle is globally mounted and switches persisted bilingual content", async () => {
  const [layoutSource, providerSource, toggleSource, heroSource, timelineSource] =
    await Promise.all([
      readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
      readFile(
        new URL("../components/providers/LanguageProvider.tsx", import.meta.url),
        "utf8",
      ),
      readFile(
        new URL("../components/ui/LanguageToggle.tsx", import.meta.url),
        "utf8",
      ),
      readFile(new URL("../components/sections/Hero.tsx", import.meta.url), "utf8"),
      readFile(
        new URL("../components/sections/Timeline.tsx", import.meta.url),
        "utf8",
      ),
    ]);

  assert.match(layoutSource, /<LanguageProvider>/);
  assert.match(layoutSource, /<LanguageToggle \/>/);
  assert.match(providerSource, /localStorage\.setItem\("language", language\)/);
  assert.match(providerSource, /language === "zh" \? resume : resumeEn/);
  assert.match(toggleSource, /language === "zh" \? "EN" : "中"/);
  assert.match(heroSource, /t\("联系我", "Contact me"\)/);
  // 履历区的经历数据必须取自语言上下文里的 resume，切换语言时随之切换
  assert.match(timelineSource, /const \{[^}]*\bresume\b[^}]*\} = useLanguage\(\)/);
  assert.match(timelineSource, /const \{ experience \} = resume;/);
  assert.doesNotMatch(
    timelineSource,
    /style=\{reduced \? undefined : \{ opacity: 0 \}\}/,
  );
});
