/* Tweaks island — mounts a small React panel that drives CSS variables.
   The main app is vanilla JS; this only controls look-and-feel knobs. */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "primaryColor": "#6366F1",
  "density": "vừa",
  "fontScale": 15,
  "radius": 20
}/*EDITMODE-END*/;

function TweaksApp() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  React.useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary', t.primaryColor);
    root.style.setProperty('--r-lg', t.radius + 'px');
    root.style.setProperty('--r-xl', (t.radius + 8) + 'px');
    document.body.style.fontSize = t.fontScale + 'px';
    document.body.classList.remove('density-gọn', 'density-vừa', 'density-thoáng');
    document.body.classList.add('density-' + t.density);
    // re-tint the brand mark gradient start
  }, [t]);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Màu sắc" />
      <TweakColor label="Màu chủ đạo" value={t.primaryColor}
        options={['#6366F1', '#0EA5A4', '#7C3AED', '#F43F5E', '#0EA5E9']}
        onChange={(v) => setTweak('primaryColor', v)} />
      <TweakSection label="Bố cục" />
      <TweakRadio label="Mật độ" value={t.density}
        options={['gọn', 'vừa', 'thoáng']}
        onChange={(v) => setTweak('density', v)} />
      <TweakSlider label="Cỡ chữ" value={t.fontScale} min={13} max={18} step={1} unit="px"
        onChange={(v) => setTweak('fontScale', v)} />
      <TweakSlider label="Bo góc thẻ" value={t.radius} min={8} max={28} step={2} unit="px"
        onChange={(v) => setTweak('radius', v)} />
    </TweaksPanel>
  );
}

(function mountTweaks() {
  const el = document.getElementById('tweaks-root');
  if (el && window.ReactDOM) {
    ReactDOM.createRoot(el).render(<TweaksApp />);
  }
})();
