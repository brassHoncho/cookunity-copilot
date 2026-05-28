"""Generate the 90-sec growth-architecture walkthrough MP3 using ElevenLabs.

Outputs: public/audio/architecture.mp3

Usage:
  pip install elevenlabs python-dotenv
  # Set ELEVENLABS_API_KEY in .env.local at the project root
  python scripts/generate-audio.py

Voice ID matches vaya_job/generate_voiceover.py ("Adam" - clear male narrator)
so the voice is consistent across Sterling's demo portfolio.
"""

import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env.local")
load_dotenv(ROOT / ".env")

SCRIPT = """\
You're looking at a growth co-pilot for forty chef brands. The interesting problem is the loops underneath it.

A growth team at this scale runs three loops in parallel. The creative loop ships ad copy variants every week. The segment loop pulls subscriber audiences out of Snowflake and triggers campaigns through Braze. The landing-page loop tests new heroes for every promo cycle. Three teams, three loops, three timelines - and historically, three separate stacks.

The trick is making them share a data plane. Every campaign, every variant, every segment writes back to the same warehouse with the same metadata - chef brand, audience, channel, version, cost, outcome. Once they share schema, an agent can run the loops as tools and the team can ask plain English questions across all three.

The chat panel runs a stateful Claude agent calling twelve tools. Three of them are the headline workflows for this role: generate ad variants live, build a Braze segment from plain English with the SQL and the payload and the draft message, and generate landing-page hero variants. Each tool returns a shape the UI renders directly - that's the generative UI pattern.

Try it: open the chat, type 'subscribers who have had two-plus orders in the last thirty days but skipped this week, build the Braze segment.' The agent generates the Snowflake SQL, the Braze payload, an audience-size estimate, a send-time recommendation, and a draft SMS - all live, all in the chat. That's the JD's headline workflow working - not a screenshot of it.
"""


def main():
    api_key = os.environ.get("ELEVENLABS_API_KEY")
    if not api_key:
        print("ERROR: ELEVENLABS_API_KEY not set in .env.local or .env")
        return 1

    try:
        from elevenlabs import ElevenLabs
    except ImportError:
        print("ERROR: elevenlabs package not installed. Run: pip install elevenlabs")
        return 1

    out_path = ROOT / "public" / "audio" / "architecture.mp3"
    out_path.parent.mkdir(parents=True, exist_ok=True)

    voice_id = "pNInz6obpgDQGcFmaJgB"  # "Adam" - same voice as vaya_job
    model_id = "eleven_multilingual_v2"

    print(f"Generating growth architecture walkthrough -> {out_path}")
    client = ElevenLabs(api_key=api_key)
    audio_gen = client.text_to_speech.convert(
        voice_id=voice_id,
        text=SCRIPT.strip(),
        model_id=model_id,
        output_format="mp3_44100_128",
    )
    audio_bytes = b"".join(audio_gen)
    with open(out_path, "wb") as f:
        f.write(audio_bytes)
    print(f"  -> {out_path} ({len(audio_bytes):,} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
