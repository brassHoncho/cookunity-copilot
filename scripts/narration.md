# Growth-architecture walkthrough — narration script

**Target duration:** ~90 seconds at 145-155 words per minute (~220 words).
**Voice:** Reuse the same ElevenLabs voice ID Sterling used in `vaya_job/generate_voiceover.py` so the tone is consistent across demos.
**Output:** `public/audio/architecture.mp3`
**Played by:** the `play_architecture_walkthrough` tool's chat card AND the persistent header audio chip.

---

## Script

> You're looking at a growth co-pilot for forty chef brands. The interesting problem is the loops underneath it.
>
> A growth team at this scale runs three loops in parallel. The creative loop ships ad copy variants every week. The segment loop pulls subscriber audiences out of Snowflake and triggers campaigns through Braze. The landing-page loop tests new heroes for every promo cycle. Three teams, three loops, three timelines — and historically, three separate stacks.
>
> The trick is making them share a data plane. Every campaign, every variant, every segment writes back to the same warehouse with the same metadata — chef brand, audience, channel, version, cost, outcome. Once they share schema, an agent can run the loops as tools and the team can ask plain English questions across all three.
>
> The chat panel runs a stateful Claude agent calling twelve tools. Three of them are the headline workflows for this role: generate ad variants live, build a Braze segment from plain English with the SQL and the payload and the draft message, and generate landing-page hero variants. Each tool returns a shape the UI renders directly — that's the generative UI pattern.
>
> Try it: open the chat, type "subscribers who have had two-plus orders in the last thirty days but skipped this week, build the Braze segment." The agent generates the Snowflake SQL, the Braze payload, an audience-size estimate, a send-time recommendation, and a draft SMS — all live, all in the chat. That's the JD's headline workflow working — not a screenshot of it.

---

## Generation notes

- Read at a calm, builder-explaining-to-a-peer pace. Not hyped, not sleepy.
- Slight emphasis on: *"three loops in parallel"*, *"share a data plane"*, *"plain English"*, *"the JD's headline workflow working — not a screenshot of it"*.
- Natural pauses at paragraph breaks (~300ms each).
- If the voice clips run long, the most cuttable paragraph is the second-to-last ("The chat panel runs..."). Keep the closing line intact — it's the demo CTA.
