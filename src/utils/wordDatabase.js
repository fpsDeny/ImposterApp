// ─────────────────────────────────────────────────────────────
//  WORD DATABASE  — 10 categories, 25 words each
// ─────────────────────────────────────────────────────────────

export const WORD_DATABASE = {
  Sports: [
    'Soccer','Basketball','Tennis','Golf','Swimming','Boxing','Baseball',
    'Volleyball','Rugby','Cricket','Cycling','Skiing','Surfing','Gymnastics',
    'Wrestling','Archery','Fencing','Rowing','Badminton','Table Tennis',
    'Ice Hockey','Lacrosse','Polo','Skateboarding','Triathlon',
  ],
  Animals: [
    'Lion','Elephant','Penguin','Dolphin','Eagle','Gorilla','Cheetah',
    'Crocodile','Flamingo','Panda','Kangaroo','Octopus','Wolf','Giraffe',
    'Shark','Parrot','Sloth','Jaguar','Manta Ray','Komodo Dragon',
    'Snow Leopard','Axolotl','Capybara','Red Fox','Chameleon',
  ],
  Movies: [
    'Titanic','Inception','The Matrix','Jaws','Frozen','Gladiator',
    'Interstellar','The Godfather','Parasite','Avengers','Joker','Dune',
    'Shrek','The Lion King','Pulp Fiction','Fight Club','Oppenheimer',
    'Barbie','Top Gun','Avatar','Get Out','Coco','Whiplash','Her','Arrival',
  ],
  Countries: [
    'Brazil','Japan','France','Australia','Egypt','Canada','India',
    'Mexico','Norway','South Africa','New Zealand','Argentina','Thailand',
    'Portugal','Kenya','Sweden','Colombia','Iceland','Vietnam','Morocco',
    'Peru','Netherlands','Greece','Turkey','Indonesia',
  ],
  Foods: [
    'Pizza','Sushi','Tacos','Ramen','Burger','Pasta','Croissant',
    'Dumplings','Paella','Curry','Cheesecake','Falafel','Pho','Burrito',
    'Waffles','Dim Sum','Kebab','Tiramisu','Bibimbap','Baklava',
    'Guacamole','Pad Thai','Fondue','Churros','Pierogi',
  ],
  Jobs: [
    'Astronaut','Chef','Surgeon','Architect','Firefighter','Pilot',
    'Detective','Scientist','Judge','Veterinarian','Photographer',
    'Electrician','Diplomat','Sommelier','Archaeologist','Marine Biologist',
    'Air Traffic Controller','Forensic Analyst','Robotics Engineer',
    'Game Designer','Stunt Double','Cryptographer','Epidemiologist',
    'Volcanologist','Ethical Hacker',
  ],
  Brands: [
    'Apple','Nike','Tesla','IKEA','Netflix','Coca-Cola','Lego',
    'Spotify','Adidas','Samsung','Rolex','Airbnb','Ferrari','Gucci',
    "McDonald's",'Google','Amazon','PlayStation','Starbucks','Disney',
    'Red Bull','Chanel','Porsche','ZARA','Dyson',
  ],
  'Video Games': [
    'Minecraft','Fortnite','The Sims','GTA','Zelda','Mario','Tetris',
    'Among Us','Elden Ring','FIFA','Call of Duty','Overwatch','Roblox',
    'Cyberpunk 2077','Red Dead Redemption','Hollow Knight','Hades',
    'Stardew Valley','Portal','Undertale','Celeste','Disco Elysium',
    'God of War','Final Fantasy','Resident Evil',
  ],
  Celebrities: [
    'Beyoncé','Elon Musk','Taylor Swift','LeBron James','Rihanna',
    'Cristiano Ronaldo','Oprah Winfrey','The Rock','Billie Eilish',
    'Kim Kardashian','Lionel Messi','Zendaya','Tom Hanks','Cardi B',
    'Keanu Reeves','Serena Williams','Drake','Jennifer Lopez',
    "Shaquille O'Neal",'Ariana Grande','Ryan Reynolds','Margot Robbie',
    'Will Smith','Shakira','Post Malone',
  ],
  Objects: [
    'Umbrella','Compass','Telescope','Candle','Hammer','Mirror','Ladder',
    'Typewriter','Lantern','Hourglass','Magnifying Glass','Padlock',
    'Thermometer','Microscope','Stopwatch','Metronome','Periscope',
    'Abacus','Sundial','Quill','Sextant','Gyroscope',
    'Kaleidoscope','Protractor','Boomerang',
  ],
};

export function pickRandom() {
  const cats = Object.keys(WORD_DATABASE);
  const category = cats[Math.floor(Math.random() * cats.length)];
  const words = WORD_DATABASE[category];
  const word = words[Math.floor(Math.random() * words.length)];
  return { category, word };
}
