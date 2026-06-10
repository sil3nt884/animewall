import fs from 'fs';
const USER_ID = 6068616;

export const readCompletedAnimeList = async () => {
    const query = `
    query($userId: Int) {
      MediaListCollection(
        userId: $userId
        type: ANIME
        status: COMPLETED
      ) {
        lists {
          name
          entries {
            media {
              id

              title {
                userPreferred
                romaji
                english
              }

              coverImage {
                extraLarge
                large
                medium
              }

              bannerImage

              genres

              tags {
                name
                rank
                isMediaSpoiler
              }

              averageScore
              popularity

              format
              episodes

              startDate {
                year
              }
            }
          }
        }
      }
    }
  `;

    const response = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify({
            query,
            variables: {
                userId: USER_ID,
            },
        }),
    });

    return response.json();
};

const GENRE_TAG_CATEGORIES = {
    Action:          ["Theme-Action"],
    Adventure:       ["Theme-Fantasy", "Setting-Universe"],
    Comedy:          ["Theme-Comedy"],
    Drama:           ["Theme-Drama"],
    Ecchi:           ["Sexual Content"],
    Fantasy:         ["Theme-Fantasy", "Setting-Universe"],
    Horror:          ["Theme-Other"],       // see GENRE_TAG_NAMES below
    Mecha:           ["Theme-Sci-Fi-Mecha"],
    Music:           ["Theme-Arts-Music"],
    Mystery:         ["Theme-Other"],       // see GENRE_TAG_NAMES below
    Psychological:   ["Theme-Other"],       // see GENRE_TAG_NAMES below
    Romance:         ["Theme-Romance"],
    "Sci-Fi":        ["Theme-Sci-Fi"],
    "Slice of Life": ["Theme-Slice of Life"],
    Sports:          ["Theme-Game-Sport"],
    Supernatural:    ["Cast-Traits"],       // Demons, Angels, etc. live here
    Thriller:        ["Theme-Other"],       // see GENRE_TAG_NAMES below
};

const GENRE_TAG_NAMES = {
    Action: [
        // Theme-Action tags (these are the real action signals)
        "Gore", "Guns", "Assassins", "Martial Arts", "Battle Royale",
        "Swordplay", "Spearplay", "Archery", "Espionage", "Fugitive",
        // Combat-context Cast-Traits
        "Demons", "Monster Boy", "Monster Girl", "Henshin", "Shapeshifting",
        "Anti-Hero", "Samurai", "Ninja", "Cyborg", "Kaiju",
        // Combat-context Theme-Fantasy
        "Super Power", "Superhero",
    ],
    Adventure: [
        // World-exploration signals
        "Isekai", "Dungeon", "Virtual World", "Post-Apocalyptic",
        "Reincarnation", "Quest", "Travel", "Lost Civilization",
        "Creature Taming", "Alternate Universe",
    ],
    Comedy: [
        // All Theme-Comedy tags
        "Parody", "Slapstick", "Surreal Comedy", "Satire",
        // Comedy-adjacent
        "Cute Girls Doing Cute Things", "Cute Boys Doing Cute Things",
        "Chibi", "Meta",
    ],
    Drama: [
        // Theme-Drama tags
        "Tragedy", "Coming of Age", "Bullying", "Revenge", "Conspiracy",
        "Rehabilitation", "Class Struggle", "Fake Relationship",
        "Suicide", "Kingdom Management", "Eco-Horror",
    ],
    Ecchi: [
        // Sexual Content non-adult + suggestive Cast-Traits
        "Nudity", "Fanservice", "Psychosexual", "Heterosexual",
        "Female Harem", "Male Harem", "Mixed Gender Harem",
        "Large Breasts", "Flat Chest", "Cohabitation", "Age Gap",
        "Gyaru", "Kemonomimi",
    ],
    Fantasy: [
        // Theme-Fantasy tags
        "Magic", "Isekai", "Henshin", "Shapeshifting", "Super Power",
        "Mythology", "Fairy Tale", "Body Swapping", "Alchemy", "Curses",
        "Necromancy", "Kaiju", "Steampunk", "Wuxia", "Cultivation",
        "Exorcism", "Youkai", "Goblin", "Dragons", "Elf", "Mermaid",
        "Reverse Isekai",
    ],
    Horror: [
        // Actual horror signals regardless of category
        "Body Horror", "Cosmic Horror", "Cannibalism", "Zombie",
        "Eco-Horror", "Gore", "Torture", "Human Experimentation",
        "Pandemic", "Ero Guro",
    ],
    Mecha: [
        // Theme-Sci-Fi-Mecha tags
        "Real Robot", "Super Robot",
        // Supporting
        "Cyborg", "Robots", "Artificial Intelligence",
    ],
    Music: [
        // All Theme-Arts-Music tags
        "Band", "Dancing", "Musical Theater", "Classical Music",
        "Jazz Music", "Hip-hop Music", "Metal Music", "Rock Music",
        "Idol", "Vocal Synth",
    ],
    Mystery: [
        "Crime", "Detective", "Conspiracy", "Amnesia", "Noir",
        "Achronological Order", "Memory Manipulation", "Blackmail",
    ],
    Psychological: [
        "Psychosexual", "Dissociative Identities", "Brainwashing",
        "Memory Manipulation", "Denpa", "Death Game", "Conspiracy",
        "Chuunibyou",
    ],
    Romance: [
        // Theme-Romance tags
        "Heterosexual", "Boys' Love", "Yuri", "Love Triangle",
        "Age Gap", "Cohabitation", "Arranged Marriage", "Matchmaking",
        "Unrequited Love", "Fake Relationship", "Polyamorous",
        "Interspecies", "Teens' Love",
    ],
    "Sci-Fi": [
        // Theme-Sci-Fi tags
        "Cyberpunk", "Space Opera", "Time Manipulation", "Time Loop",
        "Tokusatsu", "Artificial Intelligence", "Augmented Reality",
        "Post-Apocalyptic", "Dystopian", "Space", "Virtual World",
        "Real Robot", "Super Robot",
    ],
    "Slice of Life": [
        // Theme-Slice of Life tags
        "Iyashikei", "Family Life", "Cute Girls Doing Cute Things",
        "Cute Boys Doing Cute Things", "Agriculture", "Horticulture",
        "Parenthood", "School", "School Club", "Work", "Office",
        "Restaurant", "Camping",
    ],
    Sports: [
        // All Theme-Game-Sport tags
        "Baseball", "Basketball", "Football", "Tennis", "Swimming",
        "Volleyball", "Cycling", "Boxing", "Wrestling", "Golf",
        "Ice Skating", "Badminton", "Archery", "Athletics", "Fitness",
        "Parkour", "Skateboarding", "Surfing", "Sumo", "Judo",
        "Table Tennis", "Rugby", "Fencing", "Handball", "Acrobatics",
        "Airsoft", "Lacrosse", "Cheerleading", "Bowling", "Scuba Diving",
        "E-Sports",
    ],
    Supernatural: [
        // Purely atmospheric/creature supernatural (not combat-focused)
        "Ghost", "Vampire", "Werewolf", "Witch", "Succubus",
        "Dullahan", "Angels", "Gods", "Skeleton", "Zombie",
        "Urban Fantasy", "Afterlife", "Curses", "Exorcism", "Youkai",
        "Omegaverse",
    ],
    Thriller: [
        "Yakuza", "Terrorism", "Survival", "Battle Royale",
        "Noir", "Espionage", "Assassins", "Death Game",
        "Criminal Organization", "Mafia", "Triads", "Gangs",
        "Blackmail", "Fugitive", "War", "Dystopian",
    ],
};

// Build a lookup map from tag name → its full tag object, for O(1) access
function buildTagLookup(tagCollection) {
    return Object.fromEntries(tagCollection.map(tag => [tag.name, tag]));
}

function getPrimaryGenre(media, tagCollection, options = {}) {
    const { minTagRank = 70, includeSpoilers = false } = options;
    const tagLookup = buildTagLookup(tagCollection);

    // Filter media tags by rank/spoiler threshold
    const activeTags = media.tags.filter(
        t => t.rank >= minTagRank && (includeSpoilers || !t.isMediaSpoiler)
    );

    const activeTagNames = new Set(activeTags.map(t => t.name));

    // For each active tag, look up its category from the full tag collection
    const activeCategories = activeTags
        .map(t => tagLookup[t.name]?.category)
        .filter(Boolean);

    const categoryCount = activeCategories.reduce((acc, cat) => {
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
    }, {});

    // Score each genre
    const scores = Object.entries(GENRE_TAG_CATEGORIES).map(([genre, cats]) => {
        // Category score: sum of tag hits across mapped categories
        const categoryScore = cats.reduce((sum, cat) => sum + (categoryCount[cat] || 0), 0);

        // Name score: explicit tag name matches (tiebreaker for Horror/Mystery/etc)
        const nameScore = (GENRE_TAG_NAMES[genre] || [])
            .filter(name => activeTagNames.has(name)).length;

        // Also reward genres that appear directly in media.genres
        const genreBonus = media.genres.includes(genre) ? 2 : 0;

        return { genre, score: categoryScore + nameScore + genreBonus };
    });

    scores.sort((a, b) => b.score - a.score);
    return scores[0].genre ?? media.genres[0];
}
async function fetchAniListTagCollection() {
    const query = `
    query {
      MediaTagCollection {
        id
        name
        description
        category
        isAdult
      }
    }
  `;

    const response = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        body: JSON.stringify({ query }),
    });

    if (!response.ok) {
        throw new Error(`AniList API error: ${response.status} ${response.statusText}`);
    }

    const { data, errors } = await response.json();

    if (errors) {
        throw new Error(`GraphQL errors: ${errors.map(e => e.message).join(", ")}`);
    }

    return data.MediaTagCollection;
}


export const proccessData = async () => {
    const list = await readCompletedAnimeList();

    const entries =
        list.data.MediaListCollection.lists
            .flatMap(list => list.entries);

    const tagCollection = await fetchAniListTagCollection();

    const animeMap = entries.reduce(
        (acc, entry) => {
            const genre = getPrimaryGenre(entry.media, tagCollection);
            console.log(genre, entry.media.title.english);

            if (!genre) {
                return acc;
            }

            const title =
                entry.media.title.english ??
                entry.media.title.userPreferred;

            const coverImage =
                entry.media.coverImage.large;

            if (!acc[genre]) {
                acc[genre] = [];
            }

            acc[genre].push({
                title,
                coverImage
            });

            return acc;
        },
        {}
    );

    fs.writeFileSync(
        "animeMap.json",
        JSON.stringify(animeMap, null, 2)
    );

};

await proccessData()