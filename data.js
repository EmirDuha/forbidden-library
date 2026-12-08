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
        id: 'camps',
        title: 'Camps',
        cover: '#23304a',
        media: 'Camp',
        layout: 'camps',
        entries: [
            {
                name: 'Emilia Camp',
                members: [
                    { name: 'Emilia', anilist: 88572 },
                    { name: 'Subaru Natsuki', anilist: 88573 },
                    { name: 'Beatrice', anilist: 90181 },
                    { name: 'Roswaal L. Mathers', anilist: 90182 },
                    { name: 'Ram', anilist: 88576 },
                    { name: 'Rem', anilist: 88575 },
                    { name: 'Garfiel', anilist: 133847 },
                    { name: 'Otto Suwen', anilist: 124110 },
                    { name: 'Patrasche', anilist: 181313 },
                    { name: 'Frederica Baumann', anilist: 143378 },
                    { name: 'Petra Leyte', anilist: 141858 },
                    { name: 'Meili Portroute', anilist: 175577 },
                ],
            },
            {
                name: 'Anastasia Camp',
                members: [
                    { name: 'Anastasia Hoshin', anilist: 90177 },
                    { name: 'Julius Juukulius', anilist: 90183 },
                    { name: 'Ricardo Welkin', anilist: 181314 },
                    { name: 'Mimi Pearlbaton', anilist: 157961 },
                    { name: 'Tivey Pearlbaton', anilist: 187763 },
                    { name: 'Hetaro Pearlbaton', anilist: 203919}
                ],
            },
            {
                name: 'Priscilla Camp',
                members: [
                    { name: 'Priscilla Barielle', anilist: 90186 },
                    { name: 'Aldebaran', anilist: 90178 },
                    { name: 'Schult', anilist: 205259 },
                    { name: 'Heinkel Astrea', anilist: 205415 },
                ],
            },
            {
                name: 'Crusch Camp',
                members: [
                    { name: 'Crusch Karsten', anilist: 90185 },
                    { name: 'Felix Argyle', anilist: 90184 },
                    { name: 'Wilhelm van Astrea', anilist: 90179 },
                ],
            },
            {
                name: 'Felt Camp',
                members: [
                    { name: 'Felt', anilist: 88574 },
                    { name: 'Reinhard van Astrea', anilist: 88577 },
                    { name: 'Rom', anilist: 124117 },
                    { name: 'Rachins', anilist: 124115 },
                    { name: 'Gaston', anilist: 205262 },
                    { name: 'Kan', anilist: 205261 },
                ],
            },
        ],
    },
    {
        id: 'music',
        title: 'Music',
        cover: '#2f3d2a',
        media: 'Song',
        layout: 'themes', // one spread: a page of records on each side
        // Each song is a record; clicking it plays the song in the record player.
        // Paste each song's Spotify link: in Spotify, Share → Copy Song Link.
        lists: [
            {
                heading: 'Soundtrack',
                display: 'records',
                songs: [
                    { from: 'Season 1', title: 'Wish of the Stars', artist: 'Kenichiro Suehiro', spotify: 'https://open.spotify.com/track/4WlTsx1scdsGX8ZvEuyhHW' },
                    { from: 'Memory Snow', title: 'HAJIMARI NO NEIRO', artist: 'Kenichiro Suehiro', spotify: 'https://open.spotify.com/track/6ZvFzQbDxkEVjKDMIOqHxb' },
                    { from: 'The Frozen Bond', title: 'Pack has come', artist: 'Kenichiro Suehiro', spotify: 'https://open.spotify.com/track/5fOoedP5jeETit7iQMHKbF' },
                    { from: 'Season 2 Part 1', title: 'YOUR VOICE', artist: 'Kenichiro Suehiro', spotify: 'https://open.spotify.com/track/32c0pkHKMQ7CGvHrwCyCAQ' },
                    { from: 'Season 2 Part 2', title: '崩壊の始まり(Hōkai no Hajimari)', artist: 'Kenichiro Suehiro', spotify: 'https://open.spotify.com/track/3khErwucX4ECRl53lWp16u' },
                    { from: 'Season 3', title: 'HOWL OF COUNTERATTACK', artist: 'Kenichiro Suehiro', spotify: 'https://open.spotify.com/track/163f0E1feap5SgOqssF1wK' },
                    { from: 'Season 4', title: 'Someday', artist: 'Kenichiro Suehiro', spotify: 'https://open.spotify.com/track/4sa1VFUD7jRggJZ7gcBF60' },
                ],
            },
            {
                heading: 'Insert Songs',
                display: 'records',
                songs: [
                    { from: 'Season 1', title: 'theater D', artist: 'MYTH & ROID', spotify: 'https://open.spotify.com/track/0WgJ5SCFhmeUicw8MIDIRR' },
                    { from: 'Memory Snow', title: 'Memories', artist: 'Riko Azuna', spotify: 'https://open.spotify.com/track/3fTEYSAS3joDhRilvFNWXO' },
                    { from: 'Season 2 Part 1', title: 'Memento', artist: 'nonoc', spotify: 'https://open.spotify.com/track/1VVWRZjUIoJVtGQOoAN8nD' },
                    { from: 'Season 2 Part 2', title: 'What You Don\'t Know', artist: 'Rie Murakawa', spotify: 'https://open.spotify.com/track/0lB3nIZJiwbi5Mtpb12Cjp' },
                    { from: 'Season 3', title: 'I Trust You', artist: 'Rie Takahashi', spotify: 'https://open.spotify.com/track/7Ccvd3UVSfORSNyeOO069h' },
                    { from: 'Season 4', title: 'Stay Alive REGAIN', artist: 'Rie Takahashi', spotify: 'https://open.spotify.com/track/0s2VcNK7LZdk4lGdIRgSdt' },
                ],
            },
        ],
    },
    {
        id: 'fights',
        title: 'Fights',
        cover: '#4a1f1f',
        media: 'Fight',
        layout: 'fights', // words only: the two sides, the arc and a line of yours
        // Put the fights in your order. sideA / sideB can list several fighters.
        entries: [
            { name: 'Oni Sisters\' Bond', sideA: ['Ram'], sideB: ['Lye Batenkaitos'], arc: 'Arc 6', quote: 'Those born in a space of dark, are to kindly return to the space of dark. If you took birth in company of cries, then take company of cries and kindly die.' },
            { name: 'Finest Knight in Lugunica', sideA: ['Julius Juukulius'], sideB: ['Reid Astrea'], arc: 'Arc 6', quote: 'Nothing, a thought simply dawned on me. Once I fulfill my objective here and return to the service of my lord, that I shall challenge my friend, Reinhard.' },
            { name: 'Downfall of Greed', sideA: ['Natsuki Subaru', 'Emilia', 'Reinhard van Astrea'], sideB: ['Regulus Corneas'], arc: 'Arc 5', quote: 'It can’tbecan’tbecan’tbe. What the hell is this, I don’t get it. Why do I have to go through this. Who do you take me for. I am the Sin Archbishop “Greed” Regulus Corneas. The most satisfied existence in the world! The most indisputably asserted, an existence without any wavering aspects! It’s supposed to be like that, so why do I have to go through this?! Don’t mess around, this is no joke. Each and every one of them, what’s wrong with them that they accept such nonsensical absurdities as if they are a matter of course. That man, that woma......' },
            { name: 'Unexpected Confession', sideA: ['Puck', 'Ram'], sideB: ['Roswaal L. Mathers'], arc: 'Arc 4', quote: 'To, me... this is, the root of all evil. Now, finally...' },
            { name: 'Last Clash of the Mansion', sideA: ['Garfiel Tinzel', 'Frederica Baumann'], sideB: ['Elsa Granhiert', 'Meili Portroute'], arc: 'Arc 4', quote: '...Sorry, but I already got a girl I like. Ain\'t got time t\'be datin\' a crazy bitch.' },
            { name: 'White Whale Subjugation', sideA: ['Natsuki Subaru', 'Rem', 'Crusch Camp'], sideB: ['White Whale'], arc: 'Arc 3', quote: 'Soldiers! Follow those two idiots!' },
            { name: 'Divine Battle of the Witch', sideA: ['Emilia'], sideB: ['Volcanica'], arc: 'Arc 6', quote: 'Huh... Patrasche--' },
            { name: 'A Warrior\'s Accommodation', sideA: ['Garfiel Tinzel'], sideB: ['Kurgan'], arc: 'Arc 5', quote: 'Magnificient.' },
            { name: 'Brave and Free Songstress', sideA: ['Priscilla Barielle', 'Liliana Masquerade'], sideB: ['Sirius Romanee Conti'], arc: 'Arc 5', quote: 'No, to love is to tolerate and to accept differences. For everyone to look at the same person, to feel the same way, to share the same feelings, could be naught else but nauseating and disgusting...' }, 
            { name: 'Distant Buddies', sideA: ['Natsuki Subaru', 'Julius Juukulius'], sideB: ['Petelgeuse Romanee Conti'], arc: 'Arc 3', quote: 'No... You are not the one.' }
        ],
    },
    {
        id: 'themes',
        title: 'OP & ED',
        cover: '#3b2346',
        media: 'Song',
        layout: 'themes', // one spread: openings on the left page, endings on the right
        // Put each list in your order; "from" is optional.
        openings: [
            { title: 'Redo', artist: 'Konomi Suzuki', from: 'Season 1' },
            { title: 'Paradisus-Paradoxum', artist: 'MYTH & ROID', from: 'Season 1' },
            { title: 'Realize', artist: 'Konomi Suzuki', from: 'Season 2' },
            { title: 'Long shot', artist: 'Mayu Maeshima', from: 'Season 2' },
            { title: 'Reweave', artist: 'Konomi Suzuki', from: 'Season 3' },
            { title: 'Recollect', artist: 'Konomi Suzuki feat. Ashnikko', from: 'Season 4' },
        ],
        endings: [
            { title: 'STYX HELIX', artist: 'MYTH & ROID', from: 'Season 1' },
            { title: 'Stay Alive', artist: 'Emilia (Rie Takahashi)', from: 'Season 1' },
            { title: 'Memento', artist: 'nonoc', from: 'Season 2' },
            { title: 'Believe in You', artist: 'nonoc', from: 'Season 2' },
            { title: 'NOX LUX', artist: 'MYTH & ROID', from: 'Season 3' },
            { title: 'Ender Ember', artist: 'MYTH & ROID feat. TK', from: 'Season 4' },
        ],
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
export const shelfPlan = [['characters', 'arcs'], ['camps', 'music'], ['moments', 'fights', 'themes']];

// Music for the reading room. Put the audio files in the music/ folder.
// The first song is the one ready to play when the page opens.
// Each song repeats until you switch with the previous / next buttons.
export const tracks = [
    // Paste each song's Spotify link: in Spotify, Share → Copy Song Link.
    {
        title: '信じる理由 (Shinjiru Riyū)',
        artist: 'Kenichiro Suehiro',
        spotify: 'https://open.spotify.com/track/1dpa8QogIkH1z1aVD34rl8',
        cover: 'https://i.scdn.co/image/ab67616d0000b2734cd3f5270cbb491c541f1a4a',
    },
    {
        title: 'The Forbidden Library',
        artist: 'Kenichiro Suehiro',
        spotify: 'https://open.spotify.com/track/6bpRH6dqeevOZs3I5wmf9i',
        cover: 'https://i.scdn.co/image/ab67616d0000b273dce7473d08a6298e5166df04',
    },
];