export const initialProposals = [
  {
    id: "rainwater-harvesting",
    title: "Rainwater Harvesting Initiative",
    status: "Active",
    votes: 325,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2, // 2 days ago
    taluk: "Sriperumbudur Taluk",
    description:
      "Install modular rainwater harvesting systems in schools and public buildings to reduce seasonal water shortage.",
    comments: [
      {
        id: "c1",
        author: "Anika",
        content: "Start with wards that are flood-prone and schools near lakes.",
        replies: [{ id: "c1-r1", author: "Ravi", content: "Agree. Add ward-level budget split too." }]
      }
    ]
  },
  {
    id: "street-lighting-upgrade",
    title: "Smart Street Lighting Upgrade",
    status: "Trending",
    votes: 281,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5, // 5 days ago
    taluk: "Walajabad Taluk",
    description:
      "Replace legacy street lights with energy-efficient smart lights and publish maintenance logs on-chain.",
    comments: [
      {
        id: "c2",
        author: "Meera",
        content: "This should prioritize unsafe routes used by school children.",
        replies: []
      }
    ]
  },
  {
    id: "health-camp-expansion",
    title: "Community Health Camp Expansion",
    status: "Completed",
    votes: 509,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 15, // 15 days ago
    taluk: "Kundrathur Taluk",
    description:
      "Expand mobile health camps with diagnostics and follow-up support for rural communities.",
    comments: []
  }
];
