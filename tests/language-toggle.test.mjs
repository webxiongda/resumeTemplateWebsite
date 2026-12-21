import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("language toggle is globally mounted and switches persisted bilingual content", async () => {
  const [layoutSource, providerSource, toggleSource, heroSource, projectsSource] =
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
        new URL("../components/sections/Projects.tsx", import.meta.url),
        "utf8",
      ),
    ]);

  assert.match(layoutSource, /<LanguageProvider>/);
  assert.match(layoutSource, /<LanguageToggle \/>/);
  assert.match(providerSource, /localStorage\.setItem\("language", language\)/);
  assert.match(providerSource, /language === "zh" \? resume : resumeEn/);
  assert.match(toggleSource, /language === "zh" \? "EN" : "中"/);
  assert.match(heroSource, /t\("联系我", "Contact me"\)/);
  // 项目区的数据必须取自语言上下文里的 resume，切换语言时随之切换
  assert.match(projectsSource, /const \{[^}]*\bresume\b[^}]*\} = useLanguage\(\)/);
  assert.match(projectsSource, /const \{ projects \} = resume;/);
  assert.doesNotMatch(
    projectsSource,
    /style=\{reduced \? undefined : \{ opacity: 0 \}\}/,
  );
});
