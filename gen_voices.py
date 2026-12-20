#!/usr/bin/env python3
"""
生成《江湖录》真人风格语音包 voicepack.bin
用法：
  pip install edge-tts
  python gen_voices.py
会读取同目录下的 voice_lines.json，生成 voicepack.bin（约 5~10 MB）。
把 voicepack.bin 发给 Claude，就能放进游戏里。
可选：  python gen_voices.py --test   （不联网，用静音占位测试打包流程）
"""
import asyncio, json, os, struct, sys, subprocess, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
LINES = os.path.join(HERE, "voice_lines.json")
OUT = os.path.join(HERE, "voicepack.bin")
CACHE = os.path.join(HERE, "voice_cache")

HK_F, HK_F2, HK_M = "zh-HK-HiuGaaiNeural", "zh-HK-HiuMaanNeural", "zh-HK-WanLungNeural"
CN_F, CN_F2 = "zh-CN-XiaoxiaoNeural", "zh-CN-XiaoyiNeural"
CN_M, CN_M2, CN_M3, CN_M4 = "zh-CN-YunxiNeural", "zh-CN-YunjianNeural", "zh-CN-YunyangNeural", "zh-CN-YunxiaNeural"
EN_M, EN_M2, EN_F = "en-US-AndrewMultilingualNeural", "en-US-BrianMultilingualNeural", "en-US-AvaMultilingualNeural"

# 键 = 游戏里的角色正则（原文）；值 = (粤语声音, 普通话声音, 英语声音, 音调Hz, 语速%)
V = {
 "梅姨|Mei":              (HK_F,  CN_F2, EN_F, +20, +8),
 "华大夫|Hua":            (HK_F2, CN_F,  EN_F, 0,   -5),
 "老铁|Tie":              (HK_M,  CN_M2, EN_M, -25, -8),
 "竹隐|Zhu":              (HK_M,  CN_M3, EN_M, -5,  -15),
 "老吴|Wu":               (HK_M,  CN_M2, EN_M, -15, -3),
 "慧明|Huiming":          (HK_M,  CN_M3, EN_M, -10, -20),
 "醉客|Tipsy|林沧海":      (HK_M,  CN_M,  EN_M, -5,  -25),
 "守墓人|Gravekeeper":    (HK_M,  CN_M2, EN_M, -30, -25),
 "云无涯|Yun":            (HK_M,  CN_M,  EN_M, +5,  +5),
 "村长|Elder":            (HK_M,  CN_M3, EN_M, -20, -18),
 "沈寒|夜鸦|Shen|Crow":    (HK_M,  CN_M,  EN_M, -10, -3),
 "John|约翰":             (EN_M,  EN_M,  EN_M, 0,   0),
 "Marco|马可":            (EN_M2, EN_M2, EN_M2, 0,  -8),
 "阿福|Afu":              (HK_M,  CN_M,  EN_M, +20, +20),
 "村民|Villager":         (HK_M,  CN_M4, EN_M, 0,   0),
 "机关声|神秘声音":        (HK_M,  CN_M2, EN_M, -40, -15),
 "纸扎人|Puppet":         (HK_F2, CN_F2, EN_F, +40, +25),
 "你|You":                (HK_M,  CN_M,  EN_M, 0,   +3),
 "信|Letter":             (HK_M,  CN_M3, EN_M, -10, -10),
 "default":               (HK_M,  CN_M3, EN_M, -5,  -3),
}

def plan(item):
    hk, cn, en, hz, rate = V.get(item["key"], V["default"])
    voice = {"yue": hk, "cmn": cn, "en": en}[item["lang"]]
    if item["key"] in ("John|约翰", "Marco|马可"):
        voice = en  # 多语种英语声音，中英混读
    return voice, f"{hz:+d}Hz", f"{rate:+d}%"

async def one(item, sem, tries=4):
    import edge_tts
    path = os.path.join(CACHE, item["id"] + ".mp3")
    if os.path.exists(path) and os.path.getsize(path) > 500:
        return True
    voice, pitch, rate = plan(item)
    async with sem:
        for k in range(tries):
            try:
                await edge_tts.Communicate(item["say"], voice, rate=rate, pitch=pitch).save(path)
                if os.path.getsize(path) > 500:
                    return True
            except Exception as e:
                err = e
                await asyncio.sleep(1.5 * (k + 1))
        # 最后一次降级：不调音调语速
        try:
            await edge_tts.Communicate(item["say"], voice).save(path)
            return os.path.getsize(path) > 500
        except Exception as e:
            print("失败:", item["name"], item["say"][:20], e)
            return False

def dummy(item):
    path = os.path.join(CACHE, item["id"] + ".mp3")
    dur = max(0.5, min(6, len(item["say"]) * 0.12))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"sine=frequency=440:duration={dur}",
                    "-ac", "1", "-b:a", "24k", path], check=True)

def pack(items):
    index, blobs, off = {}, [], 0
    for it in items:
        p = os.path.join(CACHE, it["id"] + ".mp3")
        if not os.path.exists(p):
            continue
        b = open(p, "rb").read()
        index[it["id"]] = [off, len(b)]
        blobs.append(b)
        off += len(b)
    header = json.dumps({"v": 1, "items": index}, separators=(",", ":")).encode("utf-8")
    with open(OUT, "wb") as f:
        f.write(struct.pack("<I", len(header)))
        f.write(header)
        for b in blobs:
            f.write(b)
    print(f"完成：{len(index)}/{len(items)} 句 → {OUT}（{os.path.getsize(OUT)/1e6:.1f} MB）")

async def main():
    items = json.load(open(LINES, encoding="utf-8"))
    os.makedirs(CACHE, exist_ok=True)
    if "--test" in sys.argv:
        for it in items:
            dummy(it)
        pack(items)
        return
    try:
        import edge_tts  # noqa
    except ImportError:
        sys.exit("请先运行：pip install edge-tts")
    sem = asyncio.Semaphore(4)
    done = 0
    results = []
    async def run(it):
        nonlocal done
        ok = await one(it, sem)
        done += 1
        if done % 20 == 0 or done == len(items):
            print(f"  {done}/{len(items)}")
        return ok
    results = await asyncio.gather(*[run(it) for it in items])
    print("成功", sum(results), "/", len(items))
    pack(items)

asyncio.run(main())
