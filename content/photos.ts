// Photos. Put the file in /public/photos and set `src` (e.g. "/photos/nate.jpg").
// Until then each slot shows a labelled empty frame. Photos are shown in black and white.

export const photos = {
  portrait: {
    src: "/photos/nate.jpg" as string,
    alt: "Nate Fish, smiling, outdoors at night",
    label: "Your photo here",
    hint: "Natural light, not a headshot. Shown in black and white.",
  },
  mountain: {
    src: "/photos/snow.jpg" as string,
    alt: "Nate snowboarding off a lip of snow, trees behind",
    label: "A photo from the mountain",
    hint: "Optional. Wide shot works best.",
  },
};
