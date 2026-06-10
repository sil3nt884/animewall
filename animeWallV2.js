import sharp from "sharp";
import fs from "fs/promises";

const CANVAS_WIDTH = 2400;
const PANEL_WIDTH = 1100;
const COVER_WIDTH = 300;
const COVER_HEIGHT = 180;

const PANEL_PADDING = 30;
const GRID_GAP_X = 40;
const GRID_GAP_Y = 40;

const CARDS_PER_ROW = 3;
const CARD_GAP = 20;
const USER = "CAPPI";

const GENRE_COLORS = {
    Action: "#ef4444",
    Adventure: "#22c55e",
    Comedy: "#facc15",
    Drama: "#a855f7",
    Romance: "#ec4899",
    Fantasy: "#3b82f6",
    Psychological: "#8b5cf6",
    Ecchi: "#f97316",
    Horror: "#991b1b",
    Mystery: "#06b6d4",
    SciFi: "#14b8a6",
    SliceOfLife: "#84cc16"
};

const GENRE_ICONS = {
    Action: "⚔",
    Adventure: "🌍",
    Comedy: "😂",
    Drama: "🎭",
    Romance: "💕",
    Fantasy: "✨",
    Psychological: "🧠",
    Ecchi: "🔥"
};

async function downloadImage(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Failed to fetch ${url}`);
    }

    return Buffer.from(await response.arrayBuffer());
}

function escapeXml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function createTextSvg(
    text,
    width,
    height,
    fontSize = 24,
    bold = false,
    color = "#ffffff"
) {
    return Buffer.from(`
        <svg width="${width}" height="${height}">
            <text
                x="${width / 2}"
                y="${height / 2}"
                fill="${color}"
                font-size="${fontSize}"
                font-family="Arial"
                font-weight="${bold ? "bold" : "normal"}"
                text-anchor="middle"
                dominant-baseline="middle"
            >
                ${escapeXml(text)}
            </text>
        </svg>
    `);
}

function getPanelHeight(cardCount) {
    const rows = Math.ceil(
        cardCount / CARDS_PER_ROW
    );

    return (
        120 + // title area
        rows * COVER_HEIGHT +
        (rows - 1) * CARD_GAP +
        40 // bottom padding
    );
}

async function createCard(anime) {
    try {
        const imageBuffer = await downloadImage(
            anime.coverImage
        );

        const cover = await sharp(imageBuffer)
            .resize(COVER_WIDTH, COVER_HEIGHT, {
                fit: "cover"
            })
            .toBuffer();
        const lines = wrapTitle(anime.title);

        const titleSvg = Buffer.from(`
    <svg
        width="${COVER_WIDTH}"
        height="${COVER_HEIGHT}"
    >
        <defs>
            <linearGradient
                id="fade"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
            >
                <stop
                    offset="0%"
                    stop-color="transparent"
                />
                <stop
                    offset="100%"
                    stop-color="rgba(0,0,0,0.95)"
                />
            </linearGradient>
        </defs>

        <rect
            x="0"
            y="${COVER_HEIGHT - 65}"
            width="${COVER_WIDTH}"
            height="65"
            fill="url(#fade)"
        />

        ${lines
            .map(
                (line, index) => `
                <text
                    x="${COVER_WIDTH / 2}"
                    y="${COVER_HEIGHT - 28 + index * 18}"
                    fill="white"
                    font-size="16"
                    font-family="Arial"
                    font-weight="bold"
                    text-anchor="middle"
                >
                    ${escapeXml(line)}
                </text>
            `
            )
            .join("")}
    </svg>
`);

        return sharp(cover)
            .composite([
                {
                    input: titleSvg,
                    top: 0,
                    left: 0
                }
            ])
            .png()
            .toBuffer();

    } catch {
        return sharp({
            create: {
                width: COVER_WIDTH,
                height: COVER_HEIGHT,
                channels: 4,
                background: "#222222"
            }
        })
            .png()
            .toBuffer();
    }
}

function wrapTitle(title, maxCharsPerLine = 22) {
    const words = title.split(" ");

    const lines = [];
    let currentLine = "";

    for (const word of words) {
        const candidate =
            currentLine.length === 0
                ? word
                : `${currentLine} ${word}`;

        if (candidate.length <= maxCharsPerLine) {
            currentLine = candidate;
        } else {
            lines.push(currentLine);
            currentLine = word;
        }
    }

    if (currentLine) {
        lines.push(currentLine);
    }

    return lines
}


async function createMoodWall() {
    const jsonData = await fs.readFile(
        "animeMap.json",
        "utf8"
    );

    const animeMap = JSON.parse(jsonData);

    const genres = Object.keys(animeMap)
        .sort(
            (a, b) =>
                animeMap[b].length -
                animeMap[a].length
        );

    const composites = [];

    const headerHeight = 180;

    let leftColumnY = headerHeight;
    let rightColumnY = headerHeight;

    const layoutData = [];

    //
    // FIRST PASS
    // Calculate panel positions
    //
    for (
        let index = 0;
        index < genres.length;
        index++
    ) {
        const genre = genres[index];

        const animeList =
            animeMap[genre];

        const panelHeight =
            getPanelHeight(
                animeList.length
            );

        const isLeftColumn =
            index % 2 === 0;

        const panelX = isLeftColumn
            ? 60
            : 60 +
            PANEL_WIDTH +
            GRID_GAP_X;

        const panelY = isLeftColumn
            ? leftColumnY
            : rightColumnY;

        layoutData.push({
            genre,
            animeList,
            panelHeight,
            panelX,
            panelY
        });

        if (isLeftColumn) {
            leftColumnY +=
                panelHeight +
                GRID_GAP_Y;
        } else {
            rightColumnY +=
                panelHeight +
                GRID_GAP_Y;
        }
    }

    const canvasHeight =
        Math.max(
            leftColumnY,
            rightColumnY
        ) + 100;

    //
    // BACKGROUND
    //
    const backgroundSvg = Buffer.from(`
        <svg
            width="${CANVAS_WIDTH}"
            height="${canvasHeight}"
        >
            <defs>
                <linearGradient
                    id="bg"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stop-color="#111827"
                    />
                    <stop
                        offset="100%"
                        stop-color="#090909"
                    />
                </linearGradient>
            </defs>

            <rect
                width="100%"
                height="100%"
                fill="url(#bg)"
            />
        </svg>
    `);

    composites.push({
        input: backgroundSvg,
        left: 0,
        top: 0
    });

    //
    // HEADER
    //
    const header = createTextSvg(
        `${USER}'S ANIME WALL`,
        CANVAS_WIDTH,
        120,
        80,
        true
    );

    composites.push({
        input: header,
        left: 0,
        top: 40
    });

    //
    // SECOND PASS
    // Render panels
    //
    for (const panel of layoutData) {
        const {
            genre,
            animeList,
            panelHeight,
            panelX,
            panelY
        } = panel;

        const color =
            GENRE_COLORS[genre] ??
            "#ffffff";

        const icon =
            GENRE_ICONS[genre] ??
            "✦";

        const panelSvg = Buffer.from(`
            <svg
                width="${PANEL_WIDTH}"
                height="${panelHeight}"
            >
                <rect
                    x="0"
                    y="0"
                    width="${PANEL_WIDTH}"
                    height="${panelHeight}"
                    rx="24"
                    fill="#111111"
                    stroke="${color}"
                    stroke-width="3"
                />
            </svg>
        `);

        composites.push({
            input: panelSvg,
            left: panelX,
            top: panelY
        });

        const titleSvg =
            createTextSvg(
                `${icon} ${genre.toUpperCase()}`,
                PANEL_WIDTH,
                60,
                36,
                true,
                color
            );

        composites.push({
            input: titleSvg,
            left: panelX,
            top: panelY + 10
        });

        const cards =
            await Promise.all(
                animeList.map(
                    createCard
                )
            );

        for (
            let cardIndex = 0;
            cardIndex < cards.length;
            cardIndex++
        ) {
            const col =
                cardIndex %
                CARDS_PER_ROW;

            const row =
                Math.floor(
                    cardIndex /
                    CARDS_PER_ROW
                );

            composites.push({
                input:
                    cards[cardIndex],

                left:
                    panelX +
                    PANEL_PADDING +
                    col *
                    (
                        COVER_WIDTH +
                        CARD_GAP
                    ),

                top:
                    panelY +
                    100 +
                    row *
                    (
                        COVER_HEIGHT +
                        CARD_GAP
                    )
            });
        }
    }

    await sharp({
        create: {
            width: CANVAS_WIDTH,
            height: canvasHeight,
            channels: 4,
            background: "#000000"
        }
    })
        .composite(composites)
        .png()
        .toFile(
            "anime-mood-wall.png"
        );

    console.log(
        `anime-mood-wall.png created (${CANVAS_WIDTH}x${canvasHeight})`
    );
}
createMoodWall().catch(console.error);