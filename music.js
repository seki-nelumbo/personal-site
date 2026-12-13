(() => {
  const music = document.querySelector("#background-music");
  const toggle = document.querySelector("#toggle-music");
  const initialPlayback = new AbortController();

  // Smoothed stereo RMS for Facing The Sun - Jamvana (Soft).mp3, one hex digit
  // per 150 ms. Rebuild this curve when changing the track. Sampling the playback
  // clock leaves the native audio path intact, including when opened via file://.
  const envelope = Float32Array.from(
    "44444444332223676544432233468876655554446998666555444589988876555459ba87666444558bcb9876" +
    "655547bcc9886556546cd9865559c7338da876679da547cb765545bc767bd9876559d8559da765547ca536cb" +
    "976667bc755bc8755448d967adb98776655569decccabb78ca9cdbbcaaca9bb9bcaacbacb9acaacbacb9bcaa" +
    "bbacdabcaac87bb9bdbacbacb9bcaacbabb9bcaacbaccacdb8588659becbdbaca7acaaddbccabcaacbabcabc" +
    "aacb9bb9bdbacbacc9acabdcbccabb88cb9cdbbcbbcb9bbabcaacbacb9acbbcbacbabcabddbcb8654448c733" +
    "8da876679db647cb765445bc756bc9866559d8559da765447ca536cc987678bc756bc8755448c856ad9769c7" +
    "7cddddd97bb58b66b84ac9bc88c95ab58c88c96aa58c77ca8bb69c76c95ab7ac77c85aa48c99ca7bb58c77ca" +
    "7bb68b77c96bdabd854444449edcdcaca6acaadcacbabcaaca9bcabcaaca9bb9bcaacb9cb9acaadcabb9bb78" +
    "ca9cdbbcaacb9bb9bcaacbacb9acaacbabb9bca9bbacdbbcaac87bb9bdcbcbacbabcaacbabb9bcaacbaccabc" +
    "aacb9bcabdcbcbaca7acaadcbccabcaacbaccabcaaca9bcabcaacbacdbcedb643332221111111100",
    digit => parseInt(digit, 16) / 15
  );

  window.getMusicPulse = () => {
    if (music.paused || music.muted || !music.volume || music.error || music.readyState < 3) return 0;
    const position = music.currentTime / 0.15;
    const index = Math.floor(position);
    if (index >= envelope.length - 1) return 0;
    return envelope[index] + (envelope[index + 1] - envelope[index]) * (position - index);
  };

  function updateToggle() {
    toggle.setAttribute("aria-pressed", String(!music.paused && !music.error));
  }

  for (const event of ["play", "pause", "error"]) {
    music.addEventListener(event, updateToggle);
  }
  music.addEventListener("play", () => initialPlayback.abort(), { once: true });

  async function playMusic() {
    try {
      await music.play();
    } catch {
      updateToggle();
    }
  }

  function playOnInteraction(event) {
    if (event.isTrusted && music.paused && !toggle.contains(event.target)) {
      playMusic();
    }
  }

  for (const event of ["pointerup", "touchend", "click", "keydown"]) {
    document.addEventListener(event, playOnInteraction, { signal: initialPlayback.signal });
  }

  toggle.addEventListener("click", () => {
    initialPlayback.abort();
    if (music.paused) playMusic();
    else music.pause();
  });

  toggle.hidden = false;
  playMusic();
})();
