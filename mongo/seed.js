// Development seed: classic children's games and activities.
// Run with: docker compose run --rm seed
// It is safe to run more than once: an activity is only inserted when no activity
// with the same title exists, so nothing is duplicated and nothing is overwritten.

const activities = [
  // 0-2 years
  {
    title: "Peekaboo",
    description:
      "Hide your face behind a soft cloth, then pull it away and say 'peekaboo!' with a big smile. Babies love the surprise, and the game teaches that people and things still exist when they are out of sight.",
    materials: ["a soft cloth"],
    ageRange: "0-2",
  },
  {
    title: "Sensory Bottle",
    description:
      "Fill a clear plastic bottle with water, a few drops of food coloring and glitter, then seal the cap with strong glue. Shake it and let the baby watch the glitter swirl and settle. Always supervise closely.",
    materials: ["clear plastic bottle", "water", "glitter", "food coloring", "strong glue"],
    ageRange: "0-2",
  },
  {
    title: "Treasure Basket",
    description:
      "Put safe everyday objects with different textures, sounds and weights in a basket and let the baby explore them freely. Good choices are a wooden spoon, a soft ball, fabric scraps and a metal cup.",
    materials: ["basket", "wooden spoon", "soft ball", "fabric scraps", "metal cup"],
    ageRange: "0-2",
  },

  // 2-4 years
  {
    title: "Bubble Chase",
    description:
      "Blow bubbles in the yard and let the children chase and pop them with their hands, feet or even their noses. A simple game for balance, coordination and lots of laughter.",
    materials: ["dish soap", "water", "bubble wand"],
    ageRange: "2-4",
  },
  {
    title: "Freeze Dance",
    description:
      "Play your favorite songs and dance together. When the music stops, everybody freezes like a statue until it starts again. Ask for silly poses to keep it fun.",
    materials: ["music player"],
    ageRange: "2-4",
  },
  {
    title: "Color Sorting",
    description:
      "Mix colorful pom-poms in a big bowl and let the child sort them into smaller bowls or paper plates by color. It practices colors, counting and fine motor skills.",
    materials: ["colored pom-poms", "small bowls", "paper plates"],
    ageRange: "2-4",
  },
  {
    title: "Blanket Fort",
    description:
      "Drape blankets over chairs and the sofa and fix them with clothespins to build a cozy hideout. Inside, read books, tell stories or make shadow animals with a flashlight.",
    materials: ["blankets", "chairs", "clothespins", "flashlight"],
    ageRange: "2-4",
  },

  // 4-6 years
  {
    title: "Simon Says",
    description:
      "One player is Simon and gives commands such as 'Simon says touch your toes'. Children only obey when the command starts with 'Simon says'. Anyone who moves on a plain command is out. Great for listening and self-control.",
    materials: ["none"],
    ageRange: "4-6",
  },
  {
    title: "Sock Puppet Theater",
    description:
      "Turn old socks into puppets with buttons for eyes and scraps of felt for hair, then put on a show behind a cardboard box stage. Let the children invent the story and the voices.",
    materials: ["old socks", "buttons", "glue", "cardboard box", "felt scraps"],
    ageRange: "4-6",
  },
  {
    title: "Musical Chairs",
    description:
      "Place chairs in a circle, one fewer than the number of players. Walk around while the music plays and sit down quickly when it stops. The child left standing removes a chair and the game goes on.",
    materials: ["chairs", "music player"],
    ageRange: "4-6",
  },

  // 6-8 years
  {
    title: "Red Light, Green Light",
    description:
      "One child is the traffic light at the far end of the field and the others try to reach them. On 'green light' everyone runs, on 'red light' everyone must freeze. Whoever is caught moving goes back to the start.",
    materials: ["open space"],
    ageRange: "6-8",
  },
  {
    title: "Paper Boat Race",
    description:
      "Fold paper boats together, then race them across a tub of water by blowing through straws. Decorate the boats first and give them funny names. Try different paper sizes and see which one floats best.",
    materials: ["paper", "tub of water", "straws", "markers"],
    ageRange: "6-8",
  },
  {
    title: "Treasure Hunt",
    description:
      "Hide small prizes in a basket and write rhyming clues that lead from one hiding place to the next. Children work as a team to read the clues and find the treasure at the end.",
    materials: ["paper", "pencil", "small prizes", "basket"],
    ageRange: "6-8",
  },

  // 8-10 years
  {
    title: "Egg and Spoon Race",
    description:
      "Each runner carries an egg (or a small ball) on a spoon from the start line to the cones and back without dropping it. If it falls, they pick it up and continue from where it fell.",
    materials: ["spoons", "eggs or small balls", "cones"],
    ageRange: "8-10",
  },
  {
    title: "Charades",
    description:
      "Write movies, animals and everyday actions on slips of paper and put them in a bowl. Each player acts one out without speaking while their team guesses before the timer runs out.",
    materials: ["slips of paper", "bowl", "timer"],
    ageRange: "8-10",
  },
  {
    title: "Cardboard Marble Run",
    description:
      "Cut cardboard tubes in half and tape them to a wall or a big box at different angles to build a track. Drop a marble at the top and adjust the slopes until it reaches the bottom.",
    materials: ["cardboard tubes", "tape", "marbles", "scissors"],
    ageRange: "8-10",
  },

  // 10-14 years
  {
    title: "Capture the Flag",
    description:
      "Two teams each guard a flag in their own half of the field. Players try to sneak across, grab the other flag and bring it back without being tagged. A tagged player waits in jail until a teammate frees them.",
    materials: ["two flags", "cones", "open field"],
    ageRange: "10-14",
    type: "AI",
  },
  {
    title: "Stop-Motion Movie",
    description:
      "Build a tiny set with clay figures or toys and take a photo after moving them a little each time. Play the photos in sequence to make an animated short film. Add a soundtrack at the end.",
    materials: ["phone or camera", "clay or toys", "books to prop the phone"],
    ageRange: "10-14",
  },
  {
    title: "Escape Room at Home",
    description:
      "Hide a small prize in a locked box and create a chain of puzzles with hidden messages, number codes and riddles that lead to the key. Set a timer of 30 minutes and let the group work together.",
    materials: ["paper", "pens", "box with a lock", "small prizes"],
    ageRange: "10-14",
    type: "AI",
  },
];

const collection = db.getSiblingDB("brincadeiras").activities;
let inserted = 0;

for (const activity of activities) {
  const result = collection.updateOne(
    { title: activity.title },
    { $setOnInsert: { type: "MANUAL", ...activity } },
    { upsert: true }
  );
  if (result.upsertedCount > 0) inserted += 1;
}

print(`Seed finished: ${inserted} inserted, ${activities.length - inserted} already existed.`);
