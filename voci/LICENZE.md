# Voci di Biblessia

- `supertonic/`: Supertonic 3 di Supertone, versione int8 (sherpa-onnx). Licenza BigScience OpenRAIL-M, testo in `supertonic/LICENSE`: chi usa o ridistribuisce il modello deve rispettarne le restrizioni d'uso. Le voci sono generate dal computer.
- `piper/`: voci Piper `it_IT` paola (CC0) e riccardo (dati M-AILABS), da https://huggingface.co/rhasspy/piper-voices
- `motore/ort*`: onnxruntime-web 1.22.0, MIT
- `motore/piper_phonemize.*`: da `@diffusionstudio/piper-wasm` 1.0.0 (MIT), con dati ridotti a italiano e inglese; contiene eSpeak NG, GPL-3.0-or-later, https://github.com/espeak-ng/espeak-ng
- `motore/voce-worker.js`: scritto per Biblessia
- `motore/accenti-it-1.txt`: accenti delle parole italiane, ricavati dal lessico di Italian FESTIVAL (`festlex-ifd`, ISTC-CNR Padova e ITC-irst, GPL-2.0-or-later) e confrontati con Wikizionario (CC BY-SA); correzioni di Biblessia. File distribuito con la stessa licenza GPL

Versioni esatte e impronte dei file: `ORIGINE.txt`. Per riscaricarli: `bash prove/scarica-voci.sh`.
