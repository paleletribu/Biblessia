#!/bin/bash
# Scarica le voci da Hugging Face in voci/ (versioni bloccate annotate in voci/ORIGINE.txt)
set -e
H=https://huggingface.co; cd "$(dirname "$0")/../voci"; : > ORIGINE.txt
g(){ mkdir -p "$(dirname "$3")"; curl -sfL "$H/$1/resolve/$REV/$2" -o "$3"; echo "$1@$REV $2 -> $3 $(sha256sum "$3" | cut -d' ' -f1)" >> ORIGINE.txt; }
rev(){ REV=$(curl -sf $H/api/models/$1 | python3 -c "import json,sys;print(json.load(sys.stdin)['sha'])"); }
R=rhasspy/piper-voices; rev $R
for v in paola/medium riccardo/x_low; do n=${v%/*}; q=${v#*/}; g $R it/it_IT/$v/it_IT-$n-$q.onnx piper/$n.onnx; g $R it/it_IT/$v/it_IT-$n-$q.onnx.json piper/$n.json; done
R=onnx-community/Kokoro-82M-v1.0-ONNX; rev $R
g $R onnx/model_quantized.onnx kokoro/model.onnx; g $R tokenizer.json kokoro/tokenizer.json; for v in if_sara im_nicola; do g $R voices/$v.bin kokoro/$v.bin; done
R=csukuangfj2/sherpa-onnx-supertonic-3-tts-int8-2026-05-11; rev $R
for f in duration_predictor text_encoder vector_estimator vocoder; do g $R $f.int8.onnx supertonic/$f.onnx; done
R=Supertone/supertonic-3; rev $R
g $R onnx/tts.json supertonic/tts.json; g $R onnx/unicode_indexer.json supertonic/unicode_indexer.json; g $R LICENSE supertonic/LICENSE
for v in F1 F2 F3 F4 F5 M1 M2 M3 M4 M5; do g $R voice_styles/$v.json supertonic/$v.json; done
ls -laR .
