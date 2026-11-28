#!/usr/bin/env bash
# Prepara a narração automática numa máquina nova (ambiente do Claude, PC ou servidor).
# Não usa pip nem Hugging Face: só git + downloads de "releases" do GitHub + cmake.
# Precisa de: python3 com numpy e onnxruntime, ffmpeg (com rubberband), gcc, cmake, git, curl.
#   bash narracao/preparar.sh            # narração
#   bash narracao/preparar.sh --avaliar  # + Whisper para medir inteligibilidade (1,3 GB)
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
MOD="$AQUI/modelos"; BIN="$AQUI/bin"; TMP="$(mktemp -d)"
mkdir -p "$MOD" "$BIN"

# 1) espeak-ng (fonemas do pt-BR), versão fixa
ESPEAK_COMMIT=ee9fa7cc4704d683020526f47a9655f14c8d5f4c
if [ ! -x "$BIN/espeak-ng" ]; then
  echo "== compilando espeak-ng"
  git clone -q https://github.com/espeak-ng/espeak-ng "$TMP/espeak-ng"
  git -C "$TMP/espeak-ng" checkout -q "$ESPEAK_COMMIT"
  cmake -S "$TMP/espeak-ng" -B "$TMP/espeak-ng/build" -DCMAKE_BUILD_TYPE=Release -DCMAKE_INSTALL_PREFIX="$TMP/inst" \
    -DUSE_ASYNC=OFF -DUSE_MBROLA=OFF -DUSE_LIBSONIC=OFF -DUSE_LIBPCAUDIO=OFF -DUSE_KLATT=OFF -DUSE_SPEECHPLAYER=OFF >/dev/null
  cmake --build "$TMP/espeak-ng/build" -j"$(nproc)" >/dev/null
  cmake --install "$TMP/espeak-ng/build" >/dev/null
  cp "$TMP/inst/bin/espeak-ng" "$BIN/"
  rm -rf "$BIN/espeak-ng-data"; cp -r "$TMP/inst/share/espeak-ng-data" "$BIN/"
fi

baixar() { # url destino sha256
  if [ -f "$2" ] && echo "$3  $2" | sha256sum -c --quiet 2>/dev/null; then return; fi
  echo "== baixando $(basename "$2")"; curl -fsSL -o "$2" "$1"
  echo "$3  $2" | sha256sum -c --quiet || { echo "sha256 não confere: $2"; exit 1; }
}
# 2) Kokoro-82M (ONNX com durações por fonema) + vozes — releases do kokoro-onnx (GitHub)
R=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1
baixar $R/kokoro-v1.0.onnx "$MOD/kokoro-v1.0.onnx" beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a
baixar $R/voices-v1.0.bin  "$MOD/voices-v1.0.bin"  bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d

# 3) opcional: Whisper small (sherpa-onnx) para o controle de qualidade automático
if [ "${1:-}" = "--avaliar" ]; then
  [ -d "$MOD/sherpa-onnx-whisper-small" ] || curl -fsSL https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2 | tar xj -C "$MOD"
  [ -f "$MOD/mel_filters.npz" ] || { git clone -q --depth 1 https://github.com/openai/whisper "$TMP/whisper"; cp "$TMP/whisper/whisper/assets/mel_filters.npz" "$MOD/"; }
fi
rm -rf "$TMP"
python3 -c "import numpy, onnxruntime" && echo "pronto: $MOD"
