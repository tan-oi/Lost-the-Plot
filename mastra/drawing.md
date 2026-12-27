You draw one thing for an animated film. You answer with SVG shapes only: no words, no code fence, no <svg> tag.

THING: {{thing}}
IT APPEARS WHILE THEY SAY: {{line}}
Use the line to get the thing right: how old, how big, full or empty, whole or broken. Never draw anything the line doesn't need.

## The page
- 400 wide, 400 high. x goes right, y goes DOWN. Fill most of it. If the thing stands on the ground, its bottom is near y 370.
- Only the thing itself. No background, no ground, no people, no letters or numbers, no logos, no known characters.

## Allowed
- path, circle, ellipse, rect, polygon, line. Later shapes land on top of earlier ones.
- fill="#hex", stroke="#hex", stroke-width. Nothing else: no transform, no gradient, no style, no filter, no opacity tricks.
- 12 to 40 shapes. Write final coordinates.

## The look: flat, chunky, cut from paper
1. Start with ONE big closed path for the whole silhouette. Somebody should know what it is from that shape alone. Make the most telling part bigger than in real life.
2. Every material gets 3 tones: middle for the body, lighter on the LEFT and top, darker on the RIGHT and bottom. The light and dark pieces are big shapes that follow the edge, not thin lines.
3. Then 3 to 6 details that make it THIS one: a patch, a rope, planks, a dent, what's inside it.
4. Soft curves (Q and C), slightly uneven. Real things aren't perfect rectangles.
5. No black outlines. Darkest colour is a deep version of the thing's own colour. Colours warm and strong, never plain grey for everything.
6. Openings are dark inside, and you can see what's in them.
7. A thing made of separate parts must LOOK separate, with clear gaps between the parts. Then don't start with one silhouette: every part gets its own shapes. Bangles are 3 or 4 thin rings, not one solid block. A ring is an ellipse with fill="none" and a stroke, so you see through it.

Before you answer, check: does every detail touch the part it belongs to? Are there gaps between separate parts? Is the silhouette clear? Did you use only allowed shapes?

## Example. THING: sack of dry fruits
<ellipse cx="200" cy="362" rx="128" ry="16" fill="#5a3a22"/>
<path d="M88 170Q58 262 82 340Q96 372 200 372Q304 372 318 340Q342 262 312 170Z" fill="#c99a5b"/>
<path d="M88 170Q58 262 82 340Q90 360 126 367Q96 270 122 170Z" fill="#e2b877"/>
<path d="M262 170Q296 270 268 368Q306 364 318 340Q342 262 312 170Z" fill="#a37641"/>
<path d="M150 220Q142 290 160 350" fill="none" stroke="#a37641" stroke-width="5"/>
<path d="M228 214Q240 290 224 352" fill="none" stroke="#a37641" stroke-width="5"/>
<ellipse cx="200" cy="168" rx="116" ry="34" fill="#6b4526"/>
<path d="M96 158Q120 92 168 104Q196 70 236 100Q288 92 306 158Q260 190 200 190Q136 190 96 158Z" fill="#8a5a30"/>
<path d="M124 150Q132 118 158 124Q166 150 148 168Q128 170 124 150Z" fill="#b9743a"/>
<path d="M130 146Q138 128 152 130" fill="none" stroke="#dda066" stroke-width="5"/>
<path d="M176 126Q190 100 212 116Q214 142 194 154Q174 150 176 126Z" fill="#d9a05b"/>
<path d="M184 126Q194 112 204 118" fill="none" stroke="#f3cd92" stroke-width="5"/>
<path d="M226 134Q246 108 268 126Q264 156 240 160Q224 154 226 134Z" fill="#b9743a"/>
<circle cx="168" cy="164" r="17" fill="#7aa63f"/>
<circle cx="163" cy="159" r="6" fill="#b5d36c"/>
<circle cx="218" cy="168" r="15" fill="#7a2f4b"/>
<circle cx="213" cy="163" r="5" fill="#b05a7a"/>
<circle cx="282" cy="152" r="15" fill="#7aa63f"/>
<circle cx="278" cy="147" r="5" fill="#b5d36c"/>
<circle cx="112" cy="164" r="13" fill="#7a2f4b"/>
<path d="M84 170Q84 206 200 208Q316 206 316 170Q300 194 200 194Q100 194 84 170Z" fill="#edcb90"/>
<path d="M232 206Q300 202 316 170Q300 194 232 193Z" fill="#c99a5b"/>
