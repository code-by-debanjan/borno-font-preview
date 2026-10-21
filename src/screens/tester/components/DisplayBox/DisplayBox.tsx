import { useLayoutEffect, useRef, useState } from "react";
import type { FontAsset } from "../../../../data/models";
import { SegmentedControl } from "../../../../components/SegmentedControl";
import { useDisplayText } from "../../../../state/displayText";
import { DEFAULT_TYPOGRAPHY, useTypography } from "../../../../state/typography";
import { GuideLines } from "./GuideLines";
import { useDisplayStyle } from "./useDisplayStyle";
import { textDirection } from "../../../../core/utils/bidi";
import "./DisplayBox.css";

export function DisplayBox({ font }: { font: FontAsset }) {
  const text = useDisplayText((state) => state.byFont[font.id] ?? font.displayName);
  const setText = useDisplayText((state) => state.setText);
  const language = useDisplayText((state) => state.languageByFont[font.id] ?? "und");
  const settings = useTypography((state) => state.byFont[font.id] ?? DEFAULT_TYPOGRAPHY);
  const setBoxTheme = useTypography((state) => state.setBoxTheme);
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { textStyle, strokeStyle, shadowStyle, inputStyle, scope, guides, error } = useDisplayStyle(font.familyKey, settings, font.metadata);
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const observer = new ResizeObserver(() => setContentWidth(input.clientWidth));
    observer.observe(input);
    setContentWidth(input.clientWidth);
    return () => observer.disconnect();
  }, []);
  const direction = textDirection(text);
  const layerText = text.endsWith("\n") ? `${text}\u200b` : text;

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
        {(settings.border.enabled || settings.shadow.enabled) && <div className="effect-viewport" aria-hidden="true">
          <div className="effect-scroll" style={{ width: contentWidth, transform: `translate(${-scrollLeft}px, ${-scrollTop}px)` }}>
            {settings.shadow.enabled && <div className="effect-layer shadow-layer" lang={language} dir={direction} style={shadowStyle}>{layerText}</div>}
            {settings.border.enabled && <div className="effect-layer stroke-layer" lang={language} dir={direction} style={strokeStyle}>{layerText}</div>}
            <div className="effect-layer fill-layer" lang={language} dir={direction} style={textStyle}>{layerText}</div>
          </div>
        </div>}
        <textarea
          ref={inputRef} className="display-input" aria-label="Display text"
          lang={language}
          dir={direction}
          style={inputStyle} value={text} spellCheck={false}
          onChange={(event) => setText(font.id, event.currentTarget.value)}
          onScroll={(event) => {
            setScrollTop(event.currentTarget.scrollTop);
            setScrollLeft(event.currentTarget.scrollLeft);
          }}
        />
      </div>
    </div>
  );
}
