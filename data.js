// Your favorites live here. Edit this file to fill the books;
// the rest of the site updates by itself.
//
// Each book:
//   id       - short unique name, no spaces
//   title    - shown on the spine and the cover
//   cover    - leather color of the book
//   media    - label shown in the picture circle when there is no image
//   entries  - your favorites in order, one per page:
//              { name, quote (optional), image (optional) }
//   layout   - optional; 'plates' gives each favorite a whole spread:
//              the image on the left page, the name and quote on the right
//              (entries can then also have "by": who said the quote)
//   (Books that still use the older "top" + "list" format keep working.)

export const books = [
    {
        id: 'characters',
        title: 'Characters',
        cover: '#4a2c5e',
        media: 'Portrait',
        entries: [
            { name: 'Natsuki Subaru', quote: 'You are an amazing guy, Natsuki Subaru.', image: 'images/characters/subaru.webp' },
            { name: 'Emilia', quote: 'I am Emilia... just Emilia.', image: 'images/characters/emilia.webp' },
            { name: 'Beako', quote: 'I left because I want to make Subaru my number one.', image: 'images/characters/beako.webp' },
            { name: 'Julius Juukulius', quote: 'Yes, until the very end. It is your victory, Reid Astrea.', image: 'images/characters/julius.webp' },
            { name: 'Echidna', quote: 'After all, I\'m the Witch of Greed, who wants to know everything in the world.', image: 'images/characters/echidna.webp' },
            { name: 'Garfiel Tinzel', quote: 'I\'m the greatest shield... no, Gorgeous Tiger, Garfiel Tinzel!', image: 'images/characters/garfiel.webp' },
            { name: 'Otto Suwen', quote: 'Stop trying to look tough in front of your friends, Natsuki Subaru!', image: 'images/characters/otto.webp' },
            { name: 'Roswaal L. Mathers', quote: 'If you wish to live in hell, then hell is what I shall strive for. Try not make any mistakes next time, Natsuki Subaru.', image: 'images/characters/roswaal.webp' },
            { name: 'Ram', quote: 'Like flowers buried under the cold snow, once the season of snowmelt arrives they shall be visible once again.', image: 'images/characters/ram.webp' },
            { name: 'Patrasche', quote: '*GOAT noises*', image: 'images/characters/patrasche.webp' },
        ],
    },
    {
        id: 'arcs',
        title: 'Arcs',
        cover: '#5b1f2b',
        media: 'Illustration',
        layout: 'spread',
        entries: [
            { name: 'Arc 6', characters: ['Subaru', 'Emilia', 'Julius', 'Ram', 'Patrasche'], image: 'images/arcs/arc-01.jpg' },
            { name: 'Arc 4', characters: ['Subaru', 'Emilia', 'Beatrice', 'Echidna', 'Roswaal'], image: 'images/arcs/arc-02.jpg' },
            { name: 'Arc 5', characters: ['Subaru', 'Emilia', 'Garfiel', 'Regulus', 'Reinhard'], image: 'images/arcs/arc-03.jpg' },
            { name: 'Arc 3', characters: ['Subaru', 'Wilhelm', 'Rem', 'Betelgeuse', 'Crusch'], image: 'images/arcs/arc-04.jpg' },
            { name: 'Arc 1', characters: ['Subaru', 'Emilia', 'Felt', 'Rom', 'Reinhard'], image: 'images/arcs/arc-05.jpg' },
            { name: 'Arc 2', characters: ['Subaru', 'Beatrice', 'Emilia', 'Ram', 'Rem'], image: 'images/arcs/arc-06.jpg' },
        ],
    },
    {
        id: 'episodes',
        title: 'Episodes',
        cover: '#23304a',
        media: 'Still',
        top: { name: '[Your favorite episode]', why: '[One line on why]', image: null },
        list: ['[#2]', '[#3]', '[#4]', '[#5]', '[#6]', '[#7]', '[#8]'],
    },
    {
        id: 'music',
        title: 'Music',
        cover: '#2f3d2a',
        media: 'Cover art',
        top: { name: '[Your favorite track]', why: '[One line on why]', image: null },
        list: ['[#2]', '[#3]', '[#4]', '[#5]', '[#6]', '[#7]', '[#8]'],
    },
    {
        id: 'moments',
        title: 'Moments',
        cover: '#6b4a2a',
        media: 'Scene',
        layout: 'plates', // one moment per spread: the picture on the left, its quote on the right
        entries: [
            { name: 'Re:Zero Starting Life in an Another World', quote: 'My name is Natsuki Subaru. Entrusted by Julius, believed in by Beatrice, forgiven by Echidna, desired by Emilia... by you. If that man\'s name is Natsuki Subaru, then... \nI am Natsuki Subaru.', by: 'Natsuki Subaru', image: 'images/moments/moment-01.jpg' },
            { name: 'Parent and Child', quote: 'Well half of you is already made of your dad\'s coolness…… for the remaining half, why not just be Subaru?', by: 'Natsuki Naoko', image: 'images/moments/moment-02.jpg' },
            { name: 'Natsuki Subaru', quote: 'Thank you, for apologising, to dad, and mom. Thank you, for saving Otto, and Garfiel. Thank you, for saving Petra, Frederica, and everyone from Irlarm village. Thank you, for taking Beatrice out, and holding her hand. Thank you, for falling in love, with Emilia. I also, love her. I really love her. Natsuki Subaru. You are an amazing guy, I sincerely know that, if it’s you then it’ll certainly be alright.', by: '', image: 'images/moments/moment-03.jpg' },
            { name: 'Choose Me', quote: 'You\'ll live forever, and the time you spend with me might only be a microsecond for you. So I\'ll carve it into your soul. My microsecond. That Natsuki Subaru was a man, who even through eternity, was too vivid to ever fade to sepia! Choose me, Beatrice! “You want someone to take you outside! That\'s why you are always sitting opposite the goddamn door!', by: 'Natsuki Subaru', image: 'images/moments/moment-04.jpg' },
            { name: 'Julius Juukulius', quote: 'No one would believe... There was someone in that hall who was deeply moved by that.', by: 'Julius Juukulius', image: 'images/moments/moment-05.jpg' },
            { name: 'The Sounds That Make You Want to Cry', quote: 'Don\'t fret all alone. Fight Alongside the people who care about you. Don\'t forget that there are people who grieve when you die.', by: 'Satella', image: 'images/moments/moment-06.jpg' },
            { name: 'Permafrost of Elior Forest', quote: 'I\'ll forgive you, Mother. You are my mother. You\'ve always taken care of me. You loved me just as much as my mom and dad did. So there is nothing you need to apologize for. Nothing.', by: 'Emilia', image: 'images/moments/moment-07.jpg' },
            { name: 'Hero', quote: 'My name is Natsuki Subaru. You might not remember me right now, but... I am your hero. Rem... I missed you so much.', by: 'Natsuki Subaru', image: 'images/moments/moment-08.jpg' },
            { name: 'The Newest of Heroes and the Most Ancient of Heroes', quote: 'So I need all of you have faith and fight! And once you\'ve done that... You can leave everything else to ME!!!', by: 'Natsuki Subaru', image: 'images/moments/moment-09.jpg' },
            { name: 'The Self-Proclaimed Knight Natsuki Subaru', quote: 'Things worked because of me. Without me, it would\'ve been a lot worse. All of it, all of it, all of it! All of it was because I was there! You should have a greater debt to me than you could ever repay!!!', by: 'Natsuki Subaru', image: 'images/moments/moment-10.jpg' },
        ],
    },
];

// Which books sit on which shelf (top to bottom), by id.
export const shelfPlan = [['characters', 'arcs'], ['episodes', 'music'], ['moments']];

// Music for the reading room. Put the audio files in the music/ folder.
// The first song is the one ready to play when the page opens.
// Each song repeats until you switch with the previous / next buttons.
export const tracks = [
    // Paste each song's Spotify link: in Spotify, Share → Copy Song Link.
    {
        title: '信じる理由 (Shinjiru Riyū)',
        artist: 'Kenichiro Suehiro',
        spotify: 'https://open.spotify.com/track/1dpa8QogIkH1z1aVD34rl8?si=c266d70cff634b25',
        cover: 'https://i.scdn.co/image/ab67616d0000b2734cd3f5270cbb491c541f1a4a',
    },
    {
        title: 'The Forbidden Library',
        artist: 'Kenichiro Suehiro',
        spotify: 'https://open.spotify.com/track/6bpRH6dqeevOZs3I5wmf9i?si=4b2c6e9f6b2440fe',
        cover: 'https://i.scdn.co/image/ab67616d0000b273dce7473d08a6298e5166df04',
    },
];