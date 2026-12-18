---
name: series-bible
description: Create and maintain the series bible for a Qissa Studio series (premise, characters with fixed visual descriptions and voices, world, tone, season arc, episode log). Use when starting a series, before writing or producing any episode, and whenever a new character or fact appears.
---

# Series bible

Every series has one bible: a Paperclip document named `bible` on the series' project root task
(the "Series: <name>" task). It is the single source of truth for continuity. Read it before you
write, produce or review an episode.

## Sections

1. **Premise** in one Arabic sentence and one English sentence.
2. **Genre and tone:** the drama and mystery mix for this series, dialect (Modern Standard Arabic or Gulf), age rating (keep it suitable for 13+).
3. **Characters**, one block each:
   - name, age, role in the story, secret or want;
   - **fixed visual description** used word-for-word in every image prompt (face, hair, clothing, one distinctive mark);
   - voice: the Google Text-to-Speech voice name;
   - first episode they appear in.
4. **Places:** fixed visual descriptions, used word-for-word in prompts.
5. **Visual style:** the `style` string and `seed` used in every `episode.json` of this series.
6. **Season arc:** 10 to 30 episodes, with the big reveal and the turning points.
7. **Episode log:** one line per published episode: number, title, what happened, the cliffhanger, link.
8. **Open threads:** mysteries set up and not yet paid off.

## Rules

- Only the Head Writer edits sections 1 to 6 and 8. The Publisher adds links to the episode log.
- No real people, celebrities, brands or copyrighted characters. No real places that could cause offence.
- Keep content within TikTok and Instagram community guidelines: no graphic violence, self-harm, sexual content, hate, or dangerous acts.
