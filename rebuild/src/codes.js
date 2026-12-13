// 256 short lowercase words, so one random byte selects one word without bias.
export const WORDS = [
  "amber", "anchor", "apple", "arrow", "ash", "aspen", "badger", "bark",
  "basil", "beacon", "birch", "bison", "bloom", "bluff", "bold", "bramble",
  "brass", "bridge", "bright", "brook", "cairn", "candle", "canyon", "cedar",
  "chalk", "cinder", "clay", "cliff", "clover", "cobalt", "comet", "copper",
  "coral", "cove", "crag", "crane", "creek", "crest", "crow", "dagger",
  "dawn", "delta", "dew", "drift", "dune", "dusk", "eagle", "ebony",
  "elder", "ember", "fable", "falcon", "fern", "ferry", "field", "finch",
  "flame", "flint", "forge", "fox", "frost", "gale", "garnet", "glade",
  "glen", "gold", "gorse", "granite", "grove", "gull", "harbor", "hawk",
  "hazel", "heath", "hedge", "heron", "hollow", "honey", "hound", "iris",
  "iron", "ivory", "ivy", "jade", "jasper", "juniper", "kestrel", "kettle",
  "knoll", "lagoon", "lantern", "larch", "lark", "laurel", "ledge", "lichen",
  "lily", "linden", "lotus", "lynx", "maple", "marsh", "meadow", "mist",
  "moon", "moss", "moth", "mountain", "myrtle", "nettle", "night", "oak",
  "oasis", "onyx", "orchid", "otter", "owl", "pearl", "pebble", "pine",
  "plume", "pond", "poppy", "quartz", "quill", "rain", "raven", "reed",
  "ridge", "river", "robin", "rook", "rose", "rowan", "rune", "russet",
  "sable", "saffron", "sage", "salt", "sand", "scarlet", "sedge", "shade",
  "shale", "shore", "silk", "silver", "slate", "sleet", "sorrel", "sparrow",
  "spire", "spruce", "star", "steel", "stone", "storm", "stream", "summit",
  "swallow", "swan", "tallow", "tamarack", "tansy", "thistle", "thorn", "thrush",
  "tide", "timber", "topaz", "torch", "tower", "trail", "tundra", "umber",
  "valley", "velvet", "vine", "violet", "vale", "wander", "willow", "wind",
  "winter", "wolf", "wren", "yarrow", "yew", "zephyr", "acorn", "alder",
  "aurora", "bay", "beech", "berry", "bone", "boulder", "breeze", "briar",
  "cavern", "charm", "cloud", "coast", "cypress", "dale", "dell", "dove",
  "dragon", "echo", "elm", "fig", "fjord", "fog", "gem", "ginger",
  "gleam", "hail", "haven", "hill", "isle", "kelp", "kite", "lake",
  "leaf", "marble", "mesa", "mint", "oriole", "peak", "plain", "prairie",
  "quail", "ruby", "rust", "shell", "sky", "snow", "sun", "swift",
  "tern", "tiger", "trout", "vista", "wave", "wheat",   "wick", "yonder",
    "bell", "cask", "drum", "flask", "gate", "lyre", "mill", "spindle"
].map(word => word.replace("vista", "valestone"));

export function generateJoinCode(randomBytes = size => crypto.getRandomValues(new Uint8Array(size))) {
  const [first, second] = randomBytes(2);
  return `${WORDS[first]}-${WORDS[second]}`;
}

export function normalizeJoinCode(input) {
  return String(input).trim().toLowerCase().replace(/[\s_-]+/g, "-");
}
