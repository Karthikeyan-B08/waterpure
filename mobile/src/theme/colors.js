// Every colour in the app lives here. Change a value once and the whole app updates.
// Idea: blue/teal = water and trust, orange = the one "buy" colour, copper = dealer mode.

export const lightColors = {
  background: '#F2F8FA',   // mist: very light blue-grey page background
  card: '#FFFFFF',         // product cards
  ink: '#0B2A3C',          // deep ocean: main text and headers
  inkSoft: '#5B7384',      // secondary text
  primary: '#0E8FA6',      // aqua: links, icons, selected chips
  cta: '#FF7A2F',          // orange: Add to cart / Pay buttons only
  ctaText: '#FFFFFF',
  copper: '#B87333',       // dealer and wholesale accent
  border: '#DCE9EE',
  success: '#1E9E6A',
  danger: '#D64545',
};

export const darkColors = {
  background: '#071A24',
  card: '#0F2A38',
  ink: '#EAF6FA',
  inkSoft: '#8FAABA',
  primary: '#3CC4DB',
  cta: '#FF8A47',
  ctaText: '#1A0B02',
  copper: '#E0A064',
  border: '#1B3C4D',
  success: '#3FD08F',
  danger: '#FF7B7B',
};

// Spacing and corner sizes, so screens look consistent.
export const space = { xs: 4, sm: 8, md: 16, lg: 24 };
export const radius = { card: 16, chip: 20, button: 12 };
