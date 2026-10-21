import { useState } from "react";
import type { FontAsset } from "../../../../data/models";
import { SegmentedControl } from "../../../../components/SegmentedControl";
import { useDisplayText } from "../../../../state/displayText";
import { DEFAULT_TYPOGRAPHY, useTypography } from "../../../../state/typography";
import { GuideLines } from "./GuideLines";
import { useDisplayStyle } from "./useDisplayStyle";
import { textDirection } from "../../../../core/utils/bidi";

export function DisplayBox({ font }: { font: FontAsset }) {
  const text = useDisplayText((state) => state.byFont[font.id] ?? font.displayName);
  const setText = useDisplayText((state) => state.setText);
  const language = useDisplayText((state) => state.languageByFont[font.id] ?? "und");
  const settings = useTypography((state) => state.byFont[font.id] ?? DEFAULT_TYPOGRAPHY);
  const setBoxTheme = useTypography((state) => state.setBoxTheme);
  const [scrollTop, setScrollTop] = useState(0);
  const { textStyle, scope, guides, error } = useDisplayStyle(font.familyKey, settings, font.metadata);

  return (
    <div className="display-box" data-box-theme={settings.boxTheme} style={scope}>
      <div className="display-toolbar">
        <span className="display-font-name" title={font.fileName}>{font.displayName}</span>
        <SegmentedControl label="Display Box theme" value={settings.boxTheme}
          options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]}
          onChange={(theme) => setBoxTheme(font.id, theme)} />
      </div>
      {error && <p role="alert" className="measurement-error">{error}</p>}
      <div className="display-surface">
        {guides && <GuideLines positions={guides} scrollTop={scrollTop} />}
        <textarea
          className="display-input" aria-label="Display text"
          lang={language}
          dir={textDirection(text)}
          style={textStyle} value={text} spellCheck={false}
          onChange={(event) => setText(font.id, event.currentTarget.value)}
          onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        />
      </div>
    </div>
  );
}
