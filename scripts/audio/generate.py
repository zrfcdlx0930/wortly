"""默认仅处理试听清单。全库模式只使用 Kerstin。中断后按文本和音色版本复用已核验文件。"""
import argparse
import hashlib
import onnxruntime as ort
from piper_tts.config import PiperConfig
import json
import time
from pathlib import Path
from importlib.metadata import version

import lameenc
import numpy as np
from piper_tts import PiperVoice


class GermanVoice(PiperVoice):
    def phonemes_to_ids(self, phonemes):
        # 旧版音素表只接受组合后的德语清硬腭擦音。
        mapping = self.config.phoneme_id_map
        if "\u0327" not in mapping:
            phonemes = list("".join(phonemes).replace("c\u0327", "ç"))
            # 德语借词用元音加鼻音近似；成音节 l 展开，去掉 aneinander 中的引擎分隔符。
            seq = "".join(phonemes)
            seq = seq.replace("ɑ\u0303", "aŋ").replace("ɔ\u0303", "ɔŋ")
            phonemes = list(seq.replace("l\u0329", "əl").replace("n1a", "na"))
        missing = set(phonemes).difference(mapping)
        if missing:
            raise ValueError(f"音色缺少音素 {missing!a}")
        return super().phonemes_to_ids(phonemes)

root = Path(".competition-local")
out = root / "audio"
plan = json.loads((out / "plan.json").read_text("utf8"))
assert len(plan["sample"]) == 60
parser = argparse.ArgumentParser()
parser.add_argument("--kerstin", action="store_true")
parser.add_argument("--shard", type=int, choices=range(4))
args = parser.parse_args()
index = out / "manifest.json"
voices = ["de_DE-thorsten-medium", "de_DE-kerstin-low"]


if args.kerstin:
    voices = ["de_DE-kerstin-low"]
    plan["sample"] = json.loads((out / "inventory.json").read_text("utf8"))
    # 未揭示名词冠词的正面单独合成，避免泄题。
    bare = []
    for row in plan["sample"]:
        if row["slot"] == "word" and row["text"] != row["lemma"]:
            lemma = row["lemma"]
            bare.append(dict(row, slot="bare", text=lemma, hash=hashlib.sha256(lemma.encode()).hexdigest()))
    plan["sample"].extend(bare)
    index = out / "kerstin.json"
    if args.shard is not None:
        plan["sample"] = [item for item in plan["sample"] if int(item["hash"][:2], 16) % 4 == args.shard]
        index = out / f"part-{args.shard}.json"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def publish(path, data):
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_bytes(data)
    temporary.replace(path)


def encode(voice, text):
    chunks = list(voice.synthesize(text))
    pcm = b"".join(chunk.audio_int16_bytes for chunk in chunks)
    rate = chunks[0].sample_rate
    if len(pcm) < rate // 5 or np.max(np.abs(np.frombuffer(pcm, dtype="<i2").astype(float))) < 100:
        raise ValueError("音频过短或静音")
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(64)
    encoder.set_in_sample_rate(rate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    return bytes(encoder.encode(pcm) + encoder.flush()), len(pcm) / (2 * rate)


manifest = {"schema": 1, "voices": {}, "items": plan["sample"]}
for name in voices:
    started = time.monotonic()
    file = root / (name + ".onnx")
    config = file.with_suffix(".onnx.json")
    speaker, quality = name.split("-")[1:]
    source = f"https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/{speaker}/{quality}/MODEL_CARD"
    info = dict(model=digest(file.read_bytes()), config=digest(config.read_bytes()),
                engine=version("piper-tts"), encoder=version("lameenc"),
                recipe="mp3-mono-64-v2", source=source, release="pending")
    revision = digest(json.dumps(info, sort_keys=True).encode())[:16]
    directory = out / revision
    directory.mkdir(exist_ok=True)
    settings = ort.SessionOptions()
    settings.intra_op_num_threads = 2
    session = ort.InferenceSession(str(file), settings, providers=["CPUExecutionProvider"])
    model = GermanVoice(session, PiperConfig.from_dict(json.loads(config.read_text("utf8"))))
    generated = 0
    for item in plan["sample"]:
        key = digest(item["text"].encode())
        assert item["hash"] == key
        path = directory / (key + ".mp3")
        sidecar = path.with_suffix(".json")
        meta = json.loads(sidecar.read_text()) if sidecar.exists() else {}
        if not path.exists() or digest(path.read_bytes()) != meta.get("sha256"):
            for attempt in range(3):
                try:
                    data, seconds = encode(model, item["text"])
                    meta = dict(sha256=digest(data), seconds=seconds, bytes=len(data),
                                path=path.relative_to(out).as_posix())
                    publish(path, data)
                    publish(sidecar, json.dumps(meta).encode())
                    generated += 1
                    if generated % 250 == 0:
                        print(generated, round(time.monotonic()-started, 1), flush=True)
                    break
                except (RuntimeError, ValueError, OSError):
                    if attempt == 2:
                        raise
                    time.sleep(2 ** attempt)
        item.setdefault("audio", {})[name] = meta
    info.update(revision=revision)
    manifest["voices"][name] = info
    print(name, generated, round(time.monotonic()-started, 2), revision, flush=True)

publish(index, json.dumps(manifest, ensure_ascii=False, indent=2).encode())
